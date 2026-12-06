import React, { useState, useMemo, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';
import kpRules from '../utils/kpRules.json';
import { calculateKPDasas } from '../utils/kpDasaEngine.js';
import { getHouseSignificators } from '../utils/kpEngine.js';
import { serializeKPData } from '../utils/kpSerializer.js';
import { findEventTiming } from '../utils/kpRuleInterpreter.js';

export default function KPTimingScreen({ cusps, planets, profile }) {
  const [showHelpModal, setShowHelpModal] = useState(false);
  // 1. Setup selectors
  const categoriesList = useMemo(() => {
    return Object.keys(kpRules).map(catKey => {
      let name = catKey.replace(/_/g, ' ');
      name = name.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      if (catKey === 'INCOME') name = 'Income & Career';
      if (catKey === 'LOSSES') name = 'Losses & Debt';
      if (catKey === 'CHILD_BIRTH') name = 'Child Birth';
      if (catKey === 'DIFFICULTY') name = 'Health & Difficulties';
      if (catKey === 'MARRIAGE') name = 'Marriage & Relationships';
      if (catKey === 'TRAVEL') name = 'Travel & Journeys';
      if (catKey === 'PROPERTY') name = 'Property & Vehicles';
      return { key: catKey, label: name };
    });
  }, []);

  const [selectedCategory, setSelectedCategory] = useState(categoriesList[0]?.key || '');
  
  const subcategoriesList = useMemo(() => {
    if (!selectedCategory || !kpRules[selectedCategory]) return [];
    return Object.keys(kpRules[selectedCategory]).map(subKey => {
      const ruleObj = kpRules[selectedCategory][subKey];
      return { key: subKey, label: ruleObj.matter };
    });
  }, [selectedCategory]);

  const [selectedSubcategory, setSelectedSubcategory] = useState('');

  useEffect(() => {
    if (subcategoriesList.length > 0) {
      setSelectedSubcategory(subcategoriesList[0].key);
    } else {
      setSelectedSubcategory('');
    }
  }, [subcategoriesList]);

  // Filters for the timeline results
  const [futureOnly, setFutureOnly] = useState(true);
  const [favorableOnly, setFavorableOnly] = useState(true);

  // 2. Base calculations
  const moonLongitude = useMemo(() => {
    const moon = planets.find(p => p.name === 'Moon' || p.planet === 'Moon');
    return moon ? (moon.longitude ?? moon.fullDegree ?? moon.l) : 0;
  }, [planets]);

  const dasaTree = useMemo(() => {
    if (!profile || !profile.dob) return [];
    return calculateKPDasas(moonLongitude, profile.dob);
  }, [moonLongitude, profile]);

  const serializedChartData = useMemo(() => {
    if (!cusps || !planets) return null;
    try {
      const significatorsMap = getHouseSignificators(cusps, planets);
      return serializeKPData(planets, cusps, significatorsMap);
    } catch (e) {
      console.error("Failed to serialize KP data inside KPTimingScreen:", e);
      return null;
    }
  }, [cusps, planets]);

  const [timingWindows, setTimingWindows] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [cardTabs, setCardTabs] = useState({});

  const currentRule = useMemo(() => {
    if (!selectedCategory || !selectedSubcategory || !kpRules[selectedCategory]) return null;
    const catRules = kpRules[selectedCategory];
    let rule = catRules[selectedSubcategory];
    if (!rule) {
      let subKey = String(selectedSubcategory)
        .toUpperCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/[\s-]+/g, '_');
      if (subKey.length > 50) {
        subKey = subKey.substring(0, 47) + '_ETC';
      }
      rule = catRules[subKey];
      if (!rule) {
        const keys = Object.keys(catRules);
        const matchedKey = keys.find(k => k.startsWith(subKey) || k === subKey || catRules[k].matter.toLowerCase() === selectedSubcategory.toLowerCase());
        rule = matchedKey ? catRules[matchedKey] : Object.values(catRules)[0];
      }
    }
    return rule;
  }, [selectedCategory, selectedSubcategory]);

  const getSignifiedHouses = (planetName) => {
    if (!serializedChartData) return [];
    const signified = [];
    if (serializedChartData.cusps) {
      serializedChartData.cusps.forEach(c => {
        const sigs = c.significators?.all || [];
        if (sigs.includes(planetName)) signified.push(c.house);
      });
    }
    return signified.sort((a, b) => a - b);
  };

  const handleFindTiming = () => {
    if (!selectedCategory || !selectedSubcategory || !dasaTree.length || !serializedChartData) return;
    
    const results = findEventTiming(selectedCategory, selectedSubcategory, dasaTree, serializedChartData);
    setTimingWindows(results);
    setHasSearched(true);
  };

  // Filter the timing windows based on state
  const filteredWindows = useMemo(() => {
    const now = Date.now();
    return timingWindows.filter(win => {
      if (futureOnly && new Date(win.antaraEnd).getTime() < now) {
        return false;
      }
      if (favorableOnly && win.viabilityScore < 50) {
        return false;
      }
      return true;
    });
  }, [timingWindows, futureOnly, favorableOnly]);

  const formatDate = (dateObj) => {
    if (!dateObj) return '';
    return new Date(dateObj).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getScoreColor = (score) => {
    if (score >= 70) return { bg: 'bg-emerald-100 text-emerald-800 border-emerald-250', bar: 'bg-emerald-500' };
    if (score >= 50) return { bg: 'bg-blue-100 text-blue-800 border-blue-250', bar: 'bg-blue-500' };
    return { bg: 'bg-amber-100 text-amber-800 border-amber-250', bar: 'bg-amber-500' };
  };

  return (
    <div className="w-full space-y-6 text-left">
      
      {/* Search and Filters card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-800">Event Timing Analyzer</h3>
            <p className="text-xs text-slate-500 mt-1">
              Calculates Dasa-Bhukti-Antara timing windows when joint period lords signify the event's promised houses.
            </p>
          </div>
          <button 
            onClick={() => setShowHelpModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-xl transition-all shadow-xs shrink-0"
            title="View Guide"
          >
            <HelpCircle size={14} />
            <span>Guide</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-end">
          {/* Category Dropdown */}
          <div className="lg:col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Event Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setHasSearched(false);
              }}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:border-green-500 outline-none cursor-pointer font-bold text-slate-700"
            >
              {categoriesList.map(cat => (
                <option key={`timing-cat-${cat.key}`} value={cat.key}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategory Dropdown */}
          <div className="lg:col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Specific Query / Matter
            </label>
            <select
              value={selectedSubcategory}
              onChange={(e) => {
                setSelectedSubcategory(e.target.value);
                setHasSearched(false);
              }}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:border-green-500 outline-none cursor-pointer font-bold text-slate-700"
              disabled={subcategoriesList.length === 0}
            >
              {subcategoriesList.map(sub => (
                <option key={`timing-sub-${sub.key}`} value={sub.key}>
                  {sub.label}
                </option>
              ))}
            </select>
          </div>

          {/* Trigger Button */}
          <div className="lg:col-span-1">
            <button
              onClick={handleFindTiming}
              className="w-full p-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs uppercase shadow-sm transition-all tracking-wider"
              disabled={!selectedCategory || !selectedSubcategory || !serializedChartData}
            >
              Find Favorable Windows
            </button>
          </div>
        </div>

        {/* Filter controls */}
        {hasSearched && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={futureOnly}
                onChange={(e) => setFutureOnly(e.target.checked)}
                className="rounded border-slate-300 text-slate-800 focus:ring-slate-500"
              />
              Future Windows Only
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={favorableOnly}
                onChange={(e) => setFavorableOnly(e.target.checked)}
                className="rounded border-slate-300 text-slate-800 focus:ring-slate-500"
              />
              Favorable Windows Only (Viability &ge; 50%)
            </label>
          </div>
        )}
      </div>

      {/* Results View */}
      {hasSearched ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            <span>Timing Windows Timeline</span>
            <span>Found {filteredWindows.length} matching periods</span>
          </div>

          {filteredWindows.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWindows.map((win, index) => {
                const colors = getScoreColor(win.viabilityScore);
                const isCurrent = Date.now() >= new Date(win.antaraStart).getTime() && Date.now() < new Date(win.antaraEnd).getTime();
                
                const cardKey = `win-${index}-${win.dasa}-${win.bhukti}-${win.antara}`;
                const currentTab = cardTabs[cardKey] || 'summary';

                const dLord = win.dasa;
                const bLord = win.bhukti;
                const aLord = win.antara;

                const dSigs = getSignifiedHouses(dLord);
                const bSigs = getSignifiedHouses(bLord);
                const aSigs = getSignifiedHouses(aLord);

                const priHouses = currentRule?.primaryHouses || [];
                const supHouses = currentRule?.supportingHouses || [];
                const negHouses = currentRule?.negatingHouses || [];

                const dPriHits = priHouses.filter(h => dSigs.includes(h));
                const dSupHits = supHouses.filter(h => dSigs.includes(h));
                const dNegHits = negHouses.filter(h => dSigs.includes(h));

                const bPriHits = priHouses.filter(h => bSigs.includes(h));
                const bSupHits = supHouses.filter(h => bSigs.includes(h));
                const bNegHits = negHouses.filter(h => bSigs.includes(h));

                const aPriHits = priHouses.filter(h => aSigs.includes(h));
                const aSupHits = supHouses.filter(h => aSigs.includes(h));
                const aNegHits = negHouses.filter(h => aSigs.includes(h));

                const dMatch = dPriHits.length > 0 || dSupHits.length > 0;
                const bMatch = bPriHits.length > 0 || bSupHits.length > 0;
                const aMatch = aPriHits.length > 0 || aSupHits.length > 0;

                const inactiveLords = [];
                if (!dMatch) inactiveLords.push(`${dLord} (Dasa)`);
                if (!bMatch) inactiveLords.push(`${bLord} (Bhukti)`);
                if (!aMatch) inactiveLords.push(`${aLord} (Antara)`);
                
                const triggerReason = inactiveLords.length > 0 
                  ? `${inactiveLords.join(' and ')} failed to signify event houses.` 
                  : '';

                return (
                  <div 
                    key={cardKey}
                    className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between transition-all hover:shadow-md ${
                      isCurrent ? 'border-amber-400 ring-2 ring-amber-400/10' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Period Header */}
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Lords (D-B-A)</span>
                          <h4 className="font-serif font-black text-sm text-slate-800 mt-0.5">
                            {win.dasa} &rarr; {win.bhukti} &rarr; {win.antara}
                          </h4>
                        </div>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-amber-400 text-slate-950 uppercase border border-amber-500/10">
                            Active Now
                          </span>
                        )}
                      </div>

                      {/* Card Tab Bar */}
                      <div className="flex border-b border-slate-100 mb-3 text-[10px] font-bold">
                        <button 
                          onClick={() => setCardTabs(prev => ({...prev, [cardKey]: 'summary'}))}
                          className={`pb-1 pr-3 border-b-2 transition-all ${
                            currentTab === 'summary' 
                              ? 'border-emerald-600 text-emerald-800 font-extrabold' 
                              : 'border-transparent text-slate-400 hover:text-slate-650'
                          }`}
                        >
                          Summary
                        </button>
                        <button 
                          onClick={() => setCardTabs(prev => ({...prev, [cardKey]: 'details'}))}
                          className={`pb-1 px-3 border-b-2 transition-all ${
                            currentTab === 'details' 
                              ? 'border-emerald-600 text-emerald-800 font-extrabold' 
                              : 'border-transparent text-slate-400 hover:text-slate-650'
                          }`}
                        >
                          Details & Significations
                        </button>
                      </div>

                      {currentTab === 'summary' ? (
                        <div className="space-y-3">
                          {/* Dates */}
                          <div className="bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600 font-mono">
                            <span>{formatDate(win.antaraStart)}</span>
                            <span className="text-slate-350">&mdash;</span>
                            <span>{formatDate(win.antaraEnd)}</span>
                          </div>

                          {/* Score Indicator */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              <span>Viability Score</span>
                              <span className={`px-1.5 py-0.2 rounded border ${colors.bg}`}>
                                {win.viabilityScore}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${colors.bar}`} 
                                style={{ width: `${win.viabilityScore}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 text-[11px] text-slate-600">
                          {/* Event Rule Info */}
                          <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex flex-col gap-1 text-[10px]">
                            <span className="text-slate-400 uppercase font-extrabold tracking-wider text-[8px]">Target Event Rules</span>
                            <div className="flex flex-wrap gap-2 text-slate-700">
                              <span>Primary: <strong className="text-slate-900 font-bold">{priHouses.join(',') || 'None'}</strong></span>
                              <span>Supporting: <strong className="text-slate-900 font-bold">{supHouses.join(',') || 'None'}</strong></span>
                              <span>Negating: <strong className="text-rose-750 font-bold">{negHouses.join(',') || 'None'}</strong></span>
                            </div>
                          </div>

                          {/* Planet Mappings */}
                          <div className="space-y-2">
                            {/* Dasa Lord */}
                            <div className="border-b border-slate-100 pb-1.5">
                              <div className="flex justify-between items-center mb-0.5">
                                <span className="font-bold text-slate-700">Dasa: {dLord}</span>
                                <span className="text-[9px] font-mono text-slate-400">Signifies: {dSigs.join(', ') || 'None'}</span>
                              </div>
                              <div className="flex flex-wrap gap-1 text-[9px]">
                                {dPriHits.length > 0 && <span className="bg-emerald-50 text-emerald-700 px-1 py-0.2 rounded font-semibold">Primary: {dPriHits.join(',')}</span>}
                                {dSupHits.length > 0 && <span className="bg-blue-50 text-blue-700 px-1 py-0.2 rounded font-semibold">Support: {dSupHits.join(',')}</span>}
                                {dNegHits.length > 0 && <span className="bg-rose-50 text-rose-700 px-1 py-0.2 rounded font-semibold">Negates: {dNegHits.join(',')}</span>}
                                {dPriHits.length === 0 && dSupHits.length === 0 && dNegHits.length === 0 && <span className="text-slate-450 italic">No event house connection (+0%)</span>}
                              </div>
                            </div>

                            {/* Bhukti Lord */}
                            <div className="border-b border-slate-100 pb-1.5">
                              <div className="flex justify-between items-center mb-0.5">
                                <span className="font-bold text-slate-700">Bhukti: {bLord}</span>
                                <span className="text-[9px] font-mono text-slate-400">Signifies: {bSigs.join(', ') || 'None'}</span>
                              </div>
                              <div className="flex flex-wrap gap-1 text-[9px]">
                                {bPriHits.length > 0 && <span className="bg-emerald-50 text-emerald-700 px-1 py-0.2 rounded font-semibold">Primary: {bPriHits.join(',')}</span>}
                                {bSupHits.length > 0 && <span className="bg-blue-50 text-blue-700 px-1 py-0.2 rounded font-semibold">Support: {bSupHits.join(',')}</span>}
                                {bNegHits.length > 0 && <span className="bg-rose-50 text-rose-700 px-1 py-0.2 rounded font-semibold">Negates: {bNegHits.join(',')}</span>}
                                {bPriHits.length === 0 && bSupHits.length === 0 && bNegHits.length === 0 && <span className="text-slate-450 italic">No event house connection (+0%)</span>}
                              </div>
                            </div>

                            {/* Antara Lord */}
                            <div className="pb-1">
                              <div className="flex justify-between items-center mb-0.5">
                                <span className="font-bold text-slate-700">Antara: {aLord}</span>
                                <span className="text-[9px] font-mono text-slate-400">Signifies: {aSigs.join(', ') || 'None'}</span>
                              </div>
                              <div className="flex flex-wrap gap-1 text-[9px]">
                                {aPriHits.length > 0 && <span className="bg-emerald-50 text-emerald-700 px-1 py-0.2 rounded font-semibold">Primary: {aPriHits.join(',')}</span>}
                                {aSupHits.length > 0 && <span className="bg-blue-50 text-blue-700 px-1 py-0.2 rounded font-semibold">Support: {aSupHits.join(',')}</span>}
                                {aNegHits.length > 0 && <span className="bg-rose-50 text-rose-700 px-1 py-0.2 rounded font-semibold">Negates: {aNegHits.join(',')}</span>}
                                {aPriHits.length === 0 && aSupHits.length === 0 && aNegHits.length === 0 && <span className="text-slate-450 italic">No event house connection (+0%)</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Trigger State */}
                    <div>
                      {currentTab === 'details' && triggerReason && (
                        <div className="mt-2 text-[9px] text-amber-700 bg-amber-50/50 p-1.5 rounded-lg border border-amber-100 italic leading-normal">
                          ⚠️ {triggerReason}
                        </div>
                      )}
                      
                      <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-[10.5px]">
                        <span className="text-slate-450 font-bold uppercase tracking-wider">Joint Lord Trigger</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                          win.isTriggerActive 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-slate-150 text-slate-450'
                        }`}>
                          {win.isTriggerActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="border border-slate-200 border-dashed rounded-2xl p-10 text-center bg-slate-50/50 flex flex-col items-center justify-center min-h-[160px] space-y-1.5">
              <span className="text-xl">📅</span>
              <h5 className="font-serif font-bold text-sm text-slate-700">No timing windows found</h5>
              <p className="text-xs text-slate-450 max-w-sm">
                Try disabling "Favorable Windows Only" or checking another category/subcategory combination.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Empty state */
        <div className="border border-slate-200 border-dashed rounded-2xl p-10 text-center bg-slate-50/50 flex flex-col items-center justify-center min-h-[220px] space-y-2">
          <span className="text-3xl">📅</span>
          <h4 className="font-serif font-bold text-base text-slate-750">Timing Analysis Ready</h4>
          <p className="text-xs text-slate-450 max-w-sm leading-relaxed">
            Click <strong>"Find Favorable Windows"</strong> to map the native's Vimshottari cycles against event significators.
          </p>
        </div>
      )}

      {/* Guide/Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowHelpModal(false)}>
          <div 
            className="bg-white border-2 border-emerald-600 rounded-2xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[85vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowHelpModal(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
              title="Close Guide"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-4">
              <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
                <HelpCircle size={24} />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl text-slate-800 leading-none">Event Timing Windows Guide</h3>
                <p className="text-xs text-slate-500 mt-1.5 font-sans">Learn how to read and interpret the calculated event timing windows</p>
              </div>
            </div>

            <div className="space-y-6 text-sm text-slate-650 leading-relaxed font-sans">
              
              {/* Section 1 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  1. Lords (Dasa &rarr; Bhukti &rarr; Antara)
                </h4>
                <p>
                  In Vedic Vimshottari timing, events manifest during the joint periods of planets that act as significators for the event houses. A timing window is ruled by three nested lords:
                </p>
                <ul className="list-disc pl-5 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-150 text-slate-700 text-xs">
                  <li><strong>Dasa Lord (D):</strong> Represents the overall focus, major life theme, and environment spanning several years.</li>
                  <li><strong>Bhukti Lord (B):</strong> The sub-period ruler representing the specific department of life and categories of events spanning months.</li>
                  <li><strong>Antara Lord (A):</strong> The sub-sub-period ruler that pinpoints the exact weeks when the event has the potential to trigger.</li>
                </ul>
              </div>

              {/* Section 2 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  2. Timing Window Dates
                </h4>
                <p>
                  The date range shown on each card indicates the start and end of the <strong>Antara</strong> period. This is the precise window when all three joint lords are active simultaneously.
                </p>
              </div>

              {/* Section 3 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  3. Viability Score
                </h4>
                <p>
                  A percentage score (0% to 100%) indicating how strongly the joint lords signify the houses needed for the event:
                </p>
                <ul className="list-disc pl-5 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-150 text-slate-700 text-xs">
                  <li><strong>Primary Houses:</strong> Signification of the primary house adds significant positive weight to the score.</li>
                  <li><strong>Supporting Houses:</strong> Signification of supporting houses adds moderate positive weight.</li>
                  <li><strong>Negating Houses:</strong> Signification of negating houses (which oppose or dissolve the event) subtracts weight from the score.</li>
                </ul>
              </div>

              {/* Section 4 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  4. Joint Lord Trigger (Active / Inactive)
                </h4>
                <p>
                  According to strict Krishnamurti Paddhati (KP) timing principles:
                </p>
                <ul className="list-disc pl-5 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-150 text-slate-700 text-xs">
                  <li>An event triggers only when <strong>all three lords</strong> (Dasa, Bhukti, and Antara) are significators of the event's houses (either primary or supporting).</li>
                  <li>If all three planets connect to the houses, the trigger shows <strong>ACTIVE</strong>. If any of the three fails to signify the houses, it shows <strong>INACTIVE</strong> (even if the viability score is moderate).</li>
                </ul>
              </div>

            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setShowHelpModal(false)} 
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs uppercase transition-colors shadow-sm"
              >
                Got it
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
