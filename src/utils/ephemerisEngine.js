// ============================================================================
// 🧠 VEDIC ASTROLOGY EPHEMERIS ENGINE, LORE & DATABASE (UNIFIED)
// ============================================================================

import { calculateYogas } from './yoga.js';
import { calculateSpiritualYogas } from './SpiritualEngine.js';
import { fetchPlanetaryData } from './apiService.js';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseApp from '../components/firebase.js';

// Helper function to update Firestore cache with the live AstrologyAPI response
async function cacheNatalDataInFirestore(profileId, apiResponseData) {
  try {
    const auth = getAuth(firebaseApp);
    const user = auth.currentUser;
    if (!user) {
      console.log('🌌 [Firestore Cache] No authenticated user. Skipping cache write.');
      return;
    }
    const db = getFirestore(firebaseApp);
    const appId = 'vedic-astro-live';
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', profileId);
    
    await updateDoc(docRef, {
      natalData: apiResponseData
    });
    console.log(`🔥 [Firestore Cache] Successfully cached natalData for profile: ${profileId}`);
  } catch (error) {
    console.error('❌ [Firestore Cache] Error updating doc:', error);
  }
}
export const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", 
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", 
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", 
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", 
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

export const NAK_SHORTS = [
  "ASW", "BHA", "KRI", "ROH", "MRI", "ARD", 
  "PUN", "PUS", "ASL", "MAG", "PPH", "UPH", 
  "HAS", "CHI", "SWA", "VIS", "ANU", "JYE", 
  "MUL", "PAS", "UAS", "SHR", "DHA", "SHA", 
  "PBP", "UBP", "REV"
];

export const RASIS = [
  { name: "Aries", ruler: "Mars" }, { name: "Taurus", ruler: "Venus" },
  { name: "Gemini", ruler: "Mercury" }, { name: "Cancer", ruler: "Moon" },
  { name: "Leo", ruler: "Sun" }, { name: "Virgo", ruler: "Mercury" },
  { name: "Libra", ruler: "Venus" }, { name: "Scorpio", ruler: "Mars" },
  { name: "Sagittarius", ruler: "Jupiter" }, { name: "Capricorn", ruler: "Saturn" },
  { name: "Aquarius", ruler: "Saturn" }, { name: "Pisces", ruler: "Jupiter" }
];

export const RASHI_LORDS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'
];

export const GRAHAS = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'
];

export const getD1RasiIndex = (deg) => Math.floor((((deg % 360) + 360) % 360) / 30) % 12;
export const getD2RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = s % 30; return (r % 2 === 0) ? (d < 15 ? 4 : 3) : (d < 15 ? 3 : 4); };
export const getD3RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / 10); return (r + d * 4) % 12; };
export const getD4RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / 7.5); return (r + d * 3) % 12; };
export const getD6RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; return ((Math.floor(s / 30) % 2 === 0 ? 0 : 6) + Math.floor((s % 30) / 5)) % 12; };
export const getD7RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / (30 / 7)); const start = (r % 2 === 0) ? r : (r + 6) % 12; return (start + d) % 12; };
export const getD9RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; return ([0, 9, 6, 3][Math.floor(s / 30) % 4] + Math.floor((s % 30) / (40 / 12))) % 12; };
export const getD10RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); return ((r % 2 === 0 ? r : r + 8) + Math.floor((s % 30) / 3)) % 12; };
export const getD11RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / (30 / 11)); return (12 - r + d) % 12; };
export const getD12RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / 2.5); return (r + d) % 12; };
export const getD16RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / 1.875); const start = (r % 3) * 4; return (start + d) % 12; };
export const getD20RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); return (([0, 8, 4][r % 3]) + Math.floor((s % 30) / 1.5)) % 12; };
export const getD24RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / 1.25); const start = (r % 2 === 0) ? 4 : 3; return (start + d) % 12; };
export const getD27RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / (30 / 27)); const start = (r % 4) * 3; return (start + d) % 12; };
export const getD30RasiIndex = (deg) => {
  const s = ((deg % 360) + 360) % 360;
  const r = Math.floor(s / 30);
  const d = s % 30;
  const isOdd = r % 2 === 0;
  if (isOdd) {
    if (d < 5) return 0;
    if (d < 10) return 10;
    if (d < 18) return 8;
    if (d < 25) return 2;
    return 6;
  } else {
    if (d < 5) return 1;
    if (d < 12) return 5;
    if (d < 20) return 11;
    if (d < 25) return 9;
    return 7;
  }
};
export const getD60RasiIndex = (deg) => { const s = ((deg % 360) + 360) % 360; const r = Math.floor(s / 30); const d = Math.floor((s % 30) / 0.5); return (r + d) % 12; };

export function getJulianDay(dateObj) {
  if (!dateObj || isNaN(dateObj.getTime())) return 0;
  const yr = dateObj.getUTCFullYear();
  const mo = dateObj.getUTCMonth() + 1;
  const dy = dateObj.getUTCDate();
  const hr = dateObj.getUTCHours();
  const mn = dateObj.getUTCMinutes();
  const sc = dateObj.getUTCSeconds();
  const ms = dateObj.getUTCMilliseconds();
  
  // Cutoff: October 15, 1582 Gregorian
  const isGregorian = (yr > 1582) || (yr === 1582 && mo > 10) || (yr === 1582 && mo === 10 && dy >= 15);
  
  if (!isGregorian) {
    let y = yr;
    let m = mo;
    let d = dy + (hr + mn / 60 + (sc + ms / 1000) / 3600) / 24;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d - 1524.5;
  } else {
    return (dateObj.getTime() / 86400000) + 2440587.5;
  }
}

// ==========================================
// MODULE 1: HIGH-PRECISION OFFLINE EPHEMERIS ENGINE
// ==========================================
export const OfflineEphemeris = {
  norm: (deg) => ((deg % 360) + 360) % 360,
  rad: (deg) => deg * Math.PI / 180,
  deg: (rad) => rad * 180 / Math.PI,
  
  getDeltaT: function(year) { return 69.4 / 86400.0; },
  getAyanamsa: function(T) { return 23.853055 + (1.396971 * T); },
  
  calcPlanet: function(d, L0, n, e, p, a) {
     const M = this.norm(L0 + n * d - p);
     const C = (180/Math.PI) * ( (2*e - 0.25*e*e*e)*Math.sin(this.rad(M)) + 1.25*e*e*Math.sin(this.rad(2*M)) );
     const L_helio = this.norm(M + C + p);
     const R = a * (1 - e*e) / (1 + e*Math.cos(this.rad(M+C)));
     return { L: this.rad(L_helio), R: R };
  },

  getTrueLagna: function(dateObj, lat, lon, ayanamsa) {
     const jd = getJulianDay(dateObj);
     const t = (jd - 2451545.0) / 36525.0;
     let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0);
     const lst = this.norm(this.norm(gmst) + lon);
     const eps = 23.439291 - 0.0130042 * t;
     const y = Math.cos(this.rad(lst));
     const x = -(Math.sin(this.rad(lst)) * Math.cos(this.rad(eps)) + Math.tan(this.rad(lat)) * Math.sin(this.rad(eps)));
     return this.norm(this.norm(this.deg(Math.atan2(y, x))) - ayanamsa);
  },

  getSunTimes: function(dateObj, lat, lon, tzone) {
      const start = new Date(dateObj.getFullYear(), 0, 0);
      const diff = dateObj - start + (start.getTimezoneOffset() - dateObj.getTimezoneOffset()) * 60000;
      const dY = Math.floor(diff / 86400000);
      const gamma = (2 * Math.PI / 365) * (dY - 1 + 12 / 24);
      const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
      const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma);
      const rL = lat * Math.PI / 180;
      let cos_ha = (Math.cos(90.833 * Math.PI / 180) / (Math.cos(rL) * Math.cos(decl))) - Math.tan(rL) * Math.tan(decl);
      const ha_deg = Math.acos(Math.max(-1, Math.min(1, cos_ha))) * 180 / Math.PI;
      const n_utc = 720 - 4 * lon - eqTime;
      const formatTime = (mins) => {
          let lm = ((mins + (tzone * 60)) % 1440 + 1440) % 1440;
          const h = Math.floor(lm / 60), m = Math.floor(lm % 60);
          return { frac: lm / 60, timeStr: `${h === 0 ? 12 : (h > 12 ? h - 12 : h)}:${m.toString().padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}` };
      };
      const sunriseVal = formatTime(n_utc - 4 * ha_deg);
      const sunsetVal = formatTime(n_utc + 4 * ha_deg);
      const noonVal = formatTime(n_utc);
      return {
          sunrise: sunriseVal,
          sunset: sunsetVal,
          noon: noonVal,
          sunriseFrac: sunriseVal.frac,
          sunsetFrac: sunsetVal.frac,
          noonFrac: noonVal.frac,
          tzone: tzone
      };
  },

  getPositions: function(dateObj, lat, lon) {
     if (!dateObj || isNaN(dateObj.getTime())) {
        return {
           planets: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].map(g => ({
              planet: g, name: g, l: 0, isRetro: false, longitude: 0, rasiIndex: 0, rasi: 'Aries', rasiDegrees: 0, nakshatra: 'Ashwini', pada: 1, ruler: 'Mars'
           })),
           lagnaIndex: 0,
           lagnaDegree: 0,
           ayanamsa: 0
        };
     }
     const jd_ut = getJulianDay(dateObj);
     const T = (jd_ut - 2451545.0) / 36525.0; 
     const d = jd_ut - 2451545.0; 
     const ayanamsa = this.getAyanamsa(T);

     const earth = this.calcPlanet(d, 100.46, 0.985647, 0.0167, 102.93, 1.000);
     const e_prev = this.calcPlanet(d - 0.01, 100.46, 0.985647, 0.0167, 102.93, 1.000); 
     const sun_geo = this.norm(this.deg(earth.L) + 180);

     const L_prime = this.norm(218.3164477 + 481267.88123421 * T);
     const D_elong = this.norm(297.8501921 + 445267.1114034 * T);
     const M_sun   = this.norm(357.5291092 + 35999.0502909 * T);
     const M_prime = this.norm(134.9633964 + 477198.8675055 * T);
     const F_node  = this.norm(93.2720950 + 483202.0175233 * T);

     const mT = [[6.288,0,1,0,0], [1.274,2,-1,0,0], [0.658,2,0,0,0], [0.213,0,2,0,0], [-0.185,0,0,1,0], [-0.114,0,0,0,2]];
     let moon_geo = L_prime;
     mT.forEach(t => moon_geo += t[0] * Math.sin(this.rad(t[1]*D_elong + t[2]*M_prime + t[3]*M_sun + t[4]*F_node)));
     moon_geo = this.norm(moon_geo);

     const omega = this.norm(125.04452 - 1934.136261 * T);
     
     const getGeo = (pD, dVal, eD) => {
        const p = this.calcPlanet(dVal, ...pD);
        const dx = p.R * Math.cos(p.L) - eD.R * Math.cos(eD.L);
        const dy = p.R * Math.sin(p.L) - eD.R * Math.sin(eD.L);
        return this.norm(this.deg(Math.atan2(dy, dx)));
     };

     const isR = (pD) => this.norm(getGeo(pD, d, earth) - getGeo(pD, d - 0.01, e_prev)) > 180;

     const positions = [
        { planet: 'Sun', l: sun_geo, isRetro: false }, { planet: 'Moon', l: moon_geo, isRetro: false },
        { planet: 'Mars', l: getGeo([355.45, 0.524, 0.093, 336.04, 1.523], d, earth), isRetro: isR([355.45, 0.524, 0.093, 336.04, 1.523]) },
        { planet: 'Mercury', l: getGeo([252.25, 4.092, 0.205, 77.45, 0.387], d, earth), isRetro: isR([252.25, 4.092, 0.205, 77.45, 0.387]) },
        { planet: 'Jupiter', l: getGeo([34.40, 0.083, 0.048, 14.75, 5.204], d, earth), isRetro: isR([34.40, 0.083, 0.048, 14.75, 5.204]) },
        { planet: 'Venus', l: getGeo([181.98, 1.602, 0.006, 131.56, 0.723], d, earth), isRetro: isR([181.98, 1.602, 0.006, 131.56, 0.723]) },
        { planet: 'Saturn', l: getGeo([50.08, 0.033, 0.054, 92.43, 9.582], d, earth), isRetro: isR([50.08, 0.033, 0.054, 92.43, 9.582]) },
        { planet: 'Rahu', l: omega, isRetro: true }, { planet: 'Ketu', l: this.norm(omega + 180), isRetro: true }
     ];

     const sidereal = positions.map(p => {
         const deg = this.norm(p.l - ayanamsa);
         const rasiIdx = Math.floor(deg / 30);
         const totalNakshatras = (deg * 27) / 360;
         const nakIndex = Math.floor(totalNakshatras) % 27;
         const pada = Math.floor((totalNakshatras % 1) * 4) + 1;
         
         return {
             ...p,
             name: p.planet,
             longitude: deg,
             fullDegree: deg,
             rasiIndex: rasiIdx,
             rasi: RASIS[rasiIdx].name,
             rasiDegrees: deg % 30,
             nakshatra: NAKSHATRAS[nakIndex],
             pada: pada,
             ruler: RASIS[rasiIdx].ruler
         };
     });

     const lagnaSidereal = this.getTrueLagna(dateObj, lat, lon, ayanamsa);
     const lagnaRasiIdx = Math.floor(lagnaSidereal / 30);
     return {
         planets: sidereal,
         lagnaIndex: lagnaRasiIdx,
         lagnaDegree: lagnaSidereal,
         lagna: {
             longitude: lagnaSidereal,
             rasi: RASIS[lagnaRasiIdx].name,
             rasiDegrees: lagnaSidereal % 30,
             ruler: RASIS[lagnaRasiIdx].ruler
         },
         moonDegree: this.norm(moon_geo - ayanamsa),
         ayanamsa: ayanamsa
     };
  }
};

// Map AstrologyAPI planets response to local format
function mapAstrologyAPIResponse(apiData) {
  if (!Array.isArray(apiData)) return null;

  const getCleanName = (name) => {
    if (!name) return '';
    const nameMap = {
      sun: 'Sun',
      moon: 'Moon',
      mars: 'Mars',
      mercury: 'Mercury',
      jupiter: 'Jupiter',
      venus: 'Venus',
      saturn: 'Saturn',
      rahu: 'Rahu',
      ketu: 'Ketu',
      ascendant: 'Ascendant',
      ayanamsa: 'Ayanamsa'
    };
    return nameMap[name.toLowerCase()] || name;
  };

  // Find the Ascendant entry
  const ascendantEntry = apiData.find(item => getCleanName(item.name) === 'Ascendant');
  const lagnaSidereal = ascendantEntry ? ascendantEntry.fullDegree : 0;
  const lagnaRasiIdx = Math.floor(lagnaSidereal / 30);

  // Find the Moon entry to get moonDegree
  const moonEntry = apiData.find(item => getCleanName(item.name) === 'Moon');
  const moonDegree = moonEntry ? moonEntry.fullDegree : 0;

  // Map planets
  const mappedPlanets = apiData
    .filter(item => {
      const clean = getCleanName(item.name);
      return clean !== 'Ascendant' && clean !== 'Ayanamsa';
    })
    .map(p => {
      const clean = getCleanName(p.name);
      const deg = p.fullDegree;
      const rasiIdx = Math.floor(deg / 30);
      const totalNakshatras = (deg * 27) / 360;
      const nakIndex = Math.floor(totalNakshatras) % 27;
      const pada = Math.floor((totalNakshatras % 1) * 4) + 1;

      return {
        planet: clean,
        name: clean,
        l: p.fullDegree,
        longitude: p.fullDegree,
        fullDegree: p.fullDegree,
        rasiIndex: rasiIdx,
        rasi: RASIS[rasiIdx].name,
        rasiDegrees: p.fullDegree % 30,
        nakshatra: p.nakshatra || NAKSHATRAS[nakIndex],
        pada: p.nakshatra_pad || pada,
        ruler: RASIS[rasiIdx].ruler,
        isRetro: p.isRetro === true || p.isRetro === 'true'
      };
    });

  // Find Ayanamsa
  const ayanamsaEntry = apiData.find(item => getCleanName(item.name) === 'Ayanamsa');
  const ayanamsa = ayanamsaEntry ? ayanamsaEntry.fullDegree : 23.85;

  return {
    planets: mappedPlanets,
    lagnaIndex: lagnaRasiIdx,
    lagnaDegree: lagnaSidereal,
    lagna: {
      longitude: lagnaSidereal,
      rasi: RASIS[lagnaRasiIdx].name,
      rasiDegrees: lagnaSidereal % 30,
      ruler: RASIS[lagnaRasiIdx].ruler
    },
    moonDegree: moonDegree,
    ayanamsa: ayanamsa
  };
}

// Helper to calculate high-precision positions directly from a normalized profile
export function getPositionsForProfile(profile) {
  if (!profile || !profile.dob) return null;
  const timeStr = profile.time || profile.tob || '12:00';
  const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
  const lat = Number(profile.lat ?? 17.3850);
  const lon = Number(profile.lon ?? 78.4867);
  const cleanDob = String(profile.dob).trim();
  const parts = cleanDob.includes('/') ? cleanDob.split('/') : cleanDob.split('-');
  let y, m, d;
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      [y, m, d] = parts.map(Number);
    } else {
      [d, m, y] = parts.map(Number);
    }
  }
  const [hr, min] = String(timeStr).split(':').map(Number);
  if (![y, m, d, hr, min, tz, lat, lon].every(Number.isFinite)) return null;
  const birthDate = new Date(Date.UTC(y, m - 1, d, hr, min) - (tz * 3600000));

  // --- CONDITIONAL CACHING GATE: Firestore Cache Check ---
  if (profile.natalData && !profile.isTemp && !profile.ignoreCache) {
    let mapped = null;
    if (Array.isArray(profile.natalData)) {
      mapped = mapAstrologyAPIResponse(profile.natalData);
    } else if (typeof profile.natalData === 'object' && Array.isArray(profile.natalData.planets)) {
      mapped = profile.natalData;
    }
    if (mapped) {
      console.log(`⚡ [Firestore Cache Hit] Rendering chart instantly for profile: ${profile.name || profile.id}`);
      return mapped;
    }
  }

  // If precise calculation toggle is active, try using cached AstrologyAPI data
  if (typeof window !== 'undefined' && localStorage.getItem('use_precise_api') === 'true') {
    const apiKey = localStorage.getItem('astrology_api_key') || localStorage.getItem('API_KEY');
    const userId = localStorage.getItem('astrology_user_id') || localStorage.getItem('USER_ID');
    
    if (apiKey && userId) {
      const cacheKey = `astroapi_cache_${profile.dob}_${timeStr}_${lat}_${lon}_${tz}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          const mapped = mapAstrologyAPIResponse(parsed);
          if (mapped) return mapped;
        } catch (e) {
          console.error('Failed to parse cached positions:', e);
        }
      }

      // If not cached, trigger a background fetch to populate the cache
      if (!window._fetchingAstrologyAPI) {
        window._fetchingAstrologyAPI = {};
      }
      
      if (!window._fetchingAstrologyAPI[cacheKey]) {
        window._fetchingAstrologyAPI[cacheKey] = true;
        
        // Dispatch fetching event
        window.dispatchEvent(new CustomEvent('planetary_positions_fetching'));
        
        fetchPlanetaryData(profile)
          .then(data => {
            if (data && Array.isArray(data)) {
              localStorage.setItem(cacheKey, JSON.stringify(data));
              
              // --- CONDITIONAL CACHING GATE: Save to Firestore ---
              if (profile.id) {
                cacheNatalDataInFirestore(profile.id, data);
              }
              
              // Dispatch event to notify React components to update
              window.dispatchEvent(new CustomEvent('planetary_positions_updated'));
              window.dispatchEvent(new CustomEvent('planetary_positions_fetch_success'));
            } else {
              const errMsg = (data && (data.msg || data.error || data.message)) || 'Response from API is not a valid array.';
              window.dispatchEvent(new CustomEvent('planetary_positions_fetch_failed', {
                detail: String(errMsg)
              }));
            }
          })
          .catch(err => {
            console.error('Background AstrologyAPI fetch failed:', err);
            window.dispatchEvent(new CustomEvent('planetary_positions_fetch_failed', {
              detail: err.message || 'Unknown network error'
            }));
          })
          .finally(() => {
            delete window._fetchingAstrologyAPI[cacheKey];
          });
      }
    }
  }

  return OfflineEphemeris.getPositions(birthDate, lat, lon);
}

export function getTransitPositions(dateObj, lat, lon, tzone = 5.5) {
  if (typeof window !== 'undefined' && localStorage.getItem('use_precise_api') === 'true') {
    // Round to nearest 5 minutes to prevent spamming background requests
    const roundedTime = new Date(dateObj.getTime());
    const minutes = roundedTime.getMinutes();
    const roundedMinutes = Math.floor(minutes / 5) * 5;
    roundedTime.setMinutes(roundedMinutes);
    roundedTime.setSeconds(0);
    roundedTime.setMilliseconds(0);

    const year = roundedTime.getFullYear();
    const month = String(roundedTime.getMonth() + 1).padStart(2, '0');
    const day = String(roundedTime.getDate()).padStart(2, '0');
    const dobStr = `${year}-${month}-${day}`;
    
    const hour = String(roundedTime.getHours()).padStart(2, '0');
    const min = String(roundedTime.getMinutes()).padStart(2, '0');
    const timeStr = `${hour}:${min}`;

    const tempProfile = {
      dob: dobStr,
      time: timeStr,
      lat,
      lon,
      tzone
    };

    return getPositionsForProfile(tempProfile);
  }

  // Fallback to exact time offline positions
  return OfflineEphemeris.getPositions(dateObj, lat, lon);
}

// ============================================================================
// ⚖️ B.V. RAMAN FUNCTIONAL DIGNITY ENGINE
// ============================================================================

export const getBVRamanFunctionalDignity = (planetName, lagnaName) => {
  // BV Raman's precise functional dignity table accounting for double-lordship
  const dignityTable = {
    Sun: {
      Benefic: ['Leo', 'Taurus', 'Aquarius', 'Scorpio', 'Aries', 'Sagittarius'],
      Neutral: ['Cancer', 'Virgo', 'Capricorn'],
      Malefic: ['Gemini', 'Pisces', 'Libra']
    },
    Moon: {
      Benefic: ['Cancer', 'Pisces', 'Scorpio'],
      Neutral: ['Gemini', 'Leo', 'Sagittarius'],
      Malefic: ['Taurus', 'Aquarius', 'Virgo', 'Aries', 'Capricorn', 'Libra']
    },
    Mars: {
      Benefic: ['Aries', 'Libra', 'Pisces', 'Aquarius', 'Leo', 'Cancer', 'Sagittarius', 'Taurus'],
      Neutral: ['Scorpio'],
      Malefic: ['Virgo', 'Capricorn', 'Gemini']
    },
    Mercury: {
      Benefic: ['Taurus', 'Capricorn', 'Libra'],
      Neutral: ['Gemini', 'Virgo', 'Aquarius'],
      Malefic: ['Cancer', 'Pisces', 'Sagittarius', 'Scorpio', 'Leo', 'Aries']
    },
    Jupiter: {
      Benefic: ['Scorpio', 'Cancer', 'Aries'],
      Neutral: ['Sagittarius', 'Pisces', 'Leo'],
      Malefic: ['Aquarius', 'Libra', 'Capricorn', 'Virgo', 'Gemini', 'Taurus']
    },
    Venus: {
      Benefic: ['Libra', 'Virgo', 'Aquarius', 'Capricorn', 'Gemini'],
      Neutral: ['Taurus'],
      Malefic: ['Aries', 'Pisces', 'Leo', 'Cancer', 'Sagittarius', 'Scorpio']
    },
    Saturn: {
      Benefic: ['Capricorn', 'Aquarius', 'Libra', 'Taurus'],
      Neutral: ['Scorpio', 'Virgo', 'Leo', 'Cancer'],
      Malefic: ['Sagittarius', 'Pisces', 'Gemini', 'Aries']
    }
  };

  const planetRules = dignityTable[planetName];
  
  // Rahu and Ketu generally follow the lord of the sign they are in, 
  // but for strict functional arrays, we default them to Malefic unless specified otherwise elsewhere.
  if (!planetRules) return 'Malefic'; 

  if (planetRules.Benefic.includes(lagnaName)) return 'Benefic';
  if (planetRules.Malefic.includes(lagnaName)) return 'Malefic';
  return 'Neutral';
};

// ==========================================
// MODULE 2: DATA HANDLER, LORE & INTERPRETATION ENGINE
// ==========================================
const safeStr = (str, delimiter) => {
    if (!str || typeof str !== 'string') return '';
    const parts = str.split(delimiter);
    return parts.length > 0 ? String(parts[0]) : '';
};

// Helper to find exact New Moon time near a given date estimate
function getExactNewMoonTime(estimateTime, lat, lon) {
    let t = estimateTime;
    for (let i = 0; i < 5; i++) {
        const pos = OfflineEphemeris.getPositions(new Date(t), lat, lon);
        const sunDeg = pos.planets.find(p => p.planet === 'Sun').longitude;
        const moonDeg = pos.planets.find(p => p.planet === 'Moon').longitude;
        let elong = (moonDeg - sunDeg + 360) % 360;
        if (elong > 180) elong -= 360;
        const diffDays = elong / 12.190749; // Moon relative speed to Sun is ~12.19 deg/day
        t -= diffDays * 86400000;
        if (Math.abs(diffDays) < 0.0001) break; // Accurate to seconds
    }
    return t;
}

const nmCache = new Map();
const sankrantiCache = new Map();

export function getExactSankrantiTime(targetRasiIdx, estimateTime, lat, lon) {
    const cacheKey = `${targetRasiIdx}-${Math.floor(estimateTime / (30 * 86400000))}`;
    if (sankrantiCache.has(cacheKey)) return sankrantiCache.get(cacheKey);

    let t = estimateTime;
    const targetDeg = targetRasiIdx * 30;
    for (let i = 0; i < 5; i++) {
        const pos = OfflineEphemeris.getPositions(new Date(t), lat, lon);
        const sunDeg = pos.planets.find(p => p.planet === 'Sun').longitude;
        let diff = sunDeg - targetDeg;
        // Handle wrap-around at 360/0
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        
        const diffDays = diff / 0.9856; // Sun moves approx 0.9856 deg/day
        t -= diffDays * 86400000;
        if (Math.abs(diffDays) < 0.0001) break; // Accurate to seconds
    }
    
    const result = new Date(t);
    sankrantiCache.set(cacheKey, result);
    if (sankrantiCache.size > 100) sankrantiCache.clear();
    return result;
}

export function getLunarMonthDetails(dateObj, lat, lon) {
    if (!dateObj || isNaN(dateObj.getTime())) {
        return { amantaMonthIdx: 0, isAdhik: false, isNija: false, month: 'Unknown' };
    }
    const timeKey = Math.floor(dateObj.getTime() / 86400000);
    if (nmCache.has(timeKey)) return nmCache.get(timeKey);

    const pos = OfflineEphemeris.getPositions(dateObj, lat, lon);
    const sunDeg = pos.planets.find(p => p.planet === 'Sun').longitude;
    const moonDeg = pos.planets.find(p => p.planet === 'Moon').longitude;
    const elong = (moonDeg - sunDeg + 360) % 360;
    
    const msPerDay = 86400000;
    const daysSinceNM1 = elong / 12.190749;
    const daysToNM2 = (360 - elong) / 12.190749;
    
    // Find precise NM1 (previous) and NM2 (next) times
    const timeNM1 = getExactNewMoonTime(dateObj.getTime() - daysSinceNM1 * msPerDay, lat, lon);
    const timeNM2 = getExactNewMoonTime(dateObj.getTime() + daysToNM2 * msPerDay, lat, lon);
    
    // Get sun rasi at exactly NM1 and NM2
    const sun1 = OfflineEphemeris.getPositions(new Date(timeNM1), lat, lon).planets.find(p => p.planet === 'Sun').longitude;
    const sun2 = OfflineEphemeris.getPositions(new Date(timeNM2), lat, lon).planets.find(p => p.planet === 'Sun').longitude;
    
    const rasi1 = Math.floor(sun1 / 30) % 12;
    const rasi2 = Math.floor(sun2 / 30) % 12;
    
    // Adhik Maas if Sun does not change Rasi between two New Moons
    const isAdhik = (rasi1 === rasi2);
    // Standard Amanta month mapping: month name is based on the upcoming solar transit (rasi2)
    const amantaMonthIdx = isAdhik ? (rasi2 + 1) % 12 : rasi2;
    
    let isNija = false;
    if (!isAdhik) {
        // Find NM0 to check if previous month was Adhik
        const timeNM0 = getExactNewMoonTime(timeNM1 - 29.5 * msPerDay, lat, lon);
        const sun0 = OfflineEphemeris.getPositions(new Date(timeNM0), lat, lon).planets.find(p => p.planet === 'Sun').longitude;
        const rasi0 = Math.floor(sun0 / 30) % 12;
        if (rasi0 === rasi1) {
            isNija = true;
        }
    }
    
    const result = { amantaMonthIdx, isAdhik, isNija };
    nmCache.set(timeKey, result);
    
    // Clear cache if it gets too large to prevent memory leaks
    if (nmCache.size > 1000) nmCache.clear();
    
    return result;
}


export const AstroEngine = {
  GRAHAS,
  SIDEREAL_RASIS: [
    'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)', 
    'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrischika (Scorpio)', 
    'Dhanus (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'
  ],
  RASHI_ROMAN: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'],
  RASHI_LORDS,
  NAKSHATRAS,
  NAK_SHORTS,
  PLANET_SYMBOLS: { Sun: '☉\uFE0E', Moon: '☽\uFE0E', Mars: '♂\uFE0E', Mercury: '☿\uFE0E', Jupiter: '♃\uFE0E', Venus: '♀\uFE0E', Saturn: '♄\uFE0E', Rahu: '☊\uFE0E', Ketu: '☋\uFE0E' },
  PLANET_SHORTS: { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' },
  PLANET_TEXT_COLORS: { Sun: 'text-red-600', Moon: 'text-slate-500', Mars: 'text-red-800', Mercury: 'text-green-600', Jupiter: 'text-orange-500', Venus: 'text-fuchsia-500', Saturn: 'text-blue-600', Rahu: 'text-gray-600', Ketu: 'text-amber-800' },

  FUNCTIONAL_ROLES: [
    { ben: ['Sun','Moon','Jupiter','Mars'], mal: ['Mercury','Venus','Saturn'], mar: ['Venus'], bad: ['Saturn'] },
    { ben: ['Saturn','Sun','Mercury','Venus'], mal: ['Jupiter','Moon','Mars'], mar: ['Mercury','Mars'], bad: ['Saturn'] },
    { ben: ['Venus','Saturn','Mercury'], mal: ['Mars','Jupiter','Sun'], mar: ['Jupiter'], bad: ['Jupiter'] },
    { ben: ['Mars','Jupiter','Moon'], mal: ['Venus','Mercury','Saturn'], mar: ['Saturn'], bad: ['Venus'] },
    { ben: ['Sun','Mars','Jupiter'], mal: ['Mercury','Venus','Saturn'], mar: ['Mercury','Saturn'], bad: ['Mars'] },
    { ben: ['Venus','Mercury'], mal: ['Mars','Jupiter','Moon'], mixed: ['Saturn'], mar: ['Venus','Jupiter'], bad: ['Jupiter'] },
    { ben: ['Saturn','Mercury','Venus'], mal: ['Jupiter','Sun','Mars'], mar: ['Mars'], bad: ['Sun'] },
    { ben: ['Jupiter','Moon','Sun','Mars'], mal: ['Mercury','Venus','Saturn'], mar: ['Jupiter','Venus'], bad: ['Moon'] },
    { ben: ['Sun','Mars','Jupiter'], mal: ['Venus','Mercury','Saturn'], mar: ['Saturn','Mercury'], bad: ['Mercury'] },
    { ben: ['Venus','Mercury','Saturn'], mal: ['Mars','Jupiter','Moon'], mar: ['Saturn'], bad: ['Mars'] },
    { ben: ['Venus','Sun','Mars','Saturn'], mal: ['Jupiter','Moon'], mar: ['Jupiter'], bad: ['Venus'] },
    { ben: ['Moon','Mars','Jupiter'], mal: ['Sun','Venus','Saturn','Mercury'], mar: ['Mars','Mercury'], bad: ['Mercury'] }
  ],

  getD1RasiIndex,
  getD2RasiIndex,
  getD3RasiIndex,
  getD4RasiIndex,
  getD6RasiIndex,
  getD7RasiIndex,
  getD9RasiIndex,
  getD10RasiIndex,
  getD11RasiIndex,
  getD12RasiIndex,
  getD16RasiIndex,
  getD20RasiIndex,
  getD24RasiIndex,
  getD27RasiIndex,
  getD30RasiIndex,
  getD60RasiIndex,
  getSunTimes: function(dateObj, lat, lon, tzone) {
    return OfflineEphemeris.getSunTimes(dateObj, lat, lon, tzone);
  },

  // ASHTAKAVARGA ENGINE
  calculateAshtakavarga: (planets, lagnaIndex) => {
      const placements = { Asc: lagnaIndex };
      planets.forEach(p => { 
          const name = p.planet || p.name;
          if (['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].includes(name)) {
              placements[name] = p.rasiIndex; 
          }
      });
      
      const AV_RULES = {
        Sun: { Sun:[1,2,4,7,8,9,10,11], Moon:[3,6,10,11], Mars:[1,2,4,7,8,9,10,11], Mercury:[3,5,6,9,10,11,12], Jupiter:[5,6,9,11], Venus:[6,7,12], Saturn:[1,2,4,7,8,9,10,11], Asc:[3,4,6,10,11,12] },
        Moon: { Sun:[3,6,7,8,10,11], Moon:[1,3,6,7,10,11], Mars:[2,3,5,6,9,10,11], Mercury:[1,3,4,5,7,8,10,11], Jupiter:[1,4,7,8,10,11,12], Venus:[3,4,5,7,9,10,11], Saturn:[3,5,6,11], Asc:[3,6,10,11] },
        Mars: { Sun:[3,5,6,10,11], Moon:[3,6,11], Mars:[1,2,4,7,8,10,11], Mercury:[3,5,6,11], Jupiter:[6,10,11,12], Venus:[6,8,11,12], Saturn:[1,4,7,8,9,10,11], Asc:[1,3,6,10,11] },
        Mercury: { Sun:[5,6,9,11,12], Moon:[2,4,6,8,10,11], Mars:[1,2,4,7,8,9,10,11], Mercury:[1,3,5,6,9,10,11,12], Jupiter:[6,8,11,12], Venus:[1,2,3,4,5,8,9,11], Saturn:[1,2,4,7,8,9,10,11], Asc:[1,2,4,6,8,10,11] },
        Jupiter: { Sun:[1,2,3,4,7,8,9,10,11], Moon:[2,5,7,9,11], Mars:[1,2,4,7,8,10,11], Mercury:[1,2,4,5,6,9,10,11], Jupiter:[1,2,3,4,7,8,10,11], Venus:[2,5,6,9,10,11], Saturn:[3,5,6,12], Asc:[1,2,4,5,6,9,10,11] },
        Venus: { Sun:[8,11,12], Moon:[1,2,3,4,5,8,9,11,12], Mars:[3,5,6,9,11,12], Mercury:[3,5,6,9,11], Jupiter:[5,8,9,10,11], Venus:[1,2,3,4,5,8,9,10,11], Saturn:[3,4,5,8,9,10,11], Asc:[1,2,3,4,5,8,9,11] },
        Saturn: { Sun:[1,2,4,7,8,10,11], Moon:[3,6,11], Mars:[3,5,6,10,11], Mercury:[6,8,9,10,11,12], Jupiter:[5,6,11,12], Venus:[6,11,12], Saturn:[3,5,6,11], Asc:[1,3,4,6,10,11] }
      };

      const SAV = Array(12).fill(0);
      const BAV = {};
      
      Object.keys(AV_RULES).forEach(targetPlanet => {
          BAV[targetPlanet] = Array(12).fill(0);
          Object.keys(AV_RULES[targetPlanet]).forEach(sourceEntity => {
              const sourceRasi = placements[sourceEntity];
              if (sourceRasi !== undefined) {
                  AV_RULES[targetPlanet][sourceEntity].forEach(houseOffset => {
                      const targetRasi = (sourceRasi + houseOffset - 1) % 12;
                      BAV[targetPlanet][targetRasi]++;
                      SAV[targetRasi]++;
                  });
              }
          });
      });
      return { SAV, BAV };
  },

  // SHADBALA ENGINE (High-precision with local time & paksha calculations)
  calculateShadbala,

  calculateYogas: function(...args) { return calculateYogas(...args); },
  calculateSpiritualYogas: function(...args) { return calculateSpiritualYogas(...args); },
  getBVRamanFunctionalDignity,

  VEDIC_LORE: {
    planets: { Sun: "Soul, Ego, Father, Authority.", Moon: "Mind, Emotions, Mother, Comfort.", Mars: "Energy, Action, Courage, Siblings.", Mercury: "Intellect, Speech, Communication.", Jupiter: "Wisdom, Wealth, Optimism, Children.", Venus: "Love, Luxury, Arts, Marriage.", Saturn: "Karma, Discipline, Hard Work.", Rahu: "Worldly Desires, Illusion.", Ketu: "Spirituality, Detachment." },
    rashis: ["Action, courage, initiation.", "Stability, wealth, family.", "Communication, duality, intellect.", "Emotions, home, nurturing.", "Leadership, creativity, royalty.", "Service, perfectionism, detail.", "Balance, relationships, harmony.", "Transformation, intensity, depth.", "Philosophy, travel, optimism.", "Ambition, structure, duty.", "Innovation, networks, society.", "Intuition, spirituality, endings."],
    houses: ["Self, physical body, life path.", "Wealth, speech, early education.", "Courage, efforts, short travels.", "Mother, home, inner peace.", "Children, creativity, intellect.", "Debt, diseases, enemies, service.", "Marriage, partnerships, public image.", "Longevity, transformations, secrets.", "Luck, religion, higher education.", "Career, reputation, karma.", "Gains, large networks, desires.", "Expenses, spirituality, isolation."],
    nakshatras: [
      "Speed, initiation, healing arts.", "Creation, transformation, restraint.", "Purifying fire, ambition, leadership.", "Growth, fertility, immense beauty.", "Seeking, wandering, gentleness.", "Emotional storms, deep cleansing.", "Renewal, returning home, safety.", "Spiritual devotion, nurturing.", "Mystical wisdom, intense focus.", "Royalty, ancestral connection.", "Rest, relaxation, creative joy.", "Patronage, societal duties.", "Skill, craftsmanship, detail.", "Brilliance, visual arts, order.", "Flexibility, continuous movement.", "Purpose, branching out, triumph.", "Devotion, friendship, universal love.", "Seniority, protection, occult.", "Deep investigation, getting to the root.", "Early victories, pride, conviction.", "Unchallenged victory, deep endurance.", "Listening, learning, oral traditions.", "Wealth, adaptability, musical rhythm.", "Concealment, boundaries, complex healing.", "Intense transformation, internal shifts.", "Foundation, discipline, deep wisdom.", "Safe travels, nourishment, final liberation."
    ]
  },

  getPanchang: (sunDeg, moonDeg, dateObj, lat = 17.3850, lon = 78.4867) => {
    if (!dateObj || isNaN(dateObj.getTime())) {
      return {
        vara: 'Unknown',
        tithi: 'Unknown',
        tithiObj: { name: 'Unknown', paksha: 'Unknown' },
        yoga: 'Unknown',
        karana: 'Unknown',
        nakshatra: 'Unknown',
        lunarMonth: 'Unknown',
        month: 'Unknown',
        solarDay: 1,
        solarMonthName: 'Unknown',
        isSankranti: false
      };
    }
    const tNames = ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima","Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Amavasya"];
    const varaNames = ["Ravivara","Somavara","Mangalavara","Budhavara","Guruvara","Shukravara","Shanivara"];
    const yogaNames = ["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyana","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"];
    const lunarMonths = ["Chaitra","Vaishakha","Jyeshtha","Ashadha","Shravana","Bhadrapada","Ashvin","Kartika","Margashirsha","Pausha","Magha","Phalguna"];

    const elongation = (moonDeg - sunDeg + 360) % 360;
    const tNum = Math.floor(elongation / 12) + 1;
    
    // Accurate Lunar Month calculation matching the calendar
    const monthDetails = getLunarMonthDetails(dateObj, lat, lon);
    const lMonthIdx = monthDetails.amantaMonthIdx;
    const monthPrefix = monthDetails.isAdhik ? 'Adhik ' : (monthDetails.isNija ? 'Nija / Shuddha ' : '');
    const lMonth = monthPrefix + (lunarMonths[lMonthIdx] || 'Unknown');

    const gY = dateObj.getFullYear();
    const vSamvat = gY + 57;
    const sSamvat = gY - 78;

    // Detailed Karana Calculation
    const karanaNames = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti", "Shakuni", "Chatushpada", "Naga", "Kintughna"];
    const karanaIndex = Math.floor(elongation / 6);
    let karana = karanaNames[(karanaIndex - 1) % 7];
    if (karanaIndex === 0) karana = "Kintughna";
    if (karanaIndex === 57) karana = "Shakuni";
    if (karanaIndex === 58) karana = "Chatushpada";
    if (karanaIndex === 59) karana = "Naga";

    const tithiName = tNames[Math.max(0, (tNum || 1) - 1)] || 'Unknown';
    const pakshaName = tNum <= 15 ? 'Shukla' : 'Krishna';

    return { 
      vara: String(varaNames[dateObj.getDay()] || 'Unknown'), 
      tithi: `${tithiName} - ${pakshaName}`, 
      tithiObj: {
        name: tithiName,
        paksha: pakshaName,
        tithiNum: tNum
      },
      nakshatra: String(safeStr(AstroEngine.NAKSHATRAS[Math.floor(moonDeg / (40/3))], ',')), 
      yoga: String(yogaNames[Math.floor(((moonDeg + sunDeg) % 360) / (40/3))] || 'Unknown'), 
      karana: karana,
      month: lMonth,
      year: `VS ${vSamvat} / S. ${sSamvat}`
    };
  },

  getDasaData: (birthData, targetDate, moonDegree) => {
    const DASA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
    const DASA_SEQ = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
    
    const nakExact = moonDegree / (40 / 3);
    const firstLordIdx = Math.floor(nakExact) % 9;
    
    const dobStr = birthData.dob || '2000-01-01';
    const timeStr = birthData.time || '12:00';
    let mdStart = new Date(new Date(`${dobStr}T${timeStr}:00`).getTime() - ((nakExact - Math.floor(nakExact)) * DASA_YEARS[DASA_SEQ[firstLordIdx]] * 365.2425 * 86400000));
    
    let activeMD = { lord: DASA_SEQ[firstLordIdx], years: DASA_YEARS[DASA_SEQ[firstLordIdx]] };
    let activeMDIdx = firstLordIdx;
    
    for (let i = 0; i < 9; i++) {
        const lIdx = (firstLordIdx + i) % 9;
        const mdEnd = new Date(mdStart.getTime() + DASA_YEARS[DASA_SEQ[lIdx]] * 365.2425 * 86400000);
        if (new Date(targetDate) >= mdStart && new Date(targetDate) < mdEnd) { activeMD = { lord: DASA_SEQ[lIdx], start: mdStart, years: DASA_YEARS[DASA_SEQ[lIdx]] }; activeMDIdx = lIdx; break; }
        mdStart = new Date(mdEnd);
    }
    
    let adStart = new Date(activeMD.start);
    let activeAD = { lord: activeMD.lord, years: (activeMD.years * DASA_YEARS[activeMD.lord]) / 120 };
    let activeADIdx = activeMDIdx;
    
    for (let i = 0; i < 9; i++) {
        const lIdx = (activeMDIdx + i) % 9;
        const adYrs = (activeMD.years * DASA_YEARS[DASA_SEQ[lIdx]]) / 120;
        const adEnd = new Date(adStart.getTime() + adYrs * 365.2425 * 86400000);
        if (new Date(targetDate) >= adStart && new Date(targetDate) < adEnd) { activeAD = { lord: DASA_SEQ[lIdx], start: adStart, years: adYrs }; activeADIdx = lIdx; break; }
        adStart = new Date(adEnd);
    }

    let pdStart = new Date(activeAD.start);
    let activePD = { lord: activeAD.lord, start: pdStart };
    for (let i = 0; i < 9; i++) {
        const lIdx = (activeADIdx + i) % 9;
        const pdEnd = new Date(pdStart.getTime() + ((activeAD.years * DASA_YEARS[DASA_SEQ[lIdx]]) / 120) * 365.2425 * 86400000);
        if (new Date(targetDate) >= pdStart && new Date(targetDate) < pdEnd) { activePD = { lord: DASA_SEQ[lIdx], start: pdStart }; break; }
        pdStart = new Date(pdEnd);
    }

    let upcomingList = [];
    let adIterStart = new Date(activeMD.start);
    for (let i = 0; i < 9; i++) {
        const lIdx = (activeMDIdx + i) % 9;
        const adYrs = (activeMD.years * DASA_YEARS[DASA_SEQ[lIdx]]) / 120;
        const adEnd = new Date(adIterStart.getTime() + adYrs * 365.2425 * 86400000);
        
        let pdIterStart = new Date(adIterStart);
        let pdList = [];
        for (let j = 0; j < 9; j++) {
            const pdLordIdx = (lIdx + j) % 9;
            const pdYrs = (adYrs * DASA_YEARS[DASA_SEQ[pdLordIdx]]) / 120;
            const pdEnd = new Date(pdIterStart.getTime() + pdYrs * 365.2425 * 86400000);
            pdList.push({
                planet: DASA_SEQ[pdLordIdx],
                dateStr: pdIterStart.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            });
            pdIterStart = new Date(pdEnd);
        }

        upcomingList.push({
            planets: [activeMD.lord, DASA_SEQ[lIdx]],
            dateStr: adIterStart.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            endDateStr: adEnd.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            pd: pdList
        });
        adIterStart = new Date(adEnd);
    }

    return { current: { mahadasha: activeMD.lord, antardasha: activeAD.lord, pratyantardasha: activePD.lord, pdStart: activePD.start }, upcoming: upcomingList };
  },

  callGemini: async (prompt, key, level = 'beginner', language = 'English') => {
    const activeKey = key || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey || activeKey.length < 10) return { error: "Missing Gemini API Key. Please configure your key in Settings or Profile." };
    const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-pro'];
    const sysPrompt = level === 'expert' ? `Expert Parashari Astrologer. 3-4 sentence insights using Vedic terms. Must write in ${language}.` : `Warm intuitive astrologer. Plain language only. No jargon. Must write in ${language}.`;
    
    let lastError = '';
    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;
      try {
        const res = await fetch(url, { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ 
                contents: [{ parts: [{ text: prompt }] }], 
                systemInstruction: { parts: [{ text: sysPrompt }] } 
            }) 
        });
        
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
          return { text: String(data.candidates[0].content.parts[0].text) };
        }
        
        lastError = (data.error && data.error.message) || `HTTP error! status: ${res.status}`;
        if (res.status === 400 || res.status === 403 || res.status === 404) {
          console.warn(`⚠️ Model ${model} failed with status ${res.status}: ${lastError}. Trying next fallback...`);
          continue;
        }
      } catch (e) { 
        lastError = e.message || "Connection error."; 
      }
    }
    return { error: lastError || "Failed to call Gemini API." };
  }
};

// Exponential Backoff Fetch for callGemini helper
const fetchWithRetry = async (url, options, retries = 5) => {
    for (let i = 0; i < retries; i++) {
        try {
            const res = await fetch(url, options);
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData?.error?.message || `HTTP error! status: ${res.status}`);
            }
            return await res.json();
        } catch (err) {
            if (i === retries - 1) throw err;
            await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000));
        }
    }
};

// Keep old calculatePlanetaryPositions for compatibility (internally using high-precision calculations)
export function calculatePlanetaryPositions(dobStr, timeStr, tz = 5.5) {
  if (!dobStr) return null;
  return getPositionsForProfile({ dob: dobStr, time: timeStr, tzone: tz });
}

// SHADBALA ENGINE (High-precision with local time & paksha calculations)
export function calculateShadbala(planets, lagnaDegree, timeObj, sunTimes) {
      const scores = {};
      if (!Array.isArray(planets)) return scores;
      const EXALTATION_DEG = { Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200 };
      const DIK_DEG = { Sun: (lagnaDegree + 270) % 360, Mars: (lagnaDegree + 270) % 360, Jupiter: lagnaDegree, Mercury: lagnaDegree, Saturn: (lagnaDegree + 180) % 360, Moon: (lagnaDegree + 90) % 360, Venus: (lagnaDegree + 90) % 360 };
      const NAISARGIKA = { Sun: 60, Moon: 51.4, Venus: 42.8, Jupiter: 34.2, Mercury: 25.7, Mars: 17.1, Saturn: 8.5 };
      const getAngle = (d1, d2) => { let diff = Math.abs(d1 - d2) % 360; return diff > 180 ? 360 - diff : diff; };

      const sunPlanet = planets.find(p => p && (p.planet === 'Sun' || p.name === 'Sun'));
      const moonPlanet = planets.find(p => p && (p.planet === 'Moon' || p.name === 'Moon'));
      let pakshaValue = 30; 
      if (sunPlanet && moonPlanet) {
          const mPA = (moonPlanet.fullDegree - sunPlanet.fullDegree + 360) % 360;
          pakshaValue = mPA <= 180 ? mPA / 3 : (360 - mPA) / 3; 
      }

      let isDay = true;
      if (sunTimes && timeObj) {
          const tz = sunTimes.tzone !== undefined ? sunTimes.tzone : 5.5;
          const localTimeInMs = timeObj.getTime() + tz * 3600000;
          const localDate = new Date(localTimeInMs);
          const currentMins = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();
          isDay = currentMins >= (sunTimes.sunriseFrac * 60) && currentMins <= (sunTimes.sunsetFrac * 60);
      }

      planets.forEach(p => {
          const pName = p.planet || p.name;
          if (!p || !EXALTATION_DEG[pName]) return; 
          const sthana = (getAngle(p.fullDegree, (EXALTATION_DEG[pName] + 180) % 360) / 180) * 60;
          const dik = ((180 - getAngle(p.fullDegree, DIK_DEG[pName])) / 180) * 60;
          let kaala = ['Moon', 'Jupiter', 'Venus', 'Mercury'].includes(pName) ? pakshaValue : (60 - pakshaValue);
          if (pName === 'Mercury') kaala += 60;
          else if (isDay && ['Sun', 'Jupiter', 'Venus'].includes(pName)) kaala += 60;
          else if (!isDay && ['Moon', 'Mars', 'Saturn'].includes(pName)) kaala += 60;
          let chesta = p.isRetro ? 60 : 0;
          if (pName === 'Sun') chesta = 30; if (pName === 'Moon') chesta = pakshaValue;

          const total = Math.round(sthana + dik + kaala + chesta + (NAISARGIKA[pName] || 0));
          scores[pName] = { total, percentage: Math.round((total / 300) * 100), sthana: Math.round(sthana), dik: Math.round(dik), kaala: Math.round(kaala), chesta: Math.round(chesta), nais: Math.round(NAISARGIKA[pName] || 0) };
      });
      return scores;
}

export function getSolarReturnTime(birthSunLongitude, targetYear, profile) {
  if (!profile || !profile.dob) return null;
  const parts = String(profile.dob).split('-');
  let y, m, d;
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      [y, m, d] = parts.map(Number);
    } else {
      [d, m, y] = parts.map(Number);
    }
  }
  const timeStr = profile.time || profile.tob || '12:00';
  const [hr, min] = String(timeStr).split(':').map(Number);
  const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
  const lat = Number(profile.lat ?? 17.3850);
  const lon = Number(profile.lon ?? 78.4867);

  // Approximate date of return in target year in UTC:
  // Birth date in target year, corrected for local timezone
  const birthDateInTargetYearUTC = new Date(Date.UTC(targetYear, m - 1, d, hr, min) - (tz * 3600000));
  const targetSunLongitude = OfflineEphemeris.norm(Number(birthSunLongitude));
  if (!Number.isFinite(targetSunLongitude)) return null;
  
  let t = birthDateInTargetYearUTC.getTime();
  
  // Numerical search using secant/bisection-like iteration:
  for (let i = 0; i < 8; i++) {
    const pos = OfflineEphemeris.getPositions(new Date(t), lat, lon);
    const currentSun = pos.planets.find(p => p.planet === 'Sun');
    if (!currentSun) break;
    const currentSunDeg = OfflineEphemeris.norm(currentSun.longitude);
    
    let diff = currentSunDeg - targetSunLongitude;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    
    // Sun moves approx 0.985647 degrees per day (86400000 ms)
    const diffDays = diff / 0.985647366; 
    t -= diffDays * 86400000;
    
    if (Math.abs(diffDays) < 0.00001) break;
  }
  return new Date(t);
}

export function calculatePanchavargiyaBala(planets, lagnaIndex) {
  const scores = {};
  if (!Array.isArray(planets)) return scores;

  const TAJIKA_OWN_SIGNS = {
    Sun: [4],
    Moon: [3],
    Mars: [0, 7],
    Mercury: [2, 5],
    Jupiter: [8, 11],
    Venus: [1, 6],
    Saturn: [9, 10]
  };

  const DEEP_EXALTATION = {
    Sun: 10,
    Moon: 33, // 3 deg Taurus
    Mars: 298, // 28 deg Capricorn
    Mercury: 165, // 15 deg Virgo
    Jupiter: 95, // 5 deg Cancer
    Venus: 357, // 27 deg Pisces
    Saturn: 200 // 20 deg Libra
  };

  function getTajikaRelationship(planet, signIndex) {
    const ownSigns = TAJIKA_OWN_SIGNS[planet];
    if (!ownSigns) return 'Neutral';
    if (ownSigns.includes(signIndex)) return 'Own';
    
    let bestRel = 'Inimical';
    ownSigns.forEach(ownSign => {
      const diff = (signIndex - ownSign + 12) % 12;
      if ([2, 4, 8, 10].includes(diff)) {
        if (bestRel !== 'Own') bestRel = 'Friendly';
      }
      else if ([1, 5, 7, 11].includes(diff)) {
        if (bestRel !== 'Own' && bestRel !== 'Friendly') bestRel = 'Neutral';
      }
      else if ([0, 3, 6, 9].includes(diff)) {
        if (bestRel !== 'Own' && bestRel !== 'Friendly' && bestRel !== 'Neutral') bestRel = 'Inimical';
      }
    });
    return bestRel;
  }

  function getPlanetaryRelationship(planetP, planetL) {
    if (planetP === planetL) return 'Own';
    const ownSignsP = TAJIKA_OWN_SIGNS[planetP];
    const ownSignsL = TAJIKA_OWN_SIGNS[planetL];
    if (!ownSignsP || !ownSignsL) return 'Neutral';
    
    let bestRel = 'Inimical';
    ownSignsP.forEach(sp => {
      const rel = getTajikaRelationship(planetL, sp);
      if (rel === 'Friendly') {
        if (bestRel !== 'Own') bestRel = 'Friendly';
      } else if (rel === 'Neutral') {
        if (bestRel !== 'Own' && bestRel !== 'Friendly') bestRel = 'Neutral';
      } else if (rel === 'Own') {
        bestRel = 'Own';
      }
    });
    return bestRel;
  }

  const getDrekkanaRasi = (deg) => {
    const rasiIdx = Math.floor(deg / 30) % 12;
    const rasiDeg = deg % 30;
    if (rasiDeg < 10) return rasiIdx;
    if (rasiDeg < 20) return (rasiIdx + 4) % 12;
    return (rasiIdx + 8) % 12;
  };

  const getHuddaLord = (rasiIndex, degWithinSign) => {
    const HUDDA_RANGES = [
      { limits: [6, 12, 20, 25, 30], lords: ['Jupiter', 'Venus', 'Mercury', 'Mars', 'Saturn'] }, // Aries
      { limits: [8, 14, 22, 27, 30], lords: ['Venus', 'Mercury', 'Jupiter', 'Saturn', 'Mars'] }, // Taurus
      { limits: [6, 12, 17, 24, 30], lords: ['Mercury', 'Venus', 'Jupiter', 'Mars', 'Saturn'] }, // Gemini
      { limits: [7, 13, 19, 26, 30], lords: ['Mars', 'Venus', 'Mercury', 'Jupiter', 'Saturn'] }, // Cancer
      { limits: [6, 11, 18, 24, 30], lords: ['Jupiter', 'Venus', 'Saturn', 'Mercury', 'Mars'] }, // Leo
      { limits: [7, 17, 21, 28, 30], lords: ['Mercury', 'Venus', 'Jupiter', 'Mars', 'Saturn'] }, // Virgo
      { limits: [6, 14, 21, 28, 30], lords: ['Saturn', 'Mercury', 'Jupiter', 'Venus', 'Mars'] }, // Libra
      { limits: [7, 11, 19, 24, 30], lords: ['Mars', 'Venus', 'Mercury', 'Jupiter', 'Saturn'] }, // Scorpio
      { limits: [12, 17, 21, 26, 30], lords: ['Jupiter', 'Venus', 'Mercury', 'Mars', 'Saturn'] }, // Sag
      { limits: [7, 14, 22, 26, 30], lords: ['Mercury', 'Jupiter', 'Venus', 'Mars', 'Saturn'] }, // Cap
      { limits: [7, 13, 20, 25, 30], lords: ['Venus', 'Mercury', 'Jupiter', 'Mars', 'Saturn'] }, // Aqua
      { limits: [12, 16, 19, 28, 30], lords: ['Venus', 'Jupiter', 'Mercury', 'Mars', 'Saturn'] }  // Pis
    ];
    const data = HUDDA_RANGES[rasiIndex];
    if (!data) return 'Mercury';
    for (let i = 0; i < 5; i++) {
      if (degWithinSign <= data.limits[i]) return data.lords[i];
    }
    return data.lords[4];
  };

  planets.forEach(p => {
    const pName = p.planet || p.name;
    if (!DEEP_EXALTATION[pName]) return;

    // A. Kshetra Bala (30 points)
    const kshetraRel = getTajikaRelationship(pName, p.rasiIndex);
    let kshetra = 7.5;
    if (kshetraRel === 'Own') kshetra = 30;
    else if (kshetraRel === 'Friendly') kshetra = 22.5;
    else if (kshetraRel === 'Neutral') kshetra = 15;

    // B. Uccha Bala (20 points)
    const exalt = DEEP_EXALTATION[pName];
    let uccha = 0;
    if (exalt !== undefined) {
      let diff = Math.abs(p.longitude - exalt);
      if (diff > 180) diff = 360 - diff;
      uccha = 20 * (180 - diff) / 180;
    }

    // C. Hudda Bala (15 points)
    const degWithinSign = p.longitude % 30;
    const huddaLord = getHuddaLord(p.rasiIndex, degWithinSign);
    const huddaRel = getPlanetaryRelationship(pName, huddaLord);
    let hudda = 3.75;
    if (huddaRel === 'Own') hudda = 15;
    else if (huddaRel === 'Friendly') hudda = 11.25;
    else if (huddaRel === 'Neutral') hudda = 7.5;

    // D. Drekkana Bala (10 points)
    const drekkanaRasi = getDrekkanaRasi(p.longitude);
    const drekkanaRel = getTajikaRelationship(pName, drekkanaRasi);
    let drekkana = 2.5;
    if (drekkanaRel === 'Own') drekkana = 10;
    else if (drekkanaRel === 'Friendly') drekkana = 7.5;
    else if (drekkanaRel === 'Neutral') drekkana = 5;

    // E. Navamsa Bala (5 points)
    const navamsaRasi = getD9RasiIndex(p.longitude);
    const navamsaRel = getTajikaRelationship(pName, navamsaRasi);
    let navamsa = 1.25;
    if (navamsaRel === 'Own') navamsa = 5;
    else if (navamsaRel === 'Friendly') navamsa = 3.75;
    else if (navamsaRel === 'Neutral') navamsa = 2.5;

    const totalVirupas = kshetra + uccha + hudda + drekkana + navamsa;
    const vimshopaka = totalVirupas / 4;

    scores[pName] = {
      total: Math.round(vimshopaka * 100) / 100,
      kshetra: Math.round(kshetra * 100) / 100,
      uccha: Math.round(uccha * 100) / 100,
      hudda: Math.round(hudda * 100) / 100,
      drekkana: Math.round(drekkana * 100) / 100,
      navamsa: Math.round(navamsa * 100) / 100
    };
  });

  return scores;
}

export function calculateHarshaBala(planets, lagnaIndex, isDay) {
  const scores = {};
  if (!Array.isArray(planets)) return scores;

  // 1. Sthana Bala (Positional Happiness)
  const STHANA_HAPPY_HOUSE = {
    Sun: 9,
    Moon: 3,
    Mercury: 1,
    Jupiter: 11,
    Mars: 6,
    Venus: 5,
    Saturn: 12
  };

  // 2. Swakshetra/Uccha Bala (Own Sign or Exaltation)
  const EXALTATION_SIGNS = {
    Sun: 0, // Aries
    Moon: 1, // Taurus
    Mars: 9, // Capricorn
    Mercury: 5, // Virgo
    Jupiter: 3, // Cancer
    Venus: 11, // Pisces
    Saturn: 6 // Libra
  };

  const TAJIKA_OWN_SIGNS = {
    Sun: [4],
    Moon: [3],
    Mars: [0, 7],
    Mercury: [2, 5],
    Jupiter: [8, 11],
    Venus: [1, 6],
    Saturn: [9, 10]
  };

  planets.forEach(p => {
    const pName = p.planet || p.name;
    if (!STHANA_HAPPY_HOUSE[pName]) return;

    let sthanaPoints = 0;
    let dignityPoints = 0;
    let genderPoints = 0;
    let dayNightPoints = 0;

    const houseNum = ((p.rasiIndex - lagnaIndex + 12) % 12) + 1;

    // A. Sthana Bala: Happy house
    if (STHANA_HAPPY_HOUSE[pName] === houseNum) {
      sthanaPoints = 5;
    }

    // B. Swakshetra/Uccha: Own sign or exaltation
    const ownSigns = TAJIKA_OWN_SIGNS[pName] || [];
    const exaltSign = EXALTATION_SIGNS[pName];
    if (ownSigns.includes(p.rasiIndex) || p.rasiIndex === exaltSign) {
      dignityPoints = 5;
    }

    // C. Gender Strength
    const isMasculinePlanet = ['Sun', 'Mars', 'Jupiter'].includes(pName);
    const isMasculineHouse = [4, 5, 6, 10, 11, 12].includes(houseNum);
    if (isMasculinePlanet === isMasculineHouse) {
      genderPoints = 5;
    }

    // D. Day/Night Strength
    if (isDay) {
      if (['Sun', 'Jupiter', 'Mars', 'Mercury'].includes(pName)) {
        dayNightPoints = 5;
      }
    } else {
      if (['Moon', 'Venus', 'Saturn'].includes(pName)) {
        dayNightPoints = 5;
      }
    }

    const total = sthanaPoints + dignityPoints + genderPoints + dayNightPoints;
    scores[pName] = {
      total,
      sthana: sthanaPoints,
      dignity: dignityPoints,
      gender: genderPoints,
      dayNight: dayNightPoints
    };
  });

  return scores;
}

export function getVarshaSwami(candidates, planets, lagnaIndex) {
  const validCandidates = Array.from(new Set(Object.values(candidates)))
    .filter(c => c && c !== 'Rahu' && c !== 'Ketu');

  if (validCandidates.length === 0) return 'Sun';

  const bala = calculatePanchavargiyaBala(planets, lagnaIndex);

  const aspectsLagna = (planetName) => {
    const p = planets.find(pl => (pl.planet === planetName || pl.name === planetName));
    if (!p) return false;
    const houseNum = ((p.rasiIndex - lagnaIndex + 12) % 12) + 1;
    return [3, 4, 5, 7, 9, 10, 11].includes(houseNum);
  };

  let bestLord = null;
  let maxBala = -1;

  validCandidates.forEach(cand => {
    const candBala = bala[cand]?.total ?? 0;
    if (aspectsLagna(cand)) {
      if (candBala > maxBala) {
        maxBala = candBala;
        bestLord = cand;
      }
    }
  });

  if (!bestLord) {
    validCandidates.forEach(cand => {
      const candBala = bala[cand]?.total ?? 0;
      if (candBala > maxBala) {
        maxBala = candBala;
        bestLord = cand;
      }
    });
  }

  return bestLord;
}

export function getTithiReturnTime(birthElongation, birthSunRasi, targetYear, profile) {
  if (!profile || !profile.dob) return null;
  const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
  const lat = Number(profile.lat ?? 17.3850);
  const lon = Number(profile.lon ?? 78.4867);

  const birthAstro = getPositionsForProfile(profile);
  if (!birthAstro) return null;
  const birthSun = birthAstro.planets.find(p => p.planet === 'Sun');
  if (!birthSun) return null;

  const solarReturn = getSolarReturnTime(birthSun.longitude, targetYear, profile);
  if (!solarReturn) return null;

  let t = solarReturn.getTime();

  for (let i = 0; i < 8; i++) {
    const pos = OfflineEphemeris.getPositions(new Date(t), lat, lon);
    const sun = pos.planets.find(p => p.planet === 'Sun');
    const moon = pos.planets.find(p => p.planet === 'Moon');
    if (!sun || !moon) break;

    const elong = (moon.longitude - sun.longitude + 360) % 360;
    let diff = elong - birthElongation;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    const diffDays = diff / 12.190749;
    t -= diffDays * 86400000;

    if (Math.abs(diffDays) < 0.00001) break;
  }

  for (let adjust = 0; adjust < 3; adjust++) {
    const pos = OfflineEphemeris.getPositions(new Date(t), lat, lon);
    const currentSun = pos.planets.find(p => p.planet === 'Sun');
    if (!currentSun) break;
    const currentSunRasi = Math.floor(currentSun.longitude / 30) % 12;

    if (currentSunRasi === birthSunRasi) break;

    const diffRasi = (currentSunRasi - birthSunRasi + 12) % 12;
    if (diffRasi <= 6) {
      t -= 29.530588853 * 86400000;
    } else {
      t += 29.530588853 * 86400000;
    }
  }

  return new Date(t);
}
