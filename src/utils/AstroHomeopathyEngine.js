import { RASIS, getBVRamanFunctionalDignity } from './ephemerisEngine.js';

// ============================================================================
// 🌿 1. SCHUESSLER'S 12 BIOCHEMIC TISSUE SALTS MAPPED TO ZODIAC SIGNS
// ============================================================================
export const SCHUESSLER_CELL_SALTS = {
  0: { 
    sign: "Aries (मेष)", 
    salt: "Ferrum Phosphoricum (Ferrum Phos)", 
    potency: "6X", 
    system: "Blood, oxygen carrier, acute inflammation, first stage of any infection",
    deficiency: "Sudden fevers, congestion, flushed face, rapid pulse, iron sluggishness",
    planetAffinity: "Mars"
  },
  1: { 
    sign: "Taurus (वृषभ)", 
    salt: "Natrum Sulphuricum (Nat Sulph)", 
    potency: "6X", 
    system: "Liver, bile secretion, elimination of water, pancreatic fluid balance",
    deficiency: "Water retention, morning diarrhea, biliousness, asthma in humid weather, sluggish liver",
    planetAffinity: "Venus"
  },
  2: { 
    sign: "Gemini (मिथुन)", 
    salt: "Kali Muriaticum (Kali Mur)", 
    potency: "6X", 
    system: "Respiratory, lymphatic glands, white fibrinous exudations, ears & lungs",
    deficiency: "Thick white phlegm, swollen glands, bronchial congestion, earache, coated tongue",
    planetAffinity: "Mercury"
  },
  3: { 
    sign: "Cancer (कर्क)", 
    salt: "Calcarea Phosphorica (Calc Phos)", 
    potency: "6X", 
    system: "Bone matrix, teeth, gastric juices, cellular nutrition & repair",
    deficiency: "Weak digestion, bone fractures, dental decay, growth delays in children, anemia",
    planetAffinity: "Moon"
  },
  4: { 
    sign: "Leo (सिंह)", 
    salt: "Magnesia Phosphorica (Mag Phos)", 
    potency: "6X", 
    system: "Nerves, muscle fibers, motor impulses, cardiac rhythm",
    deficiency: "Spasms, acute shooting pains, cramps relieved by heat, heart palpitations, nervous tension",
    planetAffinity: "Sun"
  },
  5: { 
    sign: "Virgo (कन्या)", 
    salt: "Kali Sulphuricum (Kali Sulph)", 
    potency: "6X", 
    system: "Skin epithelium, mucous membranes, internal respiration, cellular oxygenation",
    deficiency: "Yellow slimy discharges, scaly dandruff, evening chilliness, skin eruptions, late stage catarrh",
    planetAffinity: "Mercury"
  },
  6: { 
    sign: "Libra (तुला)", 
    salt: "Natrum Phosphoricum (Nat Phos)", 
    potency: "6X", 
    system: "Acid-alkaline balance, kidneys, uric acid metabolism, lymphatic fluids",
    deficiency: "Sour belching, hyperacidity, gout, kidney gravel, morning sour taste, creamy tongue coating",
    planetAffinity: "Venus"
  },
  7: { 
    sign: "Scorpio (वृश्चिक)", 
    salt: "Calcarea Sulphurica (Calc Sulph)", 
    potency: "6X", 
    system: "Blood purifier, elimination organs, suppurative tissue healing, reproductive glands",
    deficiency: "Slow-healing boils, chronic purulent sinus drainage, cystic acne, unresolved abscesses",
    planetAffinity: "Mars"
  },
  8: { 
    sign: "Sagittarius (धनु)", 
    salt: "Silicea (Silica)", 
    potency: "6X", 
    system: "Connective tissue, hair, nails, nerves, skin elasticity, cellular grit",
    deficiency: "Chilly temperament, brittle nails, offensive foot sweat, lack of moral/physical stamina, recurrent styes",
    planetAffinity: "Jupiter"
  },
  9: { 
    sign: "Capricorn (मकर)", 
    salt: "Calcarea Fluorica (Calc Fluor)", 
    potency: "6X", 
    system: "Elastic fibers, tooth enamel, vascular walls, joints & periosteum",
    deficiency: "Varicose veins, bone spurs, relaxed ligaments, hemorrhoids, hardening of glands",
    planetAffinity: "Saturn"
  },
  10: { 
    sign: "Aquarius (कुंभ)", 
    salt: "Natrum Muriaticum (Nat Mur)", 
    potency: "6X", 
    system: "Fluid distribution, cellular water balance, blood volume, nervous hydration",
    deficiency: "Extreme dryness of mucous membranes, craving for salt, sun headaches, cold sores, chronic grief",
    planetAffinity: "Saturn"
  },
  11: { 
    sign: "Pisces (मीन)", 
    salt: "Kali Phosphoricum (Kali Phos)", 
    potency: "6X", 
    system: "Brain matter, central nervous system, nerve fluid, cellular vitality",
    deficiency: "Mental exhaustion, anxiety, insomnia from brain strain, neurasthenia, memory fatigue",
    planetAffinity: "Jupiter"
  }
};

// ============================================================================
// 🔮 2. ASTROLOGICAL ILLNESS DIVISION: ACUTE VS CHRONIC & MIASMATIC
// ============================================================================

const RASHI_LORDS_INDEX = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
const RULER_PLANET_NAMES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

const getRasiLord = (rasiIdx) => {
  const lordIdx = RASHI_LORDS_INDEX[rasiIdx];
  return RULER_PLANET_NAMES[lordIdx];
};

const EXALT_SIGNS = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const DEBIL_SIGNS = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };

/**
 * Evaluates the native's chart for Acute vs Chronic illness signatures,
 * Miasmatic loads (Psora, Sycosis, Syphilis, Tubercular), and Schuessler tissue salts.
 */
export function analyzeAstroHomeopathyProfile(planets, lagnaIndex, activeDasa = null) {
  if (!Array.isArray(planets) || planets.length === 0 || isNaN(lagnaIndex)) {
    return null;
  }

  const sun = planets.find(p => p.planet === 'Sun');
  const moon = planets.find(p => p.planet === 'Moon');
  const mars = planets.find(p => p.planet === 'Mars');
  const saturn = planets.find(p => p.planet === 'Saturn');
  const mercury = planets.find(p => p.planet === 'Mercury');
  const jupiter = planets.find(p => p.planet === 'Jupiter');
  const venus = planets.find(p => p.planet === 'Venus');
  const rahu = planets.find(p => p.planet === 'Rahu');
  const ketu = planets.find(p => p.planet === 'Ketu');

  const lagnaRasi = RASIS[lagnaIndex]?.name || "Aries";
  const lagnaLord = getRasiLord(lagnaIndex);

  // Map planet placements and houses
  const planetPlacements = {};
  const planetHouses = {};
  planets.forEach(p => {
    planetPlacements[p.planet] = p;
    planetHouses[p.planet] = ((p.rasiIndex - lagnaIndex + 12) % 12) + 1;
  });

  // Check combustion
  const isCombust = (planetName) => {
    const p = planetPlacements[planetName];
    if (!p || !sun || planetName === 'Sun') return false;
    if (typeof p.isCombust === 'boolean') return p.isCombust;
    if (typeof p.fullDegree === 'number' && typeof sun.fullDegree === 'number') {
      let diff = Math.abs(p.fullDegree - sun.fullDegree) % 360;
      if (diff > 180) diff = 360 - diff;
      return diff < 8.0;
    }
    return false;
  };

  // --------------------------------------------------------------------------
  // A. ACUTE ILLNESS PROFILE (6th House, 6th Lord, Mars/Sun/Mercury/Rahu)
  // --------------------------------------------------------------------------
  const house6RasiIdx = (lagnaIndex + 5) % 12;
  const house6SignName = RASIS[house6RasiIdx]?.name || "Virgo";
  const lordOf6th = getRasiLord(house6RasiIdx);
  const lord6Data = planetPlacements[lordOf6th];
  const lord6House = planetHouses[lordOf6th];

  let acuteScore = 25; // baseline susceptibility
  const acuteFactors = [];

  // Planets sitting in 6th house
  const planetsIn6th = planets.filter(p => planetHouses[p.planet] === 6);
  if (planetsIn6th.length > 0) {
    planetsIn6th.forEach(p => {
      if (['Mars', 'Sun', 'Rahu', 'Ketu'].includes(p.planet)) {
        acuteScore += 20;
        acuteFactors.push(`Fiery/Erratic ${p.planet} in 6th House (Triggers acute fevers, inflammation & sudden attacks)`);
      } else if (p.planet === 'Mercury') {
        acuteScore += 15;
        acuteFactors.push(`Mercury in 6th House (Triggers acute allergic, neural & bronchial spasms)`);
      } else {
        acuteScore += 8;
        acuteFactors.push(`${p.planet} placed in 6th House of Acute Disease`);
      }
    });
  }

  // 6th Lord Dignity
  if (lord6Data) {
    if (lord6Data.rasiIndex === EXALT_SIGNS[lordOf6th]) {
      acuteScore += 18;
      acuteFactors.push(`6th Lord (${lordOf6th}) is Exalted (Disease potential is strong and assertive)`);
    }
    if (isCombust(lordOf6th)) {
      acuteScore += 12;
      acuteFactors.push(`6th Lord (${lordOf6th}) is Combust by Sun (Irritable, inflammatory flares)`);
    }
  }

  // Active Dasha resonance with 6th house
  const currentMahadasha = activeDasa?.mahadasha || '';
  if (currentMahadasha === lordOf6th) {
    acuteScore += 25;
    acuteFactors.push(`Currently in Mahadasha of ${lordOf6th} (6th Lord) - Acute episodes are highly active`);
  } else if (currentMahadasha === 'Mars') {
    acuteScore += 15;
    acuteFactors.push(`Running Mars period (Predisposition to sudden inflammatory or febrile surges)`);
  }

  // Mars aspects on 6th or 1st house
  if (mars) {
    const marsHouse = planetHouses['Mars'];
    const diffToLagna = (1 - marsHouse + 12) % 12;
    const diffTo6th = (6 - marsHouse + 12) % 12;
    if ([0, 3, 6, 7].includes(diffToLagna) || [0, 3, 6, 7].includes(diffTo6th)) {
      acuteScore += 10;
      acuteFactors.push(`Mars aspects/occupies critical vitality houses (Rapid acute symptomatology)`);
    }
  }

  acuteScore = Math.max(15, Math.min(95, acuteScore));

  // --------------------------------------------------------------------------
  // B. CHRONIC & CONSTITUTIONAL PROFILE (8th & 12th Houses, Saturn, Lagna Lord)
  // --------------------------------------------------------------------------
  const house8RasiIdx = (lagnaIndex + 7) % 12;
  const house8SignName = RASIS[house8RasiIdx]?.name || "Scorpio";
  const lordOf8th = getRasiLord(house8RasiIdx);
  const lord8Data = planetPlacements[lordOf8th];

  const house12RasiIdx = (lagnaIndex + 11) % 12;
  const house12SignName = RASIS[house12RasiIdx]?.name || "Pisces";
  const lordOf12th = getRasiLord(house12RasiIdx);

  let chronicScore = 25;
  const chronicFactors = [];

  // Planets sitting in 8th house
  const planetsIn8th = planets.filter(p => planetHouses[p.planet] === 8);
  if (planetsIn8th.length > 0) {
    planetsIn8th.forEach(p => {
      chronicScore += 16;
      chronicFactors.push(`${p.planet} in 8th House (Deep-seated, lingering, or hidden chronic tendency)`);
    });
  }

  // Planets sitting in 12th house
  const planetsIn12th = planets.filter(p => planetHouses[p.planet] === 12);
  if (planetsIn12th.length > 0) {
    chronicFactors.push(`${planetsIn12th.map(p => p.planet).join(', ')} in 12th House (Depletion of vitality, long recovery cycles)`);
    chronicScore += 12;
  }

  // Saturn placement & aspects (Ayushkaraka & King of Chronic Illness)
  if (saturn) {
    const satHouse = planetHouses['Saturn'];
    if ([1, 6, 8, 12].includes(satHouse)) {
      chronicScore += 22;
      chronicFactors.push(`Saturn placed in ${satHouse}th House (Slow, rheumatic, cold, degenerative chronic axis)`);
    }
    if (saturn.rasiIndex === DEBIL_SIGNS['Saturn']) {
      chronicScore += 15;
      chronicFactors.push(`Saturn Debilitated in Aries (Chronic bone, joint, or nerve stiffness)`);
    }
  }

  // Lagna Lord strength (vitality foundation)
  const lagnaLordData = planetPlacements[lagnaLord];
  if (lagnaLordData) {
    if (lagnaLordData.rasiIndex === DEBIL_SIGNS[lagnaLord]) {
      chronicScore += 20;
      chronicFactors.push(`Ascendant Lord (${lagnaLord}) Debilitated (Weak baseline constitutional resistance)`);
    } else if (isCombust(lagnaLord)) {
      chronicScore += 14;
      chronicFactors.push(`Ascendant Lord (${lagnaLord}) Combust (Low constitutional stamina/vital reserve)`);
    } else if ([6, 8, 12].includes(planetHouses[lagnaLord])) {
      chronicScore += 15;
      chronicFactors.push(`Ascendant Lord in Dusthana House (${planetHouses[lagnaLord]}th)`);
    }
  }

  if (currentMahadasha === lordOf8th || currentMahadasha === 'Saturn') {
    chronicScore += 20;
    chronicFactors.push(`Currently in Mahadasha of ${currentMahadasha} - Deep constitutional clearing required`);
  }

  chronicScore = Math.max(15, Math.min(95, chronicScore));

  // --------------------------------------------------------------------------
  // C. MIASMATIC TENDENCY ANALYSIS (Psora, Sycosis, Syphilis, Tubercular)
  // --------------------------------------------------------------------------
  let psoraWeight = 30; // base of all chronic disease
  let sycosisWeight = 10;
  let syphilisWeight = 10;
  let tubercularWeight = 10;

  // Air & Mercury/Moon -> Psora (Functional, hypersensitive, skin itch, anxiety)
  const airSigns = [2, 6, 10]; // Gemini, Libra, Aquarius
  if (airSigns.includes(lagnaIndex)) psoraWeight += 15;
  if (mercury && airSigns.includes(mercury.rasiIndex)) psoraWeight += 12;
  if (moon && [2, 5, 8].includes(moon.rasiIndex)) psoraWeight += 10;

  // Water & Venus/Jupiter -> Sycosis (Proliferative, overgrowths, catarrh, pelvics)
  const waterSigns = [3, 7, 11]; // Cancer, Scorpio, Pisces
  if (waterSigns.includes(lagnaIndex)) sycosisWeight += 15;
  if (venus && [1, 6, 7].includes(venus.rasiIndex)) sycosisWeight += 15;
  if (jupiter && [6, 8, 12].includes(planetHouses['Jupiter'])) sycosisWeight += 12;

  // Fire/Mars/Saturn/Rahu -> Syphilis (Destructive, bone decay, necrosis, night pains)
  if (saturn && mars) {
    const diff = Math.abs(planetHouses['Saturn'] - planetHouses['Mars']);
    if (diff === 0 || diff === 6) syphilisWeight += 18; // Conjunction or mutual opposition
  }
  if (rahu && [1, 6, 8].includes(planetHouses['Rahu'])) syphilisWeight += 12;
  if (mars && mars.rasiIndex === DEBIL_SIGNS['Mars']) syphilisWeight += 10;

  // Gemini/Sagittarius/Rahu-Mercury -> Tubercular (Chest, rapid changes, emaciation)
  if ([2, 8].includes(lagnaIndex)) tubercularWeight += 15;
  if (mercury && rahu && mercury.rasiIndex === rahu.rasiIndex) tubercularWeight += 15;
  if (planetHouses['Sun'] === 6 || planetHouses['Mars'] === 6) tubercularWeight += 10;

  const totalMiasm = psoraWeight + sycosisWeight + syphilisWeight + tubercularWeight;
  const miasms = {
    psora: Math.round((psoraWeight / totalMiasm) * 100),
    sycosis: Math.round((sycosisWeight / totalMiasm) * 100),
    syphilis: Math.round((syphilisWeight / totalMiasm) * 100),
    tubercular: Math.round((tubercularWeight / totalMiasm) * 100)
  };

  const dominantMiasm = Object.keys(miasms).reduce((a, b) => miasms[a] > miasms[b] ? a : b);

  // --------------------------------------------------------------------------
  // D. SCHUESSLER CELL SALT ASSIGNMENTS
  // --------------------------------------------------------------------------
  const primarySalt = SCHUESSLER_CELL_SALTS[lagnaIndex] || SCHUESSLER_CELL_SALTS[0];
  const moonRasiIdx = moon?.rasiIndex ?? lagnaIndex;
  const secondarySalt = SCHUESSLER_CELL_SALTS[moonRasiIdx] || SCHUESSLER_CELL_SALTS[1];
  const acuteSalt = SCHUESSLER_CELL_SALTS[house6RasiIdx] || SCHUESSLER_CELL_SALTS[0];
  const chronicSalt = SCHUESSLER_CELL_SALTS[house8RasiIdx] || SCHUESSLER_CELL_SALTS[9];

  // --------------------------------------------------------------------------
  // E. CONSTITUTIONAL HOMEOPATHIC ARCHETYPE AFFINITIES
  // --------------------------------------------------------------------------
  const constitutionalArchetypes = [
    { planet: 'Sun', remedy: 'Aurum Metallicum / Natrum Muriaticum', element: 'Fire', trait: 'Dignified, deep depression or high vitality, cardiovascular/bone focus' },
    { planet: 'Moon', remedy: 'Pulsatilla / Calcarea Carbonica', element: 'Water', trait: 'Sensitive, emotional, fluid imbalances, lymphatic sluggishness' },
    { planet: 'Mars', remedy: 'Nux Vomica / Belladonna', element: 'Fire', trait: 'Intense, driven, irritable, sudden fevers, acute gastro-spasms' },
    { planet: 'Mercury', remedy: 'Mercurius Solubilis / Argentum Nitricum', element: 'Air', trait: 'Restless mind, rapid speech, tremors, mucous membrane sensitivity' },
    { planet: 'Jupiter', remedy: 'Lycopodium Clavatum / Chelidonium', element: 'Ether', trait: 'Bloating, 4-8 PM aggravation, liver sluggishness, intellectual drive' },
    { planet: 'Venus', remedy: 'Pulsatilla / Sepia Succus', element: 'Water/Earth', trait: 'Hormonal stasis, pelvic stagnation, thirstless or craving sweets' },
    { planet: 'Saturn', remedy: 'Silicea / Sepia / Plumbum', element: 'Earth', trait: 'Chilly, bone/joint stiffness, chronic constipation, deep melancholy' }
  ];

  const primaryArchetype = constitutionalArchetypes.find(a => a.planet === lagnaLord) || constitutionalArchetypes[0];

  return {
    lagnaIndex,
    lagnaRasi,
    lagnaLord,
    moonRasi: RASIS[moonRasiIdx]?.name || "Aries",
    sunRasi: RASIS[sun?.rasiIndex ?? 0]?.name || "Aries",

    // Acute data
    acuteScore,
    house6SignName,
    lordOf6th,
    planetsIn6th: planetsIn6th.map(p => p.planet),
    acuteFactors,

    // Chronic data
    chronicScore,
    house8SignName,
    lordOf8th,
    house12SignName,
    lordOf12th,
    planetsIn8th: planetsIn8th.map(p => p.planet),
    chronicFactors,

    // Miasms
    miasms,
    dominantMiasm,

    // Schuessler cell salts
    primarySalt,
    secondarySalt,
    acuteSalt,
    chronicSalt,

    // Constitutional
    primaryArchetype
  };
}

// ============================================================================
// 📋 3. REPERTORY QUESTIONNAIRE REPOSITORY (ACUTE & CHRONIC / CONSTITUTIONAL)
// ============================================================================

export const ACUTE_QUESTIONNAIRE = [
  {
    id: "acute_domain",
    title: "1. Primary Acute Complaint",
    subtitle: "What is the immediate disturbance you are seeking relief for?",
    options: [
      { id: "fever_inflam", label: "Sudden High Fever / Flushed Inflammation", sub: "Throbbing heat, red face, acute chill, rapid pulse", remedies: ["Aconite", "Belladonna", "Ferrum Phos"] },
      { id: "coryza_chest", label: "Acute Cold, Cough, or Sore Throat", sub: "Sneezing, raw burning throat, runny nose, or dry barking cough", remedies: ["Allium Cepa", "Bryonia", "Hepar Sulph", "Drosera"] },
      { id: "gastric_colic", label: "Acute Stomach Upset, Colic, or Diarrhea", sub: "Violent abdominal cramps, vomiting, sour acid, or food poisoning", remedies: ["Nux Vomica", "Arsenicum Album", "Colocynthis", "Chamomilla"] },
      { id: "headache_pain", label: "Acute Violent Headache / Neuralgia", sub: "Bursting temple pain, eye pressure, stabbing nerve pain", remedies: ["Belladonna", "Bryonia", "Gelsemium", "Spigelia"] },
      { id: "trauma_injury", label: "Physical Trauma, Sprain, or Bruising", sub: "Fall, blow, muscle soreness, twisted joint, bruised soreness", remedies: ["Arnica Montana", "Rhus Tox", "Bryonia", "Ruta"] },
      { id: "panic_shock", label: "Acute Anxiety, Panic Attack, or Shock", sub: "Terrified agitation, racing heart, fear of death, after sudden fright", remedies: ["Aconite", "Ignatia", "Gelsemium", "Argentum Nitricum"] }
    ]
  },
  {
    id: "acute_onset",
    title: "2. Pace & Onset of Symptoms",
    subtitle: "How quickly did this condition develop?",
    options: [
      { id: "sudden_violent", label: "Sudden, Stormy & Violent (Minutes to Hours)", sub: "Hit like a sudden lightning bolt, intense from the very start", remedies: ["Aconite", "Belladonna", "Ferrum Phos"] },
      { id: "gradual_slow", label: "Slow, Creeping & Progressive (Over 2-3 Days)", sub: "Started with slight fatigue or dull heaviness, steadily worsening", remedies: ["Bryonia", "Gelsemium", "Ferrum Phos"] },
      { id: "erratic_shifting", label: "Erratic, Wandering & Shifting Rapidly", sub: "Pains change location quickly; one moment hot, next moment cold", remedies: ["Pulsatilla", "Kali Bich", "Chamomilla"] }
    ]
  },
  {
    id: "acute_causation",
    title: "3. Exciting Cause / Aetiology",
    subtitle: "What triggered or preceded the symptoms?",
    options: [
      { id: "cold_dry_wind", label: "Exposure to Cold Dry Wind or Air Conditioning", sub: "Chilled in icy draft, open car window, dry winter wind", remedies: ["Aconite", "Hepar Sulph", "Bryonia"] },
      { id: "wet_damp", label: "Getting Wet in Rain or Damp Weather", sub: "Caught in rainstorm, wet feet, humid cold weather", remedies: ["Rhus Tox", "Dulcamara", "Nat Sulph"] },
      { id: "diet_excess", label: "Dietary Indiscretion, Rich Foods, or Alcohol", sub: "Overeating, spicy rich restaurant food, alcohol, junk food", remedies: ["Nux Vomica", "Pulsatilla", "Carbo Veg"] },
      { id: "emotional_fright", label: "Sudden Fright, Anger, Grief, or Mental Shock", sub: "Heated argument, bad news, sudden terror or dread", remedies: ["Aconite", "Ignatia", "Chamomilla", "Colocynthis"] },
      { id: "physical_exertion", label: "Severe Physical Overexertion or Lifting", sub: "Heavy gym workout, strenuous manual labor, strain", remedies: ["Arnica", "Rhus Tox", "Bryonia"] },
      { id: "unknown_seasonal", label: "Seasonal Transition / Sudden Viral Weather Shift", sub: "No specific trigger; seasonal change in atmospheric temperature", remedies: ["Ferrum Phos", "Gelsemium", "Eupatorium"] }
    ]
  },
  {
    id: "acute_thermals_thirst",
    title: "4. Thermal State & Thirst Modality",
    subtitle: "How does your body temperature and thirst feel right now?",
    options: [
      { id: "chilly_unquenchable", label: "Chilly with Burning Thirst (Large Gulps of Cold Water)", sub: "Feels freezing chills, yet craves large amounts of cold water", remedies: ["Bryonia", "Aconite"] },
      { id: "hot_thirstless", label: "Burning Hot Fever with Little or No Thirst", sub: "Skin radiates heat, dry throat, but has zero desire to drink", remedies: ["Belladonna", "Apis Mellifica", "Gelsemium"] },
      { id: "chilly_small_sips", label: "Intense Chilliness with Thirst for Frequent Small Sips", sub: "Wants warm drinks, sips frequently, cannot tolerate cold air", remedies: ["Arsenicum Album", "China"] },
      { id: "mild_thirstless", label: "Mild State with Complete Absence of Thirst", sub: "Dry mouth but absolutely no thirst; craves cool fresh air", remedies: ["Pulsatilla", "Antimonium Tart"] }
    ]
  },
  {
    id: "acute_modalities",
    title: "5. Modalities: What Makes the Pain Better or Worse?",
    subtitle: "Notice how motion, temperature, and touch modify the discomfort:",
    options: [
      { id: "worse_motion_better_rest", label: "Worse from ANY Motion; Better from Absolute Rest & Pressure", sub: "Even moving eyes hurts; wants to hold painful spot tight and stay motionless", remedies: ["Bryonia", "Belladonna"] },
      { id: "worse_rest_better_motion", label: "Worse at Rest; Better from Continued Gentle Motion", sub: "Stiff on first moving, but feels much better once limbered up and walking", remedies: ["Rhus Tox", "Ruta"] },
      { id: "better_heat_pressure", label: "Better from Warmth, Hot Compresses & Bending Double", sub: "Heat gives immediate relief; pressure or curling up eases cramps", remedies: ["Magnesia Phos", "Colocynthis", "Arsenicum Album"] },
      { id: "better_cold_open_air", label: "Better from Cold Applications, Fan & Open Fresh Breeze", sub: "Suffocated in warm room; needs open windows and cold packs", remedies: ["Apis Mellifica", "Pulsatilla", "Ledum"] }
    ]
  },
  {
    id: "acute_mental",
    title: "6. Acute Mental & Emotional State",
    subtitle: "How is your mood and mental disposition reacting to the illness?",
    options: [
      { id: "anguish_restless", label: "Extreme Anguish, Restless Agitation & Fear of Death", sub: "Cannot sit still, tosses in bed, terrified that something terrible will happen", remedies: ["Aconite", "Arsenicum Album"] },
      { id: "irritable_leave_alone", label: "Highly Irritable, Snappy & Wants to be Left Completely Alone", sub: "Short-tempered, bothered by sounds and questions, furious at interruptions", remedies: ["Nux Vomica", "Bryonia", "Chamomilla"] },
      { id: "weepy_consolation", label: "Mild, Weepy, Needy & Comforted by Sympathy", sub: "Cries easily, wants to be held or consoled, soft and gentle distress", remedies: ["Pulsatilla"] },
      { id: "drowsy_apathetic", label: "Heavy, Drowsy, Sluggish & Brain-Fogged", sub: "Heavy droopy eyelids, muscular dullness, just wants to sleep", remedies: ["Gelsemium", "Opium"] }
    ]
  }
];

export const CHRONIC_QUESTIONNAIRE = [
  {
    id: "chronic_system",
    title: "1. Primary Chronic System / Diagnosis",
    subtitle: "Which deep-seated or recurring health challenge are we addressing?",
    options: [
      { id: "digestive_gerd", label: "Digestive: Chronic Acidity, GERD, IBS, Bloating or Constipation", sub: "Sluggish bile, recurring gas, food intolerances, bowel irregularity", remedies: ["Lycopodium", "Nux Vomica", "Calc Carb", "Nat Phos"] },
      { id: "respiratory_allergy", label: "Respiratory: Chronic Asthma, Sinusitis, Dust Allergies", sub: "Recurrent bronchitis, nasal polyps, seasonal wheezing, catarrhal chest", remedies: ["Arsenicum Album", "Nat Sulph", "Kali Bich", "Silicea"] },
      { id: "joints_spine", label: "Musculoskeletal: Chronic Arthritis, Sciatica, Cervical Spondylosis", sub: "Stiff morning joints, weather-sensitive aches, bone spurs, lower back", remedies: ["Rhus Tox", "Calc Fluor", "Causticum", "Sepia"] },
      { id: "skin_eruptions", label: "Dermatological: Chronic Eczema, Psoriasis, Urticaria, Acne", sub: "Dry scaly patches, intense itching worse at night, cystic eruptions", remedies: ["Sulphur", "Graphites", "Psorinum", "Silicea"] },
      { id: "hormonal_pelvic", label: "Endocrine & Hormonal: Thyroid, PCOS, Irregular Menses, Fatigue", sub: "Weight shifts, sluggish metabolism, mood swings, hot flashes", remedies: ["Sepia", "Pulsatilla", "Calc Carb", "Nat Mur"] },
      { id: "mental_anxiety", label: "Neuro-Psychiatric: Chronic Anxiety, Insomnia, Burnout, Migraines", sub: "Persistent overthinking, sleeplessness, grief, intellectual exhaustion", remedies: ["Natrum Mur", "Kali Phos", "Arsenicum", "Ignatia"] }
    ]
  },
  {
    id: "chronic_thermals",
    title: "2. Thermal Constitutional Reaction",
    subtitle: "In general, are you predominantly a Chilly or Warm-blooded person?",
    options: [
      { id: "intensely_chilly", label: "Intensely Chilly (Craves Heat, Shivers Easily, Cold Extremities)", sub: "Wear extra sweaters, cold feet in bed, sensitive to air conditioning and drafts", remedies: ["Calc Carb", "Silicea", "Arsenicum Album", "Sepia", "Nux Vomica"] },
      { id: "warm_blooded", label: "Warm-Blooded (Overheats Easily, Wants Windows Open)", sub: "Kicks blankets off feet at night, suffocated in stuffy rooms, loves cool air", remedies: ["Sulphur", "Pulsatilla", "Lachesis", "Natrum Mur"] },
      { id: "mixed_sensitive", label: "Mixed / Sensitive to Both Extremes (Heat & Cold)", sub: "Easily chilled by drafts, yet cannot tolerate direct sun or stuffy rooms", remedies: ["Mercury", "Natrum Carb", "Sepia"] }
    ]
  },
  {
    id: "chronic_cravings",
    title: "3. Food Cravings & Aversions",
    subtitle: "What are your strongest natural cravings or food intolerances?",
    options: [
      { id: "crave_sweets_warm", label: "Strong Craving for Sweets & Warm Drinks / Warm Food", sub: "Loves pastries, chocolates, warm teas; aggravated by cold foods", remedies: ["Lycopodium", "Sulphur", "Argentum Nitricum"] },
      { id: "crave_salt_cold", label: "Craves Salt, Pickles & Ice-Cold Water", sub: "Adds salt to food, craves savory snacks, thirsty for large cold drinks", remedies: ["Natrum Mur", "Phosphorus", "Causticum"] },
      { id: "crave_fat_or_intolerant", label: "Craves Rich Butter/Fats OR Violent Intolerance to Fatty Foods", sub: "Cannot digest fatty foods, pastries trigger nausea; or craves bacon/butter", remedies: ["Pulsatilla", "Carbo Veg", "Calc Carb"] },
      { id: "crave_spicy_stimulants", label: "Craves Spices, Coffee, Alcohol & Strong Condiments", sub: "Needs stimulants to keep going; loves pungent, fiery dishes", remedies: ["Nux Vomica", "Sulphur", "Capsicum"] },
      { id: "crave_icecream_soda", label: "Craves Cold Ice Cream, Juicy Fruits & Refreshing Sips", sub: "Loves cold refreshing treats, sour fruits, thirst for cold soda", remedies: ["Phosphorus", "Veratrum Album"] }
    ]
  },
  {
    id: "chronic_mind",
    title: "4. Deep Mental & Emotional Temperament",
    subtitle: "Which psychological pattern best describes your inner baseline?",
    options: [
      { id: "driven_perfectionist", label: "Driven, Fastidious, Impatient & Irritable under Stress", sub: "High achiever, easily frustrated by incompetence, workaholic, easily angered", remedies: ["Nux Vomica", "Arsenicum Album"] },
      { id: "reserved_grief", label: "Reserved, Introverted, Bottles Emotions & Averse to Consolation", sub: "Broods over past hurts, dislikes people feeling sorry for them, private", remedies: ["Natrum Mur", "Ignatia", "Sepia"] },
      { id: "sympathetic_mild", label: "Gentle, Mild, Highly Sympathetic & Weeps Easily", sub: "Sensitive to other's suffering, yielding, seeks reassurance and affection", remedies: ["Pulsatilla", "Phosphorus", "Causticum"] },
      { id: "anxiety_health_order", label: "Deep Anxiety about Health, Germs, Order & Security", sub: "Needs everything neat, fears deadly diseases, restless check of symptoms", remedies: ["Arsenicum Album", "Calc Carb"] },
      { id: "lack_confidence_intellect", label: "Intellectual Drive but Secret Lack of Self-Confidence", sub: "Anxious before speeches/performances, dictatorial at home, craves recognition", remedies: ["Lycopodium", "Silicea"] }
    ]
  },
  {
    id: "chronic_diurnal",
    title: "5. Diurnal Timing & Aggravation Peak",
    subtitle: "At what time of the day or night do your symptoms typically peak?",
    options: [
      { id: "morning_waking", label: "Early Morning upon Waking (6:00 AM - 9:00 AM)", sub: "Wakes up stiff, irritable, or needing to rush to stool", remedies: ["Nux Vomica", "Sulphur", "Natrum Mur"] },
      { id: "afternoon_4_8", label: "Late Afternoon (4:00 PM - 8:00 PM)", sub: "Energy drops, abdominal bloating expands, headaches worsen in twilight", remedies: ["Lycopodium", "Belladonna", "Helleborus"] },
      { id: "midnight_after", label: "Midnight to 2:00 AM (Post-Midnight Agony)", sub: "Wakes with anxiety, breathing difficulty, or burning pains between 12-2 AM", remedies: ["Arsenicum Album", "Aconite"] },
      { id: "night_bed", label: "Night in Bed from Warmth of Blankets", sub: "Itching intensifies, bone aches flare up, cannot sleep from heat", remedies: ["Mercurius Sol", "Sulphur", "Syphilinum"] },
      { id: "evening_twilight", label: "Evening Sunset & Twilight Transition", sub: "Mood dips into sadness, respiratory catarrh tightens as sun goes down", remedies: ["Pulsatilla", "Phosphorus"] }
    ]
  },
  {
    id: "chronic_miasm_history",
    title: "6. Miasmatic Background & Past Suppressions",
    subtitle: "What is your historical health predisposition or family medical trait?",
    options: [
      { id: "psoric_allergic", label: "Psoric: History of Skin Itching, Allergies & Functional Deficits", sub: "Childhood eczema suppressed with steroid creams, seasonal hay fevers", remedies: ["Sulphur", "Psorinum", "Calc Carb"] },
      { id: "sycotic_growths", label: "Sycotic: Tendency to Warts, Cysts, Pelvic Polyps & Water Retention", sub: "Catarrhal mucous accumulation, warts, joint stiffness worse damp cold", remedies: ["Thuja Occidentalis", "Natrum Sulph", "Medorrhinum"] },
      { id: "syphilitic_deep", label: "Syphilitic: Bone Pains, Chronic Ulcers, Deep Structural Decay", sub: "Severe nighttime pains, slow-healing tissue destruction, hereditary decay", remedies: ["Mercurius Sol", "Aurum Met", "Syphilinum"] },
      { id: "tubercular_chest", label: "Tubercular: Recurrent Chest Infections, Rapid Weight Loss & Restlessness", sub: "Family history of lung sensitivity, chronic colds catching in chest easily", remedies: ["Tuberculinum", "Phosphorus", "Calc Phos"] }
    ]
  }
];

export const DETAILED_ACUTE_QUESTIONNAIRE = [
  ...ACUTE_QUESTIONNAIRE,
  {
    id: "acute_sensation",
    title: "7. Core Sensation (The Exact Feeling)",
    subtitle: "How exactly does the pain or discomfort feel?",
    options: [
      { id: "burning_coals", label: "Burning (Like hot coals or fire)", sub: "Intense burning relieved by heat (Ars) or cold (Apis)", remedies: ["Arsenicum Album", "Apis Mellifica", "Phosphorus", "Sulphur"] },
      { id: "stitching_needles", label: "Stitching / Stabbing (Like sharp needles)", sub: "Sharp, catching pains worse from any movement or breathing", remedies: ["Bryonia", "Kali Carb", "Spigelia"] },
      { id: "throbbing_pulsating", label: "Throbbing / Pulsating", sub: "Beating, hammering sensation, often with rush of blood", remedies: ["Belladonna", "Gelsemium", "Ferrum Phos"] },
      { id: "cramping_spasmodic", label: "Cramping / Spasmodic", sub: "Twisting, squeezing, better bending double or hard pressure", remedies: ["Colocynthis", "Magnesia Phos", "Cuprum Met"] }
    ]
  },
  {
    id: "acute_concomitants",
    title: "8. Concomitants (Unrelated Symptoms)",
    subtitle: "What else is happening at the exact same time?",
    options: [
      { id: "pain_with_chill", label: "Pain accompanied by severe chills/shivering", sub: "Freezing cold during the height of pain", remedies: ["Pulsatilla", "Arsenicum Album", "Aconite"] },
      { id: "gastric_with_headache", label: "Gastric upset alongside headache", sub: "Nausea or vomiting during the headache peak", remedies: ["Ipecac", "Iris Versicolor", "Nux Vomica"] },
      { id: "sweat_with_pain", label: "Profuse sweating during pain", sub: "Cold or clammy sweat breaks out when pain is worst", remedies: ["Chamomilla", "Veratrum Album", "Mercurius Sol"] }
    ]
  },
  {
    id: "acute_perspiration",
    title: "9. Perspiration Profile",
    subtitle: "How is your body sweating right now?",
    options: [
      { id: "dry_no_sweat", label: "Bone Dry & Hot (No Sweat)", sub: "Skin is radiating heat but completely dry", remedies: ["Aconite", "Belladonna"] },
      { id: "profuse_relief", label: "Profuse Sweat (Brings Relief)", sub: "Sweating heavily and feeling better for it", remedies: ["Natrum Mur", "Psorinum"] },
      { id: "profuse_no_relief", label: "Profuse Sweat (No Relief)", sub: "Sweating heavily but feeling worse or just as sick", remedies: ["Mercurius Sol", "Hepar Sulph"] },
      { id: "cold_clammy", label: "Cold, Clammy Sweat", sub: "Forehead or body covered in cold sweat", remedies: ["Veratrum Album", "Carbo Veg", "Camphora"] }
    ]
  }
];

export const DETAILED_CHRONIC_QUESTIONNAIRE = [
  ...CHRONIC_QUESTIONNAIRE,
  {
    id: "chronic_sleep_dreams",
    title: "7. Sleep & Dream Patterns",
    subtitle: "What is your sleep quality and recurring dream theme?",
    options: [
      { id: "insomnia_racing_mind", label: "Insomnia from Racing Thoughts", sub: "Cannot turn off mind, lists tasks, worries about tomorrow", remedies: ["Nux Vomica", "Coffea Cruda", "Arsenicum Album"] },
      { id: "dreams_water_danger", label: "Anxious Dreams of Danger, Water, or Falling", sub: "Wakes unrefreshed, vivid nightmares, teeth grinding", remedies: ["Calc Carb", "Natrum Mur", "Thuja"] },
      { id: "sleepy_day_alert_night", label: "Exhausted during day, Wide awake at night", sub: "Circadian rhythm inverted, night owl energy", remedies: ["Lachesis", "Sulphur", "Phosphorus"] },
      { id: "wakes_3am", label: "Consistently Wakes at 3:00 AM", sub: "Sleeps early but snaps awake at 3-4 AM with anxiety or physical distress", remedies: ["Arsenicum Album", "Nux Vomica", "Kali Carb"] }
    ]
  },
  {
    id: "chronic_fears",
    title: "8. Deep-Seated Fears & Phobias",
    subtitle: "What triggers your deepest internal anxiety?",
    options: [
      { id: "fear_poverty_disease", label: "Fear of Disease, Germs, or Poverty", sub: "Health anxiety, needs financial security, hypochondriac", remedies: ["Arsenicum Album", "Calc Carb", "Psorinum"] },
      { id: "fear_dark_alone", label: "Fear of the Dark, Ghosts, or Being Alone", sub: "Needs company, sleeps with light on, vivid imagination", remedies: ["Phosphorus", "Stramonium", "Pulsatilla"] },
      { id: "fear_public_failure", label: "Fear of Public Speaking, Failure, or Heights", sub: "Anticipatory anxiety before events, stage fright", remedies: ["Argentum Nitricum", "Gelsemium", "Lycopodium"] },
      { id: "fear_insanity_control", label: "Fear of Losing Control or Insanity", sub: "Intense internal pressure, fear of acting out violently", remedies: ["Aurum Met", "Mancinella", "Cannabis Indica"] }
    ]
  },
  {
    id: "chronic_suppressions",
    title: "9. Past Medical Suppressions",
    subtitle: "Were any old symptoms suppressed right before the chronic illness began?",
    options: [
      { id: "suppressed_skin", label: "Suppressed Skin Eruptions", sub: "Asthma or arthritis began after using steroid creams on eczema", remedies: ["Sulphur", "Psorinum", "Zincum Met"] },
      { id: "suppressed_discharges", label: "Suppressed Discharges (Sweat, Menses)", sub: "Illness began after stopping foot sweat, or after halted menses", remedies: ["Silicea", "Pulsatilla", "Thuja"] },
      { id: "never_well_since", label: "Never Well Since a Specific Virus/Fever", sub: "Chronic fatigue or brain fog following a severe acute infection", remedies: ["Carbo Veg", "Gelsemium", "China"] }
    ]
  }
];

// ============================================================================
// 🧠 4. LOCAL REPERTORIZATION SCORING ENGINE
// ============================================================================

const KEYWORD_REMEDY_MAP = [
  { keywords: ['fever', 'temperature', 'flushed', 'hot skin', 'burning fever'], remedies: ['Aconite', 'Belladonna', 'Ferrum Phos'] },
  { keywords: ['sudden', 'violent', 'rapid', 'stormy', 'instant'], remedies: ['Aconite', 'Belladonna', 'Ferrum Phos'] },
  { keywords: ['slow', 'gradual', 'creeping', 'sluggish'], remedies: ['Bryonia', 'Gelsemium', 'Ferrum Phos'] },
  { keywords: ['burning', 'burns', 'hot coals', 'acrid'], remedies: ['Arsenicum Album', 'Sulphur', 'Apis Mellifica', 'Phosphorus'] },
  { keywords: ['stitch', 'sharp', 'needle', 'stabbing', 'piercing'], remedies: ['Bryonia', 'Kali Carb', 'Spigelia'] },
  { keywords: ['throb', 'hammering', 'pulsating', 'pounding', 'beating'], remedies: ['Belladonna', 'Gelsemium', 'Ferrum Phos'] },
  { keywords: ['cramp', 'colic', 'spasm', 'bending double', 'pinching'], remedies: ['Colocynthis', 'Magnesia Phos', 'Cuprum Met'] },
  { keywords: ['cold wind', 'ac draft', 'air conditioning', 'chilled', 'draft'], remedies: ['Aconite', 'Hepar Sulph', 'Bryonia'] },
  { keywords: ['rain', 'wet', 'damp', 'humidity', 'cloudy'], remedies: ['Rhus Tox', 'Dulcamara', 'Nat Sulph'] },
  { keywords: ['worse motion', 'better rest', 'lying still', 'motion hurts'], remedies: ['Bryonia', 'Belladonna'] },
  { keywords: ['better motion', 'restless', 'stiff on waking', 'walking helps'], remedies: ['Rhus Tox', 'Ruta'] },
  { keywords: ['better heat', 'warmth', 'hot compress', 'warm drinks'], remedies: ['Magnesia Phos', 'Arsenicum Album', 'Colocynthis'] },
  { keywords: ['better cold', 'open air', 'cool breeze', 'ice pack'], remedies: ['Pulsatilla', 'Apis Mellifica', 'Ledum'] },
  { keywords: ['thirstless', 'no thirst', 'zero thirst'], remedies: ['Pulsatilla', 'Apis Mellifica', 'Gelsemium'] },
  { keywords: ['thirst', 'gulp', 'large sips', 'unquenchable thirst'], remedies: ['Bryonia', 'Aconite'] },
  { keywords: ['small sips', 'frequent sips', 'little water'], remedies: ['Arsenicum Album', 'China'] },
  { keywords: ['anxiety', 'fear of death', 'panic', 'restlessness', 'terror'], remedies: ['Aconite', 'Arsenicum Album'] },
  { keywords: ['irritable', 'angry', 'snappy', 'wants to be alone', 'furious'], remedies: ['Nux Vomica', 'Bryonia', 'Chamomilla'] },
  { keywords: ['weepy', 'crying', 'consolation', 'gentle', 'affection'], remedies: ['Pulsatilla'] },
  { keywords: ['drowsy', 'sleepy', 'dull', 'heavy eyelids', 'brain fog', 'groggy'], remedies: ['Gelsemium', 'Opium'] },
  { keywords: ['cough', 'throat', 'sneezing', 'cold', 'coryza', 'phlegm', 'catarrh'], remedies: ['Allium Cepa', 'Bryonia', 'Hepar Sulph', 'Drosera'] },
  { keywords: ['vomit', 'diarrhea', 'nausea', 'acidity', 'gas', 'bloating', 'belching'], remedies: ['Nux Vomica', 'Arsenicum Album', 'Carbo Veg', 'Lycopodium'] },
  { keywords: ['injury', 'fall', 'bruise', 'sprain', 'trauma', 'soreness', 'strain'], remedies: ['Arnica Montana', 'Rhus Tox', 'Ruta'] },
  { keywords: ['chilly', 'cold feet', 'shivering', 'cannot warm up'], remedies: ['Calc Carb', 'Silicea', 'Arsenicum Album', 'Nux Vomica'] },
  { keywords: ['warm blooded', 'hot feet', 'kicks blankets', 'flushes'], remedies: ['Sulphur', 'Pulsatilla', 'Lachesis', 'Natrum Mur'] },
  { keywords: ['sweets', 'sugar', 'chocolate', 'sweet tooth'], remedies: ['Lycopodium', 'Sulphur', 'Argentum Nitricum'] },
  { keywords: ['salt', 'pickles', 'salty food'], remedies: ['Natrum Mur', 'Phosphorus'] },
  { keywords: ['spicy', 'alcohol', 'coffee', 'pungent'], remedies: ['Nux Vomica', 'Sulphur'] },
  { keywords: ['eczema', 'itching', 'skin', 'eruption', 'psoriasis', 'rash'], remedies: ['Sulphur', 'Graphites', 'Psorinum', 'Silicea'] },
  { keywords: ['joint', 'arthritis', 'sciatica', 'back pain', 'stiffness', 'bone'], remedies: ['Rhus Tox', 'Calc Fluor', 'Causticum'] },
  { keywords: ['asthma', 'wheezing', 'sinus', 'chest', 'breathless'], remedies: ['Arsenicum Album', 'Nat Sulph', 'Kali Bich'] },
  { keywords: ['thyroid', 'menses', 'pcos', 'hormone', 'ovary'], remedies: ['Sepia', 'Pulsatilla', 'Calc Carb', 'Nat Mur'] }
];

/**
 * Computes top suggested homeopathic remedies deterministically by cross-matching
 * the user's questionnaire choices, custom entered symptoms, and astrological planetary signatures.
 */
export function calculateLocalRepertory(type, selectedAnswers, astroProfile, historyDepth = 'quick', customSymptoms = {}, additionalNotes = '') {
  const scores = {};

  const addScore = (remedy, points) => {
    scores[remedy] = (scores[remedy] || 0) + points;
  };

  const isAcute = type === 'acute';
  const questionSet = isAcute
    ? (historyDepth === 'detailed' ? DETAILED_ACUTE_QUESTIONNAIRE : ACUTE_QUESTIONNAIRE)
    : (historyDepth === 'detailed' ? DETAILED_CHRONIC_QUESTIONNAIRE : CHRONIC_QUESTIONNAIRE);

  // 1. Process questionnaire rubrics
  questionSet.forEach(q => {
    const chosenOptionId = selectedAnswers[q.id];
    if (chosenOptionId) {
      const opt = q.options.find(o => o.id === chosenOptionId);
      if (opt && Array.isArray(opt.remedies)) {
        opt.remedies.forEach((rem, idx) => {
          // Earlier listed remedies get higher rubric weighting
          const weight = Math.max(1, 4 - idx);
          addScore(rem, weight * 3);
        });
      }
    }
  });

  // 1b. Process custom / manual entered symptoms text
  const allCustomText = [
    ...Object.values(customSymptoms || {}),
    additionalNotes || ''
  ].filter(Boolean).join(' ').toLowerCase();

  if (allCustomText.length > 2) {
    KEYWORD_REMEDY_MAP.forEach(item => {
      const match = item.keywords.some(kw => allCustomText.includes(kw));
      if (match) {
        item.remedies.forEach(rem => addScore(rem, 4));
      }
    });
  }

  // 2. Cross-reference with Astrological Affinities
  if (astroProfile) {
    if (type === 'acute') {
      // 6th lord and acute planets bonus
      if (astroProfile.lordOf6th === 'Mars' || astroProfile.planetsIn6th.includes('Mars')) {
        addScore('Belladonna', 4);
        addScore('Aconite', 4);
        addScore('Ferrum Phos', 5);
      }
      if (astroProfile.lordOf6th === 'Mercury' || astroProfile.planetsIn6th.includes('Mercury')) {
        addScore('Bryonia', 4);
        addScore('Gelsemium', 4);
      }
      if (astroProfile.lordOf6th === 'Saturn' || astroProfile.planetsIn6th.includes('Saturn')) {
        addScore('Rhus Tox', 4);
        addScore('Arsenicum Album', 4);
      }
    } else {
      // Constitutional archetype affinities
      const lord = astroProfile.lagnaLord;
      if (lord === 'Sun') { addScore('Natrum Mur', 4); addScore('Sulphur', 3); }
      if (lord === 'Moon') { addScore('Calc Carb', 5); addScore('Pulsatilla', 4); }
      if (lord === 'Mars') { addScore('Nux Vomica', 5); addScore('Sulphur', 3); }
      if (lord === 'Mercury') { addScore('Lycopodium', 4); addScore('Silicea', 3); }
      if (lord === 'Jupiter') { addScore('Lycopodium', 5); addScore('Calc Carb', 3); }
      if (lord === 'Venus') { addScore('Sepia', 5); addScore('Pulsatilla', 4); }
      if (lord === 'Saturn') { addScore('Silicea', 5); addScore('Sepia', 4); addScore('Natrum Mur', 3); }

      // Miasmatic bonus
      if (astroProfile.dominantMiasm === 'psora') addScore('Sulphur', 4);
      if (astroProfile.dominantMiasm === 'sycosis') addScore('Thuja Occidentalis', 5);
      if (astroProfile.dominantMiasm === 'syphilis') addScore('Mercurius Sol', 5);
      if (astroProfile.dominantMiasm === 'tubercular') addScore('Phosphorus', 5);
    }
  }

  // Sort and return top remedies
  const ranked = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([remedy, score]) => ({ remedy, score }));

  return ranked;
}

// ============================================================================
// 🤖 5. GEMINI AI PROMPT GENERATOR & CALLER
// ============================================================================

/**
 * Formats saved constitutional rubrics, custom symptoms, and notes into
 * structured summary lines for UI display and AI consultation prompts.
 */
export function formatConstitutionalSummary(constitutionalData = null) {
  if (!constitutionalData || typeof constitutionalData !== 'object') {
    return [];
  }

  const { answers = {}, customSymptoms = {}, additionalNotes = '' } = constitutionalData;
  const lines = [];

  DETAILED_CHRONIC_QUESTIONNAIRE.forEach(q => {
    const chosenOptionId = answers[q.id];
    const customText = customSymptoms && customSymptoms[q.id] ? String(customSymptoms[q.id]).trim() : '';
    const opt = chosenOptionId ? q.options.find(o => o.id === chosenOptionId) : null;

    if (opt || customText) {
      lines.push({
        id: q.id,
        title: q.title,
        optionLabel: opt ? opt.label : null,
        optionSub: opt ? opt.sub : null,
        customText: customText || null
      });
    }
  });

  if (additionalNotes && String(additionalNotes).trim()) {
    lines.push({
      id: 'chronic_additional_notes',
      title: 'Constitutional & Family Clinical Notes',
      optionLabel: null,
      optionSub: null,
      customText: String(additionalNotes).trim()
    });
  }

  return lines;
}

export function generateAstroHomeopathyPrompt(
  type,
  selectedAnswers,
  astroProfile,
  profileName = "Native",
  historyDepth = 'quick',
  customSymptoms = {},
  additionalNotes = '',
  savedConstitutional = null
) {
  const isAcute = type === 'acute';
  const questionSet = isAcute
    ? (historyDepth === 'detailed' ? DETAILED_ACUTE_QUESTIONNAIRE : ACUTE_QUESTIONNAIRE)
    : (historyDepth === 'detailed' ? DETAILED_CHRONIC_QUESTIONNAIRE : CHRONIC_QUESTIONNAIRE);

  // Format chosen rubrics and custom entered symptoms
  const rubricLines = [];
  questionSet.forEach(q => {
    const chosenOptionId = selectedAnswers[q.id];
    const customText = customSymptoms && customSymptoms[q.id] ? String(customSymptoms[q.id]).trim() : '';
    const opt = chosenOptionId ? q.options.find(o => o.id === chosenOptionId) : null;

    if (opt && customText) {
      rubricLines.push(`- ${q.title}: Standard Option "${opt.label}" (${opt.sub}) • Patient's Exact Manual Symptom: "${customText}"`);
    } else if (opt) {
      rubricLines.push(`- ${q.title}: "${opt.label} (${opt.sub})"`);
    } else if (customText) {
      rubricLines.push(`- ${q.title}: Patient's Exact Manual Symptom (Not in standard options): "${customText}"`);
    }
  });

  if (additionalNotes && String(additionalNotes).trim()) {
    rubricLines.push(`- Additional Detailed/Specific Clinical Notes & Free-form Symptoms: "${String(additionalNotes).trim()}"`);
  }

  const hasCustomInputs = (customSymptoms && Object.values(customSymptoms).some(s => s && String(s).trim())) || (additionalNotes && String(additionalNotes).trim());

  // For acute consultations, optionally include the patient's saved lifetime constitutional baseline
  const constitutionalItems = isAcute ? formatConstitutionalSummary(savedConstitutional) : [];
  const constitutionalSection = constitutionalItems.length > 0
    ? `
SAVED LIFETIME CONSTITUTIONAL BASELINE (Background Terrain for Acute Prescribing):
${constitutionalItems.map(item => {
  if (item.optionLabel && item.customText) {
    return `- ${item.title}: "${item.optionLabel}" (${item.optionSub}) • Nuance: "${item.customText}"`;
  }
  if (item.optionLabel) {
    return `- ${item.title}: "${item.optionLabel}" (${item.optionSub})`;
  }
  return `- ${item.title}: "${item.customText}"`;
}).join('\n')}
Note: Use this saved lifetime constitutional baseline as background clinical terrain (thermal tendency, mental disposition, cravings, and miasmatic predisposition) while prioritizing the current acute totality above.`
    : '';

  const cellSalt = isAcute ? (astroProfile?.acuteSalt?.salt || 'Ferrum Phos 6X') : (astroProfile?.primarySalt?.salt || 'Calc Carb 6X');
  const cellSaltSystem = isAcute ? astroProfile?.acuteSalt?.system : astroProfile?.primarySalt?.system;

  return `
You are a world-class Classical Homeopathic Physician & Vedic Medical Astrologer.
Analyze the following patient's clinical and astrological profile and provide an authoritative, highly personalized Homeopathic Consultation.

PATIENT ASTROLOGICAL BLUEPRINT:
- Native Name: ${profileName}
- Ascendant (Lagna): ${astroProfile?.lagnaRasi} (Ruled by ${astroProfile?.lagnaLord})
- Moon Sign: ${astroProfile?.moonRasi}
- Sun Sign: ${astroProfile?.sunRasi}
- 6th House (Acute Illness): Sign ${astroProfile?.house6SignName}, Ruled by ${astroProfile?.lordOf6th}
- 8th House (Chronic / Latent Karma): Sign ${astroProfile?.house8SignName}, Ruled by ${astroProfile?.lordOf8th}
- 12th House (Depletion/Hospitalization): Sign ${astroProfile?.house12SignName}, Ruled by ${astroProfile?.lordOf12th}
- Planets in 6th/8th: ${[...(astroProfile?.planetsIn6th || []), ...(astroProfile?.planetsIn8th || [])].join(', ') || 'None prominent'}
- Miasmatic Tendency: Predominantly ${astroProfile?.dominantMiasm?.toUpperCase()} (Psora: ${astroProfile?.miasms?.psora}%, Sycosis: ${astroProfile?.miasms?.sycosis}%, Syphilis: ${astroProfile?.miasms?.syphilis}%, Tubercular: ${astroProfile?.miasms?.tubercular}%)
- Schuessler Zodiac Cell Salt: ${cellSalt} (${cellSaltSystem})
- Condition Class: ${isAcute ? "ACUTE EPISODE (Teevra Roga - Rapid onset)" : "CHRONIC & CONSTITUTIONAL (Deergha Roga - Deep-seated terrain)"}

PATIENT'S REPERTORY RUBRICS & CLINICAL SYMPTOMS:
${rubricLines.length > 0 ? rubricLines.join('\n') : '- General profile assessment'}${constitutionalSection}
${hasCustomInputs ? `
CRITICAL INSTRUCTION FOR PATIENT'S EXACT MANUAL SYMPTOMS:
The patient has entered exact manual symptoms and specific modalities in blank fields that go beyond or specify the standard questionnaire options.
You MUST thoroughly address these exact manual symptoms, sensations, anatomical locations, and modalities in your repertorization rationale and show why your prescribed simillimum covers these exact individual nuances.` : ''}

YOUR TASK:
Provide a structured, beautifully formatted markdown clinical consultation covering:
1. ### 1. Primary Recommended Simillimum (Homeopathic Remedy)
   - State the exact Remedy Name (with Latin nomenclature) and Potency (e.g. 30C or 200C).
   - Detail the clinical and repertory justification connecting their specific symptom rubrics (onset, modalities, mental state, and exact custom symptoms) with the remedy's pathogenesis.
   - Explain the astrological resonance (how this remedy harmonizes the planetary imbalance in their ${isAcute ? '6th House / 6th Lord' : 'Ascendant / 8th House / Saturn axis'}).

2. ### 2. Schuessler Biochemic Cell Salt Synergy
   - Prescribe their astrological tissue salt: ${cellSalt} in 6X potency.
   - Explain how it restores cellular biochemical balance for their organ vulnerabilities.

3. ### 3. Dosage & Administration Instructions
   - Exact repetition protocol (e.g. In acute: 4 pellets every 2-3 hours; In chronic: 4 pellets once weekly or single dose in water).
   - Strict precautions: Antidotes to avoid (coffee, camphor, menthol/eucalyptus, raw onions/garlic near dosage).

4. ### 4. Second-Line / Differential Remedy
   - Provide one secondary remedy to keep at hand if symptom modalities shift.

5. ### 5. Holistic Astrological Synergy & Upaya
   - Complementary lifestyle or Ayurvedic guideline (dietary warmth/cooling, planetary color, breathwork) to support vitality.

Keep your tone empathetic, highly professional, precise, and encouraging. Include a clear medical disclaimer.
`;
}

/**
 * Calls the Gemini API using available keys and multi-model fallback.
 */
export async function fetchAstroHomeopathyAI(prompt, geminiKey, language = 'English') {
  const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
  if (!activeKey || String(activeKey).trim().length < 10) {
    return { error: "Gemini API Key is not configured. Please add your key in Settings or Profile." };
  }

  const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-pro'];
  const systemInstruction = `You are a dual-certified Classical Homeopathic Physician and Vedic Medical Astrologer. You adhere to the principles of Samuel Hahnemann's Organon of Medicine and Parashari Medical Jyotish. Provide clear, precise, and structured homeopathic recommendations. You MUST write the response in ${language}.`;

  let lastError = '';
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] }
        })
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return { text: String(data.candidates[0].content.parts[0].text) };
      }
      lastError = (data.error && data.error.message) || `HTTP error! status: ${response.status}`;
      if (response.status === 400 || response.status === 403 || response.status === 404) {
        continue;
      }
    } catch (err) {
      lastError = err.message || "Failed to communicate with Gemini.";
    }
  }

  return { error: lastError || "Failed to communicate with Gemini. Check your network or API key." };
}
