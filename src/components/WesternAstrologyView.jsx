import React, { useState, useMemo } from 'react';
import { Compass, Star, Info, Sparkles, Loader2, Cpu, AlertTriangle, RefreshCw, Layers, Sliders } from 'lucide-react';
import { getWesternPositionsForProfile, calculateAspects, generateWesternAIPrompt, generateWesternQuestionPrompt } from '../utils/westernEngine';
import { AstroEngine } from '../utils/ephemerisEngine';
import AiReadingToolbar from './AiReadingToolbar';

const ZODIAC_SIGNS = [
  { name: "Aries", symbol: "♈", element: "Fire", color: "rgba(239, 68, 68, 0.08)", stroke: "#ef4444" },
  { name: "Taurus", symbol: "♉", element: "Earth", color: "rgba(16, 185, 129, 0.08)", stroke: "#10b981" },
  { name: "Gemini", symbol: "♊", element: "Air", color: "rgba(56, 189, 248, 0.08)", stroke: "#0ea5e9" },
  { name: "Cancer", symbol: "♋", element: "Water", color: "rgba(147, 51, 234, 0.08)", stroke: "#a855f7" },
  { name: "Leo", symbol: "♌", element: "Fire", color: "rgba(239, 68, 68, 0.08)", stroke: "#ef4444" },
  { name: "Virgo", symbol: "♍", element: "Earth", color: "rgba(16, 185, 129, 0.08)", stroke: "#10b981" },
  { name: "Libra", symbol: "♎", element: "Air", color: "rgba(56, 189, 248, 0.08)", stroke: "#0ea5e9" },
  { name: "Scorpio", symbol: "♏", element: "Water", color: "rgba(147, 51, 234, 0.08)", stroke: "#a855f7" },
  { name: "Sagittarius", symbol: "♐", element: "Fire", color: "rgba(239, 68, 68, 0.08)", stroke: "#ef4444" },
  { name: "Capricorn", symbol: "♑", element: "Earth", color: "rgba(16, 185, 129, 0.08)", stroke: "#10b981" },
  { name: "Aquarius", symbol: "♒", element: "Air", color: "rgba(56, 189, 248, 0.08)", stroke: "#0ea5e9" },
  { name: "Pisces", symbol: "♓", element: "Water", color: "rgba(147, 51, 234, 0.08)", stroke: "#a855f7" }
];

const PLANET_GLYPHS = {
  Sun: '☉',
  Moon: '☽',
  Mars: '♂',
  Mercury: '☿',
  Jupiter: '♃',
  Venus: '♀',
  Saturn: '♄',
  Uranus: '♅',
  Neptune: '♆',
  Pluto: '♇',
  Rahu: '☊',
  Ketu: '☋'
};

const PLANET_COLORS = {
  Sun: 'text-amber-600',
  Moon: 'text-slate-500',
  Mars: 'text-red-600',
  Mercury: 'text-emerald-600',
  Jupiter: 'text-orange-500',
  Venus: 'text-fuchsia-500',
  Saturn: 'text-indigo-600',
  Uranus: 'text-sky-600',
  Neptune: 'text-cyan-600',
  Pluto: 'text-purple-600',
  Rahu: 'text-gray-500',
  Ketu: 'text-stone-500'
};

const formatDegree = (decDegree) => {
  const d = Math.floor(decDegree);
  const minDec = (decDegree - d) * 60;
  const m = Math.floor(minDec);
  const s = Math.floor((minDec - m) * 60);
  return `${d}°${m.toString().padStart(2, '0')}'${s.toString().padStart(2, '0')}"`;
};

// Helper to draw SVG circular path arcs
const polarToCartesian = (centerX, centerY, radius, angleInRadians) => {
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

const describeArc = (x, y, rInner, rOuter, startAngleRad, endAngleRad) => {
  const startInner = polarToCartesian(x, y, rInner, endAngleRad);
  const endInner = polarToCartesian(x, y, rInner, startAngleRad);
  const startOuter = polarToCartesian(x, y, rOuter, endAngleRad);
  const endOuter = polarToCartesian(x, y, rOuter, startAngleRad);
  
  const largeArcFlag = endAngleRad - startAngleRad <= Math.PI ? "0" : "1";
  
  return [
    "M", startOuter.x, startOuter.y,
    "A", rOuter, rOuter, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
    "L", endInner.x, endInner.y,
    "A", rInner, rInner, 0, largeArcFlag, 1, startInner.x, startInner.y,
    "Z"
  ].join(" ");
};

export default function WesternAstrologyView({ profile, geminiKey, onBack }) {
  const [houseSystem, setHouseSystem] = useState('equal'); // 'equal' or 'whole_sign'
  const [activeTab, setActiveTab] = useState('placements'); // 'placements', 'aspects', 'reading'
  
  // Interactive aspect highlights
  const [selectedPlanet, setSelectedPlanet] = useState(null);

  // AI loading and output
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [specificQuestion, setSpecificQuestion] = useState('');
  const [doubleClickPopup, setDoubleClickPopup] = useState(null);

  const [preciseToggle] = useState(() => localStorage.getItem('use_precise_api') === 'true');
  const [calcTrigger] = useState(0);

  // 1. Calculate positions in Tropical zodiac
  const chartData = useMemo(() => {
    if (!profile) return null;
    const rawData = getWesternPositionsForProfile(profile);
    if (!rawData) return null;

    // Map houses dynamically based on selected house system
    const mappedPlanets = rawData.planets.map(p => {
      let house = 1;
      if (houseSystem === 'equal') {
        const diff = (p.longitude - rawData.lagna.longitude + 360) % 360;
        house = Math.floor(diff / 30) + 1;
      } else {
        // Whole Sign houses
        house = (p.rasiIndex - rawData.lagnaIndex + 12) % 12 + 1;
      }
      return { ...p, house };
    });

    return {
      ...rawData,
      planets: mappedPlanets
    };
  }, [profile, houseSystem, preciseToggle, calcTrigger]);

  // 2. Calculate aspects between planets
  const aspects = useMemo(() => {
    if (!chartData || !chartData.planets) return [];
    return calculateAspects(chartData.planets);
  }, [chartData]);

  // AI Guidance Prompt
  const handleGenerateReading = async () => {
    const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey) {
      setAiError("Please configure your Gemini API Key in profile or settings first.");
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiText('');

    let prompt = '';
    if (specificQuestion.trim()) {
      prompt = generateWesternQuestionPrompt({
        profile,
        planets: chartData.planets,
        lagna: chartData.lagna,
        aspects,
        houseSystem: houseSystem === 'equal' ? 'Equal House System' : 'Whole Sign House System',
        question: specificQuestion.trim()
      });
    } else {
      prompt = generateWesternAIPrompt({
        profile,
        planets: chartData.planets,
        lagna: chartData.lagna,
        aspects,
        houseSystem: houseSystem === 'equal' ? 'Equal House System' : 'Whole Sign House System'
      });
    }

    try {
      const response = await AstroEngine.callGemini(prompt, geminiKey, profile.astroLevel || 'expert', profile.language || 'English');
      if (response.error) {
        setAiError(response.error);
      } else {
        setAiText(response.text || 'No response from AI.');
      }
    } catch (err) {
      setAiError(err.message || 'Failed to connect to AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handlePlanetDoubleClick = async (planet) => {
    setDoubleClickPopup({
      title: `${planet.name} in ${planet.rasi}`,
      subtitle: `House ${planet.house} Placement`,
      loading: true,
      content: '',
      error: ''
    });

    const prompt = `Analyze the Western birth chart placement for ${profile.name}.
Planet: ${planet.name}
Zodiac Sign: ${planet.rasi} (Tropical)
House Placement: House ${planet.house}
Motion: ${planet.isRetro ? 'Retrograde' : 'Direct'}

Act as a warm, professional, modern psychological Western astrologer. Provide a 3-sentence personalized reading explaining the psychological meaning, core strengths, and primary evolutionary growth lessons of this placement. Write the reading in ${profile.language || 'English'}.`;

    try {
      const response = await AstroEngine.callGemini(prompt, geminiKey, profile.astroLevel || 'expert', profile.language || 'English');
      if (response.error) {
        setDoubleClickPopup(prev => prev ? { ...prev, loading: false, error: response.error } : null);
      } else {
        setDoubleClickPopup(prev => prev ? { ...prev, loading: false, content: response.text } : null);
      }
    } catch (err) {
      setDoubleClickPopup(prev => prev ? { ...prev, loading: false, error: err.message } : null);
    }
  };

  const handleHouseDoubleClick = async (houseNum) => {
    const housePlanets = chartData.planets.filter(p => p.house === houseNum).map(p => p.name);
    const planetsStr = housePlanets.length > 0 
      ? `Planets in this house: ${housePlanets.join(', ')}` 
      : 'No major planets in this house';
    
    let houseSign = '';
    if (houseSystem === 'equal') {
      const cuspLong = (ascLong + (houseNum - 1) * 30) % 360;
      houseSign = ZODIAC_SIGNS[Math.floor(cuspLong / 30)].name;
    } else {
      houseSign = ZODIAC_SIGNS[(chartData.lagnaIndex + houseNum - 1) % 12].name;
    }

    setDoubleClickPopup({
      title: `House ${houseNum}`,
      subtitle: `${houseSign} Cusp`,
      loading: true,
      content: '',
      error: ''
    });

    const prompt = `Analyze the Western birth chart house for ${profile.name}.
House: House ${houseNum}
Zodiac Sign on Cusp: ${houseSign}
${planetsStr}

Act as a warm, professional, modern psychological Western astrologer. Provide a 3-sentence personalized reading explaining the core life themes, psychological expression, and developmental lessons associated with this house, its sign, and any planets residing within it. Write the reading in ${profile.language || 'English'}.`;

    try {
      const response = await AstroEngine.callGemini(prompt, geminiKey, profile.astroLevel || 'expert', profile.language || 'English');
      if (response.error) {
        setDoubleClickPopup(prev => prev ? { ...prev, loading: false, error: response.error } : null);
      } else {
        setDoubleClickPopup(prev => prev ? { ...prev, loading: false, content: response.text } : null);
      }
    } catch (err) {
      setDoubleClickPopup(prev => prev ? { ...prev, loading: false, error: err.message } : null);
    }
  };

  // Helper to format reading text with bolds
  const renderFormattedReading = (text) => {
    if (!text) return null;
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-extrabold text-slate-900 block mt-3 mb-1 text-sm">{part.slice(2, -2)}</strong>;
      }
      return <span key={i} className="text-slate-700 leading-relaxed font-sans text-xs">{part}</span>;
    });
  };

  if (!profile || !chartData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-900 bg-slate-50 rounded-3xl p-6 border border-slate-200">
        <Loader2 className="animate-spin text-indigo-500 mb-2" size={32} />
        <span className="font-serif font-bold text-sm">Computing Western Tropical Placements...</span>
      </div>
    );
  }

  // Wheel configuration
  const ascLong = chartData.lagna.longitude;
  const planetsForWheel = chartData.planets;

  // Stacking logic to prevent overlapping planet text labels in the chart
  const wheelPlanetCoords = (() => {
    const sorted = planetsForWheel.map((p, origIdx) => {
      const rot = (p.longitude - ascLong + 180 + 360) % 360;
      return { ...p, origIdx, rotLong: rot };
    }).sort((a, b) => a.rotLong - b.rotLong);

    const coords = new Array(planetsForWheel.length);
    let i = 0;
    while (i < sorted.length) {
      let group = [sorted[i]];
      let j = i + 1;
      while (j < sorted.length && (sorted[j].rotLong - sorted[j-1].rotLong) < 6) {
        group.push(sorted[j]);
        j++;
      }

      const radiusBase = 155;
      group.forEach((p, gIdx) => {
        // Nudge radius outwards/inwards alternately for clustered planets
        const radNudge = gIdx % 2 === 0 ? (gIdx / 2) * 16 : -((gIdx + 1) / 2) * 16;
        const r = radiusBase + radNudge;
        const thetaRad = p.rotLong * Math.PI / 180;
        
        coords[p.origIdx] = {
          x: 250 + r * Math.cos(thetaRad),
          y: 250 + r * Math.sin(thetaRad),
          rotLong: p.rotLong,
          r: r
        };
      });
      i = j;
    }
    return coords;
  })();

  return (
    <div className="w-full max-w-7xl mx-auto p-5 bg-[#f5f5f7] text-slate-900 rounded-3xl border border-slate-200 shadow-xl animate-in fade-in duration-300">
      
      {/* Header Info */}
      <div className="flex flex-col xl:flex-row items-center justify-between border-b border-slate-200 pb-4 mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-600 shrink-0">
            <Compass size={20} className="animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-serif text-slate-800 leading-none mb-1">
              Western Astrology Studio (Tropical)
            </h2>
            <p className="text-[10px] text-slate-500 font-sans font-medium">
              Chart Placements for {profile.name} • Birth: {profile.dob} ({profile.time || '12:00'})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* House System Selector */}
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs shadow-sm">
            <span className="text-[10px] text-slate-500 font-bold uppercase pl-2 flex items-center gap-1">
              <Sliders size={12}/> Houses:
            </span>
            <button
              onClick={() => setHouseSystem('equal')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                houseSystem === 'equal' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Equal
            </button>
            <button
              onClick={() => setHouseSystem('whole_sign')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                houseSystem === 'whole_sign' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Whole Sign
            </button>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-4 py-2 rounded-xl transition-all"
            >
              ← Back
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: SVG Astrological Wheel Chart */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center justify-center relative min-h-[500px]">
          <h3 className="absolute top-4 left-6 text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Layers size={12}/> Interactive Chart Wheel
          </h3>

          {selectedPlanet && (
            <button
              onClick={() => setSelectedPlanet(null)}
              className="absolute top-4 right-6 text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 font-bold py-1 px-2.5 rounded-full transition-colors flex items-center gap-1"
            >
              <span>✕</span> Reset Aspect Filters
            </button>
          )}

          <svg width="100%" height="100%" viewBox="0 0 500 500" className="max-w-[460px] max-h-[460px] overflow-visible select-none">
            
            {/* Outer Circular Ring Shadow */}
            <circle cx="250" cy="250" r="245" fill="none" stroke="#e2e8f0" strokeWidth="1" />
            <circle cx="250" cy="250" r="210" fill="none" stroke="#e2e8f0" strokeWidth="1" />

            {/* Zodiac Ring Arc Wedges */}
            {ZODIAC_SIGNS.map((sign, idx) => {
              const startAngle = (idx * 30 - ascLong + 180 + 360) % 360;
              const endAngle = ((idx + 1) * 30 - ascLong + 180 + 360) % 360;
              const startRad = startAngle * Math.PI / 180;
              const endRad = endAngle * Math.PI / 180;
              const midRad = (startAngle + 15) * Math.PI / 180;
              
              const labelPos = polarToCartesian(250, 250, 225, midRad);
              const boundaryPosInner = polarToCartesian(250, 250, 210, startRad);
              const boundaryPosOuter = polarToCartesian(250, 250, 240, startRad);

              return (
                <g key={sign.name}>
                  <path
                    d={describeArc(250, 250, 210, 240, startRad, endRad)}
                    fill={sign.color}
                    stroke="#cbd5e1"
                    strokeWidth="0.5"
                  />
                  {/* Sign Division Boundary Lines */}
                  <line
                    x1={boundaryPosInner.x} y1={boundaryPosInner.y}
                    x2={boundaryPosOuter.x} y2={boundaryPosOuter.y}
                    stroke="#94a3b8"
                    strokeWidth="1.2"
                  />
                  {/* Sign Symbols */}
                  <text
                    x={labelPos.x} y={labelPos.y}
                    textAnchor="middle" dominantBaseline="middle"
                    fill={sign.textColor}
                    className="text-base font-bold font-sans"
                  >
                    {sign.symbol}
                  </text>
                </g>
              );
            })}

            {/* House Division Sectors (Wedges) & Lines */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const hNum = idx + 1;
              let startAngle = 180 + idx * 30; // Equal system baseline: 1st house starts at 180
              
              if (houseSystem === 'whole_sign') {
                // Aligns to sign boundaries
                const signIdx = (chartData.lagnaIndex + idx) % 12;
                startAngle = (signIdx * 30 - ascLong + 180 + 360) % 360;
              }

              const radAngle = startAngle * Math.PI / 180;
              const lineStart = polarToCartesian(250, 250, 130, radAngle);
              const lineEnd = polarToCartesian(250, 250, 210, radAngle);

              // House number placement (center of the house slice)
              let midAngle = 180 + (idx + 0.5) * 30;
              if (houseSystem === 'whole_sign') {
                const signIdx = (chartData.lagnaIndex + idx) % 12;
                midAngle = ((signIdx + 0.5) * 30 - ascLong + 180 + 360) % 360;
              }
              const midRad = midAngle * Math.PI / 180;
              const houseLabelPos = polarToCartesian(250, 250, 142, midRad);

              return (
                <g 
                  key={hNum} 
                  className="cursor-pointer group"
                  onDoubleClick={() => handleHouseDoubleClick(hNum)}
                >
                  {/* House boundary lines */}
                  <line
                    x1={lineStart.x} y1={lineStart.y}
                    x2={lineEnd.x} y2={lineEnd.y}
                    stroke={hNum === 1 || hNum === 7 ? "#4f46e5" : "#cbd5e1"}
                    strokeWidth={hNum === 1 || hNum === 7 ? "2" : "0.5"}
                    strokeDasharray={hNum === 1 || hNum === 7 ? "none" : "2 2"}
                  />
                  {/* House hover overlay slice */}
                  <path
                    d={describeArc(250, 250, 130, 210, (startAngle * Math.PI / 180), ((startAngle + 30) * Math.PI / 180))}
                    fill="rgba(79, 70, 229, 0.02)"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                  {/* House labels */}
                  <circle
                    cx={houseLabelPos.x} cy={houseLabelPos.y}
                    r="8"
                    fill="#ffffff"
                    stroke="#cbd5e1"
                    strokeWidth="0.5"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                  <text
                    x={houseLabelPos.x} y={houseLabelPos.y}
                    textAnchor="middle" dominantBaseline="middle"
                    fill="#94a3b8"
                    className="text-[9px] font-sans font-bold italic group-hover:fill-indigo-600 transition-colors"
                  >
                    {hNum}
                  </text>
                </g>
              );
            })}

            {/* Inner Ecliptic Circle Border */}
            <circle cx="250" cy="250" r="130" fill="none" stroke="#e2e8f0" strokeWidth="1" />

            {/* Aspect Lines inside center circle */}
            {aspects.map((asp, idx) => {
              const p1 = chartData.planets.find(p => p.name === asp.p1);
              const p2 = chartData.planets.find(p => p.name === asp.p2);
              if (!p1 || !p2) return null;

              const rot1 = (p1.longitude - ascLong + 180 + 360) % 360;
              const rot2 = (p2.longitude - ascLong + 180 + 360) % 360;
              const pos1 = polarToCartesian(250, 250, 126, rot1 * Math.PI / 180);
              const pos2 = polarToCartesian(250, 250, 126, rot2 * Math.PI / 180);

              // Aspect filtering opacity
              let opacity = 0.45;
              let strokeWidth = 1.2;
              if (selectedPlanet) {
                if (asp.p1 === selectedPlanet || asp.p2 === selectedPlanet) {
                  opacity = 1.0;
                  strokeWidth = 2.2;
                } else {
                  opacity = 0.05;
                }
              }

              return (
                <line
                  key={idx}
                  x1={pos1.x} y1={pos1.y}
                  x2={pos2.x} y2={pos2.y}
                  stroke={asp.stroke}
                  strokeWidth={strokeWidth}
                  strokeOpacity={opacity}
                  strokeDasharray={asp.aspectName === 'Opposition' ? '4 2' : 'none'}
                />
              );
            })}

            {/* Horizontal Ascendant-Descendant Axis line */}
            <line x1="40" y1="250" x2="460" y2="250" stroke="rgba(79, 70, 229, 0.15)" strokeWidth="0.8" />
            <text x="25" y="250" textAnchor="middle" dominantBaseline="middle" fill="#4f46e5" className="text-[10px] font-black font-serif">AC</text>
            <text x="475" y="250" textAnchor="middle" dominantBaseline="middle" fill="#4f46e5" className="text-[10px] font-black font-serif">DC</text>

            {/* Planet Glyphs Plotted on the wheel */}
            {planetsForWheel.map((p, idx) => {
              const coord = wheelPlanetCoords[idx];
              if (!coord) return null;

              const isSelected = selectedPlanet === p.name;

              return (
                <g 
                  key={p.name}
                  onClick={() => setSelectedPlanet(isSelected ? null : p.name)}
                  onDoubleClick={() => handlePlanetDoubleClick(p)}
                  className="cursor-pointer group"
                >
                  {/* Planet Glyph Circle Backdrop */}
                  <circle
                    cx={coord.x} cy={coord.y}
                    r={isSelected ? 13 : 10.5}
                    fill={isSelected ? "#4f46e5" : "#ffffff"}
                    stroke={isSelected ? "#818cf8" : "#cbd5e1"}
                    strokeWidth="1"
                    className="transition-all hover:scale-125"
                  />
                  {/* Planet Glyph Symbol */}
                  <text
                    x={coord.x} y={coord.y}
                    textAnchor="middle" dominantBaseline="middle"
                    fill={isSelected ? "#ffffff" : "#334155"}
                    className="text-xs font-bold font-serif"
                    title={`${p.name}: ${p.fullDegree.toFixed(2)}°`}
                  >
                    {PLANET_GLYPHS[p.name] || '?'}
                  </text>
                  {/* Tiny degree text nudge */}
                  <text
                    x={coord.x} y={coord.y + 16}
                    textAnchor="middle"
                    fill={isSelected ? "#4f46e5" : "#94a3b8"}
                    className="text-[8px] font-mono font-bold"
                  >
                    {Math.floor(p.rasiDegrees)}°
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Side: Tabbed details interface */}
        <div className="lg:col-span-6 flex flex-col min-h-[500px]">
          
          {/* Tab buttons */}
          <div className="flex bg-slate-200 rounded-xl p-1 text-xs font-bold mb-4">
            <button
              onClick={() => setActiveTab('placements')}
              className={`flex-1 py-2.5 rounded-lg whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'placements' ? 'bg-white text-slate-800 shadow' : 'text-slate-600 hover:bg-slate-300'
              }`}
            >
              <Compass size={14}/> Placements
            </button>
            <button
              onClick={() => setActiveTab('aspects')}
              className={`flex-1 py-2.5 rounded-lg whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'aspects' ? 'bg-white text-slate-800 shadow' : 'text-slate-600 hover:bg-slate-300'
              }`}
            >
              <Star size={14}/> Planetary Aspects
            </button>
            <button
              onClick={() => setActiveTab('reading')}
              className={`flex-1 py-2.5 rounded-lg whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'reading' ? 'bg-white text-slate-800 shadow' : 'text-slate-600 hover:bg-slate-300'
              }`}
            >
              <Sparkles size={14}/> AI Western Reading
            </button>
          </div>

          {/* TAB 1: PLACEMENTS TABLE */}
          {activeTab === 'placements' && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex-1 overflow-y-auto">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-bold text-slate-700 font-serif uppercase">Planetary Placements (Tropical)</h4>
                <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                  Ascendant: {chartData.lagna.rasi} {formatDegree(chartData.lagna.rasiDegrees)}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold">
                      <th className="py-2.5">Planet</th>
                      <th className="py-2.5">Sign</th>
                      <th className="py-2.5">Degree</th>
                      <th className="py-2.5">House</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.planets.map((p) => {
                      const isSelected = selectedPlanet === p.name;
                      return (
                        <tr 
                          key={p.name}
                          onClick={() => setSelectedPlanet(isSelected ? null : p.name)}
                          className={`border-b border-slate-50 hover:bg-indigo-50/50 cursor-pointer transition-colors ${
                            isSelected ? 'bg-indigo-50 font-semibold' : ''
                          }`}
                        >
                          <td className="py-2.5 flex items-center gap-1.5 font-bold">
                            <span className={`text-base font-serif ${PLANET_COLORS[p.name]}`}>{PLANET_GLYPHS[p.name]}</span>
                            <span>{p.name}</span>
                          </td>
                          <td className="py-2.5 text-slate-600">{p.rasi}</td>
                          <td className="py-2.5 font-mono">{formatDegree(p.rasiDegrees)}</td>
                          <td className="py-2.5 font-bold text-indigo-600">House {p.house}</td>
                          <td className="py-2.5">
                            {p.isRetro ? (
                              <span className="text-[9px] bg-amber-50 text-amber-700 font-bold px-1.5 py-0.5 rounded border border-amber-100 uppercase">Retro</span>
                            ) : (
                              <span className="text-[9px] text-slate-400 font-bold uppercase">Direct</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: ASPECTS LIST */}
          {activeTab === 'aspects' && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex-1 overflow-y-auto max-h-[460px]">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-bold text-slate-700 font-serif uppercase">Planetary Aspects</h4>
                <span className="text-[9px] text-slate-400 font-bold uppercase">Orbs: Conj/Sq/Tr/Opp 8°, Sextile 6°</span>
              </div>

              {aspects.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">No major aspects detected in this chart.</div>
              ) : (
                <div className="space-y-1.5">
                  {aspects.map((asp, idx) => {
                    const isRelated = selectedPlanet === asp.p1 || selectedPlanet === asp.p2;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedPlanet(selectedPlanet === asp.p1 ? null : asp.p1)}
                        className={`p-2 border rounded-xl flex items-center justify-between text-xs cursor-pointer transition-all ${
                          selectedPlanet 
                            ? isRelated 
                              ? 'bg-indigo-50 border-indigo-300 shadow-sm font-semibold' 
                              : 'opacity-30 border-slate-100'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-slate-600 font-serif w-6 text-center">
                            {asp.symbol}
                          </span>
                          <span className="font-bold">{asp.p1}</span>
                          <span className="text-slate-500 font-medium">{asp.aspectName}</span>
                          <span className="font-bold">{asp.p2}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Exact: {asp.exactAngle.toFixed(1)}° (Orb: {asp.orb}°)
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: AI WESTERN READING */}
          {activeTab === 'reading' && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex-1 flex flex-col justify-between overflow-y-auto max-h-[460px]">
              
              <div>
                <div className="flex items-center justify-between gap-1.5 border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Cpu className="text-indigo-600 shrink-0" size={18} />
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        {specificQuestion.trim() ? 'AI Western Q&A Console' : 'AI Western Horoscope Console'}
                      </h4>
                      <p className="text-[9px] text-slate-400 font-medium">
                        {specificQuestion.trim() ? 'Targeted astrological response' : 'Evolutionary & psychological reading'}
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleGenerateReading}
                    disabled={aiLoading}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-indigo-600/10 transition"
                  >
                    {aiLoading ? <RefreshCw size={10} className="animate-spin" /> : <Sparkles size={10} />}
                    {specificQuestion.trim() ? '✨ Ask Astrology AI' : 'Generate Reading'}
                  </button>
                </div>

                {/* Specific Question Input */}
                <div className="mb-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Ask a Specific Question (Optional)
                  </label>
                  <textarea
                    value={specificQuestion}
                    onChange={(e) => setSpecificQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) {
                        e.preventDefault();
                        handleGenerateReading();
                      }
                    }}
                    placeholder="E.g., What does my chart indicate about my career path or relationship growth?"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs transition-all duration-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-100 resize-none h-14 shadow-inner text-slate-700"
                  />
                  <span className="text-[9px] text-slate-400 font-sans mt-1 block">💡 Protip: Press Ctrl + Enter to ask directly!</span>
                </div>

                {aiLoading && (
                  <div className="flex flex-col items-center justify-center gap-2 text-indigo-600 py-16 animate-pulse">
                    <Loader2 className="animate-spin text-indigo-500" size={24} />
                    <span className="text-[10px] font-bold font-serif uppercase tracking-widest">Consulting Western Oracle...</span>
                  </div>
                )}

                {aiError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs flex items-start gap-2.5">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-500" />
                    <span>Error invoking AI consultation: {aiError}</span>
                  </div>
                )}

                {aiText && !aiLoading && (
                  <div className="space-y-3">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 font-serif leading-relaxed italic max-h-[300px] overflow-y-auto pr-3">
                      {renderFormattedReading(aiText)}
                    </div>
                    <AiReadingToolbar
                      text={aiText}
                      title={specificQuestion.trim() ? `Western Q&A: ${specificQuestion.slice(0, 35)}...` : 'Western Psychological Horoscope'}
                      profile={profile}
                      type="western"
                      metadata={{ question: specificQuestion || null }}
                      onRestore={(savedItem) => setAiText(savedItem.text)}
                      className="pt-2 border-t border-slate-100"
                    />
                  </div>
                )}

                {!aiText && !aiLoading && !aiError && (
                  <div className="text-center py-12 px-6 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs flex flex-col items-center justify-center gap-3">
                    <Sparkles className="mx-auto text-slate-300" size={24} />
                    <p>Click "Generate Reading" to request a detailed modern psychological analysis of your tropical chart.</p>
                    <AiReadingToolbar
                      text=""
                      profile={profile}
                      type="western"
                      onRestore={(savedItem) => setAiText(savedItem.text)}
                    />
                  </div>
                )}
              </div>

              {/* Disclaimer */}
              <div className="mt-4 pt-3 border-t border-slate-100 text-[9px] text-slate-400 flex items-start gap-1.5 leading-snug">
                <Info size={12} className="shrink-0 text-slate-300 mt-0.5" />
                <span>This AI-assisted analysis synthesizes tropical planetary nodes and aspects. It is meant for educational and self-reflection purposes.</span>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Double Click Planet / House Modal Overlay */}
      {doubleClickPopup && (
        <div 
          className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm shadow-xl"
          onClick={() => setDoubleClickPopup(null)}
        >
          <div 
            className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setDoubleClickPopup(null)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors font-bold text-lg leading-none"
            >
              ✕
            </button>
            
            <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-3">
              <Star className="text-indigo-600 shrink-0" size={24} />
              <div>
                <h3 className="font-bold font-serif text-lg text-slate-800 leading-none mb-1">
                  {doubleClickPopup.title}
                </h3>
                <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                  {doubleClickPopup.subtitle}
                </p>
              </div>
            </div>

            <div className="mb-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 min-h-[100px] flex items-center justify-center text-left">
              {doubleClickPopup.loading ? (
                <div className="flex flex-col items-center gap-2 text-indigo-600 py-4 w-full">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="text-xs font-bold font-serif">Consulting Western Oracle...</span>
                </div>
              ) : doubleClickPopup.error ? (
                <div className="text-xs text-rose-600 flex items-start gap-2 py-2 w-full">
                  <AlertTriangle size={16} className="shrink-0 text-rose-500 mt-0.5" />
                  <span>Failed to generate: {doubleClickPopup.error}</span>
                </div>
              ) : (
                <p className="text-xs text-slate-700 font-serif leading-relaxed italic w-full">
                  {doubleClickPopup.content}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              {doubleClickPopup.content && !doubleClickPopup.loading && !doubleClickPopup.error ? (
                <AiReadingToolbar
                  text={doubleClickPopup.content}
                  title={`${doubleClickPopup.title}: ${doubleClickPopup.subtitle}`}
                  profile={profile}
                  type="western"
                  compact={true}
                />
              ) : <div />}
              <button
                onClick={() => setDoubleClickPopup(null)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-1.5 px-4 rounded-xl transition-all shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
