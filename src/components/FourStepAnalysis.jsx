import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { getKPDivisions } from '../utils/kpEngine.js';

// Weekday/Lords definition
const VIMSHOTTARI_LORDS = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'
];

export default function FourStepAnalysis({ cusps, planets }) {
  const [selectedPlanet, setSelectedPlanet] = useState('Sun');
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Helpers to get house calculations
  const getOccupiedHouse = (planetName) => {
    if (!planets || !cusps) return 1;
    const p = planets.find((pl) => (pl.name || pl.planet || pl.name) === planetName);
    if (!p) return 1;

    const deg = p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l);

    for (let h = 1; h <= 12; h++) {
      const start = cusps[h];
      const end = cusps[h === 12 ? 1 : h + 1];
      if (start === undefined || end === undefined) continue;

      if (start < end) {
        if (deg >= start - 1e-9 && deg < end) return h;
      } else {
        if (deg >= start - 1e-9 || deg < end) return h;
      }
    }
    return 1;
  };

  const getRuledHouses = (planetName) => {
    if (!cusps) return [];
    const ruled = [];
    for (let h = 1; h <= 12; h++) {
      const cuspLon = cusps[h];
      if (cuspLon === undefined) continue;
      const cuspDiv = getKPDivisions(cuspLon);
      if (cuspDiv.signLord === planetName) {
        ruled.push(h);
      }
    }
    return ruled;
  };

  // Build the details for a planet at any step level
  const getStepDetails = (planetName) => {
    if (!planets) return { name: planetName, signLord: '', starLord: '', subLord: '', occupied: 1, ruled: [], lon: 0 };

    const p = planets.find((pl) => (pl.name || pl.planet || pl.name) === planetName);
    const lon = p
      ? (p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l))
      : 0;

    const div = getKPDivisions(lon);
    const occupied = getOccupiedHouse(planetName);
    const ruled = getRuledHouses(planetName);

    return {
      name: planetName,
      signLord: div?.signLord || '',
      starLord: div?.starLord || '',
      subLord: div?.subLord || '',
      occupied,
      ruled,
      lon: lon || 0
    };
  };

  // Generate 4 steps for selected planet:
  const step1 = getStepDetails(selectedPlanet);
  const step2 = getStepDetails(step1.starLord);
  const step3 = getStepDetails(step1.subLord);
  const step4 = getStepDetails(step3.starLord);

  const steps = [
    { title: "Step 1: Planet Itself", data: step1, desc: "The source planet initiating the query." },
    { title: "Step 2: Star Lord", data: step2, desc: "Indicates the nature, potential, and strength of the promise." },
    { title: "Step 3: Sub Lord", data: step3, desc: "Determines the final manifestation (Yes/No outcome) of the event." },
    { title: "Step 4: Sub Lord's Star Lord", data: step4, desc: "Validates the environment and final feedback of the outcome." }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">

      {/* Left Sidebar - Planet Select */}
      <div className="w-full md:w-56 bg-slate-50 border-r border-slate-100 p-4 shrink-0">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Select Planet</h3>
        <div className="grid grid-cols-3 md:grid-cols-1 gap-2">
          {VIMSHOTTARI_LORDS.map((planet) => {
            const isSelected = selectedPlanet === planet;
            return (
              <button
                key={`select-${planet}`}
                onClick={() => setSelectedPlanet(planet)}
                className={`py-2 px-3 text-xs md:text-sm font-semibold rounded-xl text-left transition-all ${isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
              >
                {planet}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Content - Tabular Analysis */}
      <div className="flex-1 p-6 space-y-6 overflow-hidden">
        <div className="flex justify-between items-start gap-4 flex-wrap">
          <div>
            <h3 className="font-serif font-black text-xl text-slate-800">4-Step Significator Analysis</h3>
            <p className="text-xs text-slate-500 mt-1">
              Tabular structural breakdown for planet <strong className="text-amber-600">{selectedPlanet}</strong>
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

        {/* Table Container */}
        <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-black uppercase tracking-wider">
                <th className="p-4">Step Level</th>
                <th className="p-4">Planet</th>
                <th className="p-4 whitespace-nowrap">Occupies House</th>
                <th className="p-4 whitespace-nowrap">Rules Houses</th>
                <th className="p-4 whitespace-nowrap">Star / Sub Lord</th>
                <th className="p-4 whitespace-nowrap">Sign Lord & Longitude</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
              {steps.map((step, idx) => (
                <tr key={`step-row-${idx}`} className="hover:bg-slate-50/40 transition-colors">
                  <td className="p-4 font-serif font-black text-sm text-slate-800">
                    {step.title}
                    <span className="block text-[9px] font-medium text-slate-400 mt-0.5 tracking-wide max-w-xs leading-tight">
                      {step.desc}
                    </span>
                  </td>
                  <td className="p-4 font-black text-sm text-amber-600">{step.data.name}</td>
                  <td className="p-4 font-extrabold text-sm">House {step.data.occupied}</td>
                  <td className="p-4 font-bold">
                    {step.data.ruled.length > 0 ? `Houses ${step.data.ruled.join(', ')}` : "None"}
                  </td>
                  <td className="p-4 font-bold text-[11px] leading-relaxed whitespace-nowrap">
                    <span className="text-slate-400 font-extrabold text-[9px] uppercase tracking-wider block mb-0.5">Nakshatra Lords</span>
                    Star: <span className="text-slate-800">{step.data.starLord}</span>
                    <br />
                    Sub: <span className="text-slate-800">{step.data.subLord}</span>
                  </td>
                  <td className="p-4 font-bold whitespace-nowrap">
                    <span className="text-slate-400 font-extrabold text-[9px] uppercase tracking-wider block mb-0.5">Zodiac Info</span>
                    {step.data.signLord} <span className="font-mono">({typeof step.data.lon === 'number' ? step.data.lon.toFixed(2) : '0.00'}°)</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Guide/Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowHelpModal(false)}>
          <div
            className="bg-white border-2 border-emerald-600 rounded-2xl p-6 max-w-2xl w-full shadow-2xl relative max-h-[85vh] overflow-y-auto text-left"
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
                <h3 className="font-serif font-bold text-xl text-slate-800 leading-none">4-Step Analysis Guide</h3>
                <p className="text-xs text-slate-500 mt-1.5 font-sans">Learn how 4-step significators evaluate astrological promise and outcome</p>
              </div>
            </div>

            <div className="space-y-6 text-sm text-slate-600 leading-relaxed font-sans font-medium">

              {/* Section 1 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  Overview
                </h4>
                <p>
                  In KP Astrology, the <strong>4-Step Significator Analysis</strong> provides a layered structure to test whether an event is promised, how strong it is, and whether it will ultimately manifest. It tracks the selected planet down to its Star Lord, Sub-Lord, and the Star Lord of that Sub-Lord.
                </p>
              </div>

              {/* Section 2 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  The Four Steps
                </h4>
                <ul className="list-decimal pl-5 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-slate-700 text-xs">
                  <li>
                    <strong>Step 1: Planet Itself (The Initiator):</strong> The source planet initiating the query or life matter. It signifies its physical occupied house and ruled houses.
                  </li>
                  <li>
                    <strong>Step 2: Star Lord (The Potential):</strong> Nakshatra Lord of the source planet. In KP, a planet yields results based on its Star Lord. This indicates the primary nature and strength of the event's promise.
                  </li>
                  <li>
                    <strong>Step 3: Sub-Lord (The Verdict):</strong> Nakshatra Sub-Lord of the source planet. The Sub-Lord has the final say (Yes or No) on whether the promised event will materialize or fail.
                  </li>
                  <li>
                    <strong>Step 4: Sub-Lord's Star Lord (The Environment):</strong> Nakshatra Lord of the Sub-Lord. This defines the supporting background environment and provides final feedback on the outcome.
                  </li>
                </ul>
              </div>

              {/* Section 3 */}
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-emerald-500 rounded-full inline-block"></span>
                  Analyzing the Table
                </h4>
                <p>
                  Each row details the planet active at that step, its occupied house, the houses it rules, its specific star/sub lord, and its zodiac sign and coordinate longitude. Use this structured table to track exactly where positive potential (e.g. houses 2, 7, 11 for marriage) or negative resistance (e.g. houses 1, 6, 10) occurs.
                </p>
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