import React, { useState, useMemo } from 'react';
import { Sparkles, Activity, Eye, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { BNN_KARAKAS, getSignIndex, getBnnConnections, generateNadiInterpretation } from '../utils/nadiEngine';

// Predefined grid layout for South Indian 12-Rashi Chart
const RASHI_GRID = [
  { rasi: 11, col: 1, row: 1, name: 'Pisces' },
  { rasi: 0,  col: 2, row: 1, name: 'Aries' },
  { rasi: 1,  col: 3, row: 1, name: 'Taurus' },
  { rasi: 2,  col: 4, row: 1, name: 'Gemini' },
  { rasi: 10, col: 1, row: 2, name: 'Aquarius' },
  { rasi: 3,  col: 4, row: 2, name: 'Cancer' },
  { rasi: 9,  col: 1, row: 3, name: 'Capricorn' },
  { rasi: 4,  col: 4, row: 3, name: 'Leo' },
  { rasi: 8,  col: 1, row: 4, name: 'Sagittarius' },
  { rasi: 7,  col: 2, row: 4, name: 'Scorpio' },
  { rasi: 6,  col: 3, row: 4, name: 'Libra' },
  { rasi: 5,  col: 4, row: 4, name: 'Virgo' }
];

const PLANET_COLORS = {
  Sun: 'text-red-600',
  Moon: 'text-slate-500',
  Mars: 'text-red-800',
  Mercury: 'text-green-600',
  Jupiter: 'text-orange-500',
  Venus: 'text-fuchsia-500',
  Saturn: 'text-blue-600',
  Rahu: 'text-gray-600',
  Ketu: 'text-amber-800'
};

/**
 * ----------------------------------------------------------------------------
 * MODULAR COMPONENTS
 * ----------------------------------------------------------------------------
 */

// 1. Header Component
const NadiHeader = ({ targetPlanet, setTargetPlanet, onBack, profile, savedProfiles, onSelectProfile }) => (
  <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between items-start gap-4">
    <div className="flex flex-col xl:flex-row justify-between w-full gap-4 xl:items-center">
      <div className="flex items-start md:items-center gap-3">
        <div>
          <h2 className="text-2xl font-black font-serif text-amber-900 flex items-center gap-2">
            <Sparkles className="text-amber-500" size={24} /> 
            Bhrigu Nandi Nadi Studio
          </h2>
          <p className="text-xs text-amber-700 font-medium mt-1">
            Evaluating un-housed planetary connections (Trines, Conjunctions & Neighbors)
          </p>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full xl:w-auto">
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-amber-100 shadow-sm w-full sm:w-auto">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Focus Planet:</label>
          <select 
            value={targetPlanet}
            onChange={(e) => setTargetPlanet(e.target.value)}
            className="bg-transparent text-sm font-black text-amber-800 outline-none cursor-pointer flex-1"
          >
            {Object.keys(BNN_KARAKAS).map(graha => (
              <option key={graha} value={graha}>{graha}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  </div>
);

// 2. Rashi Grid Component (BNN Map)
const NadiChartGrid = ({ planetsByRashi, targetSign, targetPlanet }) => (
  <div className="xl:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center">
    <h3 className="font-serif font-bold text-slate-800 mb-4 w-full text-left uppercase text-xs tracking-wider border-b pb-2">
      Rashi Dispositions (BNN Map)
    </h3>
    
    <div className="w-full max-w-[340px] aspect-square grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-[#fdfde8] shadow-inner shrink-0 rounded-xl overflow-hidden">
       {/* Central Logo Box */}
       <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-3 border border-amber-800/20 bg-[#fbfbf0]">
          <h3 className="font-serif font-black text-amber-900 text-sm">Bhrigu Nandi</h3>
          <p className="text-[10px] text-amber-700 font-bold uppercase tracking-widest mt-1">Rashi Chart</p>
       </div>
       
       {/* Rashi Boxes */}
       {RASHI_GRID.map(cell => {
          const occupants = planetsByRashi[cell.rasi] || [];
          const isTargetSign = targetSign === cell.rasi;
          
          return (
             <div 
                key={`nadi-rasi-${cell.rasi}`} 
                style={{ gridColumnStart: cell.col, gridRowStart: cell.row }} 
                className={`border border-amber-800/30 p-1.5 flex flex-col relative overflow-hidden transition-colors ${
                  isTargetSign ? 'bg-amber-100 ring-1 ring-inset ring-amber-400' : 'bg-white hover:bg-slate-50'
                }`}
             >
                <div className="text-[9px] text-amber-800/50 font-black absolute top-1 left-1.5 uppercase tracking-widest">
                  {cell.name.substring(0,3)}
                </div>
                
                <div className="flex-1 flex flex-col content-center justify-center gap-0.5 mt-4 z-10 items-center">
                    {occupants.map(p => (
                        <span 
                          key={`p-${p.name}`} 
                          className={`font-bold text-xs ${p.name === targetPlanet ? 'bg-amber-500 text-white px-1.5 py-0.5 rounded shadow-sm scale-110' : PLANET_COLORS[p.name]}`} 
                        >
                           {p.name.substring(0,2)}
                           {p.isRetro && p.name !== 'Rahu' && p.name !== 'Ketu' && (
                             <sub className="text-[7px] text-red-500 ml-0.5 font-sans">R</sub>
                           )}
                        </span>
                    ))}
                </div>
             </div>
          );
       })}
    </div>
  </div>
);

// 3. Interpretation Section Component
const ConnectionSection = ({ title, icon, list, type, targetPlanet, generateInterpretation }) => {
  if (!list || list.length === 0) return null;
  
  return (
    <div className="mb-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <span className="text-amber-600 bg-amber-50 p-1.5 rounded-lg border border-amber-100">{icon}</span>
        <h4 className="font-bold font-serif text-slate-800">{title}</h4>
      </div>
      <div className="space-y-3">
        {list.map(planet => (
          <div key={planet} className="flex flex-col md:flex-row md:items-start gap-4 p-3 bg-slate-50 border border-slate-100 rounded-xl">
            <div className="shrink-0 flex items-center gap-2 font-bold min-w-[140px] bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
              <span className={`text-lg ${PLANET_COLORS[planet] || 'text-slate-800'}`}>•</span>
              <span className="text-slate-700 text-xs uppercase tracking-wider">{targetPlanet} + {planet}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-700 leading-relaxed mb-1.5">
                {generateInterpretation(targetPlanet, planet, type)}
              </p>
              <p className="text-xs text-slate-500 italic bg-white inline-block px-2 py-1 rounded-md border border-slate-200/60">
                {BNN_KARAKAS[planet].karaka} — {BNN_KARAKAS[planet].traits.join(', ')}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


/**
 * ----------------------------------------------------------------------------
 * MAIN DASHBOARD COMPONENT
 * ----------------------------------------------------------------------------
 */

export default function NadiDashboard({ planets, profile, savedProfiles, onSelectProfile, onBack }) {
  // Default focus: Jupiter for Males (Jeeva), Venus for Females.
  const isFemale = profile?.gender?.toLowerCase() === 'female';
  const defaultPlanet = isFemale ? 'Venus' : 'Jupiter';
  
  const [targetPlanet, setTargetPlanet] = useState(defaultPlanet);

  // 1. Group planets by Rashi Index
  const planetsByRashi = useMemo(() => {
    const grouped = {};
    if (!planets || !Array.isArray(planets)) return grouped;
    
    planets.forEach(p => {
      const pName = p.name || p.planet;
      if (!BNN_KARAKAS[pName]) return; // Limit to BNN 9 Grahas
      
      const pLon = p.longitude ?? p.fullDegree ?? p.l ?? 0;
      const signIdx = getSignIndex(pLon);
      
      if (!grouped[signIdx]) grouped[signIdx] = [];
      grouped[signIdx].push({ ...p, name: pName });
    });
    return grouped;
  }, [planets]);

  // 2. Fetch specific Nadi combinations for the target planet
  const nadiAnalysis = useMemo(() => {
    if (!planets || planets.length === 0) return null;
    return getBnnConnections(planets, targetPlanet);
  }, [planets, targetPlanet]);

  // 3. Gender-aware Nadi Interpretation Generator
  const generateInterpretation = (basePlanet, connectedPlanet, type) => {
    // This function now acts as a wrapper, passing the gender from the profile
    // to the core interpretation engine.
    return generateNadiInterpretation(basePlanet, connectedPlanet, type, profile?.gender);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 text-left p-2 md:p-4 bg-[#fdfde8] rounded-3xl min-h-[600px] border border-slate-200 shadow-sm">
      
      {/* 1. Header Area */}
      <NadiHeader 
        targetPlanet={targetPlanet} 
        setTargetPlanet={setTargetPlanet} 
        onBack={onBack} 
        profile={profile} 
        savedProfiles={savedProfiles} 
        onSelectProfile={onSelectProfile} 
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* 2. Visual Nadi Chart */}
        <NadiChartGrid 
          planetsByRashi={planetsByRashi} 
          targetSign={nadiAnalysis?.targetSign} 
          targetPlanet={targetPlanet} 
        />

        {/* 3. Combinations Panel & Interpretations */}
        <div className="xl:col-span-2">
          <div className="mb-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-xl text-slate-800">
                Influences on {targetPlanet}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Primary Role: <span className="text-amber-700 font-bold">{BNN_KARAKAS[targetPlanet]?.karaka}</span>
              </p>
            </div>
            <h3 className="hidden sm:flex items-center justify-center w-12 h-12 bg-amber-50 rounded-full border border-amber-200">
              <Activity size={20} className="text-amber-600" />
            </h3>
          </div>

          {nadiAnalysis ? (
            <div className="space-y-2">
              {/* Conjunctions (Same Sign) */}
              <ConnectionSection title="Conjunctions (Same Sign / House 1)" icon={<Activity size={18} />} list={nadiAnalysis.connections.conjunction} type="conjunction" targetPlanet={targetPlanet} generateInterpretation={generateInterpretation} />
              
              {/* Trines (120 Degrees) */}
              <ConnectionSection title="Trinal Support (Signs 5 & 9)" icon={<Sparkles size={18} />} list={nadiAnalysis.connections.trine} type="trine" targetPlanet={targetPlanet} generateInterpretation={generateInterpretation} />
              
              {/* Next Sign (Immediate Future) */}
              <ConnectionSection title="Approaching (Sign 2 - Future)" icon={<ArrowRight size={18} />} list={nadiAnalysis.connections.next} type="next" targetPlanet={targetPlanet} generateInterpretation={generateInterpretation} />
              
              {/* Previous Sign (Immediate Past) */}
              <ConnectionSection title="Pushing from Behind (Sign 12 - Past)" icon={<ArrowLeft size={18} />} list={nadiAnalysis.connections.previous} type="previous" targetPlanet={targetPlanet} generateInterpretation={generateInterpretation} />
              
              {/* Oppositions (180 Degrees) */}
              <ConnectionSection title="Direct Opposition (Sign 7)" icon={<Eye size={18} />} list={nadiAnalysis.connections.opposition} type="opposition" targetPlanet={targetPlanet} generateInterpretation={generateInterpretation} />
              
              {Object.values(nadiAnalysis.connections).every(arr => arr.length === 0) && (
                <div className="p-10 text-center text-slate-500 italic bg-white rounded-2xl border border-slate-200 border-dashed shadow-sm">
                  {targetPlanet} is entirely isolated. No major Nadi connections found.
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-slate-500 bg-white rounded-2xl border border-slate-200 border-dashed">
              <RefreshCw className="animate-spin text-amber-500 mb-2" size={24} />
              <span>Calculating Nadi combinations...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}