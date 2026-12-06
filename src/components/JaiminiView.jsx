// ============================================================================
// 🔮 JAIMINI ANALYTICAL STUDIO - CHARA KARAKAS & RASHI DRISHTI VISUALIZER
// ============================================================================

import React, { useState, useMemo } from 'react';
import { 
  Compass, Sparkles, Clock, X, Settings, ArrowLeft, Layers, 
  Crown, Heart, BookOpen, Star, ShieldCheck, Eye, Flame, Award, Sun, Zap, Info
} from 'lucide-react';
import { AstroEngine, getPositionsForProfile } from '../utils/ephemerisEngine';
import { 
  calculateCharaKarakas, 
  getRashiAspects, 
  generateJaiminiInsights, 
  calculateArudhaLagna, 
  calculateUpapadaLagna,
  calculateAllArudhaPadas,
  calculateKarakamsha,
  calculateJaiminiYogas,
  calculateArgalaForSign,
  getFastingDay
} from '../utils/jaiminiEngine';

const RASHIS_META = [
  { index: 0, name: 'Aries', sanskrit: 'Mesha', type: 'Cardinal' },
  { index: 1, name: 'Taurus', sanskrit: 'Vrishabha', type: 'Fixed' },
  { index: 2, name: 'Gemini', sanskrit: 'Mithuna', type: 'Mutable' },
  { index: 3, name: 'Cancer', sanskrit: 'Karka', type: 'Cardinal' },
  { index: 4, name: 'Leo', sanskrit: 'Simha', type: 'Fixed' },
  { index: 5, name: 'Virgo', sanskrit: 'Kanya', type: 'Mutable' },
  { index: 6, name: 'Libra', sanskrit: 'Tula', type: 'Cardinal' },
  { index: 7, name: 'Scorpio', sanskrit: 'Vrishchika', type: 'Fixed' },
  { index: 8, name: 'Sagittarius', sanskrit: 'Dhanu', type: 'Mutable' },
  { index: 9, name: 'Capricorn', sanskrit: 'Makara', type: 'Cardinal' },
  { index: 10, name: 'Aquarius', sanskrit: 'Kumbha', type: 'Fixed' },
  { index: 11, name: 'Pisces', sanskrit: 'Meena', type: 'Mutable' }
];

export default function JaiminiView({ 
  profile, 
  onBack, 
  savedProfiles, 
  currentProfileName, 
  onSelectProfile 
}) {
  const [chartStyle, setChartStyle] = useState('south'); // 'south' or 'north'
  const [activeTab, setActiveTab] = useState('lagnas'); // 'lagnas', 'karakas', 'arudhas', 'yogas', 'insights'

  const activeProfile = profile || (() => {
    try {
      const saved = localStorage.getItem('astroFormData');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();

  const [preciseToggle, setPreciseToggle] = useState(() => localStorage.getItem('use_precise_api') === 'true');
  const [calcTrigger, setCalcTrigger] = useState(0);
  React.useEffect(() => {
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

  const coreAstro = useMemo(() => {
    if (!activeProfile) return null;
    return getPositionsForProfile(activeProfile);
  }, [activeProfile, preciseToggle, calcTrigger]);

  const lagnaIndex = coreAstro ? coreAstro.lagnaIndex : 0;
  const [selectedRasi, setSelectedRasi] = useState(lagnaIndex);

  // Sync selected rasi when profile or lagna changes
  React.useEffect(() => {
    if (coreAstro && typeof coreAstro.lagnaIndex === 'number') {
      setSelectedRasi(coreAstro.lagnaIndex);
    }
  }, [coreAstro?.lagnaIndex, activeProfile?.id, activeProfile?.dob, activeProfile?.time]);

  const natalPlanets = useMemo(() => {
    if (!coreAstro || !Array.isArray(coreAstro.planets)) return [];
    return coreAstro.planets.map(p => ({ 
      planet: p.planet, 
      fullDegree: p.fullDegree, 
      rasiIndex: p.rasiIndex, 
      isRetro: p.isRetro,
      rasiDegrees: (p.fullDegree % 30)
    }));
  }, [coreAstro]);

  const charaKarakas = useMemo(() => {
    if (!natalPlanets || natalPlanets.length === 0) return null;
    return calculateCharaKarakas(natalPlanets);
  }, [natalPlanets]);

  // Map planets to their Jaimini labels for display in chart
  const planetKarakaMap = useMemo(() => {
    const map = {};
    if (charaKarakas && charaKarakas.sortedList) {
      charaKarakas.sortedList.forEach(item => {
        map[item.planet] = item.label;
      });
    }
    return map;
  }, [charaKarakas]);

  const aspectedIndices = useMemo(() => getRashiAspects(selectedRasi), [selectedRasi]);

  const calculatedKarakas = useMemo(() => charaKarakas?.byKaraka, [charaKarakas]);

  const rasiPlacements = useMemo(() => {
    const placements = {};
    natalPlanets.forEach(p => {
      placements[p.planet] = p.rasiIndex;
    });
    return placements;
  }, [natalPlanets]);

  const placements = useMemo(() => {
    if (lagnaIndex === undefined || !rasiPlacements) return {};
    const housePlacements = {};
    Object.keys(rasiPlacements).forEach(planet => {
      const rasiIndex = rasiPlacements[planet];
      let houseNum = (rasiIndex - lagnaIndex) + 1;
      if (houseNum <= 0) houseNum += 12;
      housePlacements[planet] = houseNum;
    });
    return housePlacements;
  }, [lagnaIndex, rasiPlacements]);

  // All 12 Arudhas
  const allArudhas = useMemo(() => {
    return calculateAllArudhaPadas(lagnaIndex, rasiPlacements);
  }, [lagnaIndex, rasiPlacements]);

  // Arudha Lagna (AL / A1)
  const arudhaLagna = useMemo(() => {
    return allArudhas.find(a => a.house === 1) || calculateArudhaLagna(lagnaIndex, rasiPlacements);
  }, [allArudhas, lagnaIndex, rasiPlacements]);

  // Upapada Lagna (UL / A12)
  const upapadaLagna = useMemo(() => {
    return calculateUpapadaLagna(lagnaIndex, rasiPlacements);
  }, [lagnaIndex, rasiPlacements]);

  // Darapada (A7)
  const darapadaA7 = useMemo(() => {
    return allArudhas.find(a => a.house === 7) || null;
  }, [allArudhas]);

  // Atmakaraka Planet Object & Karakamsha Lagna
  const akPlanetObj = useMemo(() => {
    if (!charaKarakas?.byKaraka?.AK) return null;
    return natalPlanets.find(p => p.planet === charaKarakas.byKaraka.AK.planet) || null;
  }, [charaKarakas, natalPlanets]);

  const karakamshaLagna = useMemo(() => {
    return calculateKarakamsha(akPlanetObj, natalPlanets, lagnaIndex);
  }, [akPlanetObj, natalPlanets, lagnaIndex]);

  // Jaimini Raja Yogas
  const jaiminiYogas = useMemo(() => {
    return calculateJaiminiYogas(charaKarakas, arudhaLagna, darapadaA7, natalPlanets, lagnaIndex);
  }, [charaKarakas, arudhaLagna, darapadaA7, natalPlanets, lagnaIndex]);

  // Argala for currently selected sign
  const activeArgala = useMemo(() => {
    return calculateArgalaForSign(selectedRasi, natalPlanets);
  }, [selectedRasi, natalPlanets]);

  // Lagna Lord
  const lagnaLord = useMemo(() => {
    const lagnaLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
    return lagnaLords[lagnaIndex] || 'Mars';
  }, [lagnaIndex]);

  // Paka Lagna (where Lagna lord resides)
  const pakaLagnaIndex = useMemo(() => {
    return rasiPlacements && lagnaLord ? rasiPlacements[lagnaLord] : null;
  }, [lagnaLord, rasiPlacements]);

  const jaiminiInsights = useMemo(() => {
    if (lagnaIndex === undefined || !rasiPlacements || !placements || !calculatedKarakas) return [];
    return generateJaiminiInsights(calculatedKarakas, arudhaLagna, upapadaLagna, placements, rasiPlacements, lagnaIndex);
  }, [calculatedKarakas, lagnaIndex, rasiPlacements, placements, arudhaLagna, upapadaLagna]);

  const adjacentExcludedIndex = useMemo(() => {
    const rasiMeta = RASHIS_META[selectedRasi];
    if (rasiMeta.type === 'Cardinal') {
      return (selectedRasi + 1) % 12;
    } else if (rasiMeta.type === 'Fixed') {
      return (selectedRasi - 1 + 12) % 12;
    }
    return null;
  }, [selectedRasi]);

  const selectedRasiMeta = RASHIS_META[selectedRasi];

  const formatDms = (deg) => {
    const d = Math.floor(deg);
    const minFloat = (deg - d) * 60;
    const m = Math.floor(minFloat);
    const s = Math.round((minFloat - m) * 60);
    return `${d}° ${m.toString().padStart(2, '0')}' ${s.toString().padStart(2, '0')}"`;
  };

  const getRuleExplanation = (meta) => {
    if (meta.type === 'Cardinal') {
      const adjFixed = RASHIS_META[(meta.index + 1) % 12];
      return `${meta.name} (Cardinal) aspects all Fixed signs except the adjacent Fixed sign (${adjFixed.name}, index ${adjFixed.index}).`;
    } else if (meta.type === 'Fixed') {
      const adjCard = RASHIS_META[(meta.index - 1 + 12) % 12];
      return `${meta.name} (Fixed) aspects all Cardinal signs except the adjacent Cardinal sign (${adjCard.name}, index ${adjCard.index}).`;
    } else {
      return `${meta.name} (Mutable) aspects all other Mutable signs.`;
    }
  };

  // Render South Indian cell content helper
  const renderSouthCellContent = (rasiIdx) => {
    const isLagna = lagnaIndex === rasiIdx;
    const occupants = natalPlanets.filter(p => p.rasiIndex === rasiIdx);
    const isAL = arudhaLagna?.signIndex === rasiIdx;
    const isUL = upapadaLagna?.signIndex === rasiIdx;
    const isKL = karakamshaLagna?.signIndex === rasiIdx;
    const isA7 = darapadaA7?.signIndex === rasiIdx;

    return (
      <div className="flex-1 flex flex-col justify-between p-1 md:p-1.5 h-full relative">
        <div className="flex justify-between items-start flex-wrap gap-0.5">
          <span className="text-[9px] font-bold opacity-40 uppercase tracking-tight">
            {RASHIS_META[rasiIdx].name.substring(0, 3)}
          </span>
          <div className="flex items-center gap-0.5 flex-wrap justify-end">
            {isLagna && (
              <span className="text-[7.5px] bg-red-100 text-red-700 px-1 py-0.2 rounded font-black shadow-xs" title="Janma Lagna (Ascendant)">
                ASC
              </span>
            )}
            {isAL && (
              <span className="text-[7px] bg-amber-100 text-amber-900 border border-amber-400 px-1 py-0.2 rounded font-black shadow-xs" title="Arudha Lagna (AL / A1)">
                AL
              </span>
            )}
            {isUL && (
              <span className="text-[7px] bg-rose-100 text-rose-800 border border-rose-400 px-1 py-0.2 rounded font-black shadow-xs" title="Upapada Lagna (UL / A12)">
                UL
              </span>
            )}
            {isKL && (
              <span className="text-[7px] bg-indigo-100 text-indigo-800 border border-indigo-400 px-1 py-0.2 rounded font-black shadow-xs" title="Karakamsha Lagna (KL)">
                KL
              </span>
            )}
            {isA7 && (
              <span className="text-[7px] bg-teal-100 text-teal-800 border border-teal-400 px-1 py-0.2 rounded font-black shadow-xs" title="Darapada (A7)">
                A7
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-wrap content-center justify-center gap-1 my-1">
          {occupants.map(p => {
            const karaka = planetKarakaMap[p.planet];
            return (
              <div 
                key={p.planet} 
                className={`text-[9px] md:text-[10px] font-black leading-none flex flex-col items-center ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`}
              >
                <span>{AstroEngine.PLANET_SHORTS[p.planet]}</span>
                {karaka && (
                  <span className="text-[7px] text-amber-800 font-medium scale-90 -mt-0.5">
                    {karaka}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // South Indian Chart Grid
  const southGrid = [
    { rasi: 11, col: 1, row: 1 }, { rasi: 0, col: 2, row: 1 }, { rasi: 1, col: 3, row: 1 }, { rasi: 2, col: 4, row: 1 },
    { rasi: 10, col: 1, row: 2 }, { rasi: 3, col: 4, row: 2 },
    { rasi: 9, col: 1, row: 3 },  { rasi: 4, col: 4, row: 3 },
    { rasi: 8, col: 1, row: 4 },  { rasi: 7, col: 2, row: 4 }, { rasi: 6, col: 3, row: 4 }, { rasi: 5, col: 4, row: 4 }
  ];

  // North Indian Chart House coords (relative layout)
  // Houses 1-12 mapped to their geometrical coordinates
  const northHouses = [
    { h: 1, rasiOffset: 0, x: 50, y: 25, points: "50,0 100,50 50,50 0,50" },
    { h: 2, rasiOffset: 1, x: 25, y: 12.5, points: "50,0 25,25 0,0" },
    { h: 3, rasiOffset: 2, x: 12.5, y: 25, points: "0,0 25,25 0,50" },
    { h: 4, rasiOffset: 3, x: 25, y: 50, points: "25,25 50,50 25,75 0,50" },
    { h: 5, rasiOffset: 4, x: 12.5, y: 75, points: "0,50 25,75 0,100" },
    { h: 6, rasiOffset: 5, x: 25, y: 87.5, points: "25,75 50,100 0,100" },
    { h: 7, rasiOffset: 6, x: 50, y: 75, points: "50,50 100,50 50,100 0,50" }, // wait, standard diamond boundaries
    { h: 8, rasiOffset: 7, x: 75, y: 87.5, points: "50,100 75,75 100,100" },
    { h: 9, rasiOffset: 8, x: 87.5, y: 75, points: "100,50 75,75 100,100" },
    { h: 10, rasiOffset: 9, x: 75, y: 50, points: "75,25 100,50 75,75 50,50" },
    { h: 11, rasiOffset: 10, x: 87.5, y: 25, points: "100,0 75,25 100,50" },
    { h: 12, rasiOffset: 11, x: 75, y: 12.5, points: "50,0 75,25 100,0" }
  ];

  return (
    <div className="min-h-screen bg-[#ececd6] text-slate-800 font-sans antialiased flex flex-col">
      {/* MAIN CONTAINER */}
      <div className="flex-grow min-h-0 flex flex-col gap-4 p-3 md:p-4">
        {/* CENTER MAIN STAGE */}
        <main className="flex-grow min-w-0 bg-[#fdfde8] border border-amber-200 rounded-2xl shadow-lg p-4 md:p-5 flex flex-col lg:flex-row gap-5 overflow-y-auto">
          
          {/* COLUMN 1: CLICKABLE CHART & DRISHTI / ARGALA */}
          <div className="w-full lg:w-[380px] xl:w-[420px] shrink-0 flex flex-col items-center">
            {/* Chart type switcher */}
            <div className="mb-3 flex bg-slate-800 rounded-full p-0.5 text-[10px] font-black shadow-md">
              <button 
                onClick={() => setChartStyle('south')} 
                className={`px-3 py-1 rounded-full text-white transition-all ${chartStyle === 'south' ? 'bg-amber-600 shadow' : 'opacity-60'}`}
              >
                South Indian
              </button>
              <button 
                onClick={() => setChartStyle('north')} 
                className={`px-3 py-1 rounded-full text-white transition-all ${chartStyle === 'north' ? 'bg-amber-600 shadow' : 'opacity-60'}`}
              >
                North Indian
              </button>
            </div>

            {/* Clickable chart area */}
            <div className="relative w-full max-w-[340px] xl:max-w-[400px] aspect-square flex items-center justify-center">
              {chartStyle === 'south' ? (
                /* SOUTH INDIAN GRID */
                <div className="w-full h-full grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-white shadow-md rounded-lg overflow-hidden shrink-0">
                  <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-2 border border-amber-800/10 bg-[#fbfbf0]">
                    <span className="text-xs font-black tracking-wide text-amber-900 font-serif">
                      {selectedRasiMeta.name}
                    </span>
                    <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5">
                      {selectedRasiMeta.type}
                    </span>
                    <span className="text-[7px] text-emerald-700 font-bold tracking-tight uppercase leading-none mt-1">
                      ACTIVE DRISHTI
                    </span>
                    <div className="flex flex-wrap gap-1 justify-center mt-2">
                      <span className="text-[6.5px] px-1 bg-red-50 text-red-700 rounded border border-red-200 font-bold">ASC</span>
                      <span className="text-[6.5px] px-1 bg-amber-50 text-amber-900 rounded border border-amber-200 font-bold">AL</span>
                      <span className="text-[6.5px] px-1 bg-rose-50 text-rose-800 rounded border border-rose-200 font-bold">UL</span>
                      <span className="text-[6.5px] px-1 bg-indigo-50 text-indigo-800 rounded border border-indigo-200 font-bold">KL</span>
                      <span className="text-[6.5px] px-1 bg-teal-50 text-teal-800 rounded border border-teal-200 font-bold">A7</span>
                    </div>
                  </div>

                  {southGrid.map(cell => {
                    const isSelected = selectedRasi === cell.rasi;
                    const isAspected = aspectedIndices.includes(cell.rasi);
                    const isExcluded = adjacentExcludedIndex === cell.rasi;

                    let cellColorClass = "bg-white hover:bg-slate-50 border border-amber-800/20 transition-all cursor-pointer";
                    if (isSelected) {
                      cellColorClass = "bg-amber-100 hover:bg-amber-200 border-2 border-amber-600 ring-1 ring-amber-300 z-20 shadow-inner";
                    } else if (isAspected) {
                      cellColorClass = "bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 z-10";
                    } else if (isExcluded) {
                      cellColorClass = "bg-rose-50 hover:bg-rose-100 border border-rose-300 opacity-90";
                    }

                    return (
                      <div 
                        key={`south-cell-${cell.rasi}`}
                        style={{ gridColumnStart: cell.col, gridRowStart: cell.row }}
                        className={cellColorClass}
                        onClick={() => setSelectedRasi(cell.rasi)}
                      >
                        {renderSouthCellContent(cell.rasi)}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* NORTH INDIAN SVG */
                <div className="w-full h-full border-2 border-amber-800 bg-white shadow-md rounded-lg relative overflow-hidden">
                  {/* Single SVG layer containing background lines and all interactive house polygons */}
                  <svg viewBox="0 0 100 100" className="w-full h-full absolute inset-0">
                    {/* Background lines (non-interactive) */}
                    <g className="stroke-amber-800/20 pointer-events-none" style={{ strokeWidth: 1 }}>
                      <line x1="0" y1="0" x2="100" y2="100" />
                      <line x1="100" y1="0" x2="0" y2="100" />
                      <line x1="50" y1="0" x2="100" y2="50" />
                      <line x1="100" y1="50" x2="50" y2="100" />
                      <line x1="50" y1="100" x2="0" y2="50" />
                      <line x1="0" y1="50" x2="50" y2="0" />
                    </g>
                    
                    {/* Interactive house polygons */}
                    {northHouses.map(house => {
                      const rasiIdx = (lagnaIndex + house.h - 1) % 12;
                      const isSelected = selectedRasi === rasiIdx;
                      const isAspected = aspectedIndices.includes(rasiIdx);
                      const isExcluded = adjacentExcludedIndex === rasiIdx;

                      let houseFill = "fill-transparent hover:fill-slate-50/40 cursor-pointer transition-colors";
                      let boundaryStroke = "stroke-transparent";
                      if (isSelected) {
                        houseFill = "fill-amber-100/60 hover:fill-amber-100/80 cursor-pointer";
                        boundaryStroke = "stroke-amber-600";
                      } else if (isAspected) {
                        houseFill = "fill-emerald-50/50 hover:fill-emerald-50/70 cursor-pointer";
                        boundaryStroke = "stroke-emerald-300";
                      } else if (isExcluded) {
                        houseFill = "fill-rose-50/40 hover:fill-rose-50/60 cursor-pointer";
                        boundaryStroke = "stroke-rose-200";
                      }

                      return (
                        <polygon 
                          key={`north-poly-${house.h}`}
                          points={house.points} 
                          className={`${houseFill} ${boundaryStroke}`}
                          style={{ strokeWidth: isSelected || isAspected || isExcluded ? 1.5 : 0 }}
                          onClick={() => setSelectedRasi(rasiIdx)}
                        />
                      );
                    })}
                  </svg>
                  
                  {/* Overlay text content rendered as sibling HTML elements */}
                  {northHouses.map(house => {
                    const rasiIdx = (lagnaIndex + house.h - 1) % 12;
                    const isLagna = rasiIdx === lagnaIndex;
                    const occupants = natalPlanets.filter(p => p.rasiIndex === rasiIdx);
                    const isAL = arudhaLagna?.signIndex === rasiIdx;
                    const isUL = upapadaLagna?.signIndex === rasiIdx;
                    const isKL = karakamshaLagna?.signIndex === rasiIdx;
                    const isA7 = darapadaA7?.signIndex === rasiIdx;

                    return (
                      <div 
                        key={`north-overlay-${house.h}`}
                        className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] pointer-events-none"
                        style={{ left: `${house.x}%`, top: `${house.y}%` }}
                      >
                        <div className="flex items-center gap-0.5 flex-wrap justify-center pointer-events-none">
                          <span className={`text-[9px] font-bold ${isLagna ? 'text-red-600 font-extrabold' : 'text-slate-400'}`}>
                            {rasiIdx + 1}
                          </span>
                          {isLagna && <span className="text-[6.5px] text-red-600 font-black uppercase">Asc</span>}
                          {isAL && <span className="text-[6.5px] bg-amber-200 text-amber-900 px-0.5 rounded font-black">AL</span>}
                          {isUL && <span className="text-[6.5px] bg-rose-200 text-rose-900 px-0.5 rounded font-black">UL</span>}
                          {isKL && <span className="text-[6.5px] bg-indigo-200 text-indigo-900 px-0.5 rounded font-black">KL</span>}
                          {isA7 && <span className="text-[6.5px] bg-teal-200 text-teal-900 px-0.5 rounded font-black">A7</span>}
                        </div>
                        
                        <div className="flex flex-wrap content-center justify-center gap-1 mt-0.5">
                          {occupants.map(p => {
                            const karaka = planetKarakaMap[p.planet];
                            return (
                              <span 
                                key={p.planet} 
                                className={`text-[9px] font-black leading-none ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`}
                              >
                                {AstroEngine.PLANET_SHORTS[p.planet]}
                                {karaka && <sub className="text-[6px] font-normal opacity-75">{karaka}</sub>}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* Aspect details */}
            <div className="w-full mt-4 bg-white border border-amber-200/50 rounded-2xl p-3.5 shadow-sm text-xs space-y-2">
              <h4 className="font-extrabold text-slate-800 uppercase tracking-tight flex items-center gap-1.5 font-serif">
                <span>☸️</span> {selectedRasiMeta.name} ({selectedRasiMeta.sanskrit}) — {selectedRasiMeta.type} Aspect Details
              </h4>
              <p className="text-slate-600 leading-snug text-[11px]">
                {getRuleExplanation(selectedRasiMeta)} Occupants in {selectedRasiMeta.name} aspect these signs.
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="flex flex-wrap gap-1 items-center">
                  <span className="font-bold text-slate-700 text-[10px] uppercase">Aspected:</span>
                  {aspectedIndices.map(idx => {
                    const r = RASHIS_META[idx];
                    return (
                      <span 
                        key={idx} 
                        className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[9px] cursor-pointer hover:bg-emerald-200"
                        onClick={() => setSelectedRasi(idx)}
                      >
                        {r.name} ({r.type})
                      </span>
                    );
                  })}
                </div>
                {adjacentExcludedIndex !== null && (
                  <div className="flex flex-wrap gap-1 items-center">
                    <span className="font-bold text-slate-700 text-[10px] uppercase">Excluded:</span>
                    <span 
                      className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-extrabold text-[9px] cursor-pointer hover:bg-rose-200"
                      onClick={() => setSelectedRasi(adjacentExcludedIndex)}
                    >
                      {RASHIS_META[adjacentExcludedIndex].name} ({RASHIS_META[adjacentExcludedIndex].type})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Argala & Virodha Argala for Selected Sign */}
            <div className="w-full mt-3 bg-gradient-to-br from-amber-50/60 to-white border border-amber-200/70 rounded-2xl p-3.5 shadow-sm text-xs">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-extrabold text-amber-900 uppercase tracking-tight flex items-center gap-1.5 font-serif text-[11px]">
                  <span>⚡</span> Argala on {selectedRasiMeta.name}
                </h4>
                <span className="text-[9px] bg-amber-200/80 text-amber-900 px-1.5 py-0.2 rounded font-bold">Interventions</span>
              </div>
              <p className="text-slate-500 text-[10px] mb-2 leading-tight">
                Argala (decisive influence) intervenes from 2nd, 4th, 11th (and 5th), obstructed by opposite houses.
              </p>
              <div className="space-y-1.5">
                {activeArgala.map((arg, i) => (
                  <div key={i} className="p-1.5 rounded-lg bg-white border border-amber-100 flex items-center justify-between text-[10px]">
                    <div>
                      <span className="font-bold text-slate-800">{arg.house}H ({arg.signName})</span>
                      <span className="text-slate-400 ml-1">[{arg.planets.length > 0 ? arg.planets.join(', ') : 'None'}]</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[8.5px] px-1.5 py-0.2 rounded font-extrabold ${
                        arg.status.includes('Active') ? 'bg-emerald-100 text-emerald-800' :
                        arg.status.includes('Obstructed') ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {arg.status.includes('Active') ? 'Active Argala' : arg.status.includes('Obstructed') ? 'Obstructed' : 'Neutral'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* COLUMN 2: TABBED ANALYSIS STUDIO */}
          <div className="flex-1 min-w-0 flex flex-col">
            
            {/* TAB NAVIGATION BAR */}
            <div className="flex flex-wrap items-center gap-1.5 mb-4 border-b border-amber-200/60 pb-3">
              {[
                { id: 'lagnas', label: '🏛️ Special Lagnas', desc: 'AL, UL, KL, Ishta' },
                { id: 'karakas', label: '🔮 7-Chara Karakas', desc: 'Planetary Ranks' },
                { id: 'arudhas', label: '📜 12 Arudhas', desc: 'Padas A1-A12' },
                { id: 'yogas', label: '👑 Jaimini Yogas', count: jaiminiYogas.length },
                { id: 'insights', label: '✨ Jaimini Sutras', desc: 'Interpretations' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${
                    activeTab === tab.id
                      ? 'bg-amber-700 text-white shadow-md'
                      : 'bg-white/90 text-slate-700 hover:bg-amber-100/70 border border-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                      activeTab === tab.id ? 'bg-amber-900 text-amber-200' : 'bg-amber-200 text-amber-900'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {!charaKarakas || !charaKarakas.sortedList || charaKarakas.sortedList.length === 0 ? (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-center text-rose-800 text-xs font-semibold">
                Could not calculate Chara Karakas. Verify planetary longitudes.
              </div>
            ) : (
              <>
                {/* TAB 1: SPECIAL LAGNAS & ISHTA DEVATA */}
                {activeTab === 'lagnas' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      
                      {/* Arudha Lagna (AL) Card */}
                      <div className="bg-gradient-to-br from-amber-50 via-white to-amber-50/30 border border-amber-300/80 rounded-xl p-3.5 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between border-b border-amber-200 pb-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">🌟</span>
                            <span className="font-extrabold text-amber-950 text-sm font-serif">Arudha Lagna (AL / A1)</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[10px]">
                            {arudhaLagna ? `${arudhaLagna.signName}` : 'N/A'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1.5 text-slate-700">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Position:</span>
                            <span className="font-bold">{arudhaLagna ? `${arudhaLagna.houseFromLagna}th House from Lagna` : 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Sign Lord:</span>
                            <span className="font-bold text-amber-900">{arudhaLagna?.lord || 'N/A'}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-amber-100 leading-snug">
                            <strong>Public Image & Manifestation:</strong> Governs your worldly status, tangible wealth, career image, and the objective reality people perceive you having.
                          </p>
                        </div>
                      </div>

                      {/* Upapada Lagna (UL) Card */}
                      <div className="bg-gradient-to-br from-rose-50 via-white to-rose-50/30 border border-rose-300/80 rounded-xl p-3.5 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between border-b border-rose-200 pb-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">💍</span>
                            <span className="font-extrabold text-rose-950 text-sm font-serif">Upapada Lagna (UL / A12)</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-rose-200 text-rose-900 font-extrabold text-[10px]">
                            {upapadaLagna ? `${upapadaLagna.signName}` : 'N/A'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1.5 text-slate-700">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Sign Lord:</span>
                            <span className="font-bold text-rose-900">{upapadaLagna?.lord || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Fasting Vrata:</span>
                            <span className="font-bold text-purple-800">{upapadaLagna ? `${getFastingDay(upapadaLagna.lord)}s` : 'N/A'}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-rose-100 leading-snug">
                            <strong>Marriage & Domestic Longevity:</strong> Represents the true bond of matrimony. Fasting on {upapadaLagna ? getFastingDay(upapadaLagna.lord) : 'its lord day'} brings marital harmony and mitigates relationship turbulence.
                          </p>
                        </div>
                      </div>

                      {/* Karakamsha Lagna (KL) Card */}
                      <div className="bg-gradient-to-br from-indigo-50 via-white to-indigo-50/30 border border-indigo-300/80 rounded-xl p-3.5 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between border-b border-indigo-200 pb-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">🕉️</span>
                            <span className="font-extrabold text-indigo-950 text-sm font-serif">Karakamsha Lagna (KL)</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-200 text-indigo-900 font-extrabold text-[10px]">
                            {karakamshaLagna ? `${karakamshaLagna.signName}` : 'N/A'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1.5 text-slate-700">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Atmakaraka (AK):</span>
                            <span className="font-bold text-indigo-900">{karakamshaLagna?.akPlanet || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Seat in D9 (Navamsha):</span>
                            <span className="font-bold">{karakamshaLagna?.signName || 'N/A'}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-indigo-100 leading-snug">
                            <strong>Soul's Innate Genius:</strong> The Navamsha sign of the soul planet dictates intrinsic talents, subconscious drives, and spiritual capacity.
                          </p>
                        </div>
                      </div>

                      {/* Ishta Devata Card */}
                      <div className="bg-gradient-to-br from-purple-50 via-white to-purple-50/30 border border-purple-300/80 rounded-xl p-3.5 shadow-xs relative overflow-hidden">
                        <div className="flex items-center justify-between border-b border-purple-200 pb-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">🪷</span>
                            <span className="font-extrabold text-purple-950 text-sm font-serif">Ishta Devata (Moksha)</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 font-extrabold text-[10px]">
                            12th from KL
                          </span>
                        </div>
                        <div className="text-xs space-y-1.5 text-slate-700">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Presiding Deity:</span>
                            <span className="font-extrabold text-purple-900 text-[13px]">{karakamshaLagna?.ishtaDevata || 'Lord Vishnu'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Moksha Sign:</span>
                            <span className="font-bold">{karakamshaLagna?.ishtaSignName} (Lord: {karakamshaLagna?.ishtaLord})</span>
                          </div>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-purple-100 leading-snug">
                            <strong>Liberating Guide:</strong> {karakamshaLagna?.ishtaDesc}. Meditating upon this form of divinity elevates soul consciousness.
                          </p>
                        </div>
                      </div>

                      {/* Darapada (A7) Card */}
                      <div className="bg-gradient-to-br from-teal-50 via-white to-teal-50/30 border border-teal-300/80 rounded-xl p-3.5 shadow-xs">
                        <div className="flex items-center justify-between border-b border-teal-200 pb-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">🤝</span>
                            <span className="font-extrabold text-teal-950 text-sm font-serif">Darapada (A7)</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-teal-200 text-teal-900 font-extrabold text-[10px]">
                            {darapadaA7?.signName || 'N/A'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1 text-slate-700">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Sign Lord:</span>
                            <span className="font-bold">{darapadaA7?.lord || 'N/A'}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-teal-100 leading-snug">
                            <strong>Partnerships & Attraction:</strong> Arudha of the 7th house. Governs commercial alliances, sexual attraction, contracts, and business clientele.
                          </p>
                        </div>
                      </div>

                      {/* Paka Lagna Card */}
                      <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50/30 border border-slate-300/80 rounded-xl p-3.5 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">🧠</span>
                            <span className="font-extrabold text-slate-900 text-sm font-serif">Paka Lagna</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 font-extrabold text-[10px]">
                            {pakaLagnaIndex !== null ? RASHIS_META[pakaLagnaIndex].name : 'N/A'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1 text-slate-700">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Lagna Lord:</span>
                            <span className="font-bold">{lagnaLord}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-100 leading-snug">
                            <strong>Seat of Conscious Mind:</strong> Where the Lagna lord sits. Reveals where the intellect and personal vitality naturally channel their focus.
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* TAB 2: 7-CHARA KARAKAS TABLE */}
                {activeTab === 'karakas' && (
                  <div>
                    <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-sm bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-800 text-white font-bold uppercase tracking-wider font-mono text-[9px]">
                            <th className="p-2.5">Rank</th>
                            <th className="p-2.5">Planet</th>
                            <th className="p-2.5">Sign Degree</th>
                            <th className="p-2.5">Karaka</th>
                            <th className="p-2.5">Significance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {charaKarakas.sortedList.map((item, idx) => {
                            const currentRasiIdx = natalPlanets.find(p => p.planet === item.planet)?.rasiIndex ?? 0;
                            return (
                              <tr key={item.planet} className="hover:bg-slate-50 transition-colors">
                                <td className="p-2.5 text-slate-400 font-bold">{idx + 1}</td>
                                <td className="p-2.5 font-bold text-slate-900">
                                  <span className={AstroEngine.PLANET_TEXT_COLORS[item.planet]}>
                                    {item.planet}
                                  </span>
                                  <span className="text-[9px] text-slate-400 ml-1 font-normal">
                                    in {RASHIS_META[currentRasiIdx].name.substring(0,3)}
                                  </span>
                                </td>
                                <td className="p-2.5 text-slate-500 font-mono">{formatDms(item.degree)}</td>
                                <td className="p-2.5">
                                  <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-black tracking-wide text-[9px]">
                                    {item.label}
                                  </span>
                                </td>
                                <td className="p-2.5 text-slate-600 text-[11px]">{item.fullName}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB 3: 12 ARUDHA PADAS TABLE */}
                {activeTab === 'arudhas' && (
                  <div>
                    <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-sm bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-800 text-white font-bold uppercase tracking-wider font-mono text-[9px]">
                            <th className="p-2.5">House</th>
                            <th className="p-2.5">Pada Code</th>
                            <th className="p-2.5">Pada Name</th>
                            <th className="p-2.5">Occupied Sign</th>
                            <th className="p-2.5">From Lagna</th>
                            <th className="p-2.5">Ruler</th>
                            <th className="p-2.5">Life Domain / Maya</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {allArudhas.map((item) => (
                            <tr key={item.house} className="hover:bg-slate-50 transition-colors">
                              <td className="p-2.5 text-slate-400 font-bold">{item.house}H</td>
                              <td className="p-2.5">
                                <span className={`inline-block px-1.5 py-0.5 rounded font-black text-[9px] ${
                                  item.house === 1 ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                                  item.house === 12 ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                                  item.house === 7 ? 'bg-teal-100 text-teal-800 border border-teal-300' :
                                  'bg-slate-100 text-slate-700'
                                }`}>
                                  {item.code}
                                </span>
                              </td>
                              <td className="p-2.5 font-bold text-slate-900">{item.name}</td>
                              <td className="p-2.5 font-semibold text-amber-900">{item.signName}</td>
                              <td className="p-2.5 text-slate-500">{item.houseFromLagna}th House</td>
                              <td className="p-2.5 text-slate-700">{item.lord}</td>
                              <td className="p-2.5 text-slate-500 text-[11px] leading-snug">{item.desc}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB 4: JAIMINI RAJA YOGAS */}
                {activeTab === 'yogas' && (
                  <div className="space-y-3">
                    {jaiminiYogas.length === 0 ? (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-600 text-xs">
                        No major classic Jaimini Raja Yogas detected between Karakas in this chart.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {jaiminiYogas.map((yoga, idx) => (
                          <div key={idx} className="bg-white border border-amber-200/80 rounded-xl p-4 shadow-xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Crown size={16} className="text-amber-600" />
                                <h4 className="font-extrabold text-slate-900 text-sm font-serif">{yoga.title}</h4>
                              </div>
                              <span className="text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider bg-amber-100 text-amber-900">
                                {yoga.badge}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed font-medium">
                              {yoga.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 5: JAIMINI SUTRAS INSIGHTS */}
                {activeTab === 'insights' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                      <div className="bg-slate-800 p-3">
                        <h3 className="text-white font-bold uppercase tracking-wider text-sm flex items-center gap-2">
                          <span>📜</span> Jaimini Sutras: Soul & Destiny Interpretation
                        </h3>
                      </div>
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[460px] overflow-y-auto">
                        {jaiminiInsights.map((insight, idx) => (
                          <div key={idx} className={`p-4 rounded-lg border ${insight.bg} border-opacity-50 ${insight.color}`}>
                            <h4 className="font-black text-sm mb-2">{insight.question}</h4>
                            <p className="text-xs font-medium opacity-90 leading-relaxed">{insight.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Jaimini Quick Reference Cards */}
                    <div className="border-t border-amber-200/40 pt-4 space-y-3">
                      <h4 className="font-extrabold text-[10px] uppercase tracking-wider text-amber-900 font-serif">
                        📖 Jaimini Rashi Aspects Quick Reference
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        <div className="bg-white/80 border border-slate-200 p-2.5 rounded-lg text-[11px]">
                          <strong className="text-amber-800">Chara (Cardinal) Aspects Fixed</strong>
                          <p className="text-slate-500 mt-0.5 leading-snug">
                            Aries, Cancer, Libra, and Capricorn aspect all Fixed signs except adjacent.
                          </p>
                        </div>
                        <div className="bg-white/80 border border-slate-200 p-2.5 rounded-lg text-[11px]">
                          <strong className="text-amber-800">Sthira (Fixed) Aspects Cardinal</strong>
                          <p className="text-slate-500 mt-0.5 leading-snug">
                            Taurus, Leo, Scorpio, and Aquarius aspect all Cardinal signs except adjacent.
                          </p>
                        </div>
                        <div className="bg-white/80 border border-slate-200 p-2.5 rounded-lg text-[11px]">
                          <strong className="text-amber-800">Dvisvabhava (Mutable) Aspects Mutable</strong>
                          <p className="text-slate-500 mt-0.5 leading-snug">
                            Gemini, Virgo, Sagittarius, and Pisces aspect all other Mutable signs.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
