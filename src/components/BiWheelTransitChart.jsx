import React, { useState } from 'react';
import { AstroEngine } from '../utils/ephemerisEngine';
import { Compass, Sparkles, ShieldAlert, Activity } from 'lucide-react';

const RASHI_NAMES = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 
  'Leo', 'Virgo', 'Libra', 'Scorpio', 
  'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

export default function BiWheelTransitChart({ 
  natalPlanets = [], 
  transitPlanets = [], 
  lagnaIndex = 0, 
  onSelectSymbol 
}) {
  const [hoveredPlanet, setHoveredPlanet] = useState(null);

  // Helper to compute angle in degrees for a planet based on its fullDegree relative to Lagna
  // Lagna is placed at 180 degrees (left side or top)
  const getAngle = (fullDegree) => {
    const lagnaBaseDeg = lagnaIndex * 30;
    let relDeg = (fullDegree - lagnaBaseDeg + 360) % 360;
    // 0 deg house 1 starts at 180 deg in SVG polar coordinate system (counter-clockwise)
    return (180 - relDeg) * (Math.PI / 180);
  };

  const center = 200;
  const innerRadius = 90;
  const natalRadius = 125;
  const outerRadius = 165;

  // Detect Conjunctions & Vedhas between Transits and Natal
  const transitAspects = [];
  transitPlanets.forEach(tp => {
    natalPlanets.forEach(np => {
      let diff = Math.abs(tp.fullDegree - np.fullDegree) % 360;
      if (diff > 180) diff = 360 - diff;

      let aspectType = null;
      if (diff <= 5) aspectType = 'Conjunction (Exact)';
      else if (diff >= 175 && diff <= 185) aspectType = 'Opposition (180°)';
      else if (diff >= 115 && diff <= 125) aspectType = 'Trine (120°)';
      else if (diff >= 85 && diff <= 95) aspectType = 'Square (90°)';

      // Special Vedic Drishti rules
      if (!aspectType) {
        const houseDiff = ((tp.rasiIndex - np.rasiIndex + 12) % 12) + 1;
        if (tp.planet === 'Mars' && (houseDiff === 4 || houseDiff === 8)) aspectType = 'Mars Special Aspect';
        else if (tp.planet === 'Jupiter' && (houseDiff === 5 || houseDiff === 9)) aspectType = 'Jupiter Special Aspect';
        else if (tp.planet === 'Saturn' && (houseDiff === 3 || houseDiff === 10)) aspectType = 'Saturn Special Aspect';
      }

      if (aspectType) {
        transitAspects.push({
          transitPlanet: tp.planet,
          natalPlanet: np.planet,
          aspectType,
          orb: diff.toFixed(1),
          tDeg: tp.fullDegree,
          nDeg: np.fullDegree,
          tRasi: tp.rasiIndex,
          nRasi: np.rasiIndex
        });
      }
    });
  });

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Visual Bi-Wheel SVG Container */}
      <div className="relative w-[340px] h-[340px] xl:w-[380px] xl:h-[380px] bg-[#fdfde8] border-2 border-amber-800 rounded-full shadow-2xl p-2 flex items-center justify-center overflow-hidden">
        
        <svg viewBox="0 0 400 400" className="w-full h-full">
          {/* Outer Ring Background (Transits) */}
          <circle cx={center} cy={center} r={outerRadius} fill="none" stroke="#d97706" strokeWidth="36" className="opacity-15" />
          <circle cx={center} cy={center} r={outerRadius + 18} fill="none" stroke="#92400e" strokeWidth="2" />
          <circle cx={center} cy={center} r={outerRadius - 18} fill="none" stroke="#92400e" strokeWidth="1.5" />

          {/* Inner Ring Background (Natal) */}
          <circle cx={center} cy={center} r={natalRadius} fill="none" stroke="#059669" strokeWidth="32" className="opacity-15" />
          <circle cx={center} cy={center} r={natalRadius - 16} fill="none" stroke="#047857" strokeWidth="1.5" />

          {/* Center Hub */}
          <circle cx={center} cy={center} r={innerRadius - 10} fill="#fffbeb" stroke="#92400e" strokeWidth="2" />

          {/* 12 House Dividing Rays */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const rasiIdx = (lagnaIndex + idx) % 12;
            const angle = (180 - idx * 30) * (Math.PI / 180);
            const x1 = center + (innerRadius - 10) * Math.cos(angle);
            const y1 = center + (innerRadius - 10) * Math.sin(angle);
            const x2 = center + (outerRadius + 18) * Math.cos(angle);
            const y2 = center + (outerRadius + 18) * Math.sin(angle);

            // House number label position
            const midAngle = (180 - (idx + 0.5) * 30) * (Math.PI / 180);
            const hx = center + (innerRadius + 8) * Math.cos(midAngle);
            const hy = center + (innerRadius + 8) * Math.sin(midAngle);

            return (
              <g key={`ray-${idx}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#92400e" strokeWidth="1" strokeDasharray="3,3" opacity="0.5" />
                <text x={hx} y={hy} textAnchor="middle" dominantBaseline="middle" className="text-[10px] font-black fill-amber-900 select-none">
                  H{idx + 1}
                </text>
              </g>
            );
          })}

          {/* Ascendant Marker */}
          <g>
            <line x1={center - (outerRadius + 22)} y1={center} x2={center - innerRadius} y2={center} stroke="#059669" strokeWidth="3" />
            <text x={center - (outerRadius + 28)} y={center} textAnchor="end" dominantBaseline="middle" className="text-[10px] font-black fill-emerald-800 uppercase">
              ASC
            </text>
          </g>

          {/* Aspect Lines between Hovered/Conjunction Planets */}
          {transitAspects.map((asp, i) => {
            const isHighlighted = !hoveredPlanet || hoveredPlanet === asp.transitPlanet || hoveredPlanet === asp.natalPlanet;
            if (!isHighlighted) return null;

            const tAngle = getAngle(asp.tDeg);
            const nAngle = getAngle(asp.nDeg);

            const tx = center + outerRadius * Math.cos(tAngle);
            const ty = center + outerRadius * Math.sin(tAngle);
            const nx = center + natalRadius * Math.cos(nAngle);
            const ny = center + natalRadius * Math.sin(nAngle);

            const isExact = asp.orb <= 3;

            return (
              <line
                key={`asp-line-${i}`}
                x1={tx}
                y1={ty}
                x2={nx}
                y2={ny}
                stroke={isExact ? '#dc2626' : '#d97706'}
                strokeWidth={isExact ? '2.5' : '1.5'}
                strokeDasharray={isExact ? 'none' : '4,3'}
                className="opacity-80 transition-all"
              />
            );
          })}

          {/* Inner Wheel: Natal Planets */}
          {natalPlanets.map((np) => {
            const angle = getAngle(np.fullDegree);
            const x = center + natalRadius * Math.cos(angle);
            const y = center + natalRadius * Math.sin(angle);
            const isHovered = hoveredPlanet === np.planet;

            return (
              <g
                key={`nat-${np.planet}`}
                className="cursor-pointer transition-transform duration-200 hover:scale-125"
                onMouseEnter={() => setHoveredPlanet(np.planet)}
                onMouseLeave={() => setHoveredPlanet(null)}
                onClick={() => onSelectSymbol && onSelectSymbol({
                  title: `Natal ${np.planet}`,
                  subtitle: `${RASHI_NAMES[np.rasiIndex]} • ${(np.fullDegree % 30).toFixed(1)}°`,
                  text: `Natal placement of ${np.planet} in House ${((np.rasiIndex - lagnaIndex + 12) % 12) + 1}.`
                })}
              >
                <circle cx={x} cy={y} r="11" fill={isHovered ? '#047857' : '#ffffff'} stroke="#059669" strokeWidth="2" />
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={`text-[9px] font-black ${isHovered ? 'fill-white' : 'fill-emerald-800'} select-none`}
                >
                  {AstroEngine.PLANET_SHORTS[np.planet] || np.planet.substring(0, 2)}
                </text>
              </g>
            );
          })}

          {/* Outer Wheel: Transiting Planets */}
          {transitPlanets.map((tp) => {
            const angle = getAngle(tp.fullDegree);
            const x = center + outerRadius * Math.cos(angle);
            const y = center + outerRadius * Math.sin(angle);
            const isHovered = hoveredPlanet === tp.planet;

            return (
              <g
                key={`tr-${tp.planet}`}
                className="cursor-pointer transition-transform duration-200 hover:scale-125"
                onMouseEnter={() => setHoveredPlanet(tp.planet)}
                onMouseLeave={() => setHoveredPlanet(null)}
                onClick={() => onSelectSymbol && onSelectSymbol({
                  title: `Transiting ${tp.planet}`,
                  subtitle: `${RASHI_NAMES[tp.rasiIndex]} • ${(tp.fullDegree % 30).toFixed(1)}°`,
                  text: `Current transiting placement of ${tp.planet} in House ${((tp.rasiIndex - lagnaIndex + 12) % 12) + 1}.`
                })}
              >
                <circle cx={x} cy={y} r="12" fill={isHovered ? '#b45309' : '#fffbeb'} stroke="#d97706" strokeWidth="2.5" />
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={`text-[9px] font-black ${isHovered ? 'fill-white' : 'fill-amber-950'} select-none`}
                >
                  {AstroEngine.PLANET_SHORTS[tp.planet] || tp.planet.substring(0, 2)}
                </text>
              </g>
            );
          })}

          {/* Center Label */}
          <text x={center} y={center - 10} textAnchor="middle" className="text-[11px] font-extrabold fill-amber-950 font-serif">
            GOCHARA
          </text>
          <text x={center} y={center + 8} textAnchor="middle" className="text-[8px] font-bold fill-slate-500 uppercase tracking-widest">
            Bi-Wheel
          </text>
        </svg>
      </div>

      {/* Legend & Active Aspect/Vedha Highlights */}
      <div className="w-full bg-white border border-amber-200/80 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-amber-100 pb-2">
          <span className="text-[10px] font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-amber-600" />
            Active Gochara Conjunctions & Vedhas
          </span>
          <span className="text-[9px] text-slate-500 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            {transitAspects.length} Alignment{transitAspects.length === 1 ? '' : 's'}
          </span>
        </div>

        {transitAspects.length > 0 ? (
          <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs">
            {transitAspects.map((asp, idx) => (
              <div 
                key={idx}
                onMouseEnter={() => setHoveredPlanet(asp.transitPlanet)}
                onMouseLeave={() => setHoveredPlanet(null)}
                className={`p-2 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                  asp.orb <= 3 
                    ? 'bg-amber-50/90 border-amber-300 text-amber-950 font-bold' 
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-200 text-amber-900 border border-amber-300">
                    Tr {AstroEngine.PLANET_SHORTS[asp.transitPlanet]}
                  </span>
                  <span className="text-slate-400">➔</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">
                    Nat {AstroEngine.PLANET_SHORTS[asp.natalPlanet]}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-extrabold text-amber-900">{asp.aspectType}</div>
                  <div className="text-[9px] text-slate-500 font-medium">Orb: {asp.orb}°</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-xs text-slate-400 py-2 italic font-serif">
            No major tight conjunctions or Vedha aspects currently active.
          </div>
        )}
      </div>
    </div>
  );
}
