// ============================================================================
// 🔮 JAIMINI ASTROLOGY ENGINE - CHARA KARAKAS & ARUDHAS
// ============================================================================

import { getD9RasiIndex } from './ephemerisEngine.js';

/**
 * Calculates the 7 Chara Karakas for a given list of planetary positions.
 * The 7 planets used are Sun, Moon, Mars, Mercury, Jupiter, Venus, and Saturn.
 * Rahu and Ketu are excluded from this 7-Karaka system.
 * 
 * Planets are sorted by their degree within their occupied sign (longitude % 30)
 * in descending order, and assigned:
 * 1. Atmakaraka (AK) - Soul / Self
 * 2. Amatyakaraka (AmK) - Career / Advisor
 * 3. Bhratrukaraka (BK) - Siblings / Gurus
 * 4. Matrukaraka (MK) - Mother / Home
 * 5. Putrakaraka (PK) - Children / Intellect
 * 6. Gnatikaraka (GK) - Relatives / Obstacles / Health
 * 7. Darakaraka (DK) - Spouse / Partners
 * 
 * @param {Array} planets - Array of planet objects (from ephemerisEngine)
 * @returns {Object|null} - Maps by Karaka and by Planet containing names and degrees
 */
export function calculateCharaKarakas(planets) {
  if (!Array.isArray(planets)) return null;

  const mainPlanets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const eligible = planets.filter(p => {
    const rawName = String(p.name || p.planet || '').trim().toLowerCase();
    return mainPlanets.some(m => m.toLowerCase() === rawName);
  });

  if (eligible.length < 7) {
    console.warn(`calculateCharaKarakas: Expected 7 planets, but only found ${eligible.length}`);
  }

  // Map each eligible planet to its degree inside its zodiac sign (0 to 30)
  const planetDegrees = eligible.map(p => {
    const rawName = String(p.name || p.planet || '').trim().toLowerCase();
    const standardName = mainPlanets.find(m => m.toLowerCase() === rawName) || p.planet || p.name;
    // Calculate degree within the sign (longitude % 30)
    const deg = typeof p.rasiDegrees === 'number' 
      ? p.rasiDegrees 
      : ((p.fullDegree ?? p.longitude ?? 0) % 30);
    return {
      planet: standardName,
      degree: deg
    };
  });

  // Sort by degree in descending order (highest degree gets AK, lowest gets DK)
  planetDegrees.sort((a, b) => b.degree - a.degree);

  const karakaLabels = ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'];
  const karakaFullNames = {
    AK: 'Atmakaraka',
    AmK: 'Amatyakaraka',
    BK: 'Bhratrukaraka',
    MK: 'Matrukaraka',
    PK: 'Putrakaraka',
    GK: 'Gnatikaraka',
    DK: 'Darakaraka'
  };

  const results = {
    byKaraka: {},
    byPlanet: {},
    sortedList: []
  };

  planetDegrees.forEach((item, idx) => {
    if (idx < karakaLabels.length) {
      const label = karakaLabels[idx];
      const fullName = karakaFullNames[label];
      const entry = {
        planet: item.planet,
        degree: item.degree,
        label,
        fullName
      };
      
      results.byKaraka[label] = entry;
      results.byPlanet[item.planet] = entry;
      results.sortedList.push(entry);
    }
  });

  return results;
}

/**
 * Gets the list of signs aspected by a given sign index based on Jaimini Sutras.
 * 
 * Rules:
 * - Cardinal signs (0, 3, 6, 9) aspect Fixed signs (1, 4, 7, 10) except adjacent (which is index + 1).
 * - Fixed signs (1, 4, 7, 10) aspect Cardinal signs (0, 3, 6, 9) except adjacent (which is index - 1).
 * - Mutable signs (2, 5, 8, 11) aspect all other Mutable signs.
 * 
 * @param {number} rasiIndex - 0-indexed sign index (0 = Aries, ..., 11 = Pisces)
 * @returns {Array<number>} - Array of aspected 0-indexed sign indices
 */
export function getRashiAspects(rasiIndex) {
  const idx = (parseInt(rasiIndex, 10) % 12 + 12) % 12;
  if (isNaN(idx)) return [];

  const signType = idx % 3; // 0 = Cardinal, 1 = Fixed, 2 = Mutable

  if (signType === 0) {
    // Cardinal
    const fixedSigns = [1, 4, 7, 10];
    const adjacentFixed = (idx + 1) % 12;
    return fixedSigns.filter(f => f !== adjacentFixed);
  } else if (signType === 1) {
    // Fixed
    const cardinalSigns = [0, 3, 6, 9];
    const adjacentCardinal = (idx - 1 + 12) % 12;
    return cardinalSigns.filter(c => c !== adjacentCardinal);
  } else {
    // Mutable
    const mutableSigns = [2, 5, 8, 11];
    return mutableSigns.filter(m => m !== idx);
  }
}

export const calculateArudhaLagna = (lagnaIndex, rasiPlacements) => {
  // 0=Aries, 1=Taurus, 2=Gemini, 3=Cancer, 4=Leo, 5=Virgo, 6=Libra, 7=Scorpio, 8=Sagittarius, 9=Capricorn, 10=Aquarius, 11=Pisces
  const lagnaLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  
  const lagnaLord = lagnaLords[lagnaIndex];
  const lordPlacement = rasiPlacements[lagnaLord];
  
  if (lordPlacement === undefined) return null; // Fallback if data is missing

  // Step 1: Count from Lagna to Lagna Lord (inclusive)
  let distance = (lordPlacement - lagnaIndex);
  if (distance < 0) distance += 12;

  // Step 2: Count same distance from the Lord
  let arudhaLagna = (lordPlacement + distance) % 12;

  // Step 3: Apply Jaimini Exceptions
  // If AL is in the 1st house, it moves to the 10th house
  if (arudhaLagna === lagnaIndex) {
      arudhaLagna = (arudhaLagna + 9) % 12; // 10th from Lagna (0-indexed means add 9)
  } 
  // If AL is in the 7th house, it moves to the 4th house
  else if (arudhaLagna === (lagnaIndex + 6) % 12) {
      arudhaLagna = (arudhaLagna + 3) % 12; // 4th from Lagna (add 3)
  }

  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  return { signIndex: arudhaLagna, signName: signs[arudhaLagna] };
};

export const calculateUpapadaLagna = (lagnaIndex, rasiPlacements) => {
  const lagnaLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  
  // 12th house is one house behind the Lagna
  const house12Index = (lagnaIndex + 11) % 12;
  const lord12 = lagnaLords[house12Index];
  const lordPlacement = rasiPlacements[lord12];
  
  if (lordPlacement === undefined) return null;

  // Step 1: Count from 12th House to 12th Lord
  let distance = (lordPlacement - house12Index);
  if (distance < 0) distance += 12;

  // Step 2: Count same distance forward from the Lord
  let upapadaLagna = (lordPlacement + distance) % 12;

  // Step 3: Apply Jaimini Exceptions for Arudhas
  // If UL falls in the 12th house itself, move it to the 10th from the 12th (which is the 9th house)
  if (upapadaLagna === house12Index) {
      upapadaLagna = (upapadaLagna + 9) % 12; 
  } 
  // If UL falls in the 7th from the 12th (which is the 6th house), move it to the 4th from the 12th (the 3rd house)
  else if (upapadaLagna === (house12Index + 6) % 12) {
      upapadaLagna = (upapadaLagna + 3) % 12; 
  }

  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const ulLord = lagnaLords[upapadaLagna];
  
  return { 
      signIndex: upapadaLagna, 
      signName: signs[upapadaLagna],
      lord: ulLord
  };
};

// Helper for Vrata (Fasting)
export const getFastingDay = (lord) => {
  const days = { Sun: 'Sunday', Moon: 'Monday', Mars: 'Tuesday', Mercury: 'Wednesday', Jupiter: 'Thursday', Venus: 'Friday', Saturn: 'Saturday' };
  return days[lord] || 'a spiritually significant day';
};

export const generateJaiminiInsights = (karakas, arudhaLagna, upapadaLagna, placements, rasiPlacements, lagnaIndex) => {
  if (!karakas || !karakas.AK || !placements || !rasiPlacements) return [];
  
  const insights = [];
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  // 1. Specific Atmakaraka
  const akPlanet = karakas.AK.planet;
  const akHouse = placements[akPlanet];
  const akSign = signs[rasiPlacements[akPlanet]];
  insights.push({
    question: "What is the primary desire and purpose of the soul in this lifetime?",
    answer: `Your Atmakaraka (AK) is the ${akPlanet}. While this generally indicates a soul lesson of ${getPlanetLesson(akPlanet)}, your specific chart places it in the ${akHouse}th house in the sign of ${akSign}. This means your deepest karmic battles and spiritual growth will primarily unfold through ${getHouseTheme(akHouse)}.`,
    icon: 'Sun', color: 'text-amber-700', bg: 'bg-amber-50'
  });

  // 2. Specific Karakamsha
  insights.push({
    question: "What are my soul's innate talents and ultimate vocational path?",
    answer: `Based on the Karakamsha (the Navamsha sign of your Atmakaraka), your deep-seated talents align with ${getKarakamshaTalent(akPlanet)}. The Jaimini Sutras state that the planet functioning as your AK strongly colors your Swamsha, dictating the skills you naturally master in this lifetime without needing formal training.`,
    icon: 'Star', color: 'text-indigo-700', bg: 'bg-indigo-50'
  });

  // 3. Specific Amatyakaraka
  if (karakas.AmK) {
    const amkPlanet = karakas.AmK.planet;
    const amkHouse = placements[amkPlanet];
    insights.push({
      question: "What drives my career, and how will I achieve success?",
      answer: `Your Amatyakaraka (AmK) is the ${amkPlanet}, placed in your ${amkHouse}th house. This planet is the minister to your soul. Because it sits in the house of ${getHouseTheme(amkHouse)}, your professional trajectory and the people who guide you will heavily involve these themes, utilizing your natural ${getCareerTrait(amkPlanet)}.`,
      icon: 'Briefcase', color: 'text-blue-700', bg: 'bg-blue-50'
    });
  }

  // 4. Specific Darakaraka
  if (karakas.DK) {
    const dkPlanet = karakas.DK.planet;
    const dkHouse = placements[dkPlanet];
    insights.push({
      question: "What is the true nature of my ideal spouse or life partner?",
      answer: `Your Darakaraka (DK) is the ${dkPlanet}, placed in your ${dkHouse}th house. In Jaimini, the planet with the lowest degree signifies the spouse. Sitting in the house of ${getHouseTheme(dkHouse)}, this suggests a partner who embodies ${getSpouseTrait(dkPlanet)} and whose life path aligns with these areas.`,
      icon: 'Heart', color: 'text-rose-700', bg: 'bg-rose-50'
    });
  }

  // 5. Specific Arudha Lagna
  if (arudhaLagna) {
    // Calculate distance from Lagna to find which house the AL falls in
    let alHouseNum = (arudhaLagna.signIndex - lagnaIndex) + 1;
    if (alHouseNum <= 0) alHouseNum += 12;
    
    insights.push({
      question: "How does the world perceive me, and what is my public status?",
      answer: `Your Arudha Lagna (AL) falls in the sign of ${arudhaLagna.signName}, which represents your ${alHouseNum}th house. The Arudha is the 'Maya' or image you project. Because it falls here, society perceives your status, wealth, and reputation primarily through the lens of ${getHouseTheme(alHouseNum)}—regardless of how you view yourself internally.`,
      icon: 'Eye', color: 'text-emerald-700', bg: 'bg-emerald-50'
    });
  }

  // 6. Specific Upapada Lagna
  if (upapadaLagna) {
    let ulHouseNum = (upapadaLagna.signIndex - lagnaIndex) + 1;
    if (ulHouseNum <= 0) ulHouseNum += 12;

    insights.push({
      question: "What is the spiritual nature of my marriage, and how can I protect it?",
      answer: `Your Upapada Lagna (UL) falls in ${upapadaLagna.signName}, landing in your ${ulHouseNum}th house. The UL reveals the reality of your marriage. The partnership will be deeply intertwined with ${getHouseTheme(ulHouseNum)}. To harmonize this relationship and protect it from obstacles, Jaimini principles suggest observing a spiritual fast (Vrata) on ${getFastingDay(upapadaLagna.lord)}s, as this day is ruled by ${upapadaLagna.lord}.`,
      icon: 'Heart', color: 'text-fuchsia-700', bg: 'bg-fuchsia-50'
    });
  }

  return insights;
};

const getPlanetLesson = (planet) => {
  const lessons = { Sun: "ego suppression and humility", Moon: "emotional balance and compassion", Mars: "controlling anger and righteous action", Mercury: "truthful communication", Jupiter: "respecting beliefs and honoring Gurus", Venus: "purifying relationships and unconditional love", Saturn: "selfless service and enduring burdens", Rahu: "overcoming illusions and fears" };
  return lessons[planet] || "spiritual development";
};
const getCareerTrait = (planet) => {
  const traits = { Sun: "leadership and authority", Moon: "public relations and caregiving", Mars: "logic and decisive action", Mercury: "commerce and communication", Jupiter: "teaching and advisory", Venus: "diplomacy and arts", Saturn: "hard work and administration", Rahu: "out-of-the-box innovation" };
  return traits[planet] || "dedicated effort";
};
const getSpouseTrait = (planet) => {
  const traits = { Sun: "authoritative and proud", Moon: "nurturing and sensitive", Mars: "dynamic and protective", Mercury: "youthful and intellectual", Jupiter: "wise and traditional", Venus: "romantic and accommodating", Saturn: "mature and responsible", Rahu: "unconventional" };
  return traits[planet] || "supportive qualities";
};

const getKarakamshaTalent = (planet) => {
  const talents = { 
    Sun: "government work, social service, and authoritative roles", 
    Moon: "education, fine arts, and hospitality", 
    Mars: "metallurgy, chemistry, engineering, and fire-related professions", 
    Mercury: "business, weaving, sculpting, and legal disputes", 
    Jupiter: "philosophy, religious leadership, and traditional Vedic knowledge", 
    Venus: "politics, passionate endeavors, and luxury goods", 
    Saturn: "ancient traditions, historical trades, and executing hard responsibilities", 
    Rahu: "machinery, archery, and navigating unconventional or dangerous paths",
    Ketu: "mathematics, astrology, and highly precise calculations" 
  };
  return talents[planet] || "spiritual dedication";
};

const getHouseTheme = (houseNum) => {
  const themes = {
    1: "self-discovery, physical vitality, and personal identity",
    2: "wealth accumulation, family values, and speech",
    3: "courage, individual efforts, and communication",
    4: "home life, emotional security, and inner peace",
    5: "creativity, intellect, children, and leadership",
    6: "service, overcoming obstacles, and daily routines",
    7: "partnerships, spouse, and public dealings",
    8: "transformation, sudden changes, and deep psychological growth",
    9: "dharma, higher learning, and spiritual seeking",
    10: "career trajectory, public status, and major life actions",
    11: "gains, network circles, and realizing ambitions",
    12: "spirituality, letting go, and foreign connections"
  };
  return themes[houseNum] || "overall life experience";
};

/**
 * Calculates all 12 Arudha Padas (A1 to A12) based on Jaimini Upadesha Sutras.
 * Applies standard Jaimini pada exceptions (if pada is 1st -> move to 10th; if 7th -> move to 4th).
 */
export const calculateAllArudhaPadas = (lagnaIndex, rasiPlacements) => {
  if (typeof lagnaIndex !== 'number' || !rasiPlacements) return [];
  const lagnaLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const padaMeta = [
    { house: 1, code: 'AL (A1)', shortCode: 'AL', name: 'Arudha Lagna', desc: 'Social image, public status, manifested reputation & wealth perception' },
    { house: 2, code: 'A2', shortCode: 'A2', name: 'Kosha / Dhana Pada', desc: 'Financial reserves, family status, food & movable wealth' },
    { house: 3, code: 'A3', shortCode: 'A3', name: 'Bhratri / Vikrama Pada', desc: 'Courage, initiative, siblings, communicative energy' },
    { house: 4, code: 'A4', shortCode: 'A4', name: 'Matri / Sukha Pada', desc: 'Vehicles, landed properties, educational foundation, comforts' },
    { house: 5, code: 'A5', shortCode: 'A5', name: 'Mantra / Putra Pada', desc: 'Intellect, children, speculative gains, creative intuition' },
    { house: 6, code: 'A6', shortCode: 'A6', name: 'Shatru / Roga Pada', desc: 'Competitors, litigation, debts, and physical vulnerabilities' },
    { house: 7, code: 'A7', shortCode: 'A7', name: 'Darapada', desc: 'Spouse, business partners, commercial contracts & attraction' },
    { house: 8, code: 'A8', shortCode: 'A8', name: 'Mrityu / Randra Pada', desc: 'Longevity, unforeseen transformations, hidden matters, vulnerability' },
    { house: 9, code: 'A9', shortCode: 'A9', name: 'Bhagya / Dharma Pada', desc: 'Fortune, father, religious pilgrimage, higher philosophy & grace' },
    { house: 10, code: 'A10', shortCode: 'A10', name: 'Rajya / Karma Pada', desc: 'Professional recognition, career leadership, tangible actions' },
    { house: 11, code: 'A11', shortCode: 'A11', name: 'Labha Pada', desc: 'Income streams, major material gains, fulfilled ambitions' },
    { house: 12, code: 'UL (A12)', shortCode: 'UL', name: 'Upapada Lagna', desc: 'Spiritual reality of marriage, marital longevity & domestic sacrifice' }
  ];

  return padaMeta.map(item => {
    const houseSign = (lagnaIndex + item.house - 1) % 12;
    const lord = lagnaLords[houseSign];
    const lordPos = rasiPlacements[lord];
    if (lordPos === undefined) return null;

    let dist = (lordPos - houseSign + 12) % 12;
    let pada = (lordPos + dist) % 12;

    // Jaimini exceptions
    if (pada === houseSign) {
      pada = (houseSign + 9) % 12;
    } else if (pada === (houseSign + 6) % 12) {
      pada = (houseSign + 3) % 12;
    }

    let houseFromLagna = ((pada - lagnaIndex + 12) % 12) + 1;

    return {
      house: item.house,
      code: item.code,
      shortCode: item.shortCode,
      name: item.name,
      desc: item.desc,
      signIndex: pada,
      signName: signs[pada],
      houseFromLagna,
      lord: lagnaLords[pada]
    };
  }).filter(Boolean);
};

/**
 * Calculates Karakamsha Lagna (KL), Swamsha, and Ishta Devata based on Atmakaraka (AK).
 */
export const calculateKarakamsha = (akPlanetObj, natalPlanets = [], lagnaIndex = 0) => {
  if (!akPlanetObj || akPlanetObj.fullDegree === undefined) return null;

  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const lagnaLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  
  const klRasiIndex = getD9RasiIndex(akPlanetObj.fullDegree);
  const houseFromLagna = ((klRasiIndex - lagnaIndex + 12) % 12) + 1;
  const ishtaRasiIndex = (klRasiIndex + 11) % 12; // 12th from Karakamsha
  const dharmaRasiIndex = (klRasiIndex + 8) % 12; // 9th from Karakamsha

  const ishtaLord = lagnaLords[ishtaRasiIndex];
  
  const ishtaDeities = {
    Sun: { deity: 'Lord Shiva / Sri Rama', desc: 'Supreme illumination, soul purity and righteousness' },
    Moon: { deity: 'Goddess Gauri / Sri Krishna', desc: 'Compassion, mental serenity, and unconditional love' },
    Mars: { deity: 'Lord Skanda (Kartikeya) / Lord Hanuman', desc: 'Valor, righteous courage, and protective power' },
    Mercury: { deity: 'Lord Maha Vishnu / Sri Rama', desc: 'Sustenance, supreme intellect, and dharmic wisdom' },
    Jupiter: { deity: 'Lord Samba Shiva / Guru', desc: 'Supreme guidance, spiritual realization, and divine grace' },
    Venus: { deity: 'Goddess Maha Lakshmi / Sri Radha', desc: 'Abundance, aesthetic bliss, and divine devotion' },
    Saturn: { deity: 'Lord Narayana / Sri Bhairava', desc: 'Austere discipline, karmic purification, and endurance' },
    Rahu: { deity: 'Goddess Durga / Sri Varaha', desc: 'Tantric victory, destruction of illusion, and fearlessness' },
    Ketu: { deity: 'Lord Ganesha / Sri Matsya (Moksha Karaka)', desc: 'Spiritual liberation, dissolution of ego, and detachment' }
  };

  return {
    signIndex: klRasiIndex,
    signName: signs[klRasiIndex],
    houseFromLagna,
    akPlanet: akPlanetObj.planet,
    ishtaRasiIndex,
    ishtaSignName: signs[ishtaRasiIndex],
    ishtaLord,
    ishtaDevata: ishtaDeities[ishtaLord]?.deity || 'Lord Maha Vishnu',
    ishtaDesc: ishtaDeities[ishtaLord]?.desc || 'Divine spiritual guide for soul liberation'
  };
};

/**
 * Evaluates core Jaimini Raja Yogas & Special Combinations.
 */
export const calculateJaiminiYogas = (karakas, arudhaLagna, darapadaA7, natalPlanets = [], lagnaIndex = 0) => {
  if (!karakas || !karakas.byKaraka) return [];
  const yogas = [];
  const { AK, AmK, BK, PK, DK } = karakas.byKaraka;

  const getPlanetRasi = (pName) => {
    return natalPlanets.find(p => (p.planet || p.name) === pName)?.rasiIndex;
  };

  const akRasi = AK ? getPlanetRasi(AK.planet) : null;
  const amkRasi = AmK ? getPlanetRasi(AmK.planet) : null;
  const pkRasi = PK ? getPlanetRasi(PK.planet) : null;
  const bkRasi = BK ? getPlanetRasi(BK.planet) : null;
  const dkRasi = DK ? getPlanetRasi(DK.planet) : null;

  // 1. Supreme Jaimini Raja Yoga: AK and AmK
  if (akRasi !== null && amkRasi !== null && AK && AmK) {
    const isConjunct = akRasi === amkRasi;
    const isAspected = getRashiAspects(akRasi).includes(amkRasi);
    if (isConjunct || isAspected) {
      yogas.push({
        title: "Maharaja Yoga (AK + AmK Association)",
        category: "Leadership & Power",
        type: "positive",
        badge: "Raja Yoga",
        description: `Your Soul Signifier (${AK.planet}) and Career Signifier (${AmK.planet}) are ${isConjunct ? 'conjunct in the same sign' : 'in mutual Jaimini Rashi aspect'}. In Jaimini Sutras, this is considered the paramount Raja Yoga, conferring high authority, public influence, and ministerial/executive competence.`
      });
    }
  }

  // 2. Gnana & Saraswati Yoga: AK + PK
  if (akRasi !== null && pkRasi !== null && AK && PK) {
    const isConjunct = akRasi === pkRasi;
    const isAspected = getRashiAspects(akRasi).includes(pkRasi);
    if (isConjunct || isAspected) {
      yogas.push({
        title: "Gnana & Saraswati Yoga (AK + PK)",
        category: "Wisdom & Intellect",
        type: "positive",
        badge: "Intellect",
        description: `Your Atmakaraka (${AK.planet}) and Putrakaraka (${PK.planet}) mutually aspect or unite. This grants deep philosophical intuition, creative scholarship, and natural mastery over intricate subjects.`
      });
    }
  }

  // 3. Srimantha Yoga: AK + DK
  if (akRasi !== null && dkRasi !== null && AK && DK) {
    const isConjunct = akRasi === dkRasi;
    const isAspected = getRashiAspects(akRasi).includes(dkRasi);
    if (isConjunct || isAspected) {
      yogas.push({
        title: "Srimantha Yoga (AK + DK)",
        category: "Prosperity & Partnerships",
        type: "positive",
        badge: "Wealth",
        description: `Your Soul Planet (${AK.planet}) connects with your Partner Planet (${DK.planet}). This indicates material elevation, mutual respect, and prosperity flowing through marriage, alliances, and joint public endeavors.`
      });
    }
  }

  // 4. Guru-Kripa Yoga: AK + BK
  if (akRasi !== null && bkRasi !== null && AK && BK) {
    const isConjunct = akRasi === bkRasi;
    const isAspected = getRashiAspects(akRasi).includes(bkRasi);
    if (isConjunct || isAspected) {
      yogas.push({
        title: "Guru-Kripa Yoga (AK + BK)",
        category: "Spiritual Protection",
        type: "positive",
        badge: "Spiritual",
        description: `Mutual aspect between Atmakaraka (${AK.planet}) and Bhratrukaraka (${BK.planet}) ensures spiritual mentors, elder guides, and divine counsel during crucial life decisions.`
      });
    }
  }

  // 5. Arudha Lagna (AL) and Darapada (A7) Harmony
  if (arudhaLagna && darapadaA7) {
    let mutualDist = (darapadaA7.signIndex - arudhaLagna.signIndex + 12) % 12 + 1;
    if ([1, 4, 7, 10, 5, 9].includes(mutualDist)) {
      yogas.push({
        title: "Kalyana Pada Yoga (AL & A7 in Kendra / Trikona)",
        category: "Relational Harmony",
        type: "positive",
        badge: "Harmony",
        description: `Your Arudha Lagna (${arudhaLagna.signName}) and Darapada (${darapadaA7.signName}) sit in a mutually supportive ${mutualDist}th relationship. The world views your partnerships as harmonious, cooperative, and socially elevating.`
      });
    } else if ([6, 8, 2, 12].includes(mutualDist)) {
      yogas.push({
        title: "Shadashtaka / Dwirdwadasa Pada (AL & A7)",
        category: "Relational Dynamics",
        type: "neutral",
        badge: "Adjustment",
        description: `Your Arudha Lagna and Darapada are situated in a ${mutualDist === 6 || mutualDist === 8 ? '6/8 (Shadashtaka)' : '2/12 (Dwirdwadasa)'} distance. This denotes distinct individual temperaments in business or marital partnerships, benefiting from conscious shared goals.`
      });
    }
  }

  // 6. Shubha Argala on Arudha Lagna
  if (arudhaLagna) {
    const alIndex = arudhaLagna.signIndex;
    const benefics = ['Jupiter', 'Venus', 'Mercury'];
    const planetsIn2nd = natalPlanets.filter(p => p.rasiIndex === (alIndex + 1) % 12 && benefics.includes(p.planet));
    const planetsIn11th = natalPlanets.filter(p => p.rasiIndex === (alIndex + 10) % 12 && benefics.includes(p.planet));
    if (planetsIn2nd.length > 0 || planetsIn11th.length > 0) {
      yogas.push({
        title: "Shubha Dhana Argala on Arudha Lagna",
        category: "Status & Wealth",
        type: "positive",
        badge: "Prosperity",
        description: `Benefic planets (${[...planetsIn2nd, ...planetsIn11th].map(p => p.planet).join(', ')}) intervene in the 2nd or 11th from your Arudha Lagna. Jaimini Sutras state this confers sustained financial stability and societal honor.`
      });
    }
  }

  return yogas;
};

/**
 * Calculates Argala and Virodha Argala for a selected sign.
 */
export const calculateArgalaForSign = (selectedRasi, natalPlanets = []) => {
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const getOccupants = (rasiIdx) => natalPlanets.filter(p => p.rasiIndex === rasiIdx).map(p => p.planet);

  const argalaPairs = [
    { type: 'Dhana Argala', house: 2, rasiIdx: (selectedRasi + 1) % 12, obsHouse: 12, obsRasiIdx: (selectedRasi + 11) % 12, desc: 'Sustenance, family reserves & speech' },
    { type: 'Sukha Argala', house: 4, rasiIdx: (selectedRasi + 3) % 12, obsHouse: 10, obsRasiIdx: (selectedRasi + 9) % 12, desc: 'Domestic peace, emotional happiness & assets' },
    { type: 'Labha Argala', house: 11, rasiIdx: (selectedRasi + 10) % 12, obsHouse: 3, obsRasiIdx: (selectedRasi + 2) % 12, desc: 'Financial gains, fulfilled desires & network' },
    { type: 'Putra/Mantra Argala', house: 5, rasiIdx: (selectedRasi + 4) % 12, obsHouse: 9, obsRasiIdx: (selectedRasi + 8) % 12, desc: 'Creative intelligence, scholarship & mantras' }
  ];

  return argalaPairs.map(pair => {
    const planetsInArgala = getOccupants(pair.rasiIdx);
    const planetsInVirodha = getOccupants(pair.obsRasiIdx);
    const hasArgala = planetsInArgala.length > 0;
    const isObstructed = hasArgala && (planetsInVirodha.length >= planetsInArgala.length);

    return {
      type: pair.type,
      house: pair.house,
      signName: signs[pair.rasiIdx],
      planets: planetsInArgala,
      obsHouse: pair.obsHouse,
      obsSignName: signs[pair.obsRasiIdx],
      obsPlanets: planetsInVirodha,
      hasArgala,
      isObstructed,
      status: !hasArgala ? 'No intervention' : (isObstructed ? 'Obstructed (Virodha Argala)' : 'Active (Unobstructed)'),
      desc: pair.desc
    };
  });
};


