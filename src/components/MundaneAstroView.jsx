import React, { useState, useEffect, useMemo } from 'react';
import { 
  Compass, Star, Info, Sparkles, Loader2, Cpu, Globe, ArrowLeft, 
  RefreshCw, Flag, Building, History, Calendar, Check, Send, Sparkle, 
  Clock, ShieldAlert, Layers, Activity, Award, ChevronDown 
} from 'lucide-react';
import { 
  getPositionsForProfile, getTransitPositions, AstroEngine, getSolarReturnTime, 
  getVarshaSwami, RASHI_LORDS, getD4RasiIndex, getD9RasiIndex, getD10RasiIndex, 
  getD11RasiIndex, getD30RasiIndex 
} from '../utils/ephemerisEngine';
import BiWheelTransitChart from './BiWheelTransitChart';
import AiReadingToolbar from './AiReadingToolbar';

const MUNDANE_PRESETS = [
  {
    id: 'india-ind',
    name: 'India - Independence',
    profileType: 'mundane',
    mundaneCategory: 'country',
    dob: '1947-08-15',
    time: '00:00',
    city: 'New Delhi',
    state: 'Delhi, India',
    lat: 28.6139,
    lon: 77.2090,
    tzone: 5.5,
    description: 'Independence of India from British rule. Cast under midnight hour, featuring a Taurus Lagna and Rahu placement.'
  },
  {
    id: 'usa-kelleher',
    name: 'United States - Founding (Kelleher)',
    profileType: 'mundane',
    mundaneCategory: 'country',
    dob: '1776-07-04',
    time: '17:10',
    city: 'Philadelphia',
    state: 'Pennsylvania, United States',
    lat: 39.9526,
    lon: -75.1652,
    tzone: -5.0,
    description: 'The Declaration of Independence. The Kelleher chart features Sagittarius Lagna and is widely used for USA mundane predictions.'
  },
  {
    id: 'bitcoin-gen',
    name: 'Bitcoin - Genesis Block',
    profileType: 'mundane',
    mundaneCategory: 'organization',
    dob: '2009-01-03',
    time: '18:15',
    city: 'London',
    state: 'United Kingdom',
    lat: 51.5074,
    lon: -0.1278,
    tzone: 0.0,
    description: 'Cast for the exact timestamp of the Bitcoin Genesis block mined by Satoshi Nakamoto.'
  },
  {
    id: 'prc-founding',
    name: 'PRC China - Proclamation',
    profileType: 'mundane',
    mundaneCategory: 'country',
    dob: '1949-10-01',
    time: '15:15',
    city: 'Beijing',
    state: 'China',
    lat: 39.9042,
    lon: 116.4074,
    tzone: 8.0,
    description: 'Proclamation of the People\'s Republic of China by Chairman Mao Zedong at Tiananmen Square.'
  },
  {
    id: 'un-effective',
    name: 'United Nations - Charter Effective',
    profileType: 'mundane',
    mundaneCategory: 'organization',
    dob: '1945-10-24',
    time: '16:50',
    city: 'Washington DC',
    state: 'District of Columbia, USA',
    lat: 38.9072,
    lon: -77.0369,
    tzone: -5.0,
    description: 'Cast for the moment the UN Charter became effective with enough deposit of ratifications.'
  }
];

const PRESETS_MAP = new Map(MUNDANE_PRESETS.map(p => [p.id, p]));

const HOUSE_LORE = [
  "National identity, general state of the country, citizens' health and mood.",
  "National wealth, treasury, banking system, currency strength, commercial trade.",
  "Communications, railways, internet, postal system, media, press, neighboring nations.",
  "Public domain, real estate, agriculture, weather, domestic harmony, political opposition.",
  "National intellect, education system, birth rates, stock markets, entertainment, sports.",
  "Public health, epidemics, military forces, labor classes, civil services, national debt.",
  "International relations, treaties, alliances, foreign trade, public disputes, open war.",
  "National mortality, epidemics, underground resources, financial relationships with foreign entities.",
  "Supreme court, law of the land, commerce, foreign travel, religious affairs, philosophy.",
  "Head of state, prime minister/president, national prestige, ruling political party, governance.",
  "Parliament, legislation, national goals, international alliances, treasury incoming revenue.",
  "Prisons, secret societies, espionage, hospitals, isolation, loss, foreign plots, secret enemies."
];

const PLANET_LORE = {
  Sun: "The sovereign, head of state, prime minister, government power, national prestige.",
  Moon: "The populace, public opinion, general feeling of the nation, women of the country.",
  Mars: "Military, armed forces, police, warfare, industrial workers, fire, geological disputes.",
  Mercury: "Commerce, business sectors, trade agreements, communication media, writers, diplomats.",
  Jupiter: "Judiciary, law courts, religious bodies, banking system, national prosperity, wisdom.",
  Venus: "Art, culture, fashion, entertainment, social welfare, women's issues, international treaties.",
  Saturn: "Working class, labor unions, coal, mines, farming, public distress, natural disasters.",
  Rahu: "Foreign influences, mass media manipulation, sudden political upsets, epidemics, scandals.",
  Ketu: "Religious/spiritual institutions, secret espionage activities, disintegration, hidden plots."
};

const VARGA_OPTIONS = [
  { 
    id: 'D4', 
    label: 'D4 - Chaturthamsha (Territory & Borders)', 
    desc: 'Analyzes sovereign territory, land mass, real estate, national borders, and domestic integrity.',
    fn: getD4RasiIndex 
  },
  { 
    id: 'D9', 
    label: 'D9 - Navamsha (Foundational Strength)', 
    desc: 'Evaluates inner spiritual strength, stability of alliances, long-term national destiny, and judicial power.',
    fn: getD9RasiIndex 
  },
  { 
    id: 'D10', 
    label: 'D10 - Dashamsha (Leadership & Government)', 
    desc: 'Focuses on the President/Prime Minister, executive power, governance prestige, and national achievements.',
    fn: getD10RasiIndex 
  },
  { 
    id: 'D11', 
    label: 'D11 - Ekadashamsha (National Gains & Revenue)', 
    desc: 'Assesses national treasury income, economic growth, international trade profits, and parliamentary gains.',
    fn: getD11RasiIndex 
  },
  { 
    id: 'D30', 
    label: 'D30 - Trishamsha (Calamities & Systemic Crises)', 
    desc: 'Examines natural hazards, epidemics, national debt, civil unrest, and structural vulnerabilities.',
    fn: getD30RasiIndex 
  }
];

// Simplified copy of NorthIndianChart
const NorthIndianChart = ({ planets, lagnaIndex, lagnaDegree, onSelectSymbol, titleBadge }) => {
  const houses = [
    { h: 1, x: 50, y: 25 }, { h: 2, x: 25, y: 12.5 }, { h: 3, x: 12.5, y: 25 }, { h: 4, x: 25, y: 50 },
    { h: 5, x: 12.5, y: 75 }, { h: 6, x: 25, y: 87.5 }, { h: 7, x: 50, y: 75 }, { h: 8, x: 75, y: 87.5 },
    { h: 9, x: 87.5, y: 75 }, { h: 10, x: 75, y: 50 }, { h: 11, x: 87.5, y: 25 }, { h: 12, x: 75, y: 12.5 }
  ];

  return (
    <div className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px] border-2 border-amber-800 bg-[#fdfde8] shadow-xl relative rounded-2xl overflow-visible shrink-0 text-slate-800">
      {titleBadge && (
        <div className="absolute top-2 left-2 z-20 bg-amber-100/90 border border-amber-300 text-amber-950 px-2 py-0.5 rounded text-[9px] font-black uppercase shadow-xs">
          {titleBadge}
        </div>
      )}
      <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none stroke-amber-800/40" style={{ strokeWidth: 1.5 }}>
        <line x1="0" y1="0" x2="100%" y2="100%" />
        <line x1="100%" y1="0" x2="0" y2="100%" />
        <line x1="50%" y1="0" x2="100%" y2="50%" />
        <line x1="100%" y1="50%" x2="50%" y2="100%" />
        <line x1="50%" y1="100%" x2="0" y2="50%" />
        <line x1="0" y1="50%" x2="50%" y2="0" />
      </svg>
      {houses.map(house => {
        const rasiIndex = ((lagnaIndex || 0) + house.h - 1) % 12;
        const rashiName = AstroEngine.SIDEREAL_RASIS[rasiIndex] ? AstroEngine.SIDEREAL_RASIS[rasiIndex].split(' (')[0] : '';
        const housePlanets = planets.filter(p => p.rasiIndex === rasiIndex);
        return (
          <button
            key={house.h}
            type="button"
            onClick={() => onSelectSymbol && onSelectSymbol({
              title: `House ${house.h} (${rashiName})`,
              subtitle: `Mundane Significance`,
              text: HOUSE_LORE[house.h - 1]
            })}
            className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] cursor-pointer hover:bg-amber-100/30 rounded-full transition-all"
            style={{ left: `${house.x}%`, top: `${house.y}%` }}
          >
            <div className={`absolute top-0.5 text-[9px] font-bold ${house.h === 1 ? 'text-emerald-700' : 'text-amber-800/80'}`}>{rasiIndex + 1}</div>
            {house.h === 1 && <div className="absolute -top-3 text-[8px] text-emerald-700 font-bold uppercase">Asc</div>}
            <div className="absolute bottom-0 text-[7px] text-slate-500 font-bold uppercase pointer-events-none">H{house.h}</div>
            <div className="flex flex-wrap content-center justify-center gap-1 pt-1.5 z-10 max-w-full">
              {housePlanets.map(p => (
                <span
                  key={p.planet}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSymbol && onSelectSymbol({
                      title: `${p.planet} in House ${house.h}`,
                      subtitle: `${rashiName} • ${(p.fullDegree ? (p.fullDegree % 30) : 15).toFixed(1)}°`,
                      text: PLANET_LORE[p.planet] || 'Planetary placement.'
                    });
                  }}
                  className={`font-extrabold text-[10px] ${AstroEngine.PLANET_TEXT_COLORS[p.planet]} hover:scale-125 transition-transform px-0.5`}
                >
                  {AstroEngine.PLANET_SHORTS[p.planet]}{p.isRetro ? '*' : ''}
                </span>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
};

// Simplified copy of SouthIndianChart
const SouthIndianChart = ({ planets, lagnaIndex, onSelectSymbol, titleBadge }) => {
  const grid = [
    { rasi: 11, col: 1, row: 1 }, { rasi: 0, col: 2, row: 1 }, { rasi: 1, col: 3, row: 1 }, { rasi: 2, col: 4, row: 1 },
    { rasi: 10, col: 1, row: 2 }, { rasi: 3, col: 4, row: 2 },
    { rasi: 9, col: 1, row: 3 },  { rasi: 4, col: 4, row: 3 },
    { rasi: 8, col: 1, row: 4 },  { rasi: 7, col: 2, row: 4 }, { rasi: 6, col: 3, row: 4 }, { rasi: 5, col: 4, row: 4 }
  ];

  return (
    <div className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px] grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-[#fdfde8] shadow-xl shrink-0 text-slate-800 rounded-2xl overflow-hidden relative">
      <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-3 border border-amber-800/30 bg-amber-50/50">
        <h3 className="font-serif font-bold text-amber-900 text-sm xl:text-base">Mundane Chart</h3>
        <p className="text-[9px] text-amber-700 font-bold uppercase tracking-wider mt-0.5">{titleBadge || 'South Indian'}</p>
      </div>
      {grid.map(cell => {
        const isLagna = lagnaIndex === cell.rasi;
        const houseNum = ((cell.rasi - (isNaN(lagnaIndex) ? 0 : lagnaIndex) + 12) % 12) + 1;
        const rashiName = AstroEngine.SIDEREAL_RASIS[cell.rasi] ? AstroEngine.SIDEREAL_RASIS[cell.rasi].split(' (')[0] : '';
        const housePlanets = planets.filter(p => p.rasiIndex === cell.rasi);
        return (
          <div
            key={cell.rasi}
            style={{ gridColumnStart: cell.col, gridRowStart: cell.row }}
            className="border border-amber-800/25 p-1 flex flex-col relative bg-amber-50/20 hover:bg-amber-100/55 transition-all cursor-pointer"
            onClick={() => onSelectSymbol && onSelectSymbol({
              title: `House ${houseNum} (${rashiName})`,
              subtitle: `Mundane Significance`,
              text: HOUSE_LORE[houseNum - 1]
            })}
          >
            <div className="text-[9px] text-slate-500 font-bold absolute top-1 left-1 uppercase">{rashiName.substring(0, 3)}</div>
            {isLagna && <div className="text-[9px] font-bold text-emerald-700 absolute top-1 right-1 uppercase">Asc</div>}
            <div className="absolute bottom-0.5 right-1 text-[7px] text-slate-600 font-bold uppercase select-none">H{houseNum}</div>
            <div className="flex-1 flex flex-wrap content-center justify-center gap-1 mt-2.5">
              {housePlanets.map(p => (
                <span
                  key={p.planet}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSymbol && onSelectSymbol({
                      title: `${p.planet} in House ${houseNum}`,
                      subtitle: `${rashiName} • ${(p.fullDegree ? (p.fullDegree % 30) : 15).toFixed(1)}°`,
                      text: PLANET_LORE[p.planet] || 'Planetary placement.'
                    });
                  }}
                  className={`font-extrabold text-[10px] cursor-pointer hover:scale-125 transition-transform ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`}
                >
                  {AstroEngine.PLANET_SHORTS[p.planet]}{p.isRetro ? '*' : ''}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default function MundaneAstroView({ profile, savedProfiles, onSelectProfile, geminiKey, onBack }) {
  const [selectedPresetId, setSelectedPresetId] = useState('india-ind');
  const [chartStyle, setChartStyle] = useState('North Indian');
  const [currentInfoModal, setCurrentInfoModal] = useState(null);
  
  // STEP 1: Top-level segmented control view toggle ('natal' | 'varshfal' | 'transits' | 'vargas')
  const [activeTab, setActiveTab] = useState('natal');

  // STEP 2 & DASA CARD TOGGLE: ('vimshottari' | 'mudda')
  const [dasaSystem, setDasaSystem] = useState('vimshottari');

  // STEP 4: Selected Varga Chart ('D4' | 'D9' | 'D10' | 'D11' | 'D30')
  const [selectedVarga, setSelectedVarga] = useState('D4');

  // AI Consulting state
  const [aiFocus, setAiFocus] = useState('general');
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Compile full mundane profiles list (presets + saved custom ones of type mundane)
  const mundaneProfiles = useMemo(() => {
    const custom = (savedProfiles || []).filter(p => p && p.profileType === 'mundane');
    return [...MUNDANE_PRESETS, ...custom];
  }, [savedProfiles]);

  // Keep selectedPresetId in sync when profile prop changes
  useEffect(() => {
    if (profile && profile.profileType === 'mundane' && profile.id) {
      setSelectedPresetId(profile.id);
    }
  }, [profile?.id]);

  // Determine active profile accurately based on selection
  const activeProfile = useMemo(() => {
    if (selectedPresetId) {
      if (PRESETS_MAP.has(selectedPresetId)) {
        return PRESETS_MAP.get(selectedPresetId);
      }
      const customMatch = (savedProfiles || []).find(p => p && p.id === selectedPresetId);
      if (customMatch) return customMatch;
      if (profile && profile.id === selectedPresetId) return profile;
    }
    if (profile && profile.profileType === 'mundane') {
      return profile;
    }
    return MUNDANE_PRESETS[0];
  }, [selectedPresetId, profile, savedProfiles]);

  // Compute birth planetary calculations
  const natalData = useMemo(() => {
    if (!activeProfile) return null;
    return getPositionsForProfile(activeProfile);
  }, [activeProfile]);

  // Compute current transits positions
  const transitsData = useMemo(() => {
    if (!activeProfile) return [];
    const tz = activeProfile.tzone || 5.5;
    const lat = activeProfile.lat || 17.385;
    const lon = activeProfile.lon || 78.4867;
    const tp = getTransitPositions(new Date(), lat, lon, tz);
    return tp ? tp.planets : [];
  }, [activeProfile]);

  // Compute Vimshottari Dasa timeline
  const dasaResult = useMemo(() => {
    if (!activeProfile || !natalData) return null;
    const moonDegree = natalData.planets.find(p => p.planet === 'Moon')?.fullDegree;
    if (moonDegree === undefined) return null;
    return AstroEngine.getDasaData(activeProfile, new Date(), moonDegree);
  }, [activeProfile, natalData]);

  // STEP 2: Calculate Tajika Solar Return (Varshfal)
  const currentYear = new Date().getFullYear();
  const birthYear = useMemo(() => {
    if (!activeProfile || !activeProfile.dob) return 1947;
    return Number(String(activeProfile.dob).split('-')[0]) || 1947;
  }, [activeProfile]);

  const selectedAge = Math.max(0, currentYear - birthYear);

  const solarReturnTime = useMemo(() => {
    if (!natalData || !activeProfile) return null;
    const sun = natalData.planets.find(p => p.planet === 'Sun');
    if (!sun) return null;
    return getSolarReturnTime(sun.longitude, currentYear, activeProfile);
  }, [natalData, activeProfile, currentYear]);

  const varshphalData = useMemo(() => {
    if (!solarReturnTime || !activeProfile) return null;
    const tz = Number(activeProfile.tzone ?? 5.5);
    const targetTime = new Date(solarReturnTime.getTime() + tz * 3600000);
    const dobStr = `${targetTime.getUTCFullYear()}-${String(targetTime.getUTCMonth() + 1).padStart(2, '0')}-${String(targetTime.getUTCDate()).padStart(2, '0')}`;
    const timeStr = `${String(targetTime.getUTCHours()).padStart(2, '0')}:${String(targetTime.getUTCMinutes()).padStart(2, '0')}`;

    const tempProfile = {
      dob: dobStr,
      time: timeStr,
      lat: Number(activeProfile.lat ?? 17.385),
      lon: Number(activeProfile.lon ?? 78.4867),
      tzone: tz,
      city: activeProfile.city,
      isTemp: true
    };
    return getPositionsForProfile(tempProfile);
  }, [solarReturnTime, activeProfile]);

  const munthaRasiIndex = useMemo(() => {
    if (!natalData) return 0;
    return (natalData.lagnaIndex + selectedAge) % 12;
  }, [natalData, selectedAge]);

  const munthaHouse = useMemo(() => {
    if (!varshphalData) return 1;
    return ((munthaRasiIndex - varshphalData.lagnaIndex + 12) % 12) + 1;
  }, [munthaRasiIndex, varshphalData]);

  const varsheshwara = useMemo(() => {
    if (!varshphalData || !natalData) return 'Sun';
    const panchaAdhikari = {
      janmaLagnesh: RASHI_LORDS[natalData.lagnaIndex],
      varshaLagnesh: RASHI_LORDS[varshphalData.lagnaIndex],
      munthesh: RASHI_LORDS[munthaRasiIndex],
      triRashiPati: RASHI_LORDS[varshphalData.lagnaIndex],
      dinaRatriPati: RASHI_LORDS[varshphalData.planets.find(p => p.planet === 'Sun')?.rasiIndex || 0]
    };
    return getVarshaSwami(panchaAdhikari, varshphalData.planets, varshphalData.lagnaIndex) || 'Sun';
  }, [varshphalData, natalData, munthaRasiIndex]);

  // STEP 2: Tajika Mudda Dasha Calculation (360-day cycle)
  const muddaDasaTimeline = useMemo(() => {
    if (!solarReturnTime || !varshphalData) return [];
    const moonP = varshphalData.planets.find(p => p.planet === 'Moon');
    if (!moonP) return [];

    const VIM_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
    const VIM_YEARS = { Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17, Ketu: 7, Venus: 20 };

    const nakIndex = Math.floor((moonP.fullDegree % 360) / (360 / 27));
    const lordName = AstroEngine.NAKSHATRAS ? AstroEngine.NAKSHATRAS[nakIndex]?.lord : VIM_ORDER[nakIndex % 9];
    let startIdx = VIM_ORDER.indexOf(lordName);
    if (startIdx === -1) startIdx = 0;

    const result = [];
    let curTime = new Date(solarReturnTime);

    for (let i = 0; i < 9; i++) {
      const pName = VIM_ORDER[(startIdx + i) % 9];
      const days = VIM_YEARS[pName] * 3;
      const endTime = new Date(curTime.getTime() + days * 86400000);
      const isCurrent = new Date() >= curTime && new Date() <= endTime;

      result.push({
        planet: pName,
        days,
        isCurrent,
        startDateStr: curTime.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        endDateStr: endTime.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      });
      curTime = endTime;
    }
    return result;
  }, [solarReturnTime, varshphalData]);

  // STEP 4: Mundane Varga Calculations
  const activeVargaData = useMemo(() => {
    if (!natalData) return null;
    const vOption = VARGA_OPTIONS.find(v => v.id === selectedVarga) || VARGA_OPTIONS[0];
    const vFn = vOption.fn;
    const vLagnaIndex = vFn(natalData.lagnaDegree);
    const vPlanets = natalData.planets.map(p => ({
      ...p,
      rasiIndex: vFn(p.fullDegree)
    }));
    return {
      vargaId: selectedVarga,
      label: vOption.label,
      desc: vOption.desc,
      lagnaIndex: vLagnaIndex,
      planets: vPlanets
    };
  }, [natalData, selectedVarga]);

  // Handle Preset dropdown change in Mundane Studio
  const handleProfileChange = (e) => {
    const val = e.target.value;
    setSelectedPresetId(val);
    setAiResponse('');
  };

  // Call Gemini AI mundane consultation
  const consultAIEngine = async () => {
    const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey) {
      alert("Please enter a valid Gemini API Key in the profile or settings module to enable AI consultations.");
      return;
    }
    if (!natalData) return;

    setAiLoading(true);
    setAiResponse('');

    const rasiLabel = AstroEngine.SIDEREAL_RASIS[natalData.lagnaIndex] || 'Unknown';
    const natalStr = natalData.planets.map(p => {
      const rasiName = AstroEngine.SIDEREAL_RASIS[p.rasiIndex]?.split(' (')[0] || '';
      const houseNum = ((p.rasiIndex - natalData.lagnaIndex + 12) % 12) + 1;
      return `${p.planet} in House ${houseNum} (${rasiName} - ${(p.fullDegree % 30).toFixed(1)}°${p.isRetro ? ', Retrograde' : ''})`;
    }).join(', ');

    const transitStr = (transitsData && transitsData.length > 0) ? transitsData.map(p => {
      const rasiName = AstroEngine.SIDEREAL_RASIS[p.rasiIndex]?.split(' (')[0] || '';
      const houseNum = ((p.rasiIndex - natalData.lagnaIndex + 12) % 12) + 1;
      return `${p.planet} in House ${houseNum} (${rasiName})`;
    }).join(', ') : 'Unknown';

    const dasaStr = dasaResult ? `${dasaResult.current.mahadasha} MD / ${dasaResult.current.antardasha} AD` : 'Unknown';

    let promptTopic = '';
    switch (aiFocus) {
      case 'geopolitical':
        promptTopic = 'Geopolitical Stability, Foreign Alliances, Defense Security, and Domestic Integrity';
        break;
      case 'economy':
        promptTopic = 'Financial Standing, Stock Markets, Inflation, Trade Balances, and Treasury Wealth';
        break;
      case 'leadership':
        promptTopic = 'Leadership Transitions, Governance Prestige, Power Shifts, and Legislative Goals';
        break;
      default:
        promptTopic = 'General Mundane Astrology Forecast, World Standing, and Key Milestones';
    }

    const prompt = `You are a Master Vedic Astrologer specialized in Mundane Astrology (Judicial Astrology).
Cast details for the entity: "${activeProfile.name}" (${activeProfile.mundaneCategory || 'Mundane Entity'}).
Description: "${activeProfile.description || 'N/A'}"
Coordinates: Lat ${activeProfile.lat}, Lon ${activeProfile.lon}.

Astrological placements cast:
- Ascendant (Lagna): ${rasiLabel} at ${natalData.lagnaDegree.toFixed(1)}°
- Natal Placements: ${natalStr}
- Active Vimshottari Dasa: ${dasaStr}
- Current planetary transits: ${transitStr}
- Year Lord (Varsheshwara): ${varsheshwara} (Muntha in House ${munthaHouse})

Focus on: ${promptTopic}.
${customQuestion ? `Specific User Query: "${customQuestion}"` : ''}

Provide a detailed Mundane astrological analysis using classical Vedic Mundane principles. Keep the analysis to 3-5 comprehensive paragraphs with structured formatting.`;

    try {
      const response = await AstroEngine.callGemini(prompt, geminiKey, 'expert', activeProfile.language || 'English');
      if (response && response.error) {
        setAiResponse(`❌ AI Fetch Error: ${response.error}`);
      } else {
        setAiResponse(response.text || 'No response from AI.');
      }
    } catch (e) {
      setAiResponse(`❌ Network error casting AI Mundane reading.`);
    }
    setAiLoading(false);
  };

  return (
    <div className="flex-1 bg-[#ececd6] font-sans p-6 text-slate-800 overflow-y-auto min-h-screen">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-slate-350">
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={onBack}
            className="p-2 bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 rounded-xl transition-all shadow-md group"
            title="Back to Vedic Dashboard"
          >
            <ArrowLeft className="w-5 h-5 text-slate-550 group-hover:text-emerald-600 transition-colors" />
          </button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-serif font-black tracking-tight text-slate-900 flex items-center gap-2">
              <Globe className="text-emerald-600 animate-pulse w-7 h-7" />
              Mundane Astrology Studio
            </h1>
            <p className="text-xs text-slate-600 font-medium">Analyze global events, countries, cities, and organizational horoscopes</p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Style:</span>
            <button 
              onClick={() => setChartStyle(chartStyle === 'North Indian' ? 'South Indian' : 'North Indian')}
              className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2 py-0.5 rounded-lg text-emerald-800 font-black transition-all"
            >
              {chartStyle}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Row */}
      <div className="flex flex-col lg:flex-row gap-6 items-start overflow-x-auto pb-6 w-full">
        
        {/* Left Column: Entity Horoscope Selector */}
        <div className="w-full lg:w-[320px] shrink-0 bg-white border border-slate-300 rounded-2xl p-6 shadow-md relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none transition-transform group-hover:scale-110">
            <History className="w-32 h-32" />
          </div>

          <h2 className="text-lg font-serif font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Building className="w-5 h-5 text-emerald-600" />
            Entity Horoscope Selector
          </h2>

          <div className="space-y-4 relative z-10">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Country or Org</label>
              <select
                value={activeProfile.id || selectedPresetId}
                onChange={handleProfileChange}
                className="w-full p-3 bg-white border border-slate-300 rounded-xl focus:border-emerald-600 outline-none text-sm font-semibold text-slate-800 cursor-pointer transition-all"
              >
                <optgroup label="Preset Mundane Profiles" className="bg-white text-slate-800">
                  {MUNDANE_PRESETS.map(preset => (
                    <option key={preset.id} value={preset.id}>{preset.name}</option>
                  ))}
                </optgroup>
                {savedProfiles && savedProfiles.some(p => p && p.profileType === 'mundane') && (
                  <optgroup label="Custom Mundane Profiles" className="bg-white text-slate-800">
                    {Array.from(
                      new Map(
                        savedProfiles
                          .filter(p => p && p.profileType === 'mundane')
                          .map(p => [(p.name || p.id).trim().toLowerCase(), p])
                      ).values()
                    ).map(custom => (
                      <option key={custom.id} value={custom.id}>{custom.name}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* Active Profile Info Card */}
            <div className="border-t border-slate-200 pt-4 mt-2 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase text-slate-650 bg-slate-50 border border-slate-250 px-2 py-0.5 rounded-full">
                  {activeProfile.mundaneCategory || 'Country'}
                </span>
                <span className="text-[10px] font-bold text-slate-550 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {activeProfile.dob}
                </span>
              </div>
              <h3 className="font-serif font-black text-xl text-slate-900">{activeProfile.name}</h3>
              <p className="text-xs text-slate-650 leading-relaxed font-serif italic border-l-2 border-emerald-600 pl-3">
                {activeProfile.description || 'No description provided.'}
              </p>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-[11px] font-medium space-y-1">
                <div className="flex justify-between text-slate-500">
                  <span>Founding Time:</span>
                  <span className="text-slate-800 font-bold">{activeProfile.time || '12:00'} (TZ: {activeProfile.tzone})</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Location:</span>
                  <span className="text-slate-800 font-bold">{activeProfile.city || 'N/A'}, {activeProfile.state || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Coordinates:</span>
                  <span className="text-emerald-700 font-bold">{activeProfile.lat?.toFixed(3)}°, {activeProfile.lon?.toFixed(3)}°</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dasa Timeline Info (with Vimshottari / Mudda Toggle in Varshfal view) */}
        {dasaResult && (
          <div className="w-full lg:w-[320px] shrink-0 bg-white border border-slate-300 rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4.5 h-4.5 text-amber-700" />
                National Dasa Timeline
              </h2>
              {/* STEP 2: Mudda Dasha toggle inside Dasa card */}
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-250 text-[9px] font-black">
                <button
                  type="button"
                  onClick={() => setDasaSystem('vimshottari')}
                  className={`px-2 py-0.5 rounded transition-all ${
                    dasaSystem === 'vimshottari' ? 'bg-amber-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Vimshottari
                </button>
                <button
                  type="button"
                  onClick={() => setDasaSystem('mudda')}
                  className={`px-2 py-0.5 rounded transition-all ${
                    dasaSystem === 'mudda' ? 'bg-amber-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mudda (Tajika)
                </button>
              </div>
            </div>

            {dasaSystem === 'vimshottari' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                    <div className="text-[8px] text-slate-500 uppercase font-black tracking-wider">Mahadasha</div>
                    <div className="text-base font-black text-amber-800 mt-1">{dasaResult.current.mahadasha}</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                    <div className="text-[8px] text-slate-500 uppercase font-black tracking-wider">Antardasha</div>
                    <div className="text-base font-black text-teal-700 mt-1">{dasaResult.current.antardasha}</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                    <div className="text-[8px] text-slate-500 uppercase font-black tracking-wider">Pratyantar</div>
                    <div className="text-base font-black text-rose-700 mt-1">{dasaResult.current.pratyantardasha}</div>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <div className="text-[10px] text-slate-600 font-bold mb-2 uppercase tracking-wide border-b border-slate-200 pb-1.5 flex items-center justify-between">
                    <span>Upcoming Sub-periods</span>
                    <span className="text-slate-450 font-medium font-serif">Antardasha Lord</span>
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs">
                    {dasaResult.upcoming.slice(0, 5).map((ud, idx) => {
                      const isCurrent = dasaResult.current && dasaResult.current.mahadasha === ud.planets[0] && dasaResult.current.antardasha === ud.planets[1];
                      return (
                        <div key={idx} className={`flex justify-between items-center py-1 border-b border-slate-200/50 last:border-0 ${isCurrent ? 'bg-green-50 px-1.5 rounded' : ''}`}>
                          <span className="font-bold flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-green-600' : 'bg-teal-600'}`}></span>
                            {ud.planets[0]} - <span className={`${isCurrent ? 'text-green-700' : 'text-teal-700'} font-extrabold`}>{ud.planets[1]}</span>
                            {isCurrent && <span className="text-[8px] bg-green-200 text-green-800 px-1 rounded font-bold uppercase">Current</span>}
                          </span>
                          <span className={`${isCurrent ? 'text-green-700 font-extrabold' : 'text-slate-600'} font-medium`}>
                            {isCurrent ? `${ud.dateStr} - ${ud.endDateStr}` : ud.dateStr}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Tajika Mudda Dasha Display (360-day annual cycle) */
              <div className="space-y-3">
                <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-center">
                  <div className="text-[9px] font-extrabold uppercase text-amber-900 tracking-wider">Tajika Annual Mudda Dasha</div>
                  <div className="text-[10px] text-amber-800 font-medium mt-0.5">Year {currentYear} (Age {selectedAge})</div>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs border border-slate-200 rounded-xl p-2 bg-slate-50">
                  {muddaDasaTimeline.map((md, idx) => (
                    <div 
                      key={idx} 
                      className={`flex justify-between items-center py-1.5 px-2 rounded-lg border transition-all ${
                        md.isCurrent ? 'bg-amber-100 border-amber-400 font-black text-amber-950 shadow-2xs' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${md.isCurrent ? 'bg-amber-600 animate-ping' : 'bg-slate-300'}`}></span>
                        <span className="font-extrabold">{md.planet}</span>
                        <span className="text-[9px] text-slate-400 font-normal">({md.days}d)</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-600">{md.startDateStr} - {md.endDateStr}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Center Main Workstation Container */}
        <div className="w-full lg:w-[410px] shrink-0 flex flex-col items-center gap-4">
          
          {/* STEP 1: UI/UX Navigation Segmented Control Toggle */}
          <div className="w-full bg-white p-1.5 rounded-2xl border border-slate-300 shadow-md flex items-center justify-between gap-1">
            {[
              { id: 'natal', label: 'Natal', icon: Building },
              { id: 'varshfal', label: 'Varshfal', icon: Calendar },
              { id: 'transits', label: 'Transits', icon: Compass },
              { id: 'vargas', label: 'Vargas', icon: Layers }
            ].map(tab => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-md'
                      : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900 font-bold'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Central Chart Area */}
          <div className="w-full bg-white p-5 rounded-3xl border border-slate-300 shadow-xl flex flex-col items-center gap-4">
            
            {/* 1. NATAL D1 CHART VIEW */}
            {activeTab === 'natal' && (
              <>
                {natalData ? (
                  chartStyle === 'North Indian' ? (
                    <NorthIndianChart 
                      planets={natalData.planets} 
                      lagnaIndex={natalData.lagnaIndex} 
                      lagnaDegree={natalData.lagnaDegree} 
                      onSelectSymbol={setCurrentInfoModal}
                      titleBadge="D1 Natal Rasi"
                    />
                  ) : (
                    <SouthIndianChart 
                      planets={natalData.planets} 
                      lagnaIndex={natalData.lagnaIndex} 
                      onSelectSymbol={setCurrentInfoModal}
                      titleBadge="D1 Natal Rasi"
                    />
                  )
                ) : (
                  <div className="w-[300px] h-[300px] flex items-center justify-center text-slate-500 border border-dashed border-slate-300 bg-slate-50 rounded-xl">
                    Loading Natal Chart...
                  </div>
                )}
                <p className="text-[10px] text-slate-650 font-bold font-serif text-center italic max-w-[280px]">
                  💡 Tip: Click on any chart house or planet abbreviation to inspect its Mundane significance.
                </p>
              </>
            )}

            {/* 2. STEP 2: VARSHFAL (TAJIKA ANNUAL CHART) VIEW */}
            {activeTab === 'varshfal' && (
              <>
                {varshphalData ? (
                  chartStyle === 'North Indian' ? (
                    <NorthIndianChart 
                      planets={varshphalData.planets} 
                      lagnaIndex={varshphalData.lagnaIndex} 
                      lagnaDegree={varshphalData.lagnaDegree} 
                      onSelectSymbol={setCurrentInfoModal}
                      titleBadge={`Varshfal ${currentYear}`}
                    />
                  ) : (
                    <SouthIndianChart 
                      planets={varshphalData.planets} 
                      lagnaIndex={varshphalData.lagnaIndex} 
                      onSelectSymbol={setCurrentInfoModal}
                      titleBadge={`Varshfal ${currentYear}`}
                    />
                  )
                ) : (
                  <div className="w-[300px] h-[300px] flex items-center justify-center text-slate-500 border border-dashed border-slate-300 bg-slate-50 rounded-xl">
                    Calculating Solar Return (Varshfal)...
                  </div>
                )}

                {/* Tajika Varshfal Info Panel (Varsheshwara & Muntha) */}
                <div className="w-full bg-amber-50 border border-amber-200/90 rounded-2xl p-4 shadow-sm text-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
                    <span className="text-[10px] font-extrabold uppercase text-amber-900 tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-700" />
                      Tajika Solar Return Parameters
                    </span>
                    <span className="text-[9px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                      Age {selectedAge} (Year {currentYear})
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white border border-amber-200 p-2.5 rounded-xl shadow-2xs">
                      <div className="text-[8px] font-black uppercase text-slate-450 tracking-wider">Varsheshwara (Year Lord)</div>
                      <div className="text-sm font-black text-amber-900 flex items-center gap-1 mt-0.5">
                        <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                        {varsheshwara}
                      </div>
                    </div>

                    <div className="bg-white border border-amber-200 p-2.5 rounded-xl shadow-2xs">
                      <div className="text-[8px] font-black uppercase text-slate-450 tracking-wider">Muntha Placement</div>
                      <div className="text-sm font-black text-emerald-800 mt-0.5">
                        {AstroEngine.SIDEREAL_RASIS[munthaRasiIndex]?.split(' (')[0]} <span className="text-xs text-slate-500 font-semibold">(House {munthaHouse})</span>
                      </div>
                    </div>
                  </div>

                  {solarReturnTime && (
                    <div className="text-[9.5px] text-slate-600 font-semibold text-center bg-amber-100/60 border border-amber-200/60 py-1.5 px-3 rounded-lg">
                      ⏰ Exact Solar Ingress: <span className="font-bold text-amber-950">{solarReturnTime.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* 3. STEP 3: ADVANCED TRANSITS (GOCHARA) BI-WHEEL VIEW */}
            {activeTab === 'transits' && (
              <BiWheelTransitChart 
                natalPlanets={natalData ? natalData.planets : []}
                transitPlanets={transitsData}
                lagnaIndex={natalData ? natalData.lagnaIndex : 0}
                onSelectSymbol={setCurrentInfoModal}
              />
            )}

            {/* 4. STEP 4: MUNDANE VARGA (DIVISIONAL CHARTS) VIEW */}
            {activeTab === 'vargas' && (
              <div className="w-full flex flex-col items-center gap-4">
                {/* Sleek Varga Selector Dropdown */}
                <div className="w-full">
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-700" />
                    Select Mundane Divisional Varga
                  </label>
                  <div className="relative">
                    <select
                      value={selectedVarga}
                      onChange={e => setSelectedVarga(e.target.value)}
                      className="w-full p-3 bg-white border-2 border-emerald-700/60 rounded-xl focus:border-emerald-800 outline-none text-xs font-black text-slate-900 cursor-pointer shadow-sm appearance-none pr-8"
                    >
                      {VARGA_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-emerald-700 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Render Selected Varga Chart */}
                {activeVargaData ? (
                  chartStyle === 'North Indian' ? (
                    <NorthIndianChart 
                      planets={activeVargaData.planets} 
                      lagnaIndex={activeVargaData.lagnaIndex} 
                      onSelectSymbol={setCurrentInfoModal}
                      titleBadge={`${selectedVarga} Varga`}
                    />
                  ) : (
                    <SouthIndianChart 
                      planets={activeVargaData.planets} 
                      lagnaIndex={activeVargaData.lagnaIndex} 
                      onSelectSymbol={setCurrentInfoModal}
                      titleBadge={`${selectedVarga} Varga`}
                    />
                  )
                ) : (
                  <div className="w-[300px] h-[300px] flex items-center justify-center text-slate-500 border border-dashed border-slate-300 bg-slate-50 rounded-xl">
                    Generating Varga Chart...
                  </div>
                )}

                {/* Varga Mundane Context Badge */}
                {activeVargaData && (
                  <div className="w-full bg-emerald-50 border border-emerald-200/80 rounded-2xl p-3.5 text-xs shadow-2xs">
                    <div className="font-extrabold text-emerald-950 mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      {activeVargaData.label}
                    </div>
                    <p className="text-[10px] text-emerald-900/90 leading-relaxed font-medium">
                      {activeVargaData.desc}
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Placements Comparison & Transits Table */}
        <div className="w-full lg:w-[360px] shrink-0 bg-white border border-slate-300 rounded-2xl p-6 shadow-md h-[430px] overflow-y-auto">
          <h2 className="text-base font-serif font-black text-slate-900 mb-3.5 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Flag className="w-4.5 h-4.5 text-emerald-600" />
              Natal Placements & Transits
            </span>
            <span className="text-[9px] uppercase tracking-widest text-slate-600 bg-slate-50 px-2 py-0.5 border border-slate-200 rounded">D1 Rasi</span>
          </h2>
          
          {natalData ? (
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-12 gap-1.5 font-bold text-slate-500 border-b border-slate-200 pb-2 px-1 text-[9px] uppercase tracking-wider">
                <div className="col-span-4">Planet</div>
                <div className="col-span-4">Natal Rasi (Deg)</div>
                <div className="col-span-4">Transit Rasi</div>
              </div>
              {natalData.planets.map(p => {
                const transitP = transitsData ? transitsData.find(tp => tp.planet === p.planet) : null;
                const natalRasiName = AstroEngine.SIDEREAL_RASIS[p.rasiIndex]?.split(' (')[0] || '';
                const transitRasiName = transitP ? AstroEngine.SIDEREAL_RASIS[transitP.rasiIndex]?.split(' (')[0] || '' : 'N/A';
                
                return (
                  <div key={p.planet} className="grid grid-cols-12 gap-1.5 py-1.5 border-b border-slate-200/50 last:border-0 px-1 items-center hover:bg-slate-50 rounded transition-all">
                    <div className={`col-span-4 font-bold flex items-center gap-1.5 ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`}>
                      <span className="w-1 h-1 rounded-full bg-slate-450"></span>
                      {p.planet}
                    </div>
                    <div className="col-span-4 text-slate-800 font-semibold font-serif">
                      {natalRasiName} <span className="text-slate-500 font-normal">({(p.fullDegree % 30).toFixed(0)}°)</span>
                    </div>
                    <div className={`col-span-4 font-bold font-serif ${transitRasiName === natalRasiName ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {transitRasiName}
                      {transitRasiName === natalRasiName && <span className="text-[8px] font-black text-emerald-800 ml-1.5 bg-emerald-50 border border-emerald-250 px-1.5 py-0.2 rounded-full">Conj</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500">No placements data found.</div>
          )}
        </div>

        {/* Far Right Column: AI Geopolitical Consultant Section */}
        <div className="w-full lg:w-[480px] shrink-0 bg-white border border-slate-300 rounded-2xl p-6 shadow-md relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
            <Cpu className="w-24 h-24 text-indigo-650" />
          </div>
          
          <h2 className="text-lg font-serif font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 animate-spin-slow" />
            AI Mundane & Geopolitical Consultant
          </h2>

          {/* AI Topics Selectors */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[
              { id: 'general', label: 'General Forecast', icon: '🌍' },
              { id: 'geopolitical', label: 'Geopolitical/Security', icon: '🛡️' },
              { id: 'economy', label: 'Economy/Markets', icon: '📈' },
              { id: 'leadership', label: 'Power/Governance', icon: '🏛️' }
            ].map(topic => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setAiFocus(topic.id)}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                  aiFocus === topic.id
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-black'
                    : 'bg-white border-slate-200 text-slate-655 hover:bg-slate-50'
                }`}
              >
                <span>{topic.icon}</span>
                <span>{topic.label}</span>
              </button>
            ))}
          </div>

          {/* Custom Question input */}
          <div className="mb-4">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Ask specific geopolitical/corporate question (Optional)</label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Will this country face border disputes or economic changes in the next 12 months?"
                value={customQuestion}
                onChange={e => setCustomQuestion(e.target.value)}
                className="w-full pl-4 pr-12 py-3 bg-white border border-slate-300 rounded-xl focus:border-indigo-500 outline-none text-xs text-slate-800 shadow-inner"
              />
              <button
                type="button"
                onClick={consultAIEngine}
                disabled={aiLoading}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-md disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Trigger Button */}
          <button
            onClick={consultAIEngine}
            disabled={aiLoading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-6 rounded-xl font-bold font-serif text-sm transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
          >
            {aiLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Planetary Alignment...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-indigo-200" />
                Generate AI Geopolitical Forecast
              </>
            )}
          </button>

          {/* AI Reading Output Card */}
          {aiResponse && (
            <div className="mt-6 bg-[#f5f3ff] border border-indigo-100 p-6 rounded-xl shadow-inner relative animate-in fade-in slide-in-from-top-4 duration-300 max-h-[360px] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between mb-2 border-b border-indigo-200/50 pb-3">
                <span className="text-[10px] uppercase font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  Mundane AI Assessment Report
                </span>
                <AiReadingToolbar
                  text={aiResponse}
                  title={`Mundane Analysis: ${activeProfile?.name || 'Nation/Entity'}`}
                  profile={activeProfile}
                  type="mundane"
                  metadata={{
                    topic: promptTopic,
                    query: customQuestion || null
                  }}
                  onRestore={(savedItem) => setAiResponse(savedItem.text)}
                  compact={true}
                />
              </div>
              <div className="text-slate-800 font-serif leading-relaxed text-sm whitespace-pre-wrap select-text selection:bg-indigo-500 selection:text-white">
                {aiResponse}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Astro Lore Detail Modal */}
      {currentInfoModal && (
        <div 
          className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setCurrentInfoModal(null)}
        >
          <div 
            className="bg-white border border-slate-355 rounded-2xl p-6 max-w-md w-full shadow-2xl relative text-slate-800"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setCurrentInfoModal(null)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-200">
              <Sparkle className="text-emerald-600 shrink-0" size={24} />
              <div>
                <h3 className="font-serif font-black text-lg text-slate-900 leading-none mb-0.5">{currentInfoModal.title}</h3>
                <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">{currentInfoModal.subtitle}</p>
              </div>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-serif leading-relaxed text-sm text-slate-750 italic whitespace-pre-wrap">
              {currentInfoModal.text}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// X fallback locally defined
const X = ({ className, ...props }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    {...props}
  >
    <path d="M18 6 6 18M6 6l12 12"/>
  </svg>
);
