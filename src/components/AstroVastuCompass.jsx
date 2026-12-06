import React, { useMemo } from 'react';
import { VASTU_ZONES_16, VASTU_ENTRANCES_32, getZoneForDegree, normDeg } from '../utils/astroVastuEngine.js';

// SVG Helper: Generates sector arc wedge path
function getSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  // 0 deg = North (top = -90 deg in standard cartesian)
  const toRad = (deg) => ((deg - 90) * Math.PI) / 180;
  
  const radStart = toRad(startDeg);
  const radEnd = toRad(endDeg);

  const x1 = cx + rOuter * Math.cos(radStart);
  const y1 = cy + rOuter * Math.sin(radStart);
  const x2 = cx + rOuter * Math.cos(radEnd);
  const y2 = cy + rOuter * Math.sin(radEnd);

  const x3 = cx + rInner * Math.cos(radEnd);
  const y3 = cy + rInner * Math.sin(radEnd);
  const x4 = cx + rInner * Math.cos(radStart);
  const y4 = cy + rInner * Math.sin(radStart);

  let diff = endDeg - startDeg;
  if (diff < 0) diff += 360;
  const largeArc = diff > 180 ? 1 : 0;

  if (rInner === 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }

  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${largeArc} 0 ${x4} ${y4} Z`;
}

// Convert angle to cartesian coordinates
function polarToCartesian(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

export default function AstroVastuCompass({
  zones = VASTU_ZONES_16,
  planets = [],
  cusps = [],
  selectedZoneId = null,
  onSelectZone = () => {},
  northOffset = 0,
  userLayout = {},
  size = 540
}) {
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size * 0.44;
  const rMiddle = size * 0.35;
  const rInner = size * 0.22;
  const rBrahma = size * 0.11;

  // Group planets by zone
  const planetsByZone = useMemo(() => {
    const map = {};
    zones.forEach(z => { map[z.id] = []; });
    planets.forEach(p => {
      if (map[p.zoneId]) map[p.zoneId].push(p);
    });
    return map;
  }, [zones, planets]);

  // Group cusps by zone
  const cuspsByZone = useMemo(() => {
    const map = {};
    zones.forEach(z => { map[z.id] = []; });
    cusps.forEach(c => {
      if (map[c.zoneId]) map[c.zoneId].push(c);
    });
    return map;
  }, [zones, cusps]);

  // Layout markers
  const layoutPins = useMemo(() => {
    const pins = [];
    if (userLayout.kitchenZone) {
      pins.push({ zoneId: userLayout.kitchenZone, icon: '🍳', label: 'Kitchen' });
    }
    if (userLayout.toiletZone) {
      pins.push({ zoneId: userLayout.toiletZone, icon: '🚽', label: 'Toilet' });
    }
    if (userLayout.mandirZone) {
      pins.push({ zoneId: userLayout.mandirZone, icon: '🛕', label: 'Mandir' });
    }
    if (userLayout.masterBedZone) {
      pins.push({ zoneId: userLayout.masterBedZone, icon: '🛏️', label: 'Master Bed' });
    }
    if (userLayout.entranceZone) {
      const ent = VASTU_ENTRANCES_32.find(e => e.id === userLayout.entranceZone);
      let targetZoneId = userLayout.entranceZone;
      if (ent) {
        const midEntDeg = (ent.start + (ent.end < ent.start ? ent.end + 360 : ent.end)) / 2;
        const matched = getZoneForDegree(normDeg(midEntDeg), 0);
        targetZoneId = matched?.id || 'N';
      }
      pins.push({ zoneId: targetZoneId, icon: '🚪', label: `Entrance (${userLayout.entranceZone})` });
    }
    return pins;
  }, [userLayout]);

  return (
    <div className="relative flex flex-col items-center select-none">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[540px] h-auto drop-shadow-2xl transition-transform duration-300"
      >
        <defs>
          {/* Subtle radial background glow */}
          <radialGradient id="brahmaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#fef9c3" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#fef9c3" stopOpacity="0.05" />
          </radialGradient>

          {/* Active zone highlight filter */}
          <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Background Dial - Light Vedic Parchment Theme */}
        <circle
          cx={cx}
          cy={cy}
          r={rOuter + 14}
          fill="#ffffff"
          stroke="#e2e8f0"
          strokeWidth="2"
        />
        <circle
          cx={cx}
          cy={cy}
          r={rOuter + 8}
          fill="#fbfbfa"
          stroke="#cbd5e1"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {/* Outer Degree Ring ticks */}
        {Array.from({ length: 32 }).map((_, i) => {
          const deg = i * 11.25 + northOffset;
          const p1 = polarToCartesian(cx, cy, rOuter + 2, deg);
          const p2 = polarToCartesian(cx, cy, rOuter + (i % 4 === 0 ? 12 : 7), deg);
          return (
            <line
              key={`tick-${i}`}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={i % 4 === 0 ? '#d97706' : '#94a3b8'}
              strokeWidth={i % 4 === 0 ? '2' : '1'}
              opacity="0.85"
            />
          );
        })}

        {/* 16 Vastu Zone Sectors */}
        {zones.map((zone) => {
          const startDeg = zone.start + northOffset;
          const endDeg = zone.end + northOffset;
          const isSelected = selectedZoneId === zone.id;
          const zonePlanets = planetsByZone[zone.id] || [];
          const zoneCusps = cuspsByZone[zone.id] || [];
          const hasClash = zonePlanets.some(p => p.isClash);

          // Sector wedge path
          const pathD = getSectorPath(cx, cy, rBrahma, rOuter, startDeg, endDeg);

          // Center coordinate for label
          const midDeg = zone.center + northOffset;
          const labelPos = polarToCartesian(cx, cy, (rMiddle + rOuter) / 2 + 2, midDeg);
          const planetPos = polarToCartesian(cx, cy, (rInner + rMiddle) / 2, midDeg);
          const cuspPos = polarToCartesian(cx, cy, rOuter - 8, midDeg);

          return (
            <g
              key={zone.id}
              onClick={() => onSelectZone(zone.id)}
              className="cursor-pointer transition-all duration-200 group"
            >
              {/* Sector Fill */}
              <path
                d={pathD}
                fill={zone.elementColor}
                fillOpacity={isSelected ? 0.95 : 0.78}
                stroke={isSelected ? '#d97706' : '#ffffff'}
                strokeWidth={isSelected ? 3.5 : 1.5}
                className="transition-all duration-200 hover:fill-opacity-95"
                filter={isSelected ? 'url(#goldGlow)' : undefined}
              />

              {/* Clash warning outline */}
              {hasClash && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                  strokeDasharray="4 2"
                />
              )}

              {/* Zone Direction Code (e.g. N, NNE, NE) */}
              <text
                x={labelPos.x}
                y={labelPos.y}
                fill="#ffffff"
                fontSize={zone.id.length > 2 ? 10 : 12}
                fontWeight="900"
                textAnchor="middle"
                dominantBaseline="central"
                style={{ filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.6))' }}
                className="pointer-events-none"
              >
                {zone.id}
              </text>

              {/* Sanskrit short deity name */}
              <text
                x={labelPos.x}
                y={labelPos.y + 11}
                fill="#ffffff"
                fontSize="7.5"
                fontWeight="600"
                textAnchor="middle"
                dominantBaseline="central"
                style={{ filter: 'drop-shadow(0px 1px 1px rgba(0,0,0,0.6))' }}
                className="pointer-events-none"
              >
                {zone.sanskrit.split(' ')[0]}
              </text>

              {/* Mapped Planets Glyphs */}
              {zonePlanets.length > 0 && (
                <g className="pointer-events-none">
                  <circle
                    cx={planetPos.x}
                    cy={planetPos.y}
                    r={zonePlanets.length > 1 ? 13 : 11}
                    fill="#ffffff"
                    stroke={hasClash ? '#ef4444' : '#d97706'}
                    strokeWidth="2"
                    style={{ filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.2))' }}
                  />
                  <text
                    x={planetPos.x}
                    y={planetPos.y}
                    fill={hasClash ? '#dc2626' : '#78350f'}
                    fontSize={zonePlanets.length > 1 ? 8 : 9}
                    fontWeight="extrabold"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {zonePlanets.map(p => p.planet.slice(0, 2)).join('/')}
                  </text>
                </g>
              )}

              {/* KP Cusps Marker */}
              {zoneCusps.length > 0 && (
                <g className="pointer-events-none">
                  {zoneCusps.map((c, cIdx) => {
                    const offsetAngle = midDeg + (cIdx - (zoneCusps.length - 1) / 2) * 5;
                    const cPos = polarToCartesian(cx, cy, rOuter - 6, offsetAngle);
                    const isDusthana = c.isDusthana;
                    return (
                      <circle
                        key={`cusp-dot-${c.houseNum}`}
                        cx={cPos.x}
                        cy={cPos.y}
                        r="4.5"
                        fill={isDusthana ? '#ef4444' : '#16a34a'}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                </g>
              )}
            </g>
          );
        })}

        {/* User Room Layout Pins */}
        {layoutPins.map((pin, pIdx) => {
          const zone = zones.find(z => z.id === pin.zoneId);
          if (!zone) return null;
          const pinAngle = zone.center + northOffset + (pIdx % 2 === 0 ? -4 : 4);
          const pinPos = polarToCartesian(cx, cy, rMiddle - 6, pinAngle);
          return (
            <g key={`pin-${pin.label}`} className="pointer-events-none">
              <circle
                cx={pinPos.x}
                cy={pinPos.y}
                r="10"
                fill="#ffffff"
                stroke="#d97706"
                strokeWidth="1.8"
                style={{ filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.15))' }}
              />
              <text
                x={pinPos.x}
                y={pinPos.y}
                fontSize="10"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {pin.icon}
              </text>
            </g>
          );
        })}

        {/* Central Brahmasthan Core */}
        <circle
          cx={cx}
          cy={cy}
          r={rBrahma}
          fill="url(#brahmaGlow)"
          stroke="#d97706"
          strokeWidth="2.5"
        />
        <circle
          cx={cx}
          cy={cy}
          r={rBrahma - 4}
          fill="#fefce8"
          stroke="#fbbf24"
          strokeWidth="1"
          strokeDasharray="3 2"
        />

        <text
          x={cx}
          y={cy - 6}
          fill="#78350f"
          fontSize="9.5"
          fontWeight="bold"
          textAnchor="middle"
          dominantBaseline="central"
          className="pointer-events-none"
        >
          BRAHMA
        </text>
        <text
          x={cx}
          y={cy + 7}
          fill="#92400e"
          fontSize="7"
          fontWeight="700"
          textAnchor="middle"
          dominantBaseline="central"
          className="pointer-events-none"
        >
          {northOffset !== 0 ? `${northOffset > 0 ? '+' : ''}${northOffset}° TILT` : '0° TRUE N'}
        </text>

        {/* True North Pointer Needle */}
        {(() => {
          const northPoint = polarToCartesian(cx, cy, rOuter + 8, northOffset);
          const baseLeft = polarToCartesian(cx, cy, rBrahma + 12, northOffset - 8);
          const baseRight = polarToCartesian(cx, cy, rBrahma + 12, northOffset + 8);
          return (
            <path
              d={`M ${northPoint.x} ${northPoint.y} L ${baseLeft.x} ${baseLeft.y} L ${cx} ${cy} L ${baseRight.x} ${baseRight.y} Z`}
              fill="#ef4444"
              opacity="0.85"
              className="pointer-events-none"
            />
          );
        })()}
      </svg>

      {/* Visual Legend below compass */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-600 font-medium">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></span>
          <span>Water (Jal)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]"></span>
          <span>Air/Wood (Vayu)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]"></span>
          <span>Fire (Agni)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>
          <span>Earth (Prithvi)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#94a3b8]"></span>
          <span>Space (Akasha)</span>
        </div>
        <div className="flex items-center gap-1.5 ml-2 border-l border-slate-300 pl-3">
          <span className="w-2 h-2 rounded-full bg-[#16a34a]"></span>
          <span>Benefic Cusp</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#ef4444]"></span>
          <span>Dusthana (6/8/12)</span>
        </div>
      </div>
    </div>
  );
}
