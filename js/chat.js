(function () {
    const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
    const UI = {
        en: {
            greeting: "Hello. I'm Shaley, your garden helper for Ocala and Central Florida. Tap a question, or type your own.",
            ready: 'Ready when you are',
            thinking: 'Thinking',
            speaking: 'Speaking',
            listening: 'Listening',
            you: 'You',
            name: 'Shaley',
            playing: 'Playing…',
            playingLabel: "Playing Shaley's answer",
            listen: 'Listen to answer',
            listenLabel: "Listen to Shaley's answer",
            thinkingLabel: 'Shaley is thinking',
            fallbackError: "Sorry, I couldn't answer just now. Please try again in a moment.",
            noVoice: 'This browser cannot play a voice, so the reply is here to read.',
            micMiss: 'The microphone did not catch that. You can try again, or type instead.',
            startListening: 'Start listening',
            stopListening: 'Stop listening',
            noMic: 'This browser can type to Shaley. For the microphone, try Chrome.',
            micFail: 'The microphone did not start. You can type a message instead.',
            speechLang: 'en-US',
            voiceHint: 'en',
        },
        es: {
            greeting: 'Hola. Soy Shaley, su ayudante de jardinería para Ocala y el centro de Florida. Toque una pregunta, o escriba la suya.',
            ready: 'Lista cuando usted quiera',
            thinking: 'Pensando',
            speaking: 'Hablando',
            listening: 'Escuchando',
            you: 'Usted',
            name: 'Shaley',
            playing: 'Reproduciendo…',
            playingLabel: 'Reproduciendo la respuesta de Shaley',
            listen: 'Escuchar la respuesta',
            listenLabel: 'Escuchar la respuesta de Shaley',
            thinkingLabel: 'Shaley está pensando',
            fallbackError: 'Lo siento, no pude responder ahora. Inténtelo de nuevo en un momento.',
            noVoice: 'Este navegador no puede reproducir la voz, así que la respuesta está aquí para leerla.',
            micMiss: 'El micrófono no captó eso. Puede intentarlo de nuevo, o escribir.',
            startListening: 'Empezar a escuchar',
            stopListening: 'Dejar de escuchar',
            noMic: 'En este navegador puede escribirle a Shaley. Para el micrófono, pruebe Chrome.',
            micFail: 'El micrófono no arrancó. Puede escribir un mensaje.',
            speechLang: 'es-US',
            voiceHint: 'es',
        },
    };
    const ui = UI[lang];
    const LINKED = {
        en: {
            freeze: 'How do I protect plants from a freeze?',
            'frost-dates': 'What are the frost dates for Ocala and Marion County?',
            january: 'What can I plant in Ocala in January?',
            lawn: 'What grass grows best in sandy soil?',
            'fall-vegetables': 'What vegetables can I plant in fall and winter in Marion County?',
        },
        es: {
            freeze: '¿Cómo protejo las plantas de una helada?',
            'frost-dates': '¿Cuáles son las fechas de helada en Ocala y el condado de Marion?',
            january: '¿Qué puedo sembrar en Ocala en enero?',
            lawn: '¿Qué césped crece mejor en suelo arenoso?',
            'fall-vegetables': '¿Qué hortalizas puedo sembrar en otoño e invierno en el condado de Marion?',
        },
    };

    const GREETING = ui.greeting;
    const MEMORY_KEY = lang === 'es' ? 'shaley-gardens-visit-es' : 'shaley-gardens-visit';
    const VOICE_KEY = 'shaley-auto-voice';
    const SILENT_WAV = 'data:audio/wav;base64,UklGRmQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    const FEMALE_HINTS = ['aria', 'jenny', 'sara', 'sonia', 'libby', 'samantha', 'karen', 'moira', 'fiona', 'serena', 'allison', 'ava', 'emma', 'victoria', 'zira', 'hazel', 'female', 'paulina', 'monica', 'mónica', 'soledad', 'lucia', 'lucía', 'elena', 'helena', 'sabina', 'penelope', 'penélope', 'laura'];

    const messagesEl = document.getElementById('chatMessages');
    const errorContainer = document.getElementById('errorContainer');
    const statusText = document.getElementById('statusText');
    const portraitWrap = document.getElementById('portraitWrap');
    const micBtn = document.getElementById('micBtn');
    const sendBtn = document.getElementById('sendBtn');
    const stopBtn = document.getElementById('stopBtn');
    const textInput = document.getElementById('textInput');
    const autoVoice = document.getElementById('autoVoice');
    if (!messagesEl || !textInput || !micBtn) return;

    const audioEl = new Audio();
    audioEl.setAttribute('playsinline', '');
    audioEl.preload = 'auto';

    let memory = loadMemory();
    let recognition = null;
    let listening = false;
    let busy = false;
    let turnId = 0;
    let speechToken = 0;
    let currentUrl = '';

    try {
        autoVoice.checked = localStorage.getItem(VOICE_KEY) === 'on';
    } catch (error) {
        autoVoice.checked = false;
    }
    autoVoice.addEventListener('change', () => {
        try {
            localStorage.setItem(VOICE_KEY, autoVoice.checked ? 'on' : 'off');
        } catch (error) {
            // The choice still applies for this visit.
        }
    });

    function loadMemory() {
        try {
            const saved = JSON.parse(sessionStorage.getItem(MEMORY_KEY) || '[]');
            if (!Array.isArray(saved)) return [];
            return saved.filter((item) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.text === 'string' && item.text.trim()).slice(-8);
        } catch (error) {
            return [];
        }
    }

    function saveMemory() {
        try {
            sessionStorage.setItem(MEMORY_KEY, JSON.stringify(memory.slice(-8)));
        } catch (error) {
            // Private browsing can refuse storage. The visit still works.
        }
    }

    function setStatus(text, mode) {
        statusText.textContent = text;
        portraitWrap.classList.toggle('listening', mode === 'listening');
        portraitWrap.classList.toggle('speaking', mode === 'speaking');
    }

    function showNote(message) {
        errorContainer.replaceChildren();
        const note = document.createElement('div');
        note.className = 'note';
        note.textContent = message;
        errorContainer.appendChild(note);
        setTimeout(() => {
            if (note.isConnected) note.remove();
        }, 6000);
    }

    let activeHear = null;

    function speakerIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('fill', 'currentColor');
        path.setAttribute('d', 'M4 9v6h4l5 4V5L8 9H4zm11.5 3a3.5 3.5 0 0 0-1.8-3.06v6.12A3.5 3.5 0 0 0 15.5 12zM14 4.1v2.04a5.5 5.5 0 0 1 0 11.72v2.04a7.5 7.5 0 0 0 0-15.8z');
        svg.appendChild(path);
        return svg;
    }

    function labelHear(button, playing) {
        const text = document.createElement('span');
        if (playing) {
            text.textContent = ui.playing;
            button.setAttribute('aria-label', ui.playingLabel);
        } else {
            text.textContent = ui.listen;
            button.setAttribute('aria-label', ui.listenLabel);
        }
        button.replaceChildren(speakerIcon(), text);
    }

    function showHearPlaying(button) {
        if (activeHear && activeHear !== button) labelHear(activeHear, false);
        activeHear = button || null;
        if (button) labelHear(button, true);
    }

    function clearHearPlaying() {
        if (activeHear) labelHear(activeHear, false);
        activeHear = null;
    }

    function addBubble(role, text, remember) {
        const bubble = document.createElement('article');
        bubble.className = `bubble ${role === 'user' ? 'user' : 'assistant'}`;
        const label = document.createElement('span');
        label.className = 'who-said';
        label.textContent = role === 'user' ? ui.you : ui.name;
        const body = document.createElement('div');
        body.textContent = text;
        bubble.append(label, body);
        let hear = null;
        if (role !== 'user') {
            hear = document.createElement('button');
            hear.type = 'button';
            hear.className = 'hear';
            labelHear(hear, false);
            hear.addEventListener('click', () => {
                unlockAudio();
                speakReply(text, hear);
            });
            bubble.appendChild(hear);
        }
        messagesEl.appendChild(bubble);
        messagesEl.scrollTop = messagesEl.scrollHeight;
        if (remember) {
            memory.push({ role: role === 'user' ? 'user' : 'assistant', text });
            memory = memory.slice(-8);
            saveMemory();
        }
        return hear;
    }

    function renderTranscript() {
        messagesEl.replaceChildren();
        if (!memory.length) {
            addBubble('assistant', GREETING, false);
            return;
        }
        memory.forEach((turn) => addBubble(turn.role, turn.text, false));
    }

    function showThinking() {
        const bubble = document.createElement('article');
        bubble.className = 'bubble assistant';
        bubble.id = 'thinking';
        const label = document.createElement('span');
        label.className = 'who-said';
        label.textContent = ui.name;
        const dots = document.createElement('div');
        dots.className = 'dots';
        dots.setAttribute('aria-label', ui.thinkingLabel);
        for (let i = 0; i < 3; i += 1) dots.appendChild(document.createElement('span'));
        bubble.append(label, dots);
        messagesEl.appendChild(bubble);
        messagesEl.scrollTop = messagesEl.scrollHeight;
        return bubble;
    }

    function unlockAudio() {
        if (!audioEl.paused && audioEl.currentTime > 0) return;
        audioEl.src = SILENT_WAV;
        const pending = audioEl.play();
        if (pending && pending.catch) pending.catch(() => {});
    }

    function safeError(text) {
        const fallback = ui.fallbackError;
        if (typeof text !== 'string' || text.length === 0 || text.length > 240) return fallback;
        if (/api[_ -]?key|secret|token|bearer|AIza/i.test(text)) return fallback;
        return text;
    }

    async function askShaley(message, history) {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, history, lang }),
        });
        let data = {};
        try { data = await response.json(); } catch (error) { data = {}; }
        if (!response.ok || typeof data.message !== 'string' || !data.message.trim()) {
            throw new Error(safeError(data.error));
        }
        return data.message.trim();
    }

    function scoreVoice(voice) {
        const name = `${voice.name} ${voice.lang}`.toLowerCase();
        if (!name.includes(ui.voiceHint)) return -1;
        let score = 0;
        if (name.includes('natural')) score += 80;
        if (name.includes('neural')) score += 70;
        if (name.includes('premium') || name.includes('enhanced')) score += 50;
        if (voice.localService === false) score += 20;
        if (FEMALE_HINTS.some((hint) => name.includes(hint))) score += 25;
        if (ui.voiceHint === 'en') {
            if (name.includes('google') && name.includes('english')) score += 12;
            const code = voice.lang.toLowerCase();
            if (code.startsWith('en-us') || code.startsWith('en_us')) score += 8;
        } else {
            const code = voice.lang.toLowerCase();
            if (code.startsWith('es-us') || code.startsWith('es_us')) score += 12;
            if (code.startsWith('es-mx') || code.startsWith('es-419')) score += 8;
        }
        return score;
    }

    function pickVoice() {
        const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
        let best = null;
        let bestScore = 0;
        voices.forEach((voice) => {
            const score = scoreVoice(voice);
            if (score > bestScore) {
                best = voice;
                bestScore = score;
            }
        });
        return best;
    }

    function haltVoice() {
        audioEl.onended = null;
        audioEl.pause();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        stopBtn.hidden = true;
        clearHearPlaying();
    }

    function stopSpeaking() {
        turnId += 1;
        speechToken += 1;
        haltVoice();
        busy = false;
        sendBtn.disabled = false;
        if (!listening) setStatus(ui.ready, 'ready');
    }

    function playWav(b64, token) {
        const bytes = Uint8Array.from(atob(b64), (char) => char.charCodeAt(0));
        const blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        currentUrl = blobUrl;
        audioEl.src = blobUrl;
        audioEl.onended = () => {
            if (token !== speechToken) return;
            stopBtn.hidden = true;
            clearHearPlaying();
            if (!listening) setStatus(ui.ready, 'ready');
        };
        return audioEl.play();
    }

    function speakWithBrowser(text, token) {
        if (!window.speechSynthesis) {
            showNote(ui.noVoice);
            setStatus(ui.ready, 'ready');
            stopBtn.hidden = true;
            clearHearPlaying();
            return;
        }
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = pickVoice();
        if (voice) utterance.voice = voice;
        utterance.lang = ui.speechLang;
        utterance.rate = 0.96;
        utterance.onend = () => {
            if (token !== speechToken) return;
            stopBtn.hidden = true;
            clearHearPlaying();
            if (!listening) setStatus(ui.ready, 'ready');
        };
        utterance.onerror = () => {
            if (token !== speechToken) return;
            showNote(ui.noVoice);
            stopBtn.hidden = true;
            clearHearPlaying();
            setStatus(ui.ready, 'ready');
        };
        window.speechSynthesis.speak(utterance);
    }

    async function speakReply(text, hearBtn) {
        const token = ++speechToken;
        haltVoice();
        showHearPlaying(hearBtn);
        setStatus(ui.speaking, 'speaking');
        stopBtn.hidden = false;
        try {
            const response = await fetch('/api/speak', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, lang }),
                signal: AbortSignal.timeout(9000),
            });
            if (token !== speechToken) return;
            if (response.ok) {
                const data = await response.json();
                if (token !== speechToken) return;
                if (typeof data.audio === 'string' && data.audio.length > 32 && data.audio.length < 4000000) {
                    await playWav(data.audio, token);
                    return;
                }
            }
        } catch (error) {
            // The phone or computer voice below is the backup.
        }
        if (token !== speechToken) return;
        speakWithBrowser(text, token);
    }

    async function submitMessage(raw) {
        const message = String(raw || '').trim();
        if (!message || busy) return;
        const gen = ++turnId;
        unlockAudio();
        stopListening();
        haltVoice();
        busy = true;
        sendBtn.disabled = true;
        const history = memory.slice(-8).map((turn) => ({ role: turn.role, text: turn.text }));
        addBubble('user', message, true);
        textInput.value = '';
        setStatus(ui.thinking, 'thinking');
        const thinking = showThinking();
        try {
            const reply = await askShaley(message, history);
            if (gen !== turnId) return;
            thinking.remove();
            const hear = addBubble('assistant', reply, true);
            if (autoVoice.checked) await speakReply(reply, hear);
            else if (!listening) setStatus(ui.ready, 'ready');
        } catch (error) {
            if (gen !== turnId) return;
            thinking.remove();
            showNote(safeError(error && error.message));
            setStatus(ui.ready, 'ready');
        } finally {
            thinking.remove();
            if (gen === turnId) {
                busy = false;
                sendBtn.disabled = false;
            }
        }
    }

    function setupRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return null;
        const engine = new SpeechRecognition();
        engine.continuous = false;
        engine.interimResults = false;
        engine.lang = ui.speechLang;
        engine.onstart = () => setStatus(ui.listening, 'listening');
        engine.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            stopListening();
            submitMessage(transcript);
        };
        engine.onerror = (event) => {
            if (event.error === 'aborted' || event.error === 'no-speech') {
                stopListening();
                return;
            }
            showNote(ui.micMiss);
            stopListening();
        };
        engine.onend = () => {
            if (!listening) return;
            try { engine.start(); } catch (error) { stopListening(); }
        };
        return engine;
    }

    function stopListening() {
        listening = false;
        micBtn.classList.remove('listening');
        micBtn.setAttribute('aria-label', ui.startListening);
        if (recognition) {
            try { recognition.stop(); } catch (error) { /* already stopped */ }
        }
        if (!busy && stopBtn.hidden) setStatus(ui.ready, 'ready');
    }

    function startListening() {
        if (!recognition) recognition = setupRecognition();
        if (!recognition) {
            showNote(ui.noMic);
            return;
        }
        unlockAudio();
        stopSpeaking();
        try {
            listening = true;
            recognition.start();
            micBtn.classList.add('listening');
            micBtn.setAttribute('aria-label', ui.stopListening);
        } catch (error) {
            listening = false;
            showNote(ui.micFail);
        }
    }

    micBtn.addEventListener('click', () => {
        if (listening) stopListening();
        else startListening();
    });

    document.getElementById('composer').addEventListener('submit', (event) => {
        event.preventDefault();
        submitMessage(textInput.value);
    });

    document.querySelectorAll('[data-question]').forEach((button) => {
        button.addEventListener('click', () => submitMessage(button.getAttribute('data-question')));
    });

    stopBtn.addEventListener('click', stopSpeaking);

    document.getElementById('freshBtn').addEventListener('click', () => {
        stopListening();
        stopSpeaking();
        memory = [];
        saveMemory();
        renderTranscript();
        setStatus(ui.ready, 'ready');
    });

    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {};
    }

    renderTranscript();

    const linkedQuestions = LINKED[lang];
    const asked = linkedQuestions[new URLSearchParams(window.location.search).get('ask')];
    if (asked) {
        history.replaceState(null, '', window.location.pathname);
        submitMessage(asked);
    }
})();
