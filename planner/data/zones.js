// Seedbook climate zones, frost-date defaults, and offline US ZIP-prefix estimator.
// Values are representative averages; users should adjust last/first frost dates for local microclimates.

window.SEEDBOOK_ZONES = {
  '3a': { label: 'Zone 3a (-40 to -35°F)', lastFrost: '05-25', firstFrost: '09-10', band: 'cold', frostFree: false, summerTemp: 'Cool/short summer' },
  '3b': { label: 'Zone 3b (-35 to -30°F)', lastFrost: '05-20', firstFrost: '09-15', band: 'cold', frostFree: false, summerTemp: 'Cool/short summer' },
  '4a': { label: 'Zone 4a (-30 to -25°F)', lastFrost: '05-15', firstFrost: '09-22', band: 'cold', frostFree: false, summerTemp: 'Short warm summer' },
  '4b': { label: 'Zone 4b (-25 to -20°F)', lastFrost: '05-10', firstFrost: '09-28', band: 'cold', frostFree: false, summerTemp: 'Short warm summer' },
  '5a': { label: 'Zone 5a (-20 to -15°F)', lastFrost: '05-05', firstFrost: '10-05', band: 'cool', frostFree: false, summerTemp: 'Moderate summer' },
  '5b': { label: 'Zone 5b (-15 to -10°F)', lastFrost: '04-28', firstFrost: '10-12', band: 'cool', frostFree: false, summerTemp: 'Moderate summer' },
  '6a': { label: 'Zone 6a (-10 to -5°F)', lastFrost: '04-22', firstFrost: '10-18', band: 'moderate', frostFree: false, summerTemp: 'Warm summer' },
  '6b': { label: 'Zone 6b (-5 to 0°F)', lastFrost: '04-15', firstFrost: '10-25', band: 'moderate', frostFree: false, summerTemp: 'Warm summer' },
  '7a': { label: 'Zone 7a (0 to 5°F)', lastFrost: '04-08', firstFrost: '11-01', band: 'moderate', frostFree: false, summerTemp: 'Long warm summer' },
  '7b': { label: 'Zone 7b (5 to 10°F)', lastFrost: '04-01', firstFrost: '11-08', band: 'mild', frostFree: false, summerTemp: 'Long hot summer' },
  '8a': { label: 'Zone 8a (10 to 15°F)', lastFrost: '03-22', firstFrost: '11-15', band: 'mild', frostFree: false, summerTemp: 'Hot long summer' },
  '8b': { label: 'Zone 8b (15 to 20°F)', lastFrost: '03-10', firstFrost: '11-24', band: 'warm', frostFree: false, summerTemp: 'Very warm / mild winter' },
  '9a': { label: 'Zone 9a (20 to 25°F)', lastFrost: '02-22', firstFrost: '12-05', band: 'warm', frostFree: false, summerTemp: 'Long hot season' },
  '9b': { label: 'Zone 9b (25 to 30°F)', lastFrost: '02-08', firstFrost: '12-18', band: 'warm', frostFree: false, summerTemp: 'Subtropical-leaning' },
  '10a': { label: 'Zone 10a (30 to 35°F)', lastFrost: '01-20', firstFrost: '12-31', band: 'frostfree', frostFree: true, summerTemp: 'Near frost-free' },
  '10b': { label: 'Zone 10b (35 to 40°F)', lastFrost: '01-01', firstFrost: '12-31', band: 'frostfree', frostFree: true, summerTemp: 'Frost-free year-round' },
  '11a': { label: 'Zone 11a (40 to 45°F)', lastFrost: '01-01', firstFrost: '12-31', band: 'frostfree', frostFree: true, summerTemp: 'Tropical / frost-free' }
};

// Lightweight offline 3-digit US ZIP prefix heuristic (approximate regional climate band).
// Always paired with editable exact frost dates in the UI.
window.estimateZoneFromZip = function estimateZoneFromZip(zipRaw) {
  const digits = String(zipRaw || '').replace(/\D/g, '');
  if (digits.length < 3) return null;
  const zip5 = digits.slice(0, 5);
  const ocalaZip = zip5.length === 5 && Number(zip5) >= 34470 && Number(zip5) <= 34483;
  if (ocalaZip) {
    return {
      zone: '9a',
      region: 'Ocala, FL',
      lastFrost: '02-25',
      firstFrost: '12-12',
      frostFree: false,
      band: 'warm'
    };
  }
  const p = parseInt(digits.slice(0, 3), 10);

  let zone = '6b';
  let region = 'US Temperate';

  if (p >= 1 && p <= 27) { zone = '6b'; region = 'New England (coastal/southern)'; }
  else if (p >= 28 && p <= 29) { zone = '6b'; region = 'Rhode Island'; }
  else if (p >= 30 && p <= 38) { zone = '5b'; region = 'New Hampshire'; }
  else if (p >= 39 && p <= 49) { zone = '5a'; region = 'Maine'; }
  else if (p >= 50 && p <= 59) { zone = '4b'; region = 'Vermont'; }
  else if (p >= 60 && p <= 69) { zone = '6b'; region = 'Connecticut'; }
  else if (p >= 70 && p <= 89) { zone = '7a'; region = 'New Jersey'; }
  else if (p >= 100 && p <= 119) { zone = '7b'; region = 'New York Metro / Long Island'; }
  else if (p >= 120 && p <= 149) { zone = '5b'; region = 'Upstate New York'; }
  else if (p >= 150 && p <= 196) { zone = '6b'; region = 'Pennsylvania'; }
  else if (p >= 197 && p <= 199) { zone = '7a'; region = 'Delaware'; }
  else if (p >= 200 && p <= 219) { zone = '7a'; region = 'DC / Maryland'; }
  else if (p >= 220 && p <= 246) { zone = '7a'; region = 'Virginia'; }
  else if (p >= 247 && p <= 268) { zone = '6a'; region = 'West Virginia'; }
  else if (p >= 270 && p <= 289) { zone = '7b'; region = 'North Carolina'; }
  else if (p >= 290 && p <= 299) { zone = '8a'; region = 'South Carolina'; }
  else if (p >= 300 && p <= 319) { zone = '8a'; region = 'Georgia'; }
  else if (p >= 320 && p <= 329) { zone = '9a'; region = 'North / Central Florida'; }
  else if (p >= 330 && p <= 339) { zone = '10a'; region = 'South Florida'; }
  else if (p >= 341 && p <= 349) { zone = '9b'; region = 'Florida Gulf / Central'; }
  else if (p >= 350 && p <= 369) { zone = '8a'; region = 'Alabama'; }
  else if (p >= 370 && p <= 385) { zone = '7a'; region = 'Tennessee'; }
  else if (p >= 386 && p <= 397) { zone = '8a'; region = 'Mississippi'; }
  else if (p >= 400 && p <= 427) { zone = '6b'; region = 'Kentucky'; }
  else if (p >= 430 && p <= 459) { zone = '6a'; region = 'Ohio'; }
  else if (p >= 460 && p <= 479) { zone = '6a'; region = 'Indiana'; }
  else if (p >= 480 && p <= 499) { zone = '5b'; region = 'Michigan'; }
  else if (p >= 500 && p <= 528) { zone = '5a'; region = 'Iowa'; }
  else if (p >= 530 && p <= 549) { zone = '5a'; region = 'Wisconsin'; }
  else if (p >= 550 && p <= 567) { zone = '4b'; region = 'Minnesota'; }
  else if (p >= 570 && p <= 577) { zone = '4b'; region = 'South Dakota'; }
  else if (p >= 580 && p <= 588) { zone = '4a'; region = 'North Dakota'; }
  else if (p >= 590 && p <= 599) { zone = '4b'; region = 'Montana'; }
  else if (p >= 600 && p <= 629) { zone = '5b'; region = 'Illinois'; }
  else if (p >= 630 && p <= 658) { zone = '6b'; region = 'Missouri'; }
  else if (p >= 660 && p <= 679) { zone = '6a'; region = 'Kansas'; }
  else if (p >= 680 && p <= 693) { zone = '5b'; region = 'Nebraska'; }
  else if (p >= 700 && p <= 714) { zone = '9a'; region = 'Louisiana'; }
  else if (p >= 716 && p <= 729) { zone = '7b'; region = 'Arkansas'; }
  else if (p >= 730 && p <= 749) { zone = '7a'; region = 'Oklahoma'; }
  else if (p >= 750 && p <= 779) { zone = '8b'; region = 'Texas (North/Central)'; }
  else if (p >= 780 && p <= 799) { zone = '9a'; region = 'Texas (South/West)'; }
  else if (p >= 800 && p <= 816) { zone = '5b'; region = 'Colorado'; }
  else if (p >= 820 && p <= 831) { zone = '4b'; region = 'Wyoming'; }
  else if (p >= 832 && p <= 838) { zone = '5b'; region = 'Idaho'; }
  else if (p >= 840 && p <= 847) { zone = '6b'; region = 'Utah'; }
  else if (p >= 850 && p <= 859) { zone = '9b'; region = 'Arizona (Phoenix/Low Desert)'; }
  else if (p >= 860 && p <= 865) { zone = '7a'; region = 'Northern Arizona'; }
  else if (p >= 870 && p <= 884) { zone = '7a'; region = 'New Mexico'; }
  else if (p >= 889 && p <= 891) { zone = '9a'; region = 'Southern Nevada'; }
  else if (p >= 893 && p <= 898) { zone = '6a'; region = 'Northern Nevada'; }
  else if (p >= 900 && p <= 928) { zone = '10a'; region = 'Southern California'; }
  else if (p >= 930 && p <= 939) { zone = '9b'; region = 'Central Coast California'; }
  else if (p >= 940 && p <= 954) { zone = '9b'; region = 'Bay Area / NorCal'; }
  else if (p >= 955 && p <= 961) { zone = '8b'; region = 'Northern California'; }
  else if (p >= 967 && p <= 968) { zone = '11a'; region = 'Hawaii'; }
  else if (p >= 970 && p <= 974) { zone = '8b'; region = 'Western Oregon'; }
  else if (p >= 975 && p <= 979) { zone = '7a'; region = 'Southern/Eastern Oregon'; }
  else if (p >= 980 && p <= 985) { zone = '8b'; region = 'Western Washington'; }
  else if (p >= 986 && p <= 994) { zone = '6b'; region = 'Eastern Washington'; }
  else if (p >= 995 && p <= 999) { zone = '4a'; region = 'Alaska'; }

  const profile = window.SEEDBOOK_ZONES[zone];
  return {
    zone,
    region,
    lastFrost: profile.lastFrost,
    firstFrost: profile.firstFrost,
    frostFree: profile.frostFree,
    band: profile.band
  };
};

// Seed viability longevity in years by plant id / category
window.SEEDBOOK_LONGEVITY = {
  onion: 1, parsnip: 1, leek: 2, corn: 2, pepper: 2, jalapeño: 2, spinach: 2, cilantro: 2,
  bean: 3, pea: 3, carrot: 3, beet: 4, broccoli: 4, cabbage: 4, cauliflower: 4,
  cucumber: 5, squash: 5, zucchini: 5, pumpkin: 5, tomato: 4, lettuce: 4,
  radish: 4, kale: 4, chard: 4, basil: 4, marigold: 3, zinnia: 4, sunflower: 3,
  rosemary: 2, default: 3
};
