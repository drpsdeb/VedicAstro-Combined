import { getPositionsForProfile, RASIS, getJulianDay } from './ephemerisEngine.js';

// Normalization function to keep angles in [0, 360) range
const norm = (deg) => ((deg % 360) + 360) % 360;
const rad = (deg) => deg * Math.PI / 180;
const deg = (rad) => rad * 180 / Math.PI;

function calcPlanet(d, L0, n, e, p, a) {
  const M = norm(L0 + n * d - p);
  const C = (180/Math.PI) * ( (2*e - 0.25*e*e*e)*Math.sin(rad(M)) + 1.25*e*e*Math.sin(rad(2*M)) );
  const L_helio = norm(M + C + p);
  const R = a * (1 - e*e) / (1 + e*Math.cos(rad(M+C)));
  return { L: rad(L_helio), R: R };
}

function getGeo(pD, dVal, eD) {
  const p = calcPlanet(dVal, ...pD);
  const dx = p.R * Math.cos(p.L) - eD.R * Math.cos(eD.L);
  const dy = p.R * Math.sin(p.L) - eD.R * Math.sin(eD.L);
  return norm(deg(Math.atan2(dy, dx)));
}

function isRetrograde(pD, dVal, earth, earthPrev) {
  const g1 = getGeo(pD, dVal, earth);
  const g0 = getGeo(pD, dVal - 0.01, earthPrev);
  let diff = g1 - g0;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff < 0;
}

// J2000 Orbital elements for outer planets [L0, n, e, p, a]
const URANUS_PARAMS = [313.23218, 0.011731, 0.04716771, 170.96424, 19.19126393];
const NEPTUNE_PARAMS = [304.88003, 0.005981, 0.00858587, 44.97135, 30.06896348];
const PLUTO_PARAMS = [238.92881, 0.003975, 0.24880766, 224.06676, 39.48168677];

export function getWesternPositionsForProfile(profile) {
  const data = getPositionsForProfile(profile);
  if (!data) return null;

  const ayanamsa = data.ayanamsa || 0;

  // 1. Shift existing sidereal coordinates to Tropical by adding Ayanamsa
  const tropicalPlanets = data.planets.map(p => {
    const tropLong = norm(p.longitude + ayanamsa);
    const rasiIdx = Math.floor(tropLong / 30);
    return {
      ...p,
      longitude: tropLong,
      fullDegree: tropLong,
      rasiIndex: rasiIdx,
      rasi: RASIS[rasiIdx].name,
      rasiDegrees: tropLong % 30,
      ruler: RASIS[rasiIdx].ruler
    };
  });

  const tropLagnaLong = norm(data.lagna.longitude + ayanamsa);
  const tropLagnaRasiIdx = Math.floor(tropLagnaLong / 30);

  const lagna = {
    longitude: tropLagnaLong,
    rasi: RASIS[tropLagnaRasiIdx].name,
    rasiDegrees: tropLagnaLong % 30,
    ruler: RASIS[tropLagnaRasiIdx].ruler
  };

  // 2. Compute outer planets (Uranus, Neptune, Pluto) in Tropical coordinates
  // We need to calculate 'd' for the birthDate
  const timeStr = profile.time || profile.tob || '12:00';
  const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
  const [y, m, dVal] = String(profile.dob).split('-').map(Number);
  const [hr, min] = String(timeStr).split(':').map(Number);
  
  const birthDate = new Date(Date.UTC(y, m - 1, dVal, hr, min) - (tz * 3600000));
  const jd_ut = getJulianDay(birthDate);
  const d = jd_ut - 2451545.0;

  const earth = calcPlanet(d, 100.46, 0.985647, 0.0167, 102.93, 1.000);
  const earthPrev = calcPlanet(d - 0.01, 100.46, 0.985647, 0.0167, 102.93, 1.000);

  const outerPlanets = [
    { name: 'Uranus', params: URANUS_PARAMS },
    { name: 'Neptune', params: NEPTUNE_PARAMS },
    { name: 'Pluto', params: PLUTO_PARAMS }
  ].map(op => {
    const l = getGeo(op.params, d, earth);
    const isRetro = isRetrograde(op.params, d, earth, earthPrev);
    const rasiIdx = Math.floor(l / 30);
    return {
      planet: op.name,
      name: op.name,
      l: l,
      longitude: l,
      fullDegree: l,
      rasiIndex: rasiIdx,
      rasi: RASIS[rasiIdx].name,
      rasiDegrees: l % 30,
      ruler: RASIS[rasiIdx].ruler,
      isRetro: isRetro
    };
  });

  // Combine inner and outer planets
  // We place outer planets before Rahu and Ketu for standard order: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Uranus, Neptune, Pluto, Rahu, Ketu
  const finalPlanets = [];
  const innerList = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  innerList.forEach(name => {
    const found = tropicalPlanets.find(p => p.name === name);
    if (found) finalPlanets.push(found);
  });
  
  finalPlanets.push(...outerPlanets);

  ['Rahu', 'Ketu'].forEach(name => {
    const found = tropicalPlanets.find(p => p.name === name);
    if (found) finalPlanets.push(found);
  });

  return {
    ...data,
    planets: finalPlanets,
    lagnaIndex: tropLagnaRasiIdx,
    lagnaDegree: tropLagnaLong,
    lagna: lagna,
    moonDegree: norm(data.moonDegree + ayanamsa),
    ayanamsa: 0
  };
}

export function calculateAspects(planets) {
  const aspectsList = [];
  const majorAspects = [
    { name: 'Conjunction', angle: 0, orb: 8, color: 'text-amber-600', stroke: '#d97706', symbol: '☌' },
    { name: 'Sextile', angle: 60, orb: 6, color: 'text-emerald-600', stroke: '#059669', symbol: '⚹' },
    { name: 'Square', angle: 90, orb: 8, color: 'text-rose-600', stroke: '#e11d48', symbol: '□' },
    { name: 'Trine', angle: 120, orb: 8, color: 'text-blue-600', stroke: '#2563eb', symbol: '△' },
    { name: 'Opposition', angle: 180, orb: 8, color: 'text-purple-600', stroke: '#7c3aed', symbol: '☍' }
  ];

  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const p1 = planets[i];
      const p2 = planets[j];
      
      let diff = Math.abs(p1.longitude - p2.longitude);
      let angle = diff > 180 ? 360 - diff : diff;

      for (const aspect of majorAspects) {
        if (Math.abs(angle - aspect.angle) <= aspect.orb) {
          aspectsList.push({
            p1: p1.name,
            p2: p2.name,
            aspectName: aspect.name,
            angle: aspect.angle,
            exactAngle: angle,
            orb: Math.abs(angle - aspect.angle).toFixed(2),
            color: aspect.color,
            stroke: aspect.stroke,
            symbol: aspect.symbol
          });
        }
      }
    }
  }

  return aspectsList;
}

export function generateWesternAIPrompt({ profile, planets, lagna, aspects, houseSystem }) {
  const planetListStr = planets.map(p => 
    `- ${p.name}: ${p.fullDegree.toFixed(2)}° in ${p.rasi} (House ${p.house}) ${p.isRetro ? '[Retrograde]' : ''}`
  ).join('\n');

  const aspectsStr = aspects.map(a => 
    `- ${a.p1} ${a.aspectName} ${a.p2} (orb: ${a.orb}°)`
  ).join('\n') || 'None';

  return `You are a professional Western Astrologer. Analyze the following Tropical Natal Chart:
Name: ${profile.name}
Gender: ${profile.gender}
Birth: ${profile.dob} at ${profile.time}
Coordinates: Lat: ${profile.lat}, Lon: ${profile.lon}
House System: ${houseSystem}

Ascendant (AC): ${lagna.longitude.toFixed(2)}° in ${lagna.rasi}

Planetary Placements:
${planetListStr}

Major Aspects:
${aspectsStr}

Provide a comprehensive, warm, and professional Western astrological reading (approx 4-5 paragraphs). Focus on:
1. **The Big Three**: Synthesis of the Sun, Moon, and Ascendant signs and their core personality dynamics.
2. **Key Inner Planet Themes**: Mercury, Venus, and Mars placements and aspects influencing communication, relationships, and action.
3. **Major Aspects and Configurations**: Analyze the most significant planetary aspects (e.g., squares, trines, oppositions) and their life lessons.
4. **House Focus**: Highlights of key houses containing clusters of planets.
5. **Practical Guidance**: Evolutionary advice for personal growth based on their current strengths and lessons.

Use rich, modern, psychological Western astrology terminology (e.g., archetypes, shadows, evolutionary paths, growth). Do not use Vedic terminology like dashas, nakshatras, or yogas. Keep the tone insightful, positive, and practical. Write the reading in ${profile.language || 'English'}.`;
}

export function generateWesternQuestionPrompt({ profile, planets, lagna, aspects, houseSystem, question }) {
  const planetListStr = planets.map(p => 
    `- ${p.name}: ${p.fullDegree.toFixed(2)}° in ${p.rasi} (House ${p.house}) ${p.isRetro ? '[Retrograde]' : ''}`
  ).join('\n');

  const aspectsStr = aspects.map(a => 
    `- ${a.p1} ${a.aspectName} ${a.p2} (orb: ${a.orb}°)`
  ).join('\n') || 'None';

  return `You are a professional Western Astrologer. A client is asking a specific question based on their Tropical Natal Chart.

Client Name: ${profile.name}
Gender: ${profile.gender}
Birth: ${profile.dob} at ${profile.time}
Coordinates: Lat: ${profile.lat}, Lon: ${profile.lon}
House System: ${houseSystem}
Ascendant (AC): ${lagna.longitude.toFixed(2)}° in ${lagna.rasi}

Planetary Placements:
${planetListStr}

Major Aspects:
${aspectsStr}

CLIENT'S SPECIFIC QUESTION:
"${question}"

Provide a detailed, warm, and professional Western astrological reading (approx 3-4 paragraphs) focusing DIRECTLY on answering the client's question using their planetary placements, houses, and aspects.
Analyze:
1. Which specific planets, signs, and houses in their chart govern the themes of their question.
2. How the placements and aspects in their chart describe their current challenges, opportunities, and potential path forward regarding this question.
3. Evolutionary advice and practical guidance specifically answering their question.

Maintain an empathetic, modern psychological Western astrology tone. Do not use Vedic terminology. Write the reading in ${profile.language || 'English'}.`;
}
