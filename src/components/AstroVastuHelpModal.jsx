import React, { useState } from 'react';
import {
  X, Compass, BookOpen, Layers, Shield, Wrench, Sparkles,
  Check, AlertTriangle, Info, HelpCircle, Home, Flame, Droplets, Wind,
  ChevronRight, ArrowRight
} from 'lucide-react';
import { VASTU_ZONES_16, VASTU_ENTRANCES_32 } from '../utils/astroVastuEngine.js';

export default function AstroVastuHelpModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('walkthrough'); // 'walkthrough', 'zones', 'entrances', 'remedies'
  const [filterDirection, setFilterDirection] = useState('ALL'); // 'ALL', 'N', 'E', 'S', 'W'

  if (!isOpen) return null;

  const filteredEntrances = filterDirection === 'ALL'
    ? VASTU_ENTRANCES_32
    : VASTU_ENTRANCES_32.filter(e => e.id.startsWith(filterDirection));

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 z-[200] flex items-center justify-center p-3 md:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#fcfaf4] border-2 border-amber-300 rounded-3xl max-w-4xl w-full shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden text-slate-800"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-white px-5 py-4 border-b border-amber-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-800">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold font-serif text-amber-950 flex items-center gap-2">
                Astro-Vastu Studio Handbook & Guide
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Vedic Spatial Kundli, 16 MahaVastu Zones, 32 Entrances & Zero-Demolition Cures
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-amber-100 text-slate-400 hover:text-slate-800 transition"
            title="Close Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-amber-50/60 px-5 pt-3 border-b border-amber-200/60 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-2 text-xs font-semibold">
            {[
              { id: 'walkthrough', label: '1. How to Use Studio', icon: Compass },
              { id: 'zones', label: '2. The 16 Vastu Zones', icon: Layers },
              { id: 'entrances', label: '3. 32 Entrances (Padavinyas)', icon: Home },
              { id: 'remedies', label: '4. Zero-Demolition Science', icon: Wrench }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl whitespace-nowrap transition-all shadow-xs ${
                    isActive
                      ? 'bg-amber-700 text-white font-bold shadow-md shadow-amber-700/20'
                      : 'bg-white text-slate-600 border border-amber-200/80 hover:bg-amber-100/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-6 text-xs md:text-sm text-slate-700 leading-relaxed">
          {/* ======================================================== */}
          {/* TAB 1: HOW TO USE THE STUDIO                            */}
          {/* ======================================================== */}
          {activeTab === 'walkthrough' && (
            <div className="space-y-6">
              {/* Introduction Card */}
              <div className="bg-white p-4 md:p-5 rounded-2xl border border-amber-200 shadow-xs">
                <h3 className="font-serif font-bold text-base md:text-lg text-amber-950 flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  What is Astro-Vastu?
                </h3>
                <p className="text-slate-600">
                  Classical Vastu Shastra provides general directional guidelines for living spaces. However, <strong>Astro-Vastu</strong> maps your personal Vedic Horoscope (Kundli Bhavas, KP Cuspal Sub-Lords, and Lal Kitab planetary placements) directly onto the <strong>360° layout of your residence</strong>. A zone that is neutral for someone else might be your most sensitive wealth or health trigger based on your active Dasa and Cuspal Sub-Lords.
                </p>
              </div>

              {/* Step-by-Step Instructions */}
              <div className="space-y-4">
                <h4 className="font-serif font-bold text-slate-900 text-sm md:text-base border-b border-amber-200 pb-1.5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold">1</span>
                  Calibrate Plot Rotation (True North vs Magnetic North)
                </h4>
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <p>
                    Almost no building faces exactly 0° True North. Stand at the center of your house (*Brahmasthan*) with a smartphone compass app:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600">
                    <li>Note the exact degrees your main front wall or building axis is tilted towards the East or West.</li>
                    <li>Adjust the <strong>Plot Rotation / Magnetic Declination Offset</strong> slider between -45° (tilted West) and +45° (tilted East).</li>
                    <li>The 360° mandala and KP cusp lines will automatically rotate to match your real-world building orientation.</li>
                  </ul>
                </div>

                <h4 className="font-serif font-bold text-slate-900 text-sm md:text-base border-b border-amber-200 pb-1.5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                  Configure Your Residence Rooms & Main Entrance
                </h4>
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <p>
                    Under <strong>Your Residence Room Configuration</strong>, select where each key facility is located:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70">
                      <strong>🍳 Kitchen Zone:</strong> Best in SE (Agneya); harmful in N, NE, or SW.
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70">
                      <strong>🚽 Toilet Zone:</strong> Best in SSW or WNW (Visarjan); strictly prohibited in NE, N, or SW.
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70">
                      <strong>🛕 Mandir / Altar:</strong> Best in NE (Ishanya) or East; never in disposal zones (SSW/WNW).
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70">
                      <strong>🛏️ Master Bed:</strong> Best in SW (Stability); avoid SE (anger) or SSW/WNW (fatigue/grief).
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70 sm:col-span-2">
                      <strong>🚪 Main Entrance:</strong> Select the exact 32-pada entrance (e.g. N3, N4, E3, E4, W3, W4, S3, S4).
                    </div>
                  </div>
                  <p className="text-emerald-800 font-medium text-xs pt-1 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <strong>Auto-Saved Per Profile:</strong> Any room selection and plot rotation is automatically preserved for the selected profile and will never revert to default mode when you switch profiles or reload.
                  </p>
                </div>

                <h4 className="font-serif font-bold text-slate-900 text-sm md:text-base border-b border-amber-200 pb-1.5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold">3</span>
                  Auditing with the 5 Specialized Tabs
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                    <strong className="text-amber-900 block mb-1">🧭 16-Zone Chakra & Auditor:</strong>
                    Inspect each sector on the interactive dial to see elemental balance, mapped planets, and afflictions.
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                    <strong className="text-amber-900 block mb-1">📐 KP Cuspal Matrix:</strong>
                    Maps Placidus 1st to 12th house cusps and their KP Sub-Lords to identify vulnerable life areas.
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                    <strong className="text-amber-900 block mb-1">📖 Lal Kitab Makaan Kundli:</strong>
                    Reveals which architectural elements (doors, wells, hearth, stairs) govern specific planetary energies.
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                    <strong className="text-amber-900 block mb-1">🔧 Zero-Demolition Upayas:</strong>
                    Prescribes specific metal strips (copper, brass, stainless steel) and color therapies without demolition.
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 md:col-span-2">
                    <strong className="text-amber-900 block mb-1">✨ AI Spatial Consultant:</strong>
                    Synthesizes your horoscope and residential layout to produce a comprehensive, personalized Astro-Vastu blueprint via Gemini AI.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: THE 16 VASTU ZONES                               */}
          {/* ======================================================== */}
          {activeTab === 'zones' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-amber-200 text-xs">
                <p className="text-slate-700">
                  MahaVastu divides the 360° circle into <strong>16 zones of exactly 22.5° each</strong>, categorized by the <strong>5 Pancha Tattvas</strong> (Water, Air/Wood, Fire, Earth, and Space).
                </p>
                <div className="flex flex-wrap gap-2 mt-3 text-[11px] font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200">💧 Water (Jal): N, NNE, NE</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">🌿 Air / Wood (Vayu): ENE, E, ESE</span>
                  <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-900 border border-red-200">🔥 Fire (Agni): SE, SSE, S</span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">⛰️ Earth (Prithvi): SSW, SW</span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-300">🌌 Space (Akasha): WSW, W, WNW, NW, NNW</span>
                </div>
              </div>

              {/* Table of 16 Zones */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-amber-100/70 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-2.5">Zone & Degrees</th>
                      <th className="p-2.5">Element & Ruler</th>
                      <th className="p-2.5">Life Domain Governed</th>
                      <th className="p-2.5">Auspicious Uses</th>
                      <th className="p-2.5">Avoid / Clashing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {VASTU_ZONES_16.map(z => (
                      <tr key={z.id} className="hover:bg-amber-50/40">
                        <td className="p-2.5 font-bold text-slate-900 whitespace-nowrap">
                          <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style={{ backgroundColor: z.elementColor }}></span>
                          {z.id} ({z.name})
                          <div className="text-[10px] text-slate-500 font-normal">{z.start}° – {z.end}°</div>
                        </td>
                        <td className="p-2.5 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{z.element}</div>
                          <div className="text-[10px] text-amber-800">{z.vedicLord}</div>
                        </td>
                        <td className="p-2.5 text-slate-600 max-w-[200px]">
                          {z.governs}
                        </td>
                        <td className="p-2.5 text-emerald-800 font-medium">
                          {z.idealRooms.slice(0, 2).join(', ')}
                        </td>
                        <td className="p-2.5 text-rose-700">
                          {z.prohibitedRooms.slice(0, 2).join(', ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: 32 ENTRANCES (PADAVINYAS)                        */}
          {/* ======================================================== */}
          {activeTab === 'entrances' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-amber-200 text-xs space-y-2">
                <h4 className="font-serif font-bold text-sm text-amber-950">
                  The 32 Entrances / 8 Divisions Per Cardinal Direction
                </h4>
                <p className="text-slate-600">
                  The outer perimeter of any living space has 32 energy portals ($360^\circ \div 32 = 11.25^\circ$ each), with 8 padas allocated to each quadrant:
                </p>
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200/80">
                  <strong className="text-amber-900 block mb-1">🌟 The "Golden 8" Most Auspicious Entrances:</strong>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold text-emerald-800">
                    <div>• North: <strong>N3 & N4</strong></div>
                    <div>• East: <strong>E3 & E4</strong></div>
                    <div>• South: <strong>S3 & S4</strong></div>
                    <div>• West: <strong>W3 & W4</strong></div>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Doors in these 8 padas bring immense financial growth, public honor, domestic happiness, and victory.
                  </span>
                </div>
              </div>

              {/* Direction Filter Buttons */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Filter Quadrant:</span>
                {['ALL', 'N', 'E', 'S', 'W'].map(dir => (
                  <button
                    key={dir}
                    onClick={() => setFilterDirection(dir)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      filterDirection === dir
                        ? 'bg-amber-700 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-amber-50'
                    }`}
                  >
                    {dir === 'ALL' ? 'All 32' : `${dir} (1–8)`}
                  </button>
                ))}
              </div>

              {/* 32 Entrances Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-amber-100/70 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-2.5">Pada ID</th>
                      <th className="p-2.5">Deity Name</th>
                      <th className="p-2.5">Degree Span</th>
                      <th className="p-2.5">Quality</th>
                      <th className="p-2.5">Life Effect</th>
                      <th className="p-2.5">Zero-Demolition Remedy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEntrances.map(ent => (
                      <tr key={ent.id} className="hover:bg-amber-50/40">
                        <td className="p-2.5 font-bold text-slate-900 whitespace-nowrap">
                          {ent.id}
                        </td>
                        <td className="p-2.5 font-semibold text-slate-800 whitespace-nowrap">
                          {ent.name}
                        </td>
                        <td className="p-2.5 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                          {ent.start}° – {ent.end}°
                        </td>
                        <td className="p-2.5 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            ent.quality === 'Highly Auspicious' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                            ent.quality === 'Auspicious' ? 'bg-teal-100 text-teal-800 border border-teal-200' :
                            ent.quality === 'Moderate' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                            'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}>
                            {ent.quality}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-600 max-w-[220px]">
                          {ent.effect}
                        </td>
                        <td className="p-2.5 text-amber-900 font-medium">
                          {ent.remedy}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: ZERO-DEMOLITION SCIENCE                           */}
          {/* ======================================================== */}
          {activeTab === 'remedies' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-amber-200 text-xs space-y-2">
                <h4 className="font-serif font-bold text-sm text-amber-950 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-700" />
                  Why Demolition is Never Required
                </h4>
                <p className="text-slate-600">
                  Energy flows in living structures follow the laws of electromagnetism and elemental resonance. When an anti-element sits in a zone (such as a Fire kitchen in a Water zone, or a Toilet in North-East), it distorts the frequency of that sector. Instead of tearing down walls, <strong>MahaVastu uses metal strips and elemental colors to insulate, block, or transmute the subtle electromagnetic fields.</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                    🔩 Metal Strip Boundary Technique
                  </h5>
                  <p className="text-slate-600">
                    A 3mm to 4mm strip of specific metal embedded flush into the floor acts as an elemental partition wall, preventing conflicting energy from polluting the rest of the house:
                  </p>
                  <ul className="space-y-1.5 text-slate-700">
                    <li>• <strong>Stainless Steel / Aluminium:</strong> For Water & Space zones (N, NNE, NE, WNW, NW).</li>
                    <li>• <strong>Copper:</strong> For Fire zones (SE, SSE, S).</li>
                    <li>• <strong>Brass:</strong> For Earth zones (SW, SSW).</li>
                    <li>• <strong>Lead:</strong> For deep grounding of heavy South-West toilet afflictions.</li>
                  </ul>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                    🎨 Color & Stone Therapy
                  </h5>
                  <p className="text-slate-600">
                    Colors resonate with the specific frequencies of the Pancha Tattvas:
                  </p>
                  <ul className="space-y-1.5 text-slate-700">
                    <li>• <strong>Baroda Green Marble:</strong> Placed under a gas burner in a North/NE kitchen to introduce Wood (which acts as a bridge between Water and Fire).</li>
                    <li>• <strong>Jaisalmer Yellow Stone:</strong> Placed under stove in South-West to convert fire into grounding earth.</li>
                    <li>• <strong>Sea Salt in Ceramic Bowl:</strong> Absorbs negative astral static in toilets.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-white px-5 py-3 border-t border-amber-200/80 flex items-center justify-between shrink-0 text-xs">
          <span className="text-slate-500">
            Astro-Vastu Studio • Classical Vedic Architecture & KP Cuspal Synthesis
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold transition shadow-xs"
          >
            Got it, return to Studio
          </button>
        </div>
      </div>
    </div>
  );
}
