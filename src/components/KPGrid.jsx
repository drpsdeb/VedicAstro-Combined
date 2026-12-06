import React, { useState } from 'react';
import { getKPDivisions } from '../utils/kpEngine.js';
import { getD9RasiIndex, AstroEngine } from '../utils/ephemerisEngine.js';

// Convert longitude degree to zodiac format e.g. "12° Ar 34'"
const formatDegree = (degree) => {
  if (degree === undefined || degree === null) return '';
  const signIdx = Math.floor(degree / 30) % 12;
  const signShorts = ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];
  const degInSign = degree % 30;
  const deg = Math.floor(degInSign);
  const min = Math.floor((degInSign - deg) * 60);
  return `${deg}° ${signShorts[signIdx]} ${min.toString().padStart(2, '0')}'`;
};

// Simple badges for planets/lords to improve visual scanning
const LordBadge = ({ name }) => {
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
  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-md border ${style}`}>
      {name}
    </span>
  );
};

// Helper to determine house occupied by a planet based on Placidus cusps
const getHouseForLongitude = (lon, cusps) => {
  const deg = ((lon % 360) + 360) % 360;
  for (let h = 1; h <= 12; h++) {
    const start = cusps[h];
    const end = cusps[h === 12 ? 1 : h + 1];
    if (start < end) {
      if (deg >= start - 1e-9 && deg < end) return h;
    } else {
      if (deg >= start - 1e-9 || deg < end) return h;
    }
  }
  return 1;
};

// South Indian Grid Cell coordinates
const SOUTH_GRID = [
  { rasi: 11, col: 1, row: 1 }, { rasi: 0, col: 2, row: 1 }, { rasi: 1, col: 3, row: 1 }, { rasi: 2, col: 4, row: 1 },
  { rasi: 10, col: 1, row: 2 }, { rasi: 3, col: 4, row: 2 },
  { rasi: 9, col: 1, row: 3 },  { rasi: 4, col: 4, row: 3 },
  { rasi: 8, col: 1, row: 4 },  { rasi: 7, col: 2, row: 4 }, { rasi: 6, col: 3, row: 4 }, { rasi: 5, col: 4, row: 4 }
];

const RASI_ABBR = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'];

const getPlanetColor = (planet) => {
  return AstroEngine?.PLANET_TEXT_COLORS?.[planet] || 'text-slate-700';
};

const getPlanetShort = (planet) => {
  return AstroEngine?.PLANET_SHORTS?.[planet] || planet.substring(0, 2);
};

/* --- SOUTH INDIAN CUSPAL CHART --- */
const SouthIndianCuspalChart = ({ cusps, planets }) => {
  const planetsWithCusps = planets.map((p) => {
    const lon = p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l);
    const house = getHouseForLongitude(lon, cusps);
    const rasiIndex = Math.floor(cusps[house] / 30) % 12;
    return {
      name: p.name || p.planet,
      house,
      longitude: lon,
      rasiIndex,
      isRetro: p.isRetro
    };
  });

  const lagnaRasiIndex = Math.floor(cusps[1] / 30) % 12;

  return (
    <div className="w-full aspect-square grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-[#fdfde8] shadow-md rounded-lg overflow-hidden shrink-0 select-none">
      <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-1 border border-amber-800/10 bg-[#fbfbf0]">
        <h4 className="font-serif font-black text-amber-900 text-[10px] md:text-xs">Cuspal Chart</h4>
        <span className="text-[7px] text-amber-700 font-bold uppercase tracking-wider mt-0.5">Bhava Chalit</span>
      </div>
      {SOUTH_GRID.map((cell) => {
        const isLagna = lagnaRasiIndex === cell.rasi;
        
        // Find cusps that start in this sign
        const cuspsInSign = [];
        for (let h = 1; h <= 12; h++) {
          if (Math.floor(cusps[h] / 30) % 12 === cell.rasi) {
            cuspsInSign.push(h);
          }
        }

        // Find planets that belong to this cell
        const cellPlanets = planetsWithCusps.filter((p) => p.rasiIndex === cell.rasi);

        return (
          <div
            key={`si-cuspal-${cell.rasi}`}
            style={{ gridColumnStart: cell.col, gridRowStart: cell.row }}
            className="border border-amber-800/20 p-1 flex flex-col relative overflow-hidden bg-white hover:bg-amber-50/20 transition-colors"
          >
            <div className="text-[8px] text-amber-800/40 font-bold absolute top-0.5 left-1 uppercase">
              {RASI_ABBR[cell.rasi]}
            </div>
            {isLagna && (
              <div className="text-[9px] font-black text-red-600 absolute top-0.5 right-1">
                Asc
              </div>
            )}
            
            {/* Cusps listing */}
            {cuspsInSign.length > 0 && (
              <div className="absolute bottom-0.5 left-1 text-[7px] text-amber-700 font-extrabold flex gap-0.5 flex-wrap">
                {cuspsInSign.map((c) => (
                  <span key={`c-${c}`} className="bg-amber-50 text-amber-850 px-0.5 rounded border border-amber-200 scale-90">
                    C{c}
                  </span>
                ))}
              </div>
            )}

            {/* Planets listing */}
            <div className="flex-grow flex flex-wrap content-center justify-center gap-1 mt-3">
              {cellPlanets.map((p) => (
                <span
                  key={`p-${p.name}`}
                  className={`font-bold text-[10px] md:text-xs relative ${getPlanetColor(p.name)}`}
                  title={`${p.name}: ${formatDegree(p.longitude)} (House ${p.house})`}
                >
                  {getPlanetShort(p.name)}
                  <sub className="text-[7px] text-slate-400 font-semibold font-mono">
                    {p.house}
                  </sub>
                  {p.isRetro && p.name !== 'Rahu' && p.name !== 'Ketu' ? (
                    <span className="text-[7px] text-red-500 font-sans ml-0.5">R</span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* --- NORTH INDIAN CUSPAL CHART --- */
const NorthIndianCuspalChart = ({ cusps, planets }) => {
  const houses = [
    { h: 1, x: 50, y: 25 }, { h: 2, x: 25, y: 12.5 }, { h: 3, x: 12.5, y: 25 }, { h: 4, x: 25, y: 50 },
    { h: 5, x: 12.5, y: 75 }, { h: 6, x: 25, y: 87.5 }, { h: 7, x: 50, y: 75 }, { h: 8, x: 75, y: 87.5 },
    { h: 9, x: 87.5, y: 75 }, { h: 10, x: 75, y: 50 }, { h: 11, x: 87.5, y: 25 }, { h: 12, x: 75, y: 12.5 }
  ];

  const planetsWithCusps = planets.map((p) => {
    const lon = p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l);
    const house = getHouseForLongitude(lon, cusps);
    return {
      name: p.name || p.planet,
      house,
      longitude: lon,
      isRetro: p.isRetro
    };
  });

  return (
    <div className="w-full aspect-square border-2 border-amber-800 bg-white shadow-md relative shrink-0 overflow-hidden select-none rounded-lg">
      <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none stroke-amber-800/40" style={{ strokeWidth: 1.2 }}>
        <line x1="0" y1="0" x2="100%" y2="100%" />
        <line x1="100%" y1="0" x2="0" y2="100%" />
        <line x1="50%" y1="0" x2="100%" y2="50%" />
        <line x1="100%" y1="50%" x2="50%" y2="100%" />
        <line x1="50%" y1="100%" x2="0" y2="50%" />
        <line x1="0" y1="50%" x2="50%" y2="0" />
      </svg>
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-center text-amber-800/20 text-[9px] uppercase font-bold tracking-widest pointer-events-none">
        Bhava Chalit
      </div>

      {houses.map((house) => {
        const rasiIndex = Math.floor(cusps[house.h] / 30) % 12;
        const cellPlanets = planetsWithCusps.filter((p) => p.house === house.h);
        const isLagna = house.h === 1;

        return (
          <div
            key={`ni-cuspal-${house.h}`}
            className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] rounded hover:bg-amber-50/10 transition-colors"
            style={{ left: `${house.x}%`, top: `${house.y}%` }}
          >
            {/* Sign Number */}
            <div className={`absolute top-0 text-[9px] md:text-[10px] font-bold ${isLagna ? 'text-red-600 font-extrabold' : 'text-amber-800/40'}`}>
              {rasiIndex + 1}
            </div>

            {isLagna && (
              <div className="absolute -top-3 text-[8px] text-red-600 font-bold uppercase tracking-widest">
                Asc
              </div>
            )}

            {/* House label */}
            <div className="absolute bottom-0 text-[7px] text-amber-800/30 font-bold uppercase select-none pointer-events-none">
              H{house.h}
            </div>

            {/* Planets */}
            <div className="flex flex-wrap content-center justify-center gap-1 z-10 pt-2">
              {cellPlanets.map((p) => (
                <span
                  key={`p-${p.name}`}
                  className={`font-bold text-[10px] md:text-xs relative ${getPlanetColor(p.name)}`}
                  title={`${p.name}: ${formatDegree(p.longitude)} (House ${p.house})`}
                >
                  {getPlanetShort(p.name)}
                  {p.isRetro && p.name !== 'Rahu' && p.name !== 'Ketu' ? (
                    <span className="text-[7px] text-red-500 font-sans ml-0.5">R</span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* --- SOUTH INDIAN D9 CHART --- */
const SouthIndianD9Chart = ({ lagnaDegree, planets }) => {
  const planetsWithD9 = planets.map((p) => {
    const lon = p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l);
    const rasiIndex = getD9RasiIndex(lon);
    return {
      name: p.name || p.planet,
      rasiIndex,
      isRetro: p.isRetro
    };
  });

  const lagnaRasiIndex = getD9RasiIndex(lagnaDegree);

  return (
    <div className="w-full aspect-square grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-[#fdfde8] shadow-md rounded-lg overflow-hidden shrink-0 select-none">
      <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-1 border border-amber-800/10 bg-[#fbfbf0]">
        <h4 className="font-serif font-black text-amber-900 text-[10px] md:text-xs">D9 Chart</h4>
        <span className="text-[7px] text-amber-700 font-bold uppercase tracking-wider mt-0.5">Navamsha</span>
      </div>
      {SOUTH_GRID.map((cell) => {
        const isLagna = lagnaRasiIndex === cell.rasi;
        const cellPlanets = planetsWithD9.filter((p) => p.rasiIndex === cell.rasi);

        return (
          <div
            key={`si-d9-${cell.rasi}`}
            style={{ gridColumnStart: cell.col, gridRowStart: cell.row }}
            className="border border-amber-800/20 p-1 flex flex-col relative overflow-hidden bg-white hover:bg-amber-50/20 transition-colors"
          >
            <div className="text-[8px] text-amber-800/40 font-bold absolute top-0.5 left-1 uppercase">
              {RASI_ABBR[cell.rasi]}
            </div>
            {isLagna && (
              <div className="text-[9px] font-black text-red-600 absolute top-0.5 right-1">
                Asc
              </div>
            )}

            {/* Planets listing */}
            <div className="flex-grow flex flex-wrap content-center justify-center gap-1 mt-3">
              {cellPlanets.map((p) => (
                <span
                  key={`p-${p.name}`}
                  className={`font-bold text-[10px] md:text-xs relative ${getPlanetColor(p.name)}`}
                  title={`${p.name} in D9 Sign ${RASI_ABBR[p.rasiIndex]}`}
                >
                  {getPlanetShort(p.name)}
                  {p.isRetro && p.name !== 'Rahu' && p.name !== 'Ketu' ? (
                    <span className="text-[7px] text-red-500 font-sans ml-0.5">R</span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* --- NORTH INDIAN D9 CHART --- */
const NorthIndianD9Chart = ({ lagnaDegree, planets }) => {
  const houses = [
    { h: 1, x: 50, y: 25 }, { h: 2, x: 25, y: 12.5 }, { h: 3, x: 12.5, y: 25 }, { h: 4, x: 25, y: 50 },
    { h: 5, x: 12.5, y: 75 }, { h: 6, x: 25, y: 87.5 }, { h: 7, x: 50, y: 75 }, { h: 8, x: 75, y: 87.5 },
    { h: 9, x: 87.5, y: 75 }, { h: 10, x: 75, y: 50 }, { h: 11, x: 87.5, y: 25 }, { h: 12, x: 75, y: 12.5 }
  ];

  const lagnaRasiIndex = getD9RasiIndex(lagnaDegree);

  const planetsWithD9 = planets.map((p) => {
    const lon = p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l);
    const rasiIndex = getD9RasiIndex(lon);
    return {
      name: p.name || p.planet,
      rasiIndex,
      isRetro: p.isRetro
    };
  });

  return (
    <div className="w-full aspect-square border-2 border-amber-800 bg-white shadow-md relative shrink-0 overflow-hidden select-none rounded-lg">
      <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none stroke-amber-800/40" style={{ strokeWidth: 1.2 }}>
        <line x1="0" y1="0" x2="100%" y2="100%" />
        <line x1="100%" y1="0" x2="0" y2="100%" />
        <line x1="50%" y1="0" x2="100%" y2="50%" />
        <line x1="100%" y1="50%" x2="50%" y2="100%" />
        <line x1="50%" y1="100%" x2="0" y2="50%" />
        <line x1="0" y1="50%" x2="50%" y2="0" />
      </svg>
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-center text-amber-800/20 text-[9px] uppercase font-bold tracking-widest pointer-events-none">
        D9 Navamsha
      </div>

      {houses.map((house) => {
        const rasiIndex = (lagnaRasiIndex + house.h - 1) % 12;
        const cellPlanets = planetsWithD9.filter((p) => p.rasiIndex === rasiIndex);
        const isLagna = house.h === 1;

        return (
          <div
            key={`ni-d9-${house.h}`}
            className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] rounded hover:bg-amber-50/10 transition-colors"
            style={{ left: `${house.x}%`, top: `${house.y}%` }}
          >
            {/* Sign Number */}
            <div className={`absolute top-0 text-[9px] md:text-[10px] font-bold ${isLagna ? 'text-red-600 font-extrabold' : 'text-amber-800/40'}`}>
              {rasiIndex + 1}
            </div>

            {isLagna && (
              <div className="absolute -top-3 text-[8px] text-red-600 font-bold uppercase tracking-widest">
                Asc
              </div>
            )}

            {/* House label */}
            <div className="absolute bottom-0 text-[7px] text-amber-800/30 font-bold uppercase select-none pointer-events-none">
              H{house.h}
            </div>

            {/* Planets */}
            <div className="flex flex-wrap content-center justify-center gap-1 z-10 pt-2">
              {cellPlanets.map((p) => (
                <span
                  key={`p-${p.name}`}
                  className={`font-bold text-[10px] md:text-xs relative ${getPlanetColor(p.name)}`}
                  title={`${p.name} in D9 Sign ${RASI_ABBR[p.rasiIndex]}`}
                >
                  {getPlanetShort(p.name)}
                  {p.isRetro && p.name !== 'Rahu' && p.name !== 'Ketu' ? (
                    <span className="text-[7px] text-red-500 font-sans ml-0.5">R</span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* --- MAIN KPGRID COMPONENT --- */
export default function KPGrid({ cusps, planets, lagnaDegree }) {
  const [chartStyle, setChartStyle] = useState('south');
  const safeLagnaDegree = lagnaDegree !== undefined && lagnaDegree !== null ? lagnaDegree : 0;

  // Map planets to include division data
  const planetsWithDivs = planets.map((p) => {
    const lon = p.longitude !== undefined ? p.longitude : (p.fullDegree !== undefined ? p.fullDegree : p.l);
    const div = getKPDivisions(lon);
    return {
      name: p.name || p.planet,
      longitude: lon,
      signLord: div.signLord,
      starLord: div.starLord,
      subLord: div.subLord,
      subSubLord: div.subSubLord
    };
  });

  return (
    <div className="w-full space-y-8">
      
      {/* Astrological Charts Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-serif font-bold text-lg text-slate-800">KP Astrological Charts</h3>
            <p className="text-xs text-slate-500 mt-1">Cuspal (Bhava Chalit) and D9 (Navamsha) Charts</p>
          </div>
          {/* Chart Style Switcher */}
          <div className="flex bg-slate-800 rounded-full p-0.5 text-[10px] font-black shadow-md">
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
        </div>

        {/* Charts Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start justify-items-center">
          {/* Cuspal Chart Card */}
          <div className="flex flex-col items-center space-y-2.5 w-full max-w-[320px] xl:max-w-[380px] bg-slate-50/30 p-3 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs md:text-sm font-bold font-serif text-slate-700 tracking-wide">Cuspal Chart (Bhava Chalit)</span>
            {chartStyle === 'south' ? (
              <SouthIndianCuspalChart cusps={cusps} planets={planets} />
            ) : (
              <NorthIndianCuspalChart cusps={cusps} planets={planets} />
            )}
          </div>

          {/* D9 Chart Card */}
          <div className="flex flex-col items-center space-y-2.5 w-full max-w-[320px] xl:max-w-[380px] bg-slate-50/30 p-3 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs md:text-sm font-bold font-serif text-slate-700 tracking-wide">D9 Chart (Navamsha)</span>
            {chartStyle === 'south' ? (
              <SouthIndianD9Chart lagnaDegree={safeLagnaDegree} planets={planets} />
            ) : (
              <NorthIndianD9Chart lagnaDegree={safeLagnaDegree} planets={planets} />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 xl:gap-8 items-start">
        
        {/* Placidus House Cusps Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-serif font-bold text-lg text-slate-800">12 Placidus House Cusps</h3>
            <p className="text-xs text-slate-500 mt-1">Calculated using unequal Placidus house division</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-200 text-slate-600 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">House</th>
                  <th className="py-3 px-4">Cusp Longitude</th>
                  <th className="py-3 px-4">Sign Lord</th>
                  <th className="py-3 px-4">Star Lord</th>
                  <th className="py-3 px-4">Sub Lord</th>
                  <th className="py-3 px-4">Sub-Sub Lord</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {cusps.slice(1).map((degree, index) => {
                  const houseNum = index + 1;
                  const div = getKPDivisions(degree);
                  return (
                    <tr key={`cusp-row-${houseNum}`} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-700">House {houseNum}</td>
                      <td className="py-3 px-4 font-mono text-slate-600">{formatDegree(degree)}</td>
                      <td className="py-3 px-4"><LordBadge name={div.signLord} /></td>
                      <td className="py-3 px-4"><LordBadge name={div.starLord} /></td>
                      <td className="py-3 px-4"><LordBadge name={div.subLord} /></td>
                      <td className="py-3 px-4"><LordBadge name={div.subSubLord} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Planetary Positions Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-serif font-bold text-lg text-slate-800">Planetary Positions & Lords</h3>
            <p className="text-xs text-slate-500 mt-1">KP Star, Sub, and Sub-Sub lords (249 Divisions)</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-200 text-slate-600 text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Planet</th>
                  <th className="py-3 px-4">Longitude</th>
                  <th className="py-3 px-4">Sign Lord</th>
                  <th className="py-3 px-4">Star Lord</th>
                  <th className="py-3 px-4">Sub Lord</th>
                  <th className="py-3 px-4">Sub-Sub Lord</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {planetsWithDivs.map((p) => (
                  <tr key={`planet-row-${p.name}`} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-700">{p.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{formatDegree(p.longitude)}</td>
                    <td className="py-3 px-4"><LordBadge name={p.signLord} /></td>
                    <td className="py-3 px-4"><LordBadge name={p.starLord} /></td>
                    <td className="py-3 px-4"><LordBadge name={p.subLord} /></td>
                    <td className="py-3 px-4"><LordBadge name={p.subSubLord} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
