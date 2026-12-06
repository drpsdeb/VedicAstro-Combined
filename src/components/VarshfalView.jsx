// ============================================================================
// 🔮 VARSHFAL STUDIO - ANNUAL FORECAST MODULE
// ============================================================================

import React, { useState, useMemo, useEffect } from 'react';
import { 
  CalendarDays, Sparkles, Clock, Compass, BookOpen, Star, 
  Activity, Flame, RefreshCw, ArrowLeft, ChevronLeft, ChevronRight, 
  ShieldAlert, ShieldCheck, Moon, Sun, AlertTriangle
} from 'lucide-react';
import { 
  AstroEngine, getPositionsForProfile, getSolarReturnTime, 
  calculatePanchavargiyaBala, calculateHarshaBala, getVarshaSwami,
  getTithiReturnTime, OfflineEphemeris
} from '../utils/ephemerisEngine';
import { calculatePlacidusCusps, getKPDivisions, getHouseSignificators } from '../utils/kpEngine';
import { generateKalpurushChart, generateLalKitabInsights } from '../utils/lalKitabEngine';
import PreciseCalculationToggle from './PreciseCalculationToggle';
import AiReadingToolbar from './AiReadingToolbar';

const RASHI_NAMES = [
  'Aries (Mesha)', 'Taurus (Vrishabha)', 'Gemini (Mithuna)', 'Cancer (Karka)', 
  'Leo (Simha)', 'Virgo (Kanya)', 'Libra (Tula)', 'Scorpio (Vrischika)', 
  'Sagittarius (Dhanu)', 'Capricorn (Makara)', 'Aquarius (Kumbha)', 'Pisces (Meena)'
];

const RASHI_LORDS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'
];

const TRI_RASHI_PATI_TABLE = [
  { day: 'Sun', night: 'Jupiter' },
  { day: 'Venus', night: 'Moon' },
  { day: 'Saturn', night: 'Mercury' },
  { day: 'Venus', night: 'Mars' },
  { day: 'Jupiter', night: 'Sun' },
  { day: 'Moon', night: 'Venus' },
  { day: 'Mercury', night: 'Saturn' },
  { day: 'Mars', night: 'Venus' },
  { day: 'Saturn', night: 'Saturn' },
  { day: 'Mars', night: 'Mars' },
  { day: 'Jupiter', night: 'Jupiter' },
  { day: 'Moon', night: 'Moon' }
];

function getTargetTimeFields(dateObj, tz) {
  if (!dateObj || isNaN(dateObj.getTime())) return null;
  const targetTime = new Date(dateObj.getTime() + (tz * 3600000));
  return {
    year: targetTime.getUTCFullYear(),
    month: targetTime.getUTCMonth() + 1,
    day: targetTime.getUTCDate(),
    hour: targetTime.getUTCHours(),
    minute: targetTime.getUTCMinutes(),
    second: targetTime.getUTCSeconds()
  };
}

export default function VarshfalView({ profile, geminiKey, onBack }) {
  const [selectedAge, setSelectedAge] = useState(30);
  const [activeSubTab, setActiveSubTab] = useState('vedic'); // 'vedic', 'lalkitab', 'kp'
  const [chartStyle, setChartStyle] = useState('North Indian'); // 'North Indian', 'South Indian'
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [preciseToggle, setPreciseToggle] = useState(() => localStorage.getItem('use_precise_api') === 'true');
  const [calcTrigger, setCalcTrigger] = useState(0);
  const [annualReturnType, setAnnualReturnType] = useState('solar'); // 'solar' or 'lunar'

  // Sync precise API configuration changes
  useEffect(() => {
    const handleToggle = () => {
      setPreciseToggle(localStorage.getItem('use_precise_api') === 'true');
      setCalcTrigger(prev => prev + 1);
    };
    const handleUpdate = () => {
      setCalcTrigger(prev => prev + 1);
    };
    window.addEventListener('api_toggle_changed', handleToggle);
    window.addEventListener('planetary_positions_updated', handleUpdate);
    return () => {
      window.removeEventListener('api_toggle_changed', handleToggle);
      window.removeEventListener('planetary_positions_updated', handleUpdate);
    };
  }, []);

  // Compute birth year and current age default
  const birthYear = useMemo(() => {
    if (!profile || !profile.dob) return 2000;
    return Number(profile.dob.split('-')[0]) || 2000;
  }, [profile]);

  useEffect(() => {
    if (profile && profile.dob) {
      const bY = Number(profile.dob.split('-')[0]);
      if (bY) {
        const currentYear = new Date().getFullYear();
        const age = Math.max(0, currentYear - bY);
        setSelectedAge(age);
      }
    }
  }, [profile]);

  const targetYear = birthYear + selectedAge;

  // 1. Calculate Birth Positions (especially birth Sun longitude and Lagna lord)
  const birthAstro = useMemo(() => {
    if (!profile) return null;
    return getPositionsForProfile(profile);
  }, [profile, preciseToggle, calcTrigger]);

  const birthLagnaRasiIndex = useMemo(() => {
    return birthAstro ? birthAstro.lagnaIndex : 0;
  }, [birthAstro]);

  // Calculate birth positions using offline engine for consistent return time calculations
  const offlineBirthAstro = useMemo(() => {
    if (!profile || !profile.dob) return null;
    const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
    const lat = Number(profile.lat ?? 17.3850);
    const lon = Number(profile.lon ?? 78.4867);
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
    if (![y, m, d, hr, min, tz, lat, lon].every(Number.isFinite)) return null;
    
    const birthDate = new Date(Date.UTC(y, m - 1, d, hr, min) - (tz * 3600000));
    return OfflineEphemeris.getPositions(birthDate, lat, lon);
  }, [profile]);

  const offlineBirthSunLongitude = useMemo(() => {
    if (!offlineBirthAstro) return 0;
    const sun = offlineBirthAstro.planets.find(p => p.planet === 'Sun');
    return sun ? sun.longitude : 0;
  }, [offlineBirthAstro]);

  const offlineBirthElongation = useMemo(() => {
    if (!offlineBirthAstro) return 0;
    const sun = offlineBirthAstro.planets.find(p => p.planet === 'Sun');
    const moon = offlineBirthAstro.planets.find(p => p.planet === 'Moon');
    if (!sun || !moon) return 0;
    return (moon.longitude - sun.longitude + 360) % 360;
  }, [offlineBirthAstro]);

  const offlineBirthSunRasi = useMemo(() => {
    if (!offlineBirthAstro) return 0;
    const sun = offlineBirthAstro.planets.find(p => p.planet === 'Sun');
    return sun ? Math.floor(sun.longitude / 30) % 12 : 0;
  }, [offlineBirthAstro]);

  // 2. Calculate Return Date/Time (Solar Sun Return or Lunar Tithi Return)
  const varshpraveshTime = useMemo(() => {
    if (!profile || offlineBirthSunLongitude === 0) return null;
    return getSolarReturnTime(offlineBirthSunLongitude, targetYear, profile);
  }, [profile, offlineBirthSunLongitude, targetYear]);

  const tithiReturnTime = useMemo(() => {
    if (!profile || offlineBirthElongation === 0) return null;
    return getTithiReturnTime(offlineBirthElongation, offlineBirthSunRasi, targetYear, profile);
  }, [profile, offlineBirthElongation, offlineBirthSunRasi, targetYear]);

  const activeReturnTime = useMemo(() => {
    return annualReturnType === 'solar' ? varshpraveshTime : tithiReturnTime;
  }, [annualReturnType, varshpraveshTime, tithiReturnTime]);

  const activeReturnFields = useMemo(() => {
    if (!activeReturnTime || !profile) return null;
    const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
    return getTargetTimeFields(activeReturnTime, tz);
  }, [activeReturnTime, profile]);

  const formattedReturnDateStr = useMemo(() => {
    const fields = activeReturnFields;
    if (!fields) return '';
    
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    
    const dayStr = String(fields.day).padStart(2, '0');
    const monthStr = monthNames[fields.month - 1];
    const yearStr = fields.year;
    
    const rawHour = fields.hour;
    const ampm = rawHour >= 12 ? 'PM' : 'AM';
    const displayHour = rawHour % 12 === 0 ? 12 : rawHour % 12;
    const hrStr = String(displayHour).padStart(2, '0');
    const minStr = String(fields.minute).padStart(2, '0');
    const secStr = String(fields.second).padStart(2, '0');
    
    return `${dayStr} ${monthStr} ${yearStr} @ ${hrStr}:${minStr}:${secStr} ${ampm}`;
  }, [activeReturnFields]);

  // 3. Cast the Varshphal Chart (planets and Lagna) at return time
  const varshphalAstro = useMemo(() => {
    if (!activeReturnFields || !profile) return null;
    
    const tz = Number(profile.tzone ?? profile.tz ?? 5.5);
    const lat = useCurrentLocation ? Number(profile.currentLat ?? profile.lat ?? 17.3850) : Number(profile.lat ?? 17.3850);
    const lon = useCurrentLocation ? Number(profile.currentLon ?? profile.lon ?? 78.4867) : Number(profile.lon ?? 78.4867);
    const city = useCurrentLocation ? (profile.currentCity || profile.city || 'Current') : (profile.city || 'Birthplace');

    const dobStr = `${activeReturnFields.year}-${String(activeReturnFields.month).padStart(2, '0')}-${String(activeReturnFields.day).padStart(2, '0')}`;
    const timeStr = `${String(activeReturnFields.hour).padStart(2, '0')}:${String(activeReturnFields.minute).padStart(2, '0')}`;

    const tempProfile = {
      dob: dobStr,
      time: timeStr,
      lat,
      lon,
      tzone: tz,
      city
    };

    return getPositionsForProfile(tempProfile);
  }, [activeReturnFields, profile, useCurrentLocation, preciseToggle, calcTrigger]);

  // 4. Calculate Muntha, Day/Night, Year Lord (Varshesh) & Strengths
  const munthaRasiIndex = useMemo(() => {
    return (birthLagnaRasiIndex + selectedAge) % 12;
  }, [birthLagnaRasiIndex, selectedAge]);

  const isDayPravesh = useMemo(() => {
    if (!varshphalAstro) return true;
    // Check if Sun is above horizon (houses 7-12)
    const sun = varshphalAstro.planets.find(p => p.planet === 'Sun');
    if (!sun) return true;
    const house = ((sun.rasiIndex - varshphalAstro.lagnaIndex + 12) % 12) + 1;
    return [7, 8, 9, 10, 11, 12].includes(house);
  }, [varshphalAstro]);

  const panchaAdhikari = useMemo(() => {
    if (!varshphalAstro || !birthAstro) return null;

    const janmaLagnesh = RASHI_LORDS[birthLagnaRasiIndex];
    const varshaLagnesh = RASHI_LORDS[varshphalAstro.lagnaIndex];
    const munthesh = RASHI_LORDS[munthaRasiIndex];
    const triRashiPati = isDayPravesh 
      ? TRI_RASHI_PATI_TABLE[varshphalAstro.lagnaIndex].day 
      : TRI_RASHI_PATI_TABLE[varshphalAstro.lagnaIndex].night;

    const sun = varshphalAstro.planets.find(p => p.planet === 'Sun');
    const moon = varshphalAstro.planets.find(p => p.planet === 'Moon');
    const dinaRatriPati = isDayPravesh
      ? RASHI_LORDS[sun ? sun.rasiIndex : 0]
      : RASHI_LORDS[moon ? moon.rasiIndex : 0];

    return {
      janmaLagnesh,
      varshaLagnesh,
      munthesh,
      triRashiPati,
      dinaRatriPati
    };
  }, [varshphalAstro, birthAstro, munthaRasiIndex, isDayPravesh]);

  const varshaSwami = useMemo(() => {
    if (!panchaAdhikari || !varshphalAstro) return 'Sun';
    return getVarshaSwami(panchaAdhikari, varshphalAstro.planets, varshphalAstro.lagnaIndex);
  }, [panchaAdhikari, varshphalAstro]);

  const panchavargiyaBala = useMemo(() => {
    if (!varshphalAstro) return {};
    return calculatePanchavargiyaBala(varshphalAstro.planets, varshphalAstro.lagnaIndex);
  }, [varshphalAstro]);

  const harshaBala = useMemo(() => {
    if (!varshphalAstro) return {};
    return calculateHarshaBala(varshphalAstro.planets, varshphalAstro.lagnaIndex, isDayPravesh);
  }, [varshphalAstro, isDayPravesh]);

  // 5. Lal Kitab progressed chart & insights
  const lalKitabNatalPlacements = useMemo(() => {
    if (!birthAstro) return {};
    const map = {};
    birthAstro.planets.forEach(p => {
      let houseNum = (p.rasiIndex - birthLagnaRasiIndex + 12) % 12 + 1;
      map[p.planet] = houseNum;
    });
    return map;
  }, [birthAstro, birthLagnaRasiIndex]);

  const lalKitabProgressedChart = useMemo(() => {
    if (!lalKitabNatalPlacements) return null;
    const progressed = {};
    Object.entries(lalKitabNatalPlacements).forEach(([planet, natalHouse]) => {
      progressed[planet] = ((natalHouse - 1) + selectedAge) % 12 + 1;
    });
    return progressed;
  }, [lalKitabNatalPlacements, selectedAge]);

  const lalKitabInsights = useMemo(() => {
    if (!lalKitabProgressedChart) return [];
    return generateLalKitabInsights(lalKitabProgressedChart);
  }, [lalKitabProgressedChart]);

  // 6. KP Placidus Cusps & Significators
  const kpSolarAstro = useMemo(() => {
    if (!varshphalAstro || !activeReturnTime) return null;
    
    const jd = (activeReturnTime.getTime() / 86400000) + 2440587.5;
    const t = (jd - 2451545.0) / 36525.0;
    const obliquity = 23.439291 - 0.0130042 * t;

    const lat = useCurrentLocation ? Number(profile.currentLat ?? profile.lat ?? 17.385) : Number(profile.lat ?? 17.385);
    const cusps = calculatePlacidusCusps(varshphalAstro.lagnaDegree, lat, obliquity);
    const significators = getHouseSignificators(cusps, varshphalAstro.planets);

    return {
      cusps,
      significators
    };
  }, [varshphalAstro, activeReturnTime, useCurrentLocation, profile]);

  // AI consultant generator
  const triggerAiForecast = async () => {
    if (!varshphalAstro) return;
    setAiLoading(true);
    setAiResponse('');

    let apiKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('API_KEY') || '';
    if (apiKey.startsWith('"') && apiKey.endsWith('"')) {
      apiKey = apiKey.slice(1, -1);
    }
    if (!apiKey) {
      setAiResponse('Please configure your Gemini API Key in Settings or Profile.');
      setAiLoading(false);
      return;
    }

    const prompt = `You are a Grand Master of Tajika Shastra (annual Vedic return astrology), Lal Kitab, and KP Astrology.
Generate a comprehensive yearly forecast for the client:
- Name: ${profile.name}
- Age for this forecast: ${selectedAge} years completed (${selectedAge + 1}th Year of Life)
- Target Year: ${targetYear}
- Return Type: ${annualReturnType === 'solar' ? 'Solar Return (Varshpravesh)' : 'Lunar Return (Tithi Pravesh)'}
- Return Time: ${formattedReturnDateStr || 'N/A'}
- Varsha Lagna (Annual Ascendant): ${RASHI_NAMES[varshphalAstro.lagnaIndex]}
${annualReturnType === 'solar' ? `- Muntha Rashi: ${RASHI_NAMES[munthaRasiIndex]}\n- Varsha Swami (Year Lord): ${varshaSwami}` : ''}

Provide a direct, highly intuitive, and detailed prediction in 4 concise sections:
1. **The Core Theme of the Year**: Based on the Ascendant of the return chart, planets in houses, and return dynamics.
2. **Career & Money**: Financial prospects and career direction.
3. **Health, Happiness & Relationships**: Vitality and social harmony.
4. **Key Annual Remedies**: Practical remedies from Tajika and Lal Kitab to neutralize malefic combinations.`;

    try {
      const response = await AstroEngine.callGemini(prompt, apiKey, profile.astroLevel || 'expert', profile.language || 'English');
      setAiResponse(response.text || response.error || 'Failed to generate forecast.');
    } catch (err) {
      setAiResponse(err.message || 'Error contacting Gemini AI.');
    } finally {
      setAiLoading(false);
    }
  };

  // Render North Indian chart representation
  const renderNorthChart = (planetsList, lagIndex, highlightHouseIndex = -1, highlightLabel = '') => {
    const coords = [
      { h: 1, x: 50, y: 25 }, { h: 2, x: 25, y: 12.5 }, { h: 3, x: 12.5, y: 25 }, { h: 4, x: 25, y: 50 },
      { h: 5, x: 12.5, y: 75 }, { h: 6, x: 25, y: 87.5 }, { h: 7, x: 50, y: 75 }, { h: 8, x: 75, y: 87.5 },
      { h: 9, x: 87.5, y: 75 }, { h: 10, x: 75, y: 50 }, { h: 11, x: 87.5, y: 25 }, { h: 12, x: 75, y: 12.5 }
    ];

    return (
      <div className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px] border-2 border-amber-800 bg-[#fffdf0] shadow-md relative overflow-hidden rounded-xl">
        <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none stroke-amber-800/40" style={{ strokeWidth: 1 }}>
          <line x1="0" y1="0" x2="100%" y2="100%" />
          <line x1="100%" y1="0" x2="0" y2="100%" />
          <line x1="50%" y1="0" x2="100%" y2="50%" />
          <line x1="100%" y1="50%" x2="50%" y2="100%" />
          <line x1="50%" y1="100%" x2="0" y2="50%" />
          <line x1="0" y1="50%" x2="50%" y2="0" />
        </svg>
        {coords.map(cell => {
          const rasiIndex = ((lagIndex || 0) + cell.h - 1) % 12;
          const housePlanets = Array.isArray(planetsList)
            ? planetsList.filter(p => p.rasiIndex === rasiIndex)
            : Object.entries(planetsList)
                .filter(([_, h]) => h === cell.h)
                .map(([p, _]) => ({ planet: p }));

          const isHighlighted = highlightHouseIndex === cell.h;

          return (
            <div 
              key={`north-h-${cell.h}`}
              className={`absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] rounded transition-all ${
                isHighlighted ? 'bg-amber-100/60 ring-2 ring-amber-600 ring-offset-2' : ''
              }`}
              style={{ left: `${cell.x}%`, top: `${cell.y}%` }}
            >
              <div className="flex items-center gap-0.5">
                <span className={`text-[9px] font-black ${cell.h === 1 ? 'text-red-700 font-extrabold' : 'text-slate-400'}`}>
                  {rasiIndex + 1}
                </span>
                {cell.h === 1 && <span className="text-[7px] text-red-600 font-black uppercase">Lagn</span>}
                {isHighlighted && highlightLabel && (
                  <span className="text-[7px] text-amber-700 font-bold bg-amber-200 px-1 rounded-full uppercase ml-1">
                    {highlightLabel}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap content-center justify-center gap-1 mt-1">
                {housePlanets.map(p => (
                  <span 
                    key={p.planet} 
                    className={`text-[9px] font-black leading-none px-1 rounded bg-white/80 border border-slate-200/50 ${
                      AstroEngine.PLANET_TEXT_COLORS[p.planet] || 'text-slate-700'
                    }`}
                  >
                    {AstroEngine.PLANET_SHORTS[p.planet] || p.planet.substring(0, 2)}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render South Indian chart representation
  const renderSouthChart = (planetsList, lagIndex, highlightHouseIndex = -1, highlightLabel = '') => {
    const grid = [
      { rasi: 11, col: 1, row: 1 }, { rasi: 0, col: 2, row: 1 }, { rasi: 1, col: 3, row: 1 }, { rasi: 2, col: 4, row: 1 },
      { rasi: 10, col: 1, row: 2 }, { rasi: 3, col: 4, row: 2 },
      { rasi: 9, col: 1, row: 3 },  { rasi: 4, col: 4, row: 3 },
      { rasi: 8, col: 1, row: 4 },  { rasi: 7, col: 2, row: 4 }, { rasi: 6, col: 3, row: 4 }, { rasi: 5, col: 4, row: 4 }
    ];

    return (
      <div className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px] grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-[#fffdf0] shadow-md rounded-xl shrink-0 overflow-hidden">
        <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-3 border border-amber-800/10 bg-[#fbfbf0]">
          <h3 className="font-serif font-bold text-amber-900 text-sm">Varshphal</h3>
          <p className="text-[8px] text-amber-700 font-bold uppercase tracking-wider mt-0.5">South Indian</p>
        </div>
        {grid.map(cell => {
          const isLagna = lagIndex === cell.rasi;
          const houseNum = ((cell.rasi - (lagIndex || 0) + 12) % 12) + 1;
          const isHighlighted = highlightHouseIndex === houseNum;

          const housePlanets = Array.isArray(planetsList)
            ? planetsList.filter(p => p.rasiIndex === cell.rasi)
            : Object.entries(planetsList)
                .filter(([_, h]) => h === houseNum)
                .map(([p, _]) => ({ planet: p }));

          return (
            <div 
              key={`south-c-${cell.rasi}`} 
              style={{ gridColumnStart: cell.col, gridRowStart: cell.row }} 
              className={`border border-amber-800/15 p-1 flex flex-col relative bg-white transition-all ${
                isHighlighted ? 'bg-amber-100/50 ring-2 ring-amber-600 ring-inset' : ''
              }`}
            >
              <div className="text-[8px] text-amber-800/30 font-bold absolute top-0.5 left-0.5 uppercase">
                {RASHI_NAMES[cell.rasi].substring(0, 3)}
              </div>
              {isLagna && (
                <div className="text-[8px] font-bold text-red-600 absolute top-0.5 right-0.5">
                  Asc
                </div>
              )}
              {isHighlighted && highlightLabel && (
                <div className="absolute top-3 left-0.5 text-[7px] text-amber-800 font-black bg-amber-200 px-1 rounded-full uppercase leading-none">
                  {highlightLabel}
                </div>
              )}
              <div className="flex-1 flex flex-wrap content-center justify-center gap-1 mt-3">
                {housePlanets.map(p => (
                  <span 
                    key={p.planet} 
                    className={`text-[9px] font-black leading-none ${AstroEngine.PLANET_TEXT_COLORS[p.planet] || 'text-slate-700'}`}
                  >
                    {AstroEngine.PLANET_SHORTS[p.planet] || p.planet.substring(0, 2)}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#ececd6] text-slate-800 font-sans antialiased flex flex-col w-full">
      {/* Title bar */}
      <div className="flex justify-between items-center p-4 bg-white/40 border-b border-slate-200 pl-6 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={onBack} 
            className="text-slate-500 hover:text-red-500 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
            title="Go to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <CalendarDays className="text-amber-800 w-5 h-5" />
            <h2 className="font-serif text-lg font-bold text-amber-900">Varshfal Return Studio</h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <PreciseCalculationToggle />
          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full uppercase tracking-wider">
            Annual Forecast
          </span>
        </div>
      </div>

      {/* Main Controls Layout */}
      <div className="bg-white/60 border-b border-slate-200 p-4 shrink-0 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          {/* Age selector */}
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-350 shadow-inner">
            <button 
              type="button" 
              onClick={() => setSelectedAge(prev => Math.max(0, prev - 1))}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center min-w-[150px]">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Completed Age</div>
              <div className="text-sm font-black text-amber-950 font-serif">
                {selectedAge} Years (Year {targetYear})
              </div>
            </div>
            <button 
              type="button" 
              onClick={() => setSelectedAge(prev => Math.min(100, prev + 1))}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Location correction */}
          <label className="flex items-center gap-2 text-xs font-bold text-slate-650 cursor-pointer mr-2">
            <input 
              type="checkbox" 
              checked={useCurrentLocation} 
              onChange={e => setUseCurrentLocation(e.target.checked)}
              className="w-4 h-4 accent-amber-800 cursor-pointer rounded"
            />
            Use Current Location for Return
          </label>

          {/* Return Type toggle */}
          <div className="flex gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-205 shadow-sm">
            <button 
              type="button" 
              onClick={() => setAnnualReturnType('solar')}
              className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${
                annualReturnType === 'solar' ? 'bg-amber-850 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Solar Return (Tajika)
            </button>
            <button 
              type="button" 
              onClick={() => setAnnualReturnType('lunar')}
              className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${
                annualReturnType === 'lunar' ? 'bg-amber-850 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Lunar Return (Tithi)
            </button>
          </div>
        </div>

        {/* Tab buttons */}
        <div className="flex gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-250">
          <button 
            type="button" 
            onClick={() => setActiveSubTab('vedic')}
            className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
              activeSubTab === 'vedic' ? 'bg-amber-850 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Vedic Tajika
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSubTab('lalkitab')}
            className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
              activeSubTab === 'lalkitab' ? 'bg-amber-850 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Lal Kitab
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSubTab('kp')}
            className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
              activeSubTab === 'kp' ? 'bg-amber-850 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            KP Astrology
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        {/* Left pane: Charts and inputs */}
        <main className="flex-1 min-w-0 flex flex-col items-center justify-start overflow-y-auto bg-white/20 p-4 rounded-2xl border border-white/40">
          
          {/* Varshpravesh Time Block */}
          {activeReturnTime && (
            <div className="w-full max-w-[550px] bg-amber-50 border border-amber-200/80 rounded-2xl p-4 shadow-sm text-center mb-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/40 rounded-full blur-xl pointer-events-none transform translate-x-12 -translate-y-12"></div>
              <h4 className="text-[10px] font-bold text-amber-800 uppercase tracking-widest flex items-center justify-center gap-1 mb-1.5">
                <Clock className="w-3.5 h-3.5" /> {
                  annualReturnType === 'solar'
                    ? 'Exact Varshpravesh (Solar Return) Date & Time'
                    : 'Exact Tithi Return (Lunar Return) Date & Time'
                }
              </h4>
              <p className="text-base font-black text-amber-950 font-serif leading-none mb-1">
                {formattedReturnDateStr}
              </p>
              <p className="text-[9.5px] text-slate-500 font-semibold leading-relaxed">
                Calculated at birth coordinate longitudes. Chart cast for: <span className="font-bold text-amber-800">{
                  useCurrentLocation ? (profile.currentCity || 'Current') : (profile.city || 'Birthplace')
                }</span> ({isDayPravesh ? '🌅 Diurnal Return' : '🌌 Nocturnal Return'})
              </p>
              <p className="text-[9.5px] text-amber-800 font-medium mt-1.5 bg-amber-100/70 border border-amber-200/60 py-1 px-3 rounded-lg inline-block text-left shadow-2xs">
                💡 <span className="font-bold">Why is Varshpravesh different from Birth Date & Time?</span> Varshfal is calculated for the precise astronomical moment when transiting Sun returns to the exact <span className="font-semibold">natal Sun longitude</span>. Due to the 365.25636-day Sidereal Solar Year (~6 hours 9 minutes drift per year), the exact return time advances across clock times over {selectedAge} years.
              </p>
            </div>
          )}

          {/* Sub-tab view renderers */}
          {activeSubTab === 'vedic' && varshphalAstro && (
            <div className="flex flex-col items-center gap-4 w-full max-w-[550px]">
              <div className="flex justify-between items-center w-full px-2 shrink-0">
                <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                  Vedic Annual Chart (D1)
                </span>
                <select 
                  value={chartStyle} 
                  onChange={e => setChartStyle(e.target.value)}
                  className="bg-white text-slate-700 text-[10px] font-bold py-1 px-2 border border-slate-300 rounded-lg cursor-pointer shadow-sm outline-none"
                >
                  <option value="North Indian">North Indian (Diamond)</option>
                  <option value="South Indian">South Indian (Grid)</option>
                </select>
              </div>

              {/* Chart Renderer */}
              {chartStyle === 'North Indian' 
                ? renderNorthChart(varshphalAstro.planets, varshphalAstro.lagnaIndex, ((munthaRasiIndex - varshphalAstro.lagnaIndex + 12) % 12) + 1, 'Muntha')
                : renderSouthChart(varshphalAstro.planets, varshphalAstro.lagnaIndex, ((munthaRasiIndex - varshphalAstro.lagnaIndex + 12) % 12) + 1, 'Muntha')
              }

              {annualReturnType === 'solar' ? (
                <>
                  {/* Muntha & Year Lord Highlights */}
                  <div className="grid grid-cols-2 gap-4 w-full mt-2">
                    <div className="bg-white border border-slate-200/80 p-3 rounded-2xl shadow-sm text-left">
                      <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Muntha Placement</span>
                      <div className="text-xs font-black text-amber-900">
                        House {((munthaRasiIndex - varshphalAstro.lagnaIndex + 12) % 12) + 1} ({RASHI_NAMES[munthaRasiIndex].split(' ')[0]})
                      </div>
                      <p className="text-[9.5px] text-slate-500 leading-relaxed mt-1 font-serif">
                        Muntha represents the focused energy node of the year. Moves 1 sign per year from Natal Lagna.
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200/80 p-3 rounded-2xl shadow-sm text-left">
                      <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Year Lord (Varshesh)</span>
                      <div className="text-xs font-black text-amber-900 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-red-600 animate-pulse" /> {varshaSwami}
                      </div>
                      <p className="text-[9.5px] text-slate-500 leading-relaxed mt-1 font-serif">
                        The Year Lord acts as the king of your annual cycle, defining the primary fortunes of the year.
                      </p>
                    </div>
                  </div>

                  {/* Office Bearers Table */}
                  <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mt-2 text-left">
                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-amber-900 tracking-wider">
                        Pancha Adhikaris (5 Candidates) & Strengths
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-slate-500 border-b border-slate-200 font-bold text-[9px] uppercase tracking-wider">
                            <th className="p-2.5">Office</th>
                            <th className="p-2.5">Planet</th>
                            <th className="p-2.5 text-center">Panchavargiya Strength</th>
                            <th className="p-2.5 text-center">Harsha Bala</th>
                            <th className="p-2.5 text-center">Winner?</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {[
                            { office: 'Janma Lagna Lord', lord: panchaAdhikari?.janmaLagnesh },
                            { office: 'Varsha Lagna Lord', lord: panchaAdhikari?.varshaLagnesh },
                            { office: 'Muntha Lord', lord: panchaAdhikari?.munthesh },
                            { office: 'Tri-Rashi Pati', lord: panchaAdhikari?.triRashiPati },
                            { office: 'Dina-Ratri Pati', lord: panchaAdhikari?.dinaRatriPati }
                          ].map((row, idx) => {
                            const pBala = panchavargiyaBala[row.lord]?.total ?? 0;
                            const hBala = harshaBala[row.lord]?.total ?? 0;
                            const isWinner = row.lord === varshaSwami;

                            return (
                              <tr key={idx} className={isWinner ? 'bg-amber-50/50' : ''}>
                                <td className="p-2.5 font-bold text-[10px] text-slate-650">{row.office}</td>
                                <td className={`p-2.5 font-black ${AstroEngine.PLANET_TEXT_COLORS[row.lord]}`}>{row.lord}</td>
                                <td className="p-2.5 text-center font-bold">{pBala} / 20</td>
                                <td className="p-2.5 text-center font-bold text-slate-500">{hBala} / 20</td>
                                <td className="p-2.5 text-center">
                                  {isWinner ? (
                                    <span className="px-2 py-0.5 rounded bg-red-100 border border-red-200 text-red-700 font-black text-[9px] uppercase tracking-wider">
                                      Varshesh
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-350 italic">Candidate</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left mt-2 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wide">
                    <Moon className="w-4 h-4 text-amber-700" /> Tithi Return Mode (Tithi Pravesh)
                  </div>
                  <p className="text-[10.5px] text-slate-650 leading-relaxed font-serif">
                    This chart is cast for the precise moment when the Moon-Sun elongation angle matches your birth Tithi (<b>{(offlineBirthElongation / 12).toFixed(1)} Tithis elapsed</b>) while the Sun occupies the birth sign of <b>{RASHI_NAMES[offlineBirthSunRasi].split(' ')[0]}</b>.
                  </p>
                  <div className="p-3 bg-amber-50 border border-amber-200/50 rounded-xl text-[10px] text-amber-805 leading-relaxed flex items-start gap-1.5">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                    <span>Tajika concepts (such as Muntha, Year Lord, Panchavargiya Bala, and Harsha Bala) are based on the Solar Return (Varshpravesh). To view these parameters, please switch to <b>Solar Return</b> above.</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'lalkitab' && lalKitabProgressedChart && (
            <div className="flex flex-col items-center gap-4 w-full max-w-[550px]">
              <div className="bg-red-800 text-white px-5 py-2 rounded-full text-xs font-bold shadow flex items-center gap-1.5 uppercase tracking-wider font-serif border border-amber-500/20 shrink-0">
                <span>📕</span> Lal Kitab Varshfal Chart (Fixed Aries Lagna)
              </div>

              {/* Lal Kitab Chart Renderer (Fixed to North Indian diamond style) */}
              {renderNorthChart(lalKitabProgressedChart, 0)}

              {/* Lal Kitab Quick Insights list */}
              <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left mt-2">
                <h4 className="text-[10.5px] font-black uppercase tracking-wider text-red-800 font-serif mb-3 flex items-center gap-1">
                  <span>🏠</span> Annual Progressed Placements (House Numbers)
                </h4>
                <div className="grid grid-cols-3 gap-2.5 text-[10px] font-black uppercase text-slate-650">
                  {Object.entries(lalKitabProgressedChart).map(([planet, house]) => (
                    <div key={planet} className="bg-slate-50 p-2 rounded-xl border border-slate-150 flex justify-between items-center">
                      <span className={AstroEngine.PLANET_TEXT_COLORS[planet]}>{planet}</span>
                      <span className="text-red-850 font-serif">House {house}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'kp' && varshphalAstro && kpSolarAstro && (
            <div className="flex flex-col items-center gap-4 w-full max-w-[550px]">
              <div className="flex justify-between items-center w-full px-2 shrink-0">
                <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                  KP Placidus Return Chart
                </span>
                <select 
                  value={chartStyle} 
                  onChange={e => setChartStyle(e.target.value)}
                  className="bg-white text-slate-700 text-[10px] font-bold py-1 px-2 border border-slate-300 rounded-lg cursor-pointer shadow-sm outline-none"
                >
                  <option value="North Indian">North Indian (Diamond)</option>
                  <option value="South Indian">South Indian (Grid)</option>
                </select>
              </div>

              {chartStyle === 'North Indian' 
                ? renderNorthChart(varshphalAstro.planets, varshphalAstro.lagnaIndex)
                : renderSouthChart(varshphalAstro.planets, varshphalAstro.lagnaIndex)
              }

              {/* KP Lords table */}
              <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden text-left mt-2">
                <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
                  <span className="text-[10px] font-black uppercase text-amber-900 tracking-wider">
                    KP Planetary Coordinators
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-500 border-b border-slate-200 font-bold text-[9px] uppercase tracking-wider">
                        <th className="p-2.5">Planet</th>
                        <th className="p-2.5">Longitude</th>
                        <th className="p-2.5">Sign Lord</th>
                        <th className="p-2.5">Star Lord</th>
                        <th className="p-2.5">Sub Lord</th>
                        <th className="p-2.5">Sub-Sub Lord</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {varshphalAstro.planets.map(p => {
                        const div = getKPDivisions(p.longitude);
                        return (
                          <tr key={p.planet}>
                            <td className={`p-2.5 font-black ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`}>
                              {p.planet}
                            </td>
                            <td className="p-2.5 font-bold text-slate-500">
                              {Math.floor(p.longitude % 30)}°{Math.floor((p.longitude % 1) * 60)}'
                            </td>
                            <td className="p-2.5">{div.signLord}</td>
                            <td className="p-2.5 font-semibold text-slate-650">{div.starLord}</td>
                            <td className="p-2.5 font-bold text-amber-900">{div.subLord}</td>
                            <td className="p-2.5 text-slate-400">{div.subSubLord}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right pane: Consulting & Insights */}
        <aside className="w-full lg:w-[380px] xl:w-[420px] shrink-0 bg-[#fdfde8] border border-amber-250 p-4 rounded-2xl shadow-lg flex flex-col overflow-y-auto max-h-[480px] lg:max-h-[calc(100vh-80px)] text-left">
          {activeSubTab === 'lalkitab' ? (
            // Lal Kitab insights column
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 mb-2 shrink-0 border-b border-amber-200 pb-2">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-red-800 font-serif">
                    Lal Kitab Remedies for Age {selectedAge}
                  </div>
                  <div className="text-[9px] text-slate-500 font-sans">
                    Lifestyle rules and physical precautions for the year.
                  </div>
                </div>
                <span className="text-[8px] font-bold text-red-750 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                  Lal Kitab
                </span>
              </div>

              {lalKitabInsights.map((insight, idx) => {
                const borderClassMap = {
                  'bg-red-50': 'border-red-200/50',
                  'bg-orange-50': 'border-orange-200/50',
                  'bg-amber-50': 'border-amber-200/50',
                  'bg-indigo-50': 'border-indigo-200/50',
                  'bg-blue-50': 'border-blue-200/50',
                  'bg-purple-50': 'border-purple-200/50',
                  'bg-slate-50': 'border-slate-200/50',
                  'bg-teal-50': 'border-teal-200/50'
                };
                const borderClass = borderClassMap[insight.bg] || 'border-slate-200';

                return (
                  <div key={idx} className={`p-4 rounded-xl border ${insight.bg} ${borderClass} shadow-sm flex flex-col gap-1.5`}>
                    <div className="font-black text-xs text-slate-900 leading-tight">
                      {insight.question}
                    </div>
                    <div className="text-xs leading-relaxed text-slate-700 font-serif whitespace-pre-line">
                      {insight.answer.replace(/\*\*/g, '')}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : activeSubTab === 'kp' && kpSolarAstro ? (
            // KP house significators column
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 mb-2 shrink-0 border-b border-amber-200 pb-2">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-amber-850 font-serif">
                    KP Cusp Significators
                  </div>
                  <div className="text-[9px] text-slate-500 font-sans">
                    Planet significator coordinates inPlacidus House Cusp hierarchy.
                  </div>
                </div>
                <span className="text-[8px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                  KP Astro
                </span>
              </div>

              {Object.values(kpSolarAstro.significators).map(sig => (
                <div key={sig.house} className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-slate-800">
                      House {sig.house} ({RASHI_NAMES[Math.floor(sig.cuspLongitude / 30)].split(' ')[0]})
                    </span>
                    <span className="text-[9px] font-bold text-amber-700">
                      Sub-Lord: {sig.cuspSubLord}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[9.5px] mt-1 border-t border-slate-100 pt-1.5 text-slate-500">
                    <div>
                      <strong className="block text-[8px] uppercase tracking-wider text-slate-400">
                        Level A (Sub-Lord)
                      </strong>
                      <span className="font-bold text-slate-700">
                        {sig.levels.a.filter(Boolean).join(', ') || 'None'}
                      </span>
                    </div>
                    <div>
                      <strong className="block text-[8px] uppercase tracking-wider text-slate-400">
                        Level B (Occupant Stars)
                      </strong>
                      <span className="font-bold text-slate-700">
                        {sig.levels.b.filter(Boolean).join(', ') || 'None'}
                      </span>
                    </div>
                    <div>
                      <strong className="block text-[8px] uppercase tracking-wider text-slate-400">
                        Level C (Occupants)
                      </strong>
                      <span className="font-bold text-slate-700">
                        {sig.levels.c.filter(Boolean).join(', ') || 'None'}
                      </span>
                    </div>
                    <div>
                      <strong className="block text-[8px] uppercase tracking-wider text-slate-400">
                        Level D (Lord Stars)
                      </strong>
                      <span className="font-bold text-slate-700">
                        {sig.levels.d.filter(Boolean).join(', ') || 'None'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Default Tajika AI Analyst Column
            <div className="space-y-4 flex flex-col h-full">
              <div className="flex items-center justify-between gap-3 mb-2 shrink-0 border-b border-amber-200 pb-2">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-amber-850 font-serif">
                    AI Annual Studio
                  </div>
                  <div className="text-[9px] text-slate-500 font-sans">
                    Generate deep Tajika & Lal Kitab annual readings.
                  </div>
                </div>
                <span className="text-[8px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                  Gemini AI
                </span>
              </div>

              {/* Generate Button */}
              <button 
                type="button" 
                onClick={triggerAiForecast}
                disabled={aiLoading}
                className="w-full flex items-center justify-center gap-1.5 py-3 px-4 bg-amber-800 hover:bg-amber-900 text-white rounded-xl font-bold shadow-md transition-all uppercase tracking-wider text-xs border border-amber-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {aiLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Return...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Consult Gemini for Year {targetYear}
                  </>
                )}
              </button>

              {/* Response Panel */}
              <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-inner overflow-y-auto max-h-[350px] lg:max-h-none flex flex-col justify-between">
                {aiResponse ? (
                  <>
                    <div className="text-xs leading-relaxed text-slate-700 font-serif whitespace-pre-line mb-3">
                      {aiResponse}
                    </div>
                    <AiReadingToolbar
                      text={aiResponse}
                      title={`Varshfal Annual Return (${targetYear} / Age ${selectedAge})`}
                      profile={profile}
                      type="varshfal"
                      gocharContext={`Year ${targetYear} (${annualReturnType === 'solar' ? 'Solar Return' : 'Lunar Return'})`}
                      metadata={{
                        targetYear,
                        age: selectedAge,
                        returnType: annualReturnType
                      }}
                      onRestore={(savedItem) => setAiResponse(savedItem.text)}
                      className="pt-2 border-t border-slate-150 shrink-0"
                    />
                  </>
                ) : (
                  <div className="text-slate-400 italic text-center py-12 text-xs font-serif flex flex-col items-center justify-center gap-3">
                    <p>Click the button above to generate a complete astrological reading for this year.</p>
                    <AiReadingToolbar
                      text=""
                      profile={profile}
                      type="varshfal"
                      onRestore={(savedItem) => setAiResponse(savedItem.text)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
