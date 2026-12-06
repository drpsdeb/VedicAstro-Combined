import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Compass, Shield, AlertTriangle, CheckCircle, Info, Sparkles,
  ArrowLeft, RefreshCw, Home, Layers, Settings, Wrench, BookOpen,
  Cpu, Flame, Droplets, Wind, ChevronRight, Eye, Check, Copy, Loader2,
  User, Calendar, Clock, MapPin, Edit3, Moon, Save
} from 'lucide-react';
import { getPositionsForProfile, AstroEngine, RASIS } from '../utils/ephemerisEngine.js';
import { calculatePlacidusCusps } from '../utils/kpEngine.js';
import {
  VASTU_ZONES_16,
  VASTU_ENTRANCES_32,
  PLANETARY_VASTU_ARTICLES,
  LAL_KITAB_HOUSE_ANATOMY,
  analyzeAstroVastuDoshas,
  generateZeroDemolitionRemedies,
  generateAstroVastuPrompt,
  getZoneForDegree,
  getEntranceForDegree
} from '../utils/astroVastuEngine.js';
import AstroVastuCompass from './AstroVastuCompass.jsx';
import SearchableDropdown from './SearchableDropdown.jsx';
import AiReadingToolbar from './AiReadingToolbar.jsx';

const DEFAULT_VASTU_LAYOUT = {
  kitchenZone: 'SE',
  toiletZone: 'SSW',
  mandirZone: 'NE',
  masterBedZone: 'SW',
  entranceZone: 'N3'
};
const DEFAULT_NORTH_OFFSET = 0;

export default function AstroVastuView({
  profile,
  savedProfiles = [],
  currentProfileName,
  onSelectProfile,
  onOpenQuickEdit,
  onSaveProfile,
  geminiKey,
  astroLevel = 'expert',
  language = 'English',
  onBack,
  onOpenHelp
}) {
  const [activeTab, setActiveTab] = useState('chakra'); // 'chakra', 'kp', 'lalkitab', 'remedies', 'ai'
  const [selectedZoneId, setSelectedZoneId] = useState('N');
  const [northOffset, setNorthOffset] = useState(DEFAULT_NORTH_OFFSET);
  const [calcTrigger, setCalcTrigger] = useState(0);

  // User Room Layout state (Kitchen, Toilet, Mandir, Master Bed, Entrance)
  const [userLayout, setUserLayout] = useState(DEFAULT_VASTU_LAYOUT);

  // Save status indicator feedback
  const [saveStatus, setSaveStatus] = useState('');
  const saveTimeoutRef = useRef(null);
  const statusTimeoutRef = useRef(null);
  const isSwitchingProfileRef = useRef(false);

  // Active selected article planet for Lal Kitab tab
  const [selectedArticlePlanet, setSelectedArticlePlanet] = useState('Sun');

  // AI Consultant state
  const [aiReport, setAiReport] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Active native profile with fallback to localStorage
  const activeProfile = useMemo(() => {
    if (profile && (profile.name || profile.dob)) return profile;
    try {
      const saved = localStorage.getItem('astroFormData');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return profile || null;
  }, [profile]);

  // Profile unique identifier key for persistent per-profile configuration
  const profileKey = useMemo(() => {
    if (!activeProfile) return 'default_native';
    if (activeProfile.id) return String(activeProfile.id);
    const name = String(activeProfile.name || activeProfile.fullName || 'native').trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    const dob = String(activeProfile.dob || 'nodob').trim().replace(/[^a-z0-9]/g, '_');
    return `${name}_${dob}`;
  }, [activeProfile]);

  // Load saved residential room configuration and plot rotation offset when active profile changes
  useEffect(() => {
    if (!profileKey) return;
    isSwitchingProfileRef.current = true;
    let loadedConfig = null;

    // 1. Check localStorage for this specific profile
    try {
      const raw = localStorage.getItem(`astro_vastu_config_${profileKey}`);
      if (raw) {
        loadedConfig = JSON.parse(raw);
      }
    } catch (e) {
      console.error('AstroVastu: error reading profile config from localStorage:', e);
    }

    // 2. Check embedded profile.vastuConfig (e.g. from Firebase or profile DB)
    if (!loadedConfig && activeProfile?.vastuConfig) {
      loadedConfig = activeProfile.vastuConfig;
    }

    // Apply loaded configuration or fallback to defaults
    if (loadedConfig) {
      if (loadedConfig.userLayout) {
        setUserLayout({
          ...DEFAULT_VASTU_LAYOUT,
          ...loadedConfig.userLayout
        });
      }
      if (loadedConfig.northOffset !== undefined && !isNaN(Number(loadedConfig.northOffset))) {
        setNorthOffset(Number(loadedConfig.northOffset));
      } else {
        setNorthOffset(DEFAULT_NORTH_OFFSET);
      }
    } else {
      setUserLayout(DEFAULT_VASTU_LAYOUT);
      setNorthOffset(DEFAULT_NORTH_OFFSET);
    }

    const t = setTimeout(() => {
      isSwitchingProfileRef.current = false;
    }, 120);

    return () => clearTimeout(t);
  }, [profileKey]);

  // Helper to persist room layout and north offset for the active profile
  const saveConfigForProfile = (layout, offset) => {
    if (!profileKey || isSwitchingProfileRef.current) return;
    const configToSave = {
      userLayout: layout,
      northOffset: offset,
      updatedAt: new Date().toISOString()
    };

    // 1. Instant local persistence
    try {
      localStorage.setItem(`astro_vastu_config_${profileKey}`, JSON.stringify(configToSave));
      setSaveStatus('Saved for profile');
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
      statusTimeoutRef.current = setTimeout(() => setSaveStatus(''), 2500);
    } catch (e) {
      console.error('AstroVastu: localStorage save error:', e);
    }

    // 2. Debounced save to profile object and cloud
    if (typeof onSaveProfile === 'function' && activeProfile) {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        onSaveProfile({
          ...activeProfile,
          vastuConfig: configToSave
        });
      }, 600);
    }
  };

  const handleRoomChange = (roomKey, value) => {
    setUserLayout(prev => {
      const next = { ...prev, [roomKey]: value };
      saveConfigForProfile(next, northOffset);
      return next;
    });
  };

  const handleOffsetChange = (newOffset) => {
    setNorthOffset(newOffset);
    saveConfigForProfile(userLayout, newOffset);
  };

  const handleResetDefaults = () => {
    setUserLayout(DEFAULT_VASTU_LAYOUT);
    setNorthOffset(DEFAULT_NORTH_OFFSET);
    saveConfigForProfile(DEFAULT_VASTU_LAYOUT, DEFAULT_NORTH_OFFSET);
  };

  // Normalized list of saved profiles so SearchableDropdown has .id, .name, and categories
  const normalizedSavedProfiles = useMemo(() => {
    let list = Array.isArray(savedProfiles) && savedProfiles.length > 0 ? savedProfiles : [];
    if (list.length === 0) {
      try {
        const raw = localStorage.getItem('astroClients') || localStorage.getItem('savedProfiles') || localStorage.getItem('profiles');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) list = parsed;
        }
      } catch (e) {}
    }

    return list.map((p, idx) => {
      if (!p) return null;
      const pid = p.id || (p.name ? `${p.name}_${p.dob || idx}` : `profile_${idx}`);
      return {
        ...p,
        id: pid,
        name: p.name || 'Unnamed Native'
      };
    }).filter(Boolean);
  }, [savedProfiles]);

  // Listen for precision or planetary position updates
  useEffect(() => {
    const handleUpdate = () => setCalcTrigger(prev => prev + 1);
    window.addEventListener('planetary_positions_updated', handleUpdate);
    window.addEventListener('api_toggle_changed', handleUpdate);
    return () => {
      window.removeEventListener('planetary_positions_updated', handleUpdate);
      window.removeEventListener('api_toggle_changed', handleUpdate);
    };
  }, []);

  // 1. Calculate Core Planetary Positions
  const coreAstro = useMemo(() => {
    if (!activeProfile || !activeProfile.dob) return null;
    try {
      return getPositionsForProfile(activeProfile);
    } catch (e) {
      console.error('AstroVastu: getPositionsForProfile error:', e);
      return null;
    }
  }, [activeProfile, calcTrigger]);

  // 2. Calculate KP Placidus Cusps
  const kpCusps = useMemo(() => {
    if (!coreAstro || !activeProfile?.dob) return [];
    try {
      const lagnaLon = coreAstro.lagnaDegree ?? coreAstro.lagna?.longitude ?? 0;
      const lat = Number(activeProfile.lat ?? 17.3850);
      
      const jd = (new Date(activeProfile.dob).getTime() / 86400000) + 2440587.5;
      const t = (jd - 2451545.0) / 36525.0;
      const obliquity = 23.439291 - 0.0130042 * t;

      return calculatePlacidusCusps(lagnaLon, lat, obliquity);
    } catch (e) {
      console.error('AstroVastu: calculatePlacidusCusps error:', e);
      return [];
    }
  }, [coreAstro, activeProfile]);

  // 3. Active Vimshottari Mahadasha/Antardasha
  const activeDasa = useMemo(() => {
    if (!coreAstro || !coreAstro.planets || !activeProfile?.dob) return null;
    try {
      const planetsList = Array.isArray(coreAstro.planets) ? coreAstro.planets : Object.values(coreAstro.planets);
      const moon = planetsList.find(p => (p.name || p.planet) === 'Moon');
      if (moon) {
        const fullMoonDeg = moon.fullDegree ?? moon.longitude ?? ((moon.rasiIndex || 0) * 30 + (moon.rasiDegrees || 0));
        const dasas = AstroEngine.getVimshottariDasa(fullMoonDeg, activeProfile.dob);
        return dasas?.current || { lord: 'Mars', antardasha: 'Jupiter' };
      }
    } catch (e) {
      // fallback
    }
    return { lord: 'Mars', antardasha: 'Jupiter' };
  }, [coreAstro, activeProfile]);

  // 3b. Calculate Native Astrological Details for the Top Profile Banner
  const personAstroSummary = useMemo(() => {
    if (!coreAstro) return null;
    
    // Lagna
    let lagnaName = '';
    let lagnaDeg = '';
    if (coreAstro.lagna?.rasi) {
      lagnaName = coreAstro.lagna.rasi;
      lagnaDeg = coreAstro.lagna.rasiDegrees !== undefined 
        ? `${Number(coreAstro.lagna.rasiDegrees).toFixed(1)}°` 
        : `${(Number(coreAstro.lagnaDegree || 0) % 30).toFixed(1)}°`;
    } else if (coreAstro.lagnaIndex !== undefined && RASIS && RASIS[coreAstro.lagnaIndex]) {
      lagnaName = RASIS[coreAstro.lagnaIndex].name;
      lagnaDeg = `${(Number(coreAstro.lagnaDegree || 0) % 30).toFixed(1)}°`;
    }

    // Moon
    const planetsList = Array.isArray(coreAstro.planets) ? coreAstro.planets : Object.values(coreAstro.planets || {});
    const moon = planetsList.find(p => (p.name || p.planet) === 'Moon');
    const moonRasi = moon?.rasi || (moon?.rasiIndex !== undefined && RASIS && RASIS[moon?.rasiIndex]?.name) || '';
    const moonNak = moon?.nakshatra ? `${moon.nakshatra}${moon.pada ? ` (${moon.pada})` : ''}` : '';

    return {
      lagnaName,
      lagnaDeg,
      moonRasi,
      moonNak
    };
  }, [coreAstro]);

  // 4. Run Astro-Vastu Diagnostic Engine
  const vastuAnalysis = useMemo(() => {
    if (!coreAstro) return null;
    const planetsData = coreAstro.planets || {};
    return analyzeAstroVastuDoshas({
      planets: planetsData,
      cusps: kpCusps,
      lagnaIndex: coreAstro.lagnaIndex || 0,
      activeDasa,
      userLayout,
      northOffset
    });
  }, [coreAstro, kpCusps, activeDasa, userLayout, northOffset]);

  // 5. Generate Zero-Demolition Remedies
  const remedies = useMemo(() => {
    if (!vastuAnalysis) return [];
    return generateZeroDemolitionRemedies(
      vastuAnalysis.detectedDoshas,
      vastuAnalysis.mappedPlanets,
      activeDasa
    );
  }, [vastuAnalysis, activeDasa]);

  // Selected Zone Object
  const selectedZone = useMemo(() => {
    return VASTU_ZONES_16.find(z => z.id === selectedZoneId) || VASTU_ZONES_16[0];
  }, [selectedZoneId]);

  // Planets and Cusps in Selected Zone
  const selectedZonePlanets = useMemo(() => {
    if (!vastuAnalysis) return [];
    return vastuAnalysis.mappedPlanets.filter(p => p.zoneId === selectedZoneId);
  }, [vastuAnalysis, selectedZoneId]);

  const selectedZoneCusps = useMemo(() => {
    if (!vastuAnalysis) return [];
    return vastuAnalysis.mappedCusps.filter(c => c.zoneId === selectedZoneId);
  }, [vastuAnalysis, selectedZoneId]);

  // Handle Gemini AI Consultation
  const handleGenerateAiReport = async () => {
    if (!activeProfile || !vastuAnalysis) return;
    setAiLoading(true);
    setAiError('');

    const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey || activeKey.trim().length < 8) {
      setAiError('Gemini API Key is not configured. Please add your key in the Settings panel.');
      setAiLoading(false);
      return;
    }

    const prompt = generateAstroVastuPrompt(activeProfile, vastuAnalysis, userLayout, language);
    const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-pro'];

    let reportSuccess = false;
    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        });

        const data = await response.json().catch(() => ({}));
        if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
          setAiReport(data.candidates[0].content.parts[0].text);
          reportSuccess = true;
          break;
        }
      } catch (err) {
        // try next model
      }
    }

    if (!reportSuccess) {
      setAiError('Could not generate AI report. Please verify your network and Gemini API key.');
    }
    setAiLoading(false);
  };

  if (!activeProfile || !activeProfile.dob) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center bg-[#f7f3e9] text-slate-800 rounded-2xl border border-amber-200 max-w-4xl mx-auto my-8 shadow-sm text-center">
        <Home className="w-14 h-14 text-amber-600 mb-4 animate-pulse" />
        <h2 className="text-2xl font-bold font-serif text-amber-950">No Birth Profile Loaded</h2>
        <p className="text-sm text-slate-600 mt-2 max-w-md">
          Please select or create a profile with a valid date, time, and birthplace to enter the Astro-Vastu Studio.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#f7f3e9] text-slate-800 min-h-screen p-4 md:p-6 pb-20 font-sans">
      {/* Header Bar */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-900/15">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:text-slate-950 hover:bg-amber-50 transition shadow-sm"
              title="Return to Main Navigation"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-amber-950 font-serif">
                Astro-Vastu Studio
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                16-Zone Spatial Kundli
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Vedic Bhavas, KP Cuspal Sub-Lords & Lal Kitab Architecture mapped to 360° Living Space
            </p>
          </div>
        </div>

        {/* Top Header Right: Harmony Score Pill */}
        <div className="flex items-center gap-3">
          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-amber-800 shadow-sm transition hover:bg-amber-50 hover:text-amber-950"
              title="Open Astro-Vastu usage guide"
              aria-label="Open Astro-Vastu Help"
            >
              <BookOpen className="w-4 h-4" />
              <span>Help</span>
            </button>
          )}
          {vastuAnalysis && (
            <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border shadow-sm ${
              vastuAnalysis.score >= 80 ? 'bg-emerald-50 border-emerald-300 text-emerald-800' :
              vastuAnalysis.score >= 60 ? 'bg-amber-50 border-amber-300 text-amber-900' :
              'bg-red-50 border-red-300 text-red-800'
            }`}>
              <div className="text-right">
                <div className="text-[10px] uppercase font-bold tracking-wider opacity-75">Harmony Score</div>
                <div className="text-sm font-extrabold">{vastuAnalysis.score}% • {vastuAnalysis.status}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* TOP NATIVE PROFILE BANNER (LIGHT VEDIC THEME)                  */}
      {/* ============================================================== */}
      {activeProfile && (
        <div className="max-w-7xl mx-auto mt-4 bg-white border border-amber-200/80 rounded-2xl p-3.5 md:p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3.5">
            {/* Native Identity & Details */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-700 shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base md:text-lg font-bold text-slate-900 font-serif leading-tight">
                    {activeProfile.name || 'Selected Native'}
                  </h2>
                  {onOpenQuickEdit && (
                    <button
                      onClick={onOpenQuickEdit}
                      className="p-1 hover:bg-amber-50 text-slate-500 hover:text-amber-700 rounded-lg transition"
                      title="Edit Native Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100/70 text-amber-900 border border-amber-200">
                    {activeProfile.category || activeProfile.profileType || 'Individual'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 flex items-center gap-3 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-amber-600" />
                    {activeProfile.dob}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-600" />
                    {activeProfile.time || activeProfile.tob || '12:00'}
                  </span>
                  {(activeProfile.city || activeProfile.place) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-600" />
                      {activeProfile.city || activeProfile.place}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Astrological Coordinates & Quick Profile Switcher */}
            <div className="flex items-center gap-3 flex-wrap w-full lg:w-auto justify-between lg:justify-end">
              {/* Astrological Signatures: Lagna, Moon, Dasa */}
              {personAstroSummary && (
                <div className="flex items-center gap-2 bg-[#fdfde8] px-3 py-1.5 rounded-xl border border-amber-200 text-xs flex-wrap">
                  {personAstroSummary.lagnaName && (
                    <div className="pr-2 border-r border-amber-200">
                      <span className="text-[9px] uppercase font-bold text-slate-500 block tracking-wider">Lagna</span>
                      <span className="font-semibold text-slate-900">
                        {personAstroSummary.lagnaName} <span className="text-amber-700 text-[10px] font-bold">{personAstroSummary.lagnaDeg}</span>
                      </span>
                    </div>
                  )}
                  {personAstroSummary.moonRasi && (
                    <div className="px-2 border-r border-amber-200">
                      <span className="text-[9px] uppercase font-bold text-slate-500 block tracking-wider">Moon (Rasi)</span>
                      <span className="font-semibold text-slate-900">
                        {personAstroSummary.moonRasi} {personAstroSummary.moonNak && <span className="text-slate-600 text-[10px]">({personAstroSummary.moonNak})</span>}
                      </span>
                    </div>
                  )}
                  {activeDasa?.lord && (
                    <div className="pl-2">
                      <span className="text-[9px] uppercase font-bold text-slate-500 block tracking-wider">Active Dasa</span>
                      <span className="font-bold text-amber-800">
                        {activeDasa.lord} {activeDasa.antardasha ? `• ${activeDasa.antardasha}` : ''}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Profile Switcher Dropdown */}
              {normalizedSavedProfiles.length > 0 && onSelectProfile && (
                <div className="w-52 sm:w-64 shrink-0">
                  <SearchableDropdown
                    options={normalizedSavedProfiles}
                    value={activeProfile?.id || activeProfile?.name}
                    onChange={(selectedId) => {
                      const target = normalizedSavedProfiles.find(p => p.id === selectedId || p.name === selectedId);
                      if (target && onSelectProfile) onSelectProfile(target);
                    }}
                    placeholder="Switch Profile..."
                    groupByCategory={true}
                    buttonClassName="w-full bg-white hover:bg-amber-50/50 border border-slate-300 hover:border-amber-500 text-slate-800 py-1.5 px-3 rounded-xl text-xs font-semibold shadow-sm flex items-center justify-between truncate transition"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto mt-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-amber-900/15">
          {[
            { id: 'chakra', label: '16-Zone Chakra & Auditor', icon: Compass },
            { id: 'kp', label: 'KP Cuspal Matrix', icon: Layers },
            { id: 'lalkitab', label: 'Lal Kitab Makaan Kundli', icon: BookOpen },
            { id: 'remedies', label: 'Zero-Demolition Upayas', icon: Wrench, badge: remedies.length },
            { id: 'ai', label: 'AI Spatial Consultant', icon: Sparkles }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                  isActive
                    ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-600/20 border border-amber-600'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-950 hover:bg-amber-50/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="max-w-7xl mx-auto mt-6">
        {/* ============================================================== */}
        {/* TAB 1: 16-ZONE CHAKRA & ROOM AUDITOR                           */}
        {/* ============================================================== */}
        {activeTab === 'chakra' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Interactive SVG Compass & Plot Calibration */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col items-center">
              <div className="w-full flex items-center justify-between pb-3 border-b border-slate-200 text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-600" />
                  360° Energy Mandala ({selectedZone.name} Selected)
                </span>
                <span className="text-[11px] text-slate-500">
                  Click any sector to inspect
                </span>
              </div>

              {/* SVG Compass */}
              <div className="my-4 w-full flex justify-center">
                <AstroVastuCompass
                  zones={VASTU_ZONES_16}
                  planets={vastuAnalysis?.mappedPlanets || []}
                  cusps={vastuAnalysis?.mappedCusps || []}
                  selectedZoneId={selectedZoneId}
                  onSelectZone={setSelectedZoneId}
                  northOffset={northOffset}
                  userLayout={userLayout}
                  size={520}
                />
              </div>

              {/* Plot Rotation / North Tilt Calibration Slider */}
              <div className="w-full bg-[#fdfde8] rounded-xl p-3.5 border border-amber-200/80 mt-2">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-800 font-semibold flex items-center gap-1.5">
                    <Settings className="w-3.5 h-3.5 text-amber-600" />
                    Plot Rotation / Magnetic Declination Offset
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-amber-800 font-bold">
                      {northOffset > 0 ? `+${northOffset}°` : `${northOffset}°`}
                    </span>
                    {northOffset !== 0 && (
                      <button
                        onClick={() => handleOffsetChange(0)}
                        className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 hover:bg-amber-200 font-semibold transition"
                      >
                        Reset to 0°
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="range"
                  min="-45"
                  max="45"
                  step="1"
                  value={northOffset}
                  onChange={(e) => handleOffsetChange(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>-45° (Tilted West)</span>
                  <span>0° True North</span>
                  <span>+45° (Tilted East)</span>
                </div>
              </div>

              {/* Quick Room Layout Auditor */}
              <div className="w-full bg-[#fdfde8] rounded-xl p-4 border border-amber-200/80 mt-4">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-amber-600" />
                    Your Residence Room Configuration
                  </h3>
                  <div className="flex items-center gap-2">
                    {saveStatus ? (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse shadow-xs">
                        <Check className="w-3 h-3 text-emerald-600" /> {saveStatus}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-medium">
                        Profile: <strong className="text-slate-800">{activeProfile.name || 'Current Native'}</strong>
                      </span>
                    )}
                    <button
                      onClick={handleResetDefaults}
                      className="text-[10px] text-amber-800 hover:text-amber-950 font-semibold underline ml-1 cursor-pointer"
                      title="Reset rooms and plot rotation to default configuration"
                    >
                      Reset Defaults
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
                  <div>
                    <label className="text-slate-600 font-medium block mb-1">🍳 Kitchen Zone</label>
                    <select
                      value={userLayout.kitchenZone}
                      onChange={(e) => handleRoomChange('kitchenZone', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-amber-500 shadow-sm"
                    >
                      {VASTU_ZONES_16.map(z => (
                        <option key={`k-${z.id}`} value={z.id}>{z.id} - {z.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-600 font-medium block mb-1">🚽 Toilet Zone</label>
                    <select
                      value={userLayout.toiletZone}
                      onChange={(e) => handleRoomChange('toiletZone', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-amber-500 shadow-sm"
                    >
                      {VASTU_ZONES_16.map(z => (
                        <option key={`t-${z.id}`} value={z.id}>{z.id} - {z.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-600 font-medium block mb-1">🛕 Mandir / Altar</label>
                    <select
                      value={userLayout.mandirZone}
                      onChange={(e) => handleRoomChange('mandirZone', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-amber-500 shadow-sm"
                    >
                      {VASTU_ZONES_16.map(z => (
                        <option key={`m-${z.id}`} value={z.id}>{z.id} - {z.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-600 font-medium block mb-1">🛏️ Master Bed</label>
                    <select
                      value={userLayout.masterBedZone}
                      onChange={(e) => handleRoomChange('masterBedZone', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-amber-500 shadow-sm"
                    >
                      {VASTU_ZONES_16.map(z => (
                        <option key={`b-${z.id}`} value={z.id}>{z.id} - {z.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-600 font-medium block mb-1">🚪 Main Entrance</label>
                    <select
                      value={userLayout.entranceZone || 'N3'}
                      onChange={(e) => handleRoomChange('entranceZone', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-amber-500 shadow-sm"
                    >
                      {VASTU_ENTRANCES_32.map(ent => (
                        <option key={`ent-${ent.id}`} value={ent.id}>
                          {ent.id} - {ent.name} ({ent.quality === 'Highly Auspicious' ? '★ Auspicious' : ent.quality})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Selected Zone Details & Diagnostics */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Zone Overview Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-start justify-between pb-3 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: selectedZone.elementColor }}></span>
                      <h2 className="text-lg font-bold text-slate-900 font-serif">{selectedZone.name} ({selectedZone.id})</h2>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium border border-slate-200">
                        {selectedZone.start}° – {selectedZone.end}°
                      </span>
                    </div>
                    <div className="text-xs text-amber-800 mt-0.5 font-bold">
                      {selectedZone.sanskrit} • {selectedZone.element} Element
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <div>Ruler: <strong className="text-slate-800">{selectedZone.vedicLord}</strong></div>
                    <div>Deity: <strong className="text-slate-800">{selectedZone.deity.split(' ')[0]}</strong></div>
                  </div>
                </div>

                {/* Life Department & Attributes */}
                <div className="mt-3 text-xs leading-relaxed text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 mb-1">Governing Energy</div>
                  <p>{selectedZone.governs}</p>
                  <div className="text-[11px] text-slate-500 mt-2">
                    <strong className="text-slate-700">Body System:</strong> {selectedZone.bodyPart}
                  </div>
                </div>

                {/* Occupying Natal Planets */}
                <div className="mt-4">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Natal Planets in this Zone</span>
                    <span className="text-[11px] text-amber-700 font-bold">
                      {selectedZonePlanets.length} {selectedZonePlanets.length === 1 ? 'Planet' : 'Planets'}
                    </span>
                  </h4>
                  {selectedZonePlanets.length === 0 ? (
                    <div className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      No natal planets situated in this degree sector.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedZonePlanets.map(p => (
                        <div
                          key={`p-${p.planet}`}
                          className={`p-2.5 rounded-xl border text-xs flex items-center justify-between shadow-sm ${
                            p.isClash
                              ? 'bg-red-50 border-red-200 text-red-900'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <div>
                            <div className="font-bold flex items-center gap-1.5">
                              <span>{p.planet}</span>
                              <span className="text-[10px] text-slate-500">({p.longitude.toFixed(1)}°)</span>
                              {p.isRetro && <span className="text-[9px] px-1 bg-amber-100 text-amber-800 rounded font-bold">R</span>}
                            </div>
                            {p.isClash && (
                              <div className="text-[11px] text-red-700 mt-1 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
                                <span>{p.clashReason}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-right text-[10px] text-slate-500">
                            <div>Sign: {p.signIndex}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* KP Cusps in this Zone */}
                <div className="mt-4">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>KP House Cusps Anchored Here</span>
                    <span className="text-[11px] text-amber-700 font-bold">
                      {selectedZoneCusps.length} Cusps
                    </span>
                  </h4>
                  {selectedZoneCusps.length === 0 ? (
                    <div className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      No primary Placidus cusps land directly in this sector.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedZoneCusps.map(c => (
                        <div
                          key={`c-${c.houseNum}`}
                          className={`p-2.5 rounded-xl border text-xs flex items-center justify-between shadow-sm ${
                            c.isDusthana
                              ? 'bg-red-50 border-red-200 text-red-900'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          }`}
                        >
                          <div>
                            <div className="font-bold flex items-center gap-1.5">
                              <span>House {c.houseNum} Cusp</span>
                              <span className="text-[10px] opacity-75">({c.longitude.toFixed(1)}°)</span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                                c.isDusthana ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {c.isDusthana ? 'Dusthana' : 'Benefic'}
                              </span>
                            </div>
                            <div className="text-[11px] mt-0.5 opacity-90">{c.significance}</div>
                          </div>
                          <div className="text-right text-[10px] opacity-75">
                            <div>Sub: <strong>{c.subLord}</strong></div>
                            <div>Star: {c.starLord}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Ideal vs Prohibited Rooms */}
                <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                    <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-600" /> Auspicious Uses
                    </div>
                    <ul className="text-[11px] text-emerald-950 space-y-1 list-disc pl-3">
                      {selectedZone.idealRooms.slice(0, 3).map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-red-50 border border-red-200 p-2.5 rounded-xl">
                    <div className="text-[10px] font-bold text-red-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-red-600" /> Strictly Avoid
                    </div>
                    <ul className="text-[11px] text-red-950 space-y-1 list-disc pl-3">
                      {selectedZone.prohibitedRooms.slice(0, 3).map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Non-Demolition Correction Strip */}
                <div className="mt-3 bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-amber-800 font-bold uppercase block tracking-wider">
                      Zero-Demolition Metal Strip
                    </span>
                    <span className="text-slate-900 font-bold">{selectedZone.remedyTape}</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('remedies')}
                    className="text-[11px] px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition shadow-sm"
                  >
                    View Upayas →
                  </button>
                </div>
              </div>

              {/* Detected Clashes Summary */}
              {vastuAnalysis?.detectedDoshas.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Top Afflictions Detected ({vastuAnalysis.detectedDoshas.length})
                  </h3>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {vastuAnalysis.detectedDoshas.slice(0, 4).map((d, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start gap-2.5"
                      >
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          d.severity === 'CRITICAL' ? 'bg-red-500' :
                          d.severity === 'HIGH' ? 'bg-orange-500' : 'bg-amber-500'
                        }`} />
                        <div>
                          <div className="font-bold text-slate-900">{d.title}</div>
                          <div className="text-[11px] text-slate-600 mt-0.5">{d.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: KP CUSPAL MATRIX                                        */}
        {/* ============================================================== */}
        {activeTab === 'kp' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200 gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-serif flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-600" />
                  KP Placidus Cuspal Astro-Vastu Matrix
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Exact degrees of all 12 House Cusps, Sub-Lords, and their anchoring 16 Vastu Zones
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Benefic Houses (1, 2, 5, 9, 10, 11)
                </span>
                <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-50 border border-red-300 text-red-800 font-medium">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span> Dusthana Houses (6, 8, 12)
                </span>
              </div>
            </div>

            {/* Cusps Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Cusp #</th>
                    <th className="py-2.5 px-3">Degree (Zodiac)</th>
                    <th className="py-2.5 px-3">Sub-Lord</th>
                    <th className="py-2.5 px-3">Star Lord</th>
                    <th className="py-2.5 px-3">Sign Lord</th>
                    <th className="py-2.5 px-3">16 Vastu Zone</th>
                    <th className="py-2.5 px-3">Spatial Significance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(vastuAnalysis?.mappedCusps || []).map(c => {
                    const isDusthana = c.isDusthana;
                    const zone = VASTU_ZONES_16.find(z => z.id === c.zoneId);
                    return (
                      <tr
                        key={`cusp-row-${c.houseNum}`}
                        className={`hover:bg-amber-50/50 transition ${
                          isDusthana ? 'bg-red-50/40' : ''
                        }`}
                      >
                        <td className="py-3 px-3 font-bold flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono ${
                            isDusthana
                              ? 'bg-red-100 text-red-800 border border-red-300'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          }`}>
                            {c.houseNum}
                          </span>
                          <span className="font-semibold text-slate-800">
                            {isDusthana ? 'Obstacle/Debt' : 'Prosperity'}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-700 font-semibold">
                          {c.longitude.toFixed(2)}°
                        </td>
                        <td className="py-3 px-3 font-bold text-amber-800">
                          {c.subLord}
                        </td>
                        <td className="py-3 px-3 text-slate-700">
                          {c.starLord}
                        </td>
                        <td className="py-3 px-3 text-slate-500">
                          {c.signLord}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            onClick={() => {
                              setSelectedZoneId(c.zoneId);
                              setActiveTab('chakra');
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer hover:border-amber-500 transition shadow-sm font-semibold text-slate-900"
                            style={{
                              backgroundColor: `${zone?.elementColor}15`,
                              borderColor: `${zone?.elementColor}55`
                            }}
                          >
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: zone?.elementColor }}></span>
                            <strong>{c.zoneId}</strong> ({c.zoneName})
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700 leading-snug">
                          {c.significance}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* KP Hit Theory & Remedial Advice */}
            <div className="mt-6 bg-[#fdfde8] rounded-xl p-4 border border-amber-200">
              <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                KP Astro-Vastu Sub-Lord Golden Rules
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700 mt-2">
                <div className="p-3 rounded-lg bg-white border border-amber-200 shadow-sm">
                  <strong className="text-emerald-800 block mb-1">House 2 & 11 (Wealth & Gains)</strong>
                  Keep the zones holding Cusps 2 and 11 free from dustbins or heavy scrap. Placing a healthy green plant or brass coin bowl here multiplies cash retention.
                </div>
                <div className="p-3 rounded-lg bg-white border border-amber-200 shadow-sm">
                  <strong className="text-red-800 block mb-1">House 6, 8, 12 (Dusthana Zones)</strong>
                  Any zone containing Sub-Lords of Houses 6, 8, or 12 should not hold the master bed or family dining. Use a stainless steel or brass boundary strip to seal the negative leakage.
                </div>
                <div className="p-3 rounded-lg bg-white border border-amber-200 shadow-sm">
                  <strong className="text-amber-800 block mb-1">House 10 (Career & Authority)</strong>
                  Energize the zone anchoring Cusp 10 with the ruling Sub-Lord's auspicious metal. Ensure no anti-element (like blue in SE or red in North) is present.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: LAL KITAB MAKAAAN KUNDLI & ARTICLE INVENTORY             */}
        {/* ============================================================== */}
        {activeTab === 'lalkitab' && (
          <div className="space-y-6">
            {/* 12-House Structural Anatomy Grid */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="pb-3 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 font-serif flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-600" />
                  Lal Kitab Makaan Kundli (Architectural Anatomy)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  How the 12 houses of your horoscope map directly to physical structural zones of your house
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4 text-xs">
                {Object.values(LAL_KITAB_HOUSE_ANATOMY).map(h => (
                  <div
                    key={`lk-${h.house}`}
                    className="p-3.5 rounded-xl bg-[#fffdf0] border border-amber-200/80 flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-amber-900 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded bg-amber-500/20 text-amber-900 flex items-center justify-center text-[10px] font-bold">
                            {h.house}
                          </span>
                          House {h.house}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{h.rulingSign}</span>
                      </div>
                      <div className="font-bold text-slate-900 mt-1">{h.structuralPart}</div>
                      <div className="text-slate-600 text-[11px] mt-1">{h.impact}</div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-amber-200/60 text-[11px] text-amber-900/90">
                      <strong>Dosha Clue:</strong> {h.doshaIndicator}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Household Articles Inventory by Planet */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="pb-3 border-b border-slate-200">
                <h3 className="text-base font-bold text-slate-900 font-serif flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-amber-600" />
                  Household Article Auditor (Planetary Karakatwas)
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Select a Graha to inspect physical items in your home and verify if they are placed in clashing zones
                </p>
              </div>

              {/* Planet Selector Pills */}
              <div className="flex flex-wrap gap-2 mt-4">
                {Object.keys(PLANETARY_VASTU_ARTICLES).map(planet => (
                  <button
                    key={planet}
                    onClick={() => setSelectedArticlePlanet(planet)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shadow-sm ${
                      selectedArticlePlanet === planet
                        ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-600/20'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {planet}
                  </button>
                ))}
              </div>

              {/* Selected Planet Articles Card */}
              {(() => {
                const pInfo = PLANETARY_VASTU_ARTICLES[selectedArticlePlanet];
                if (!pInfo) return null;
                return (
                  <div className="mt-4 p-4 rounded-xl bg-[#fdfde8] border border-amber-200 text-xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-amber-200/80 gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900">{pInfo.planet} ({pInfo.element} Element)</span>
                        <div className="text-slate-600 text-[11px] mt-0.5">
                          Natural Direction: <strong>{pInfo.naturalDirection}</strong> • Directional Strength (Digbala): <strong>{pInfo.digbalaZone}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 font-medium">
                          Auspicious: {pInfo.goodZones.join(', ')}
                        </span>
                        <span className="px-2.5 py-1 rounded bg-red-50 border border-red-300 text-red-800 font-medium">
                          Clash Zones: {pInfo.clashZones.join(', ')}
                        </span>
                      </div>
                    </div>

                    {/* Articles List */}
                    <div className="mt-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-2">
                        Household Physical Articles Representing {pInfo.planet}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {pInfo.articles.map((art, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-800 shadow-sm"
                          >
                            📦 {art}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Clash Warning */}
                    <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-900 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-red-950 block mb-0.5">Critical Placement Warning:</strong>
                        <span>{pInfo.clashSign}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: ZERO-DEMOLITION REMEDIAL STUDIO                          */}
        {/* ============================================================== */}
        {activeTab === 'remedies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="pb-3 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 font-serif flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-amber-600" />
                    Zero-Demolition Remedial Studio (Upayas)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Scientific boundary blocking, elemental strip correction, color therapy, and object relocation
                  </p>
                </div>
                <div className="text-xs text-amber-900 font-bold bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-300">
                  {remedies.length} Prescribed Remedies
                </div>
              </div>

              {/* Remedies Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                {remedies.map(r => (
                  <div
                    key={r.id}
                    className="p-4 rounded-xl bg-[#fffdf0] border border-amber-200/80 flex flex-col justify-between text-xs shadow-sm hover:border-amber-400 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          {r.category}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold border"
                          style={{
                            backgroundColor: `${r.colorCode}22`,
                            borderColor: `${r.colorCode}66`,
                            color: r.colorCode
                          }}
                        >
                          Target: {r.targetZone}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1.5">{r.title}</h4>
                      <p className="text-slate-700 leading-relaxed">{r.instructions}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Non-Destructive Cure</span>
                      <span className="text-amber-800 font-bold">✓ Immediate Energy Shift</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Four Elemental Metal Strips Guide */}
              <div className="mt-8 bg-[#fdfde8] rounded-xl p-4 border border-amber-200">
                <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider mb-3">
                  How Metal Strip Boundary Correction Works
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs text-slate-700">
                  <div className="p-3 rounded-lg bg-white border border-blue-200 shadow-sm">
                    <strong className="text-blue-800 block mb-1">Stainless Steel Strip</strong>
                    Installed in North, NNE, and NE. Cuts fire energy, heals toilet defects in water zones, and restores business liquidity.
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-red-200 shadow-sm">
                    <strong className="text-red-800 block mb-1">Copper Strip</strong>
                    Installed in East, SE, and South. Blocks water drains in fire sectors, restores cash flow and marital warmth.
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-amber-200 shadow-sm">
                    <strong className="text-amber-800 block mb-1">Brass Strip</strong>
                    Installed in South-West, SSW, and West. Grounds volatile relationship conflicts, stabilizes skills, and cures SW toilet dosha.
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-slate-300 shadow-sm">
                    <strong className="text-slate-800 block mb-1">Aluminium / Iron Strip</strong>
                    Installed in West, WNW, and NW. Balances space energy, eliminates emotional sorrow, and cures financial stagnation.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: AI ASTRO-VASTU CONSULTANT (GEMINI INTEGRATION)          */}
        {/* ============================================================== */}
        {activeTab === 'ai' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="pb-3 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-serif flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  Gemini AI Astro-Vastu Consultation
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Automated room-by-room audit blending natal D1 placements, KP Sub-Lords, and spatial floor layout
                </p>
              </div>

              <button
                onClick={handleGenerateAiReport}
                disabled={aiLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs transition shadow-md shadow-amber-500/20 disabled:opacity-50"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Spatial Kundli...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate AI Vastu Audit Report</span>
                  </>
                )}
              </button>
            </div>

            {/* Error Banner */}
            {aiError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {/* AI Reading Toolbar for History & Saving */}
            {aiReport && (
              <div className="mt-4 pt-3 border-t border-slate-200">
                <AiReadingToolbar
                  text={aiReport}
                  title={`Astro-Vastu Audit for ${activeProfile.name || 'Native'}`}
                  profile={activeProfile}
                  type="astrovastu"
                  metadata={{
                    score: vastuAnalysis?.score,
                    status: vastuAnalysis?.status,
                    dasa: activeDasa?.lord
                  }}
                  onRestore={(savedText) => setAiReport(savedText)}
                />
              </div>
            )}

            {/* AI Report Body */}
            <div className="mt-4">
              {aiReport ? (
                <div className="p-6 rounded-xl bg-[#fffdf0] border border-amber-200 text-slate-800 text-xs leading-relaxed whitespace-pre-wrap font-sans shadow-sm">
                  {aiReport}
                </div>
              ) : (
                <div className="p-10 rounded-xl bg-slate-50 border border-slate-200 text-center flex flex-col items-center justify-center">
                  <Compass className="w-12 h-12 text-slate-400 mb-3 animate-pulse" />
                  <h4 className="text-sm font-bold text-slate-800">No Consultation Report Generated Yet</h4>
                  <p className="text-xs text-slate-500 max-w-md mt-1">
                    Click "Generate AI Vastu Audit Report" above to trigger a holistic, room-by-room synthesis by Gemini AI.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
