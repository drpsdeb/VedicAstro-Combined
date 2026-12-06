/**
 * ============================================================================
 * 🔮 BHRIGU NANDI NADI (BNN) ENGINE
 * ============================================================================
 */

// 1. Natural Significators (Sthira Karakas) in BNN
export const BNN_KARAKAS = {
  Sun: {
    karaka: 'Father / Authority / Soul',
    traits: ['Authority', 'Status', 'Vitality', 'Ego', 'Success', 'Fame'],
  },
  Moon: {
    karaka: 'Mother / Mind / Travel',
    traits: ['Emotions', 'Movement', 'Art', 'Food', 'Liquid', 'Change', 'Cheating'],
  },
  Mars: {
    karaka: 'Siblings / Property / Husband (in some traditions)',
    traits: ['Courage', 'Machinery', 'Anger', 'Enemies', 'Property', 'Haste'],
  },
  Mercury: {
    karaka: 'Intellect / Business / Education / Younger Sibling',
    traits: ['Communication', 'Writing', 'Trade', 'Intelligence', 'Friends', 'Land'],
  },
  Jupiter: {
    karaka: 'Jeeva (Self for Male) / Husband (for Female) / Wisdom',
    traits: ['Life Force', 'Expansion', 'Respect', 'Spirituality', 'Nobility', 'Divine Grace'],
  },
  Venus: {
    karaka: 'Jeeva (Self for Female) / Wife (for Male) / Wealth',
    traits: ['Romance', 'Comforts', 'Vehicles', 'Arts', 'Finance', 'Daughter'],
  },
  Saturn: {
    karaka: 'Profession / Karma / Elder Brother',
    traits: ['Discipline', 'Delay', 'Duty', 'Hard Work', 'Sorrow', 'Servants'],
  },
  Rahu: {
    karaka: 'Foreign / Illusions / In-laws / Paternal Grandfather',
    traits: ['Massive', 'Unconventional', 'Secrets', 'Shadows', 'Mouth', 'Danger'],
  },
  Ketu: {
    karaka: 'Separation / Spiritual / Moksha / Maternal Grandfather',
    traits: ['Detachment', 'Dispute', 'Roots', 'Tail', 'Spirituality', 'Renunciation', 'Medical'],
  }
};

// 2. Zodiac/Sign Mapping Arrays & Constants
export const RASHI_MAPPING = [
  { index: 0, sanskrit: 'Mesha', english: 'Aries' },
  { index: 1, sanskrit: 'Vrishabha', english: 'Taurus' },
  { index: 2, sanskrit: 'Mithuna', english: 'Gemini' },
  { index: 3, sanskrit: 'Kataka', english: 'Cancer' },
  { index: 4, sanskrit: 'Simha', english: 'Leo' },
  { index: 5, sanskrit: 'Kanya', english: 'Virgo' },
  { index: 6, sanskrit: 'Tula', english: 'Libra' },
  { index: 7, sanskrit: 'Vrischika', english: 'Scorpio' },
  { index: 8, sanskrit: 'Dhanu', english: 'Sagittarius' },
  { index: 9, sanskrit: 'Makara', english: 'Capricorn' },
  { index: 10, sanskrit: 'Kumbha', english: 'Aquarius' },
  { index: 11, sanskrit: 'Meena', english: 'Pisces' }
];

// 3. Map Longitude (0-360) to Sign (0 to 11)
export const getRashiFromLongitude = (longitude) => {
  // Normalize longitude to guarantee 0 - 360
  const normalized = ((longitude % 360) + 360) % 360;
  return Math.floor(normalized / 30);
};

// Alias for backwards compatibility
export const getSignIndex = getRashiFromLongitude;

// 4. Initial State / Data Structure: Rashi-wise planetary placements
export const getRashiPlacements = (planets) => {
  const rashiPlacements = {};
  
  // Initialize empty arrays for all 12 rashis
  for (let i = 0; i < 12; i++) {
    rashiPlacements[i] = [];
  }

  if (!planets || !Array.isArray(planets)) return rashiPlacements;

  planets.forEach(planet => {
    const name = planet.name || planet.planet;
    if (!name || !BNN_KARAKAS[name]) return; // Limit to BNN 9 Grahas

    const longitude = planet.longitude ?? planet.fullDegree ?? planet.l ?? 0;
    const rashiIndex = getRashiFromLongitude(longitude);
    
    rashiPlacements[rashiIndex].push({
      ...planet,
      name,
      longitude,
      rashiIndex
    });
  });

  return rashiPlacements;
};

// 5. Rules Parser: Detect Planetary Connections
export const getBnnConnections = (planets, targetPlanet) => {
  const target = planets.find(p => (p.name || p.planet) === targetPlanet);
  if (!target) return null;

  const targetLon = target.longitude ?? target.fullDegree ?? target.l ?? 0;
  const targetSign = getRashiFromLongitude(targetLon);

  const connections = {
    conjunction: [], // 1st house (same sign)
    trine: [],       // 5th and 9th houses from target
    opposition: [],  // 7th house from target
    next: [],        // 2nd house (immediately succeeding sign)
    previous: [],    // 12th house (immediately preceding sign)
  };

  planets.forEach(p => {
    const pName = p.name || p.planet;
    if (pName === targetPlanet || !BNN_KARAKAS[pName]) return; // Skip self and non-graha nodes

    const pLon = p.longitude ?? p.fullDegree ?? p.l ?? 0;
    const pSign = getRashiFromLongitude(pLon);

    // Calculate relative house (1 to 12)
    const relativeHouse = ((pSign - targetSign + 12) % 12) + 1;

    if (relativeHouse === 1) connections.conjunction.push(pName);
    else if (relativeHouse === 5 || relativeHouse === 9) connections.trine.push(pName);
    else if (relativeHouse === 7) connections.opposition.push(pName);
    else if (relativeHouse === 2) connections.next.push(pName);
    else if (relativeHouse === 12) connections.previous.push(pName);
  });

  return { targetPlanet, targetSign, connections };
};

// 6. Evaluate Full Chart BNN Network
export const getAllBnnConnections = (planets) => {
  const allConnections = {};
  planets.forEach(p => {
    const pName = p.name || p.planet;
    if (BNN_KARAKAS[pName]) {
      allConnections[pName] = getBnnConnections(planets, pName);
    }
  });
  return allConnections;
};

/**
 * 7. Parse BNN Connections (Unique Linkage Chains)
 * Scans all planets to compile a structured array of unique linkage chains 
 * based purely on Rashi (sign) occupancy distances.
 * 
 * @param {Array} planets - Array of planetary objects
 * @returns {Array} List of unique Nadi connection objects
 */
export const parseNadiConnections = (planets) => {
  if (!planets || !Array.isArray(planets)) return [];

  // Extract valid BNN Grahas and normalize their Rashi indices
  const validPlanets = planets
    .filter(p => p && (p.name || p.planet) && BNN_KARAKAS[p.name || p.planet])
    .map(p => {
      const name = p.name || p.planet;
      const longitude = p.longitude ?? p.fullDegree ?? p.l ?? 0;
      const rashiIndex = p.rasiIndex ?? getRashiFromLongitude(longitude);
      return { name, rashiIndex };
    });

  const connections = [];

  // Compare each unique pair (prevents duplicate bidirectional entries)
  for (let i = 0; i < validPlanets.length; i++) {
    for (let j = i + 1; j < validPlanets.length; j++) {
      const pA = validPlanets[i];
      const pB = validPlanets[j];

      const diff = (pB.rashiIndex - pA.rashiIndex + 12) % 12;
      const signA_Name = RASHI_MAPPING[pA.rashiIndex].sanskrit;
      const signB_Name = RASHI_MAPPING[pB.rashiIndex].sanskrit;

      let type = null;
      let description = null;

      if (diff === 0) {
        type = 'Conjunction';
        description = `${pA.name} is linked to ${pB.name} via Conjunction in ${signA_Name}`;
      } else if (diff === 4 || diff === 8) {
        type = 'Trine';
        description = `${pA.name} is linked to ${pB.name} via Trine Aspect (${signA_Name} to ${signB_Name})`;
      } else if (diff === 6) {
        type = 'Opposition';
        description = `${pA.name} is linked to ${pB.name} via Opposition Aspect (${signA_Name} to ${signB_Name})`;
      } else if (diff === 1) {
        type = 'Neighbor';
        description = `${pA.name} is linked to ${pB.name} via Neighboring Sign (${pB.name} succeeds in ${signB_Name})`;
      } else if (diff === 11) {
        type = 'Neighbor';
        description = `${pA.name} is linked to ${pB.name} via Neighboring Sign (${pB.name} precedes in ${signB_Name})`;
      }

      if (type) {
        connections.push({
          planetA: pA.name,
          planetB: pB.name,
          rashiA: pA.rashiIndex,
          rashiB: pB.rashiIndex,
          type,
          distance: diff,
          description
        });
      }
    }
  }

  return connections;
};

/**
 * 8. BNN Interpretation Generator (Gender-Aware)
 * Generates a dynamic, gender-aware BNN interpretation string.
 * @param {string} basePlanet - The planet being analyzed (the focus).
 * @param {string} connectedPlanet - The planet influencing the base planet.
 * @param {string} type - The type of connection (e.g., 'conjunction').
 * @param {string} gender - The gender of the native ('Male' or 'Female').
 * @returns {string} A readable interpretation sentence.
 */
export const generateNadiInterpretation = (basePlanet, connectedPlanet, type, gender) => {
    const baseK = BNN_KARAKAS[basePlanet];
    const connK = BNN_KARAKAS[connectedPlanet];
    
    if (!baseK || !connK) return '';

    const isFemale = gender?.toLowerCase() === 'female';

    // Dynamically resolve the Karaka display name based on gender context
    let baseName;
    if ((basePlanet === 'Jupiter' && !isFemale) || (basePlanet === 'Venus' && isFemale)) {
        baseName = "The Native's Self/Life";
    } else {
        baseName = baseK.karaka.split(' / ')[0]; // Fallback for other focus planets (e.g., Saturn for Karma)
    }

    let connectedName;
    if (connectedPlanet === 'Jupiter' && isFemale) {
        connectedName = 'Husband';
    } else if (connectedPlanet === 'Venus' && !isFemale) {
        connectedName = 'Wife';
    } else if (connectedPlanet === 'Venus' && isFemale) {
        // When Venus is NOT the Jeeva for a female, it signifies wealth/comforts
        connectedName = 'Wealth & Comforts';
    } else {
        connectedName = connK.karaka.split(' / ')[0];
    }
    
    const cTrait = connK.traits[0];

    switch (type) {
      case 'conjunction':
        return `Deep blending of energies. ${baseName} is fundamentally shaped by ${connectedName} and qualities like ${cTrait}.`;
      case 'trine':
        return `Harmonious flow from past karma. ${baseName} is strongly supported by the parallel energy of ${connectedName}.`;
      case 'next':
        return `${baseName} is moving towards ${connectedName}. Shows future developments, immediate goals, and acquiring ${cTrait}.`;
      case 'previous':
        return `${baseName} leaves behind ${connectedName}. Represents past background, accumulated experience, or something pushing the native forward.`;
      case 'opposition':
        return `Direct confrontation or reflection. ${baseName} faces the energy of ${connectedName}, causing an unavoidable interplay.`;
      default:
        return '';
    }
};