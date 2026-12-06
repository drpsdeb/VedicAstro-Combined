import React from 'react';
import { getHouseSignificators } from '../utils/kpEngine.js';

// Simple badges for planets/lords to improve visual scanning
const PlanetBadge = ({ name, isStrong, isDecider }) => {
  const badgeColors = {
    Sun: 'bg-red-50 text-red-700 border-red-200',
    Moon: 'bg-slate-100 text-slate-700 border-slate-200',
    Mars: 'bg-rose-50 text-rose-700 border-rose-200',
    Mercury: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Jupiter: 'bg-amber-50 text-amber-700 border-amber-200',
    Venus: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    Saturn: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Rahu: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    Ketu: 'bg-stone-100 text-stone-700 border-stone-200'
  };

  const style = badgeColors[name] || 'bg-gray-50 text-gray-700 border-gray-200';
  let decoration = "";
  if (isStrong) {
    decoration = " ★";
  } else if (isDecider) {
    decoration = " 🎯";
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-md border shadow-sm ${style}`}
      title={isStrong ? "Strong Significator (Star-Level)" : (isDecider ? "Deciding Cusp Sub-Lord" : "Significator")}
    >
      {name}
      {decoration}
    </span>
  );
};

export default function KPSignificators({ cusps, planets }) {
  const significatorsMap = getHouseSignificators(cusps, planets);

  return (
    <div className="w-full space-y-6">

      {/* Legend Panel */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap gap-4 text-xs items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700">KP Signification Rules Legend:</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <span className="flex items-center gap-1"><PlanetBadge name="Sun" isDecider={true} /> <span>Cusp Sub-Lord (🎯 Cusp Decider)</span></span>
          <span className="flex items-center gap-1"><PlanetBadge name="Mars" isStrong={true} /> <span>Star-Level (★ Strong Planet in Star)</span></span>
          <span className="flex items-center gap-1"><PlanetBadge name="Moon" /> <span>Direct Level (Occupant / Lord)</span></span>
        </div>
      </div>

      {/* Significators Table Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-black uppercase tracking-wider">
              <th className="p-4">House</th>
              <th className="p-4 whitespace-nowrap">Cusp Longitude</th>
              <th className="p-4 whitespace-nowrap">Sign Lord</th>
              <th className="p-4 whitespace-nowrap">Cusp Sub-Lord</th>
              <th className="p-4">A. Cusp Sub-Lord</th>
              <th className="p-4">B. Sub-Lord Star</th>
              <th className="p-4">C. Occupants</th>
              <th className="p-4">D. House Lord Star</th>
              <th className="p-4 min-w-[200px]">All Significators</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {Object.values(significatorsMap).map((sig) => {
              const h = sig.house;
              return (
                <tr key={`house-row-${h}`} className="hover:bg-slate-50/40 transition-colors">
                  <td className="p-4 font-serif font-black text-sm text-slate-800">House {h}</td>
                  <td className="p-4 font-semibold font-mono">{sig.cuspLongitude.toFixed(2)}°</td>
                  <td className="p-4 font-semibold">{sig.houseLord}</td>
                  <td className="p-4 font-semibold">{sig.cuspSubLord}</td>

                  {/* Level A */}
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {sig.levels.a.map(p => (
                        <PlanetBadge key={`h${h}-A-${p}`} name={p} isDecider={true} />
                      ))}
                    </div>
                  </td>

                  {/* Level B */}
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {sig.levels.b.length > 0 ? (
                        sig.levels.b.map(p => (
                          <PlanetBadge key={`h${h}-B-${p}`} name={p} isStrong={true} />
                        ))
                      ) : (
                        <span className="text-slate-300 italic font-mono">-</span>
                      )}
                    </div>
                  </td>

                  {/* Level C */}
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {sig.levels.c.length > 0 ? (
                        sig.levels.c.map(p => (
                          <PlanetBadge key={`h${h}-C-${p}`} name={p} />
                        ))
                      ) : (
                        <span className="text-slate-300 italic font-mono">-</span>
                      )}
                    </div>
                  </td>

                  {/* Level D */}
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {sig.levels.d.length > 0 ? (
                        sig.levels.d.map(p => (
                          <PlanetBadge key={`h${h}-D-${p}`} name={p} isStrong={true} />
                        ))
                      ) : (
                        <span className="text-slate-300 italic font-mono">-</span>
                      )}
                    </div>
                  </td>

                  {/* Consolidated Significators */}
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {sig.allSignificators.length > 0 ? (
                        sig.allSignificators.map(p => {
                          const isStrong = sig.levels.b.includes(p) || sig.levels.d.includes(p);
                          const isDecider = sig.levels.a.includes(p);
                          return (
                            <PlanetBadge key={`h${h}-all-${p}`} name={p} isStrong={isStrong} isDecider={isDecider} />
                          );
                        })
                      ) : (
                        <span className="text-slate-400 text-xs italic">None</span>
                      )}
                    </div>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}