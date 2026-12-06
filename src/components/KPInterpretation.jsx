import React, { useState, useMemo } from 'react';
import { HelpCircle, X } from 'lucide-react';
import kpRules from '../utils/kpRules.json';
import { evaluateKPEvent } from '../utils/kpRuleInterpreter.js';
import { getHouseSignificators } from '../utils/kpEngine.js';
import { serializeKPData } from '../utils/kpSerializer.js';
import KPResultSummary from './KPResultSummary.jsx';
import KPSignificatorsList from './KPSignificatorsList.jsx';

export default function KPInterpretation({ cusps, planets }) {
  const [showHelpModal, setShowHelpModal] = useState(false);
  // 1. Group categories for display names
  const categoriesList = useMemo(() => {
    return Object.keys(kpRules).map(catKey => {
      let name = catKey.replace(/_/g, ' ');
      // Capitalize words
      name = name.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

      // Friendly name map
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

  // 2. Fetch subcategories dynamically based on active category
  const subcategoriesList = useMemo(() => {
    if (!selectedCategory || !kpRules[selectedCategory]) return [];
    return Object.keys(kpRules[selectedCategory]).map(subKey => {
      const ruleObj = kpRules[selectedCategory][subKey];
      return { key: subKey, label: ruleObj.matter };
    });
  }, [selectedCategory]);

  const [selectedSubcategory, setSelectedSubcategory] = useState('');

  // Auto-select first subcategory when category changes
  React.useEffect(() => {
    if (subcategoriesList.length > 0) {
      setSelectedSubcategory(subcategoriesList[0].key);
    } else {
      setSelectedSubcategory('');
    }
  }, [subcategoriesList]);

  // 3. Serialize chart data for use in evaluator
  const serializedChartData = useMemo(() => {
    if (!cusps || !planets) return null;
    try {
      const significatorsMap = getHouseSignificators(cusps, planets);
      return serializeKPData(planets, cusps, significatorsMap);
    } catch (e) {
      console.error("Failed to serialize KP data inside KPInterpretation:", e);
      return null;
    }
  }, [cusps, planets]);

  const [evaluationResult, setEvaluationResult] = useState(null);

  const handleEvaluate = () => {
    if (!selectedCategory || !selectedSubcategory || !serializedChartData) return;
    try {
      const res = evaluateKPEvent(selectedCategory, selectedSubcategory, serializedChartData);
      setEvaluationResult(res);
    } catch (e) {
      alert(`Evaluation failed: ${e.message}`);
    }
  };

  return (
    <div className="w-full space-y-6 text-left">

      {/* 1. Category and Subcategory Selector Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-800">Automated Event Interpretation</h3>
            <p className="text-xs text-slate-500 mt-1">
              Query the KP Astrology rule book to verify promises and significations for specific life events.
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

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Event Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setEvaluationResult(null); // Clear previous result
              }}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:border-green-500 outline-none cursor-pointer font-bold text-slate-700"
            >
              {categoriesList.map(cat => (
                <option key={`opt-cat-${cat.key}`} value={cat.key}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategory Dropdown */}
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Specific Query / Matter
            </label>
            <select
              value={selectedSubcategory}
              onChange={(e) => {
                setSelectedSubcategory(e.target.value);
                setEvaluationResult(null); // Clear previous result
              }}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:border-green-500 outline-none cursor-pointer font-bold text-slate-700"
              disabled={subcategoriesList.length === 0}
            >
              {subcategoriesList.map(sub => (
                <option key={`opt-sub-${sub.key}`} value={sub.key}>
                  {sub.label}
                </option>
              ))}
            </select>
          </div>

          {/* Trigger Button */}
          <div className="md:col-span-1">
            <button
              onClick={handleEvaluate}
              className="w-full p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs uppercase shadow-sm transition-all tracking-wider"
              disabled={!selectedCategory || !selectedSubcategory || !serializedChartData}
            >
              Evaluate Event
            </button>
          </div>
        </div>
      </div>

      {/* 2. Results Layout */}
      {evaluationResult ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 xl:gap-8 items-start">

          {/* Left: Summary Panel */}
          <div className="xl:col-span-1">
            <KPResultSummary result={evaluationResult} />
          </div>

          {/* Right: Significators Breakdown Matrix */}
          <div className="xl:col-span-2">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <KPSignificatorsList
                result={evaluationResult}
                computedChartData={serializedChartData}
              />
            </div>
          </div>

        </div>
      ) : (
        /* Empty Placeholder Screen */
        <div className="border border-slate-200 border-dashed rounded-2xl p-10 text-center bg-slate-50/50 flex flex-col items-center justify-center min-h-[260px] space-y-3">
          <span className="text-3xl">🔍</span>
          <h4 className="font-serif font-bold text-base text-slate-750">Ready for Evaluation</h4>
          <p className="text-xs text-slate-450 max-w-sm leading-relaxed">
            Select a category and subcategory event query above, then click <strong>"Evaluate Event"</strong> to analyze this birth profile.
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
              <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700 font-sans">
                <HelpCircle size={24} />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl text-slate-800 leading-none">KP Event Interpretation Guide</h3>
                <p className="text-xs text-slate-500 mt-1.5 font-sans">Learn how KP Astrology evaluates event promises and significations</p>
              </div>
            </div>

            <div className="space-y-6 text-sm text-slate-650 leading-relaxed font-sans font-medium">

              {/* Section 1 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  1. Governing Cusp & Cusp Sub-Lord
                </h4>
                <p>
                  Every astrological query or life event (e.g., career promotion, marriage, childbirth) is governed by a primary house cusp. In Krishnamurti Paddhati (KP) astrology, the most crucial factor is the <strong>Sub-Lord of that governing cusp</strong>.
                </p>
                <p className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-150 text-slate-700">
                  The Cusp Sub-Lord acts as the primary decision-maker. If this planet signifies the houses required for the event, the event is promised; otherwise, it is denied or delayed.
                </p>
              </div>

              {/* Section 2 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  2. House Significator Matrix
                </h4>
                <p>
                  The system scans the houses signified by the Cusp Sub-Lord and categorizes them into three groups:
                </p>
                <ul className="list-disc pl-5 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-150 text-slate-700 text-xs">
                  <li><strong>Primary Promised Houses (Green):</strong> The essential houses that represent the event itself. For example, in Marriage: House 2 (family expansion), House 7 (spouse/union), and House 11 (desire fulfillment).</li>
                  <li><strong>Supporting Houses (Blue):</strong> Houses that facilitate the fruition of the event, acting as positive catalysts.</li>
                  <li><strong>Negating & Obstacle Houses (Rose):</strong> Houses that represent opposition, negation, or obstacles (usually the 12th house from the event houses, e.g., House 6 negates House 7).</li>
                </ul>
              </div>

              {/* Section 3 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  3. Special Astrological Conditions
                </h4>
                <p>
                  Certain complex events require specific planetary properties or sign placements to trigger:
                </p>
                <ul className="list-disc pl-5 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-150 text-slate-700 text-xs">
                  <li><strong>Required Planets:</strong> Checks if the sub-lord or its star-lord connects with specific natural significators (e.g., Venus for marriage, Jupiter for childbirth, Mars for property).</li>
                  <li><strong>Fruitful & Barren Signs:</strong> Checks if the sub-lord is placed in fertile/fruitful signs (e.g., Cancer, Scorpio, Pisces) or barren signs (e.g., Aries, Gemini, Leo, Virgo) which can affect timing or success.</li>
                  <li><strong>Badhaka & Maraka:</strong> Calculates the custom obstruction-causing house (Badhaka) and death-inflicting houses (Maraka) based on the native's Ascendant sign to detect health blockages.</li>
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
