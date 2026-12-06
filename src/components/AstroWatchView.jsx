// ============================================================================
// 🌌 ASTROWATCH HIGH-PRECISION CELESTIAL WATCHFACE & ORRERY (FINAL COMPILATION)
// ============================================================================

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { BarChart2, ShieldAlert, Sparkles, Clock, Compass, Home, X, Loader2, Cpu, ArrowLeft, User, Edit3, Calendar as CalendarIcon, MapPin, Users } from 'lucide-react';
import { 
  getD9RasiIndex, getD10RasiIndex, getD6RasiIndex, getD20RasiIndex, calculateShadbala, GRAHAS,
  OfflineEphemeris, AstroEngine, getPositionsForProfile, getTransitPositions
} from '../utils/ephemerisEngine';
import { LongevityEngine } from '../utils/LongevityEngine';
import MuhurthaDialView from './MuhurthaDialView';
import CalendarModule from './CalendarModule';
import SearchableDropdown from './SearchableDropdown';
import AiReadingToolbar from './AiReadingToolbar';

const ASTRO_FAQS = [
  {
    category: "Health & Longevity",
    icon: "🩺",
    subcategories: [
      {
        name: "Longevity & Lifespan",
        questions: [
          "How long will I/the child live?",
          "Will I have an untimely or accidental death?"
        ]
      },
      {
        name: "Chronic Diseases & Health Vulnerabilities",
        questions: [
          "Which planets are causing my health problems?",
          "Am I prone to specific chronic or recurring conditions?",
          "Why do I have a mysterious or undiagnosed illness?"
        ]
      },
      {
        name: "Timing of Illness and Recovery",
        questions: [
          "When will a specific disease flare up?",
          "When will I recover from this health issue?"
        ]
      },
      {
        name: "Preventative Measures & Remedies",
        questions: [
          "What can I do to improve or protect my health?"
        ]
      }
    ]
  },
  {
    category: "Education",
    icon: "🎓",
    subcategories: [
      {
        name: "Academic Success & Challenges",
        questions: [
          "Will I find success in my higher education?",
          "Why is there failure in education or no inclination for study?",
          "Are there indications for a scholarship?",
          "Will I study abroad (Foreign education)?",
          "Which field of education aligns best with my planets?",
          "Will I win any prize or awards in my studies?"
        ]
      }
    ]
  },
  {
    category: "Career & Finances",
    icon: "💼",
    subcategories: [
      {
        name: "Career Path & Choices",
        questions: [
          "What career path aligns with my birth chart?",
          "Should I choose a Job or Business?",
          "Is a business partnership advisable according to my chart?",
          "Will I get a foreign job or a government job?"
        ]
      },
      {
        name: "Timing & Professional Trajectory",
        questions: [
          "When is the right time for a career change?",
          "When will I get a promotion or career advancement?",
          "How can I overcome current workplace obstacles?"
        ]
      },
      {
        name: "Wealth & Financial Prospects",
        questions: [
          "What is my wealth potential in my horoscope?",
          "When will my financial struggles end?",
          "Is this a good time for me to invest?"
        ]
      }
    ]
  },
  {
    category: "Marriage & Love",
    icon: "💍",
    subcategories: [
      {
        name: "Timing and Destiny",
        questions: [
          "When will I get married?",
          "Will my marriage be a love marriage or an arranged marriage?",
          "Will I find my true love?",
          "When will I meet my soulmate or get married early or late?"
        ]
      },
      {
        name: "Compatibility & Dynamics",
        questions: [
          "Are my partner and I compatible?",
          "Will our relationship last?",
          "Do we have good physical and sexual chemistry?",
          "Will it be a love marriage out of cast, creed, and culture?",
          "Will I have platonic love or physical relationship?",
          "Are there indications of a hidden, scandalous, or commercial love affair?",
          "Will there be termination of a love affair or multiple love affairs?",
          "Will I have a love affair with a person older or younger?"
        ]
      },
      {
        name: "Obstacles & Remedies",
        questions: [
          "Why are my relationships never working out?",
          "Will my family oppose my marriage?",
          "What astrological remedies can I perform to reduce conflicts?"
        ]
      }
    ]
  },
  {
    category: "Children",
    icon: "👶",
    subcategories: [
      {
        name: "Conception & Family Planning",
        questions: [
          "Will I have children according to my chart?",
          "When will I conceive?",
          "Are there obstacles to having children?"
        ]
      },
      {
        name: "Parenting & Child Development",
        questions: [
          "What is my child's natural temperament?",
          "Which educational paths suit them best?",
          "How can I improve my relationship with my child?",
          "Will my child be healthy and balanced?"
        ]
      }
    ]
  },
  {
    category: "Life Purpose & Karma",
    icon: "🔮",
    subcategories: [
      {
        name: "Life Purpose & Dharma",
        questions: [
          "What is my soul's true purpose in this lifetime?",
          "What are my natural, hidden gifts and talents?",
          "How can I best serve the world with my unique skills?",
          "What is my path to professional or personal fulfillment?"
        ]
      },
      {
        name: "Past Lives & Karma",
        questions: [
          "What unresolved karma or patterns did I bring from past lives?",
          "What karmic lessons am I supposed to master in this incarnation?",
          "What specific habits or baggage am I meant to leave behind?"
        ]
      },
      {
        name: "Spiritual Growth & Transitions",
        questions: [
          "What is my natural inclination toward spiritual connection?",
          "How can I best connect with the divine or my higher self?",
          "How do I develop my intuition or psychic abilities?",
          "How can I navigate this period of intense personal transformation?",
          "What is the deeper spiritual meaning of my current life crisis?"
        ]
      }
    ]
  }
];

const PLANET_LORE = {
  Sun: 'Soul, authority, vitality, father, confidence, and public power.',
  Moon: 'Mind, emotion, mother, comfort, memory, and daily feeling.',
  Mars: 'Action, courage, heat, competition, siblings, and decisive force.',
  Mercury: 'Speech, intellect, trade, calculation, learning, and analysis.',
  Jupiter: 'Wisdom, teachers, children, dharma, expansion, and protection.',
  Venus: 'Love, art, pleasure, vehicles, comforts, beauty, and relationship.',
  Saturn: 'Karma, discipline, delay, service, endurance, and responsibility.',
  Rahu: 'Worldly desire, ambition, foreignness, disruption, and amplification.',
  Ketu: 'Detachment, moksha, past-life residue, cuts, and spiritual insight.'
};

const HOUSE_LORE = [
  'Self, body, character, health, and life direction.',
  'Wealth, speech, family, food, and early learning.',
  'Effort, courage, siblings, skills, writing, and short journeys.',
  'Home, mother, inner peace, property, roots, and emotional security.',
  'Children, creativity, mantra, intelligence, merit, and romance.',
  'Service, disease, debt, competition, obstacles, and problem solving.',
  'Marriage, partnership, contracts, public dealings, and others.',
  'Longevity, secrets, sudden events, research, inheritance, and transformation.',
  'Fortune, dharma, father, teachers, pilgrimage, and higher wisdom.',
  'Career, status, action in the world, authority, and reputation.',
  'Gains, networks, elder siblings, ambitions, and fulfillment.',
  'Expenses, sleep, isolation, foreign places, loss, and liberation.'
];

const safeStr = (str, delimiter) => {
  if (typeof str !== 'string' || !str) return '';
  return str.split(delimiter)[0] || '';
};

const numOr = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const makeProfileDate = (dob, timeValue) => {
  const d = new Date(`${dob || '2000-01-01'}T${timeValue || '12:00'}:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
};

// ==========================================
// CENTRAL ROTATED COORDINATE RINGS
// ==========================================
const InfoTooltip = ({ title, subtitle }) => (
  <div className="absolute bottom-full mb-1 hidden group-hover:block pointer-events-none z-[100] w-max max-w-[150px] bg-slate-900/90 text-white text-[9px] px-2 py-1.5 rounded shadow-xl text-center leading-tight border border-slate-700/50">
    <strong className="text-amber-300">{title}</strong>
    {subtitle ? <><br /><span className="text-slate-200">{subtitle}</span></> : null}
  </div>
);

const BaseRings = ({ lagnaIndex, onSymbolClick }) => {
  const safeLagnaIndex = isNaN(lagnaIndex) ? 0 : lagnaIndex;

  return (
    <div className="absolute inset-0">
      {[...Array(12)].map((_, i) => (
        <div key={`line-${i}`} className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${i * 30}deg)` }}>
          <div className="absolute top-[6%] left-1/2 w-[1px] h-[28%] bg-[#d8d8b6] -translate-x-1/2"></div>
        </div>
      ))}
      {AstroEngine.NAK_SHORTS.map((nakShort, i) => {
        const rot = i * (360 / 27); const tRot = rot + (180 / 27);
        return (
          <React.Fragment key={`nak-${i}`}>
            <div className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${rot}deg)` }}><div className="absolute top-[0%] left-1/2 w-[1px] h-[6%] bg-[#d8d8b6] -translate-x-1/2"></div></div>
            <div className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${tRot}deg)` }}>
              <button
                type="button"
                className="absolute top-[1%] md:top-[1.5%] left-1/2 -translate-x-1/2 pointer-events-auto cursor-pointer group"
                style={{ transform: `rotate(-${tRot}deg)` }}
                onClick={() => onSymbolClick?.({ title: AstroEngine.NAKSHATRAS[i], subtitle: 'Nakshatra', text: `Nakshatra ${i + 1} of 27. Used for lunar temperament, dasha seed, and fine timing.`, promptData: { type: 'nakshatra', entity: AstroEngine.NAKSHATRAS[i], index: i } })}
              >
                <span className="text-[6px] md:text-[8px] font-bold text-slate-500 tracking-tighter bg-[#fdfde8] px-0.5 rounded group-hover:text-blue-600 group-hover:scale-150 transition-transform inline-block">{nakShort}</span>
                <InfoTooltip title={AstroEngine.NAKSHATRAS[i]} subtitle="Nakshatra" />
              </button>
            </div>
          </React.Fragment>
        );
      })}
      {[...Array(12)].map((_, i) => (
        <div key={`ring-clk-${i}`} className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${i * 30}deg)` }}>
          <div className="absolute top-[1%] left-1/2 -translate-x-1/2 text-sm md:text-lg font-bold text-slate-800" style={{ transform: `rotate(-${i * 30}deg)` }}>{i === 0 ? 12 : i}</div>
        </div>
      ))}
      {AstroEngine.RASHI_ROMAN.map((roman, i) => {
        const rasiIndex = i;
        const houseNum = ((rasiIndex - safeLagnaIndex + 12) % 12) + 1;
        const rashiName = safeStr(AstroEngine.SIDEREAL_RASIS[i], ' (');
        return (
          <div key={`rom-${i}`} className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${i * 30 + 15}deg)` }}>
            <button
              type="button"
              className="absolute top-[7%] left-1/2 -translate-x-1/2 pointer-events-auto cursor-pointer group"
              style={{ transform: `rotate(-${i * 30 + 15}deg)` }}
              onClick={() => onSymbolClick?.({
                title: AstroEngine.SIDEREAL_RASIS[i],
                subtitle: `Rashi ${roman}`,
                text: `${rashiName} sign sector. Clicked from the watchface zodiac ring.`,
                promptData: { type: 'rashi', rashi: rashiName, house: houseNum, rasiIndex }
              })}
            >
              <span className="text-xs font-bold text-slate-700 bg-[#fbfbf0] px-1 rounded group-hover:text-blue-600 group-hover:scale-125 transition-transform inline-block">{roman}</span>
              <InfoTooltip title={rashiName} subtitle={`Rashi ${roman}`} />
            </button>
          </div>
        );
      })}
      {[...Array(12)].map((_, rasiIndex) => {
        const houseNum = ((rasiIndex - safeLagnaIndex + 12) % 12) + 1;
        return (
          <div key={`hou-${rasiIndex}`} className="absolute inset-0 pointer-events-none" style={{ transform: `rotate(${rasiIndex * 30 + 15}deg)` }}>
            <button
              type="button"
              className="absolute top-[13.5%] left-1/2 -translate-x-1/2 pointer-events-auto cursor-pointer group"
              style={{ transform: `rotate(-${rasiIndex * 30 + 15}deg)` }}
              onClick={() => onSymbolClick?.({ title: houseNum === 1 ? 'Lagna / House 1' : `House ${houseNum}`, subtitle: safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' ('), text: HOUSE_LORE[houseNum - 1], promptData: { type: 'house', house: houseNum, rashi: safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' ('), rasiIndex } })}
            >
              <span className={`text-[10px] font-bold flex items-center group-hover:text-blue-600 group-hover:scale-125 transition-transform ${houseNum === 1 ? 'text-purple-700 font-extrabold scale-110' : 'text-purple-900/60'}`}><Home size={10} className="inline mr-0.5" />{houseNum}</span>
              <InfoTooltip title={`House ${houseNum}`} subtitle={safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' (')} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

const NorthIndianChart = ({ planets, lagnaIndex, chartTitle, onSymbolClick, lagnaDegree }) => {
  const hasLagnaDeg = typeof lagnaDegree === 'number' && !isNaN(lagnaDegree);
  let lagnaDegFloor = 0, lagnaMinutes = 0, lagnaNakName = 'Unknown', lagnaPada = 1;
  if (hasLagnaDeg) {
      const safeDeg = (lagnaDegree % 360 + 360) % 360;
      const rasiDegrees = safeDeg % 30;
      lagnaDegFloor = Math.floor(rasiDegrees);
      lagnaMinutes = Math.floor((rasiDegrees - lagnaDegFloor) * 60);
      const nakExact = safeDeg / (40 / 3);
      const nakIndex = Math.floor(nakExact) % 27;
      lagnaNakName = AstroEngine.NAKSHATRAS[nakIndex] ? AstroEngine.NAKSHATRAS[nakIndex].split(',')[0] : 'Unknown';
      lagnaPada = Math.floor((nakExact - nakIndex) * 4) + 1;
  }
  const houses = [
    { h: 1, x: 50, y: 25 }, { h: 2, x: 25, y: 12.5 }, { h: 3, x: 12.5, y: 25 }, { h: 4, x: 25, y: 50 },
    { h: 5, x: 12.5, y: 75 }, { h: 6, x: 25, y: 87.5 }, { h: 7, x: 50, y: 75 }, { h: 8, x: 75, y: 87.5 },
    { h: 9, x: 87.5, y: 75 }, { h: 10, x: 75, y: 50 }, { h: 11, x: 87.5, y: 25 }, { h: 12, x: 75, y: 12.5 }
  ];

  return (
    <div className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px] border-2 border-amber-800 bg-white shadow-lg relative rounded-xl overflow-visible shrink-0">
       <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none stroke-amber-800/20" style={{ strokeWidth: 1.5 }}>
          <line x1="0" y1="0" x2="100%" y2="100%" /><line x1="100%" y1="0" x2="0" y2="100%" />
          <line x1="50%" y1="0" x2="100%" y2="50%" /><line x1="100%" y1="50%" x2="50%" y2="100%" />
          <line x1="50%" y1="100%" x2="0" y2="50%" /><line x1="0" y1="50%" x2="50%" y2="0" />
       </svg>
       <div className="absolute top-1 left-1/2 -translate-x-1/2 text-amber-800/30 text-[9px] uppercase font-bold tracking-widest pointer-events-none">{chartTitle}</div>
       {houses.map(house => {
          const rasiIndex = ((lagnaIndex || 0) + house.h - 1) % 12;
          const rashiName = safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' (');
          return (
             <button
               key={house.h}
               type="button"
               onClick={() => {
                   const titleLabel = chartTitle || 'Natal';
                   const housePlanets = Array.isArray(planets) 
                     ? planets.filter(p => p && p.rasiIndex === rasiIndex).map(p => p.planet)
                     : [];
                   const planetsStr = housePlanets.length > 0 ? `Planets in this house: ${housePlanets.join(', ')}.` : 'No planets reside in this house.';
                   onSymbolClick?.({ 
                       title: `House ${house.h} (${rashiName})`, 
                       subtitle: `${titleLabel} • ${planetsStr}`, 
                       text: `Vedic Significance of House ${house.h}: ${HOUSE_LORE[house.h - 1] || 'Astrological House Significance'}`, 
                       promptData: { 
                           type: 'house', 
                           house: house.h, 
                           rashi: rashiName, 
                           rasiIndex: rasiIndex, 
                           chartPlanets: planets, 
                           chartLabel: titleLabel, 
                           lagnaIndex: lagnaIndex 
                       } 
                   });
               }}
               className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] cursor-pointer"
               style={{ left: `${house.x}%`, top: `${house.y}%` }}
             >
                <div className={`absolute top-0 text-[9px] font-bold ${house.h === 1 ? 'text-red-600' : 'text-amber-800/40'}`}>{rasiIndex + 1}</div>
                {house.h === 1 && (
                   <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -top-3.5 text-[8px] text-red-600 font-bold uppercase cursor-pointer group relative z-30 animate-in fade-in"
                   >
                      Asc
                      {hasLagnaDeg && (
                         <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block pointer-events-none z-[200] w-max bg-slate-900/95 text-white text-[9.5px] px-2.5 py-1.5 rounded-lg shadow-xl text-center leading-tight border border-slate-700/50 font-sans normal-case tracking-normal font-medium">
                            <strong className="text-amber-300 block font-bold">Ascendant</strong>
                            <span className="text-slate-200 block mt-0.5 font-medium">{lagnaDegFloor}°{lagnaMinutes.toString().padStart(2, '0')}' • {lagnaNakName} P{lagnaPada}</span>
                         </div>
                      )}
                   </div>
                )}
                
                <div className="absolute bottom-0 text-[7px] text-amber-800/30 font-bold uppercase select-none pointer-events-none">H{house.h}</div>
                
                <div className="flex flex-wrap content-center justify-center gap-1 pt-2 z-10">
                    {planets.filter(p => p.rasiIndex === rasiIndex).map(p => {
                        const safeDeg = p.fullDegree !== undefined ? (p.fullDegree % 360 + 360) % 360 : 0;
                        const rasiDegrees = safeDeg % 30;
                        const degFloor = Math.floor(rasiDegrees);
                        const minutes = Math.floor((rasiDegrees - degFloor) * 60);
                        const nakExact = safeDeg / (40 / 3);
                        const nakIndex = Math.floor(nakExact) % 27;
                        const nakName = AstroEngine.NAKSHATRAS[nakIndex] ? AstroEngine.NAKSHATRAS[nakIndex].split(',')[0] : 'Unknown';
                        const pada = Math.floor((nakExact - nakIndex) * 4) + 1;
                        const retroStr = p.isRetro && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? ' (℞)' : '';
                        return (
                            <button
                              key={p.planet}
                              type="button"
                              onClick={e => { e.stopPropagation(); onSymbolClick?.(planetInfo(p, 'Natal', lagnaIndex)); }}
                              className={`font-bold text-[11px] relative group ${AstroEngine.PLANET_TEXT_COLORS[p.planet]} hover:scale-110 transition-transform`}
                            >
                              {AstroEngine.PLANET_SHORTS[p.planet]}
                              {p.fullDegree !== undefined && (
                                 <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block pointer-events-none z-[200] w-max bg-slate-900/95 text-white text-[9.5px] px-2.5 py-1.5 rounded-lg shadow-xl text-center leading-tight border border-slate-700/50 font-sans normal-case tracking-normal font-medium">
                                    <strong className="text-amber-300 block font-bold">{p.planet}{retroStr}</strong>
                                    <span className="text-slate-200 block mt-0.5 font-medium">{degFloor}°{minutes.toString().padStart(2, '0')}' • {nakName} P{pada}</span>
                                 </div>
                              )}
                            </button>
                        );
                    })}
                </div>
             </button>
          )
       })}
    </div>
  );
};

const planetInfo = (p, kind, lagnaIndex) => {
  const rasiIndex = isNaN(p?.rasiIndex) ? 0 : p.rasiIndex;
  const houseNum = ((rasiIndex - (isNaN(lagnaIndex) ? 0 : lagnaIndex) + 12) % 12) + 1;
  const rashiName = safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' (');
  const nakExact = (((p?.fullDegree || 0) % 360 + 360) % 360) / (40 / 3);
  const nakIndex = Math.floor(nakExact) % 27;
  const pada = Math.floor((nakExact - Math.floor(nakExact)) * 4) + 1;
  return {
    title: `${p.planet}${p.isRetro && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? ' (Retro)' : ''} in ${rashiName}`,
    subtitle: `${kind} • House ${houseNum} • ${AstroEngine.NAKSHATRAS[nakIndex]} P${pada}`,
    text: `${PLANET_LORE[p.planet] || 'Planetary significations.'}\n\nLongitude: ${(p.fullDegree || 0).toFixed(2)} degrees.`,
    promptData: {
      type: 'planet',
      chart: kind.toLowerCase(),
      planet: p.planet,
      rashi: rashiName,
      house: houseNum,
      nakshatra: AstroEngine.NAKSHATRAS[nakIndex],
      pada,
      isRetro: p.isRetro,
      fullDegree: p.fullDegree
    }
  };
};

const CosmicOrrery = ({ transits, natalPlanets, lagnaIndex, sunTimes, onSymbolClick }) => {
  const lengths = { Sun: '35%', Moon: '44%', Mars: '32%', Mercury: '41%', Jupiter: '29%', Venus: '38%', Saturn: '23%', Rahu: '26%', Ketu: '26%' };
  const colors = { Sun: 'bg-red-400', Moon: 'bg-slate-300', Mars: 'bg-red-700', Mercury: 'bg-green-500', Jupiter: 'bg-orange-400', Venus: 'bg-fuchsia-400', Saturn: 'bg-blue-500', Rahu: 'bg-gray-500', Ketu: 'bg-amber-700' };

  const sunsetDeg = sunTimes ? ((sunTimes.sunset.frac + 12) % 24) * 15 : 270;
  const sunriseDeg = sunTimes ? ((sunTimes.sunrise.frac + 12) % 24) * 15 : 90;

  return (
    <div className="relative w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] md:w-[500px] md:h-[500px] lg:w-[550px] lg:h-[550px] rounded-full bg-[#fdfde8] shadow-xl flex items-center justify-center shrink-0 select-none animate-in fade-in duration-300">
      <div className="absolute inset-0 rounded-full border-[3px] border-[#d8d8b6] bg-white"></div>
      <div className="absolute inset-[6%] rounded-full border border-[#d8d8b6] bg-[#fbfbf0]"></div>
      <div className="absolute inset-[12%] rounded-full border border-[#d8d8b6] bg-[#fdfde8]"></div>
      <BaseRings lagnaIndex={lagnaIndex} onSymbolClick={onSymbolClick} />
      
      {/* ☀️ Day/Night Circle */}
      <div 
        className="absolute inset-[36%] rounded-full border border-[#d8d8b6] shadow-inner overflow-hidden z-10" 
        style={{ background: `conic-gradient(from 0deg, #bae6fd 0deg, #bae6fd ${sunsetDeg}deg, #1e293b ${sunsetDeg}deg, #1e293b ${sunriseDeg}deg, #bae6fd ${sunriseDeg}deg)` }}
      >
         <div className="absolute inset-[25%] rounded-full bg-[#fdfde8]/45 border border-slate-300/50 backdrop-blur-[0.5px]"></div>
      </div>

      {/* 🌌 Cosmic Orrery Orbit Tracks */}
      {/* Natal Planet Orbit Track (Single circular border to guide natal planets) */}
      <div className="absolute inset-[32.5%] rounded-full border border-dashed border-amber-600/30 pointer-events-none z-10"></div>
      
      {/* Transit Orbit Tracks */}
      <div className="absolute inset-[27%] rounded-full border border-dotted border-slate-300/30 pointer-events-none z-10"></div> {/* Saturn Orbit */}
      <div className="absolute inset-[24%] rounded-full border border-dotted border-slate-300/30 pointer-events-none z-10"></div> {/* Rahu/Ketu Orbit */}
      <div className="absolute inset-[21%] rounded-full border border-dotted border-slate-300/30 pointer-events-none z-10"></div> {/* Jupiter Orbit */}
      <div className="absolute inset-[18%] rounded-full border border-dotted border-slate-300/30 pointer-events-none z-10"></div> {/* Mars Orbit */}
      <div className="absolute inset-[15%] rounded-full border border-dotted border-slate-300/30 pointer-events-none z-10"></div> {/* Sun Orbit */}
      <div className="absolute inset-[9%] rounded-full border border-dotted border-slate-300/30 pointer-events-none z-10"></div>  {/* Mercury Orbit */}

      {/* 🚀 NATAL PLANETS HANDS (INNER CIRCLE) */}
      {natalPlanets?.map(p => {
           const rot = p.fullDegree;
           return (
             <div key={`orrery-natal-${p.planet}`} className="absolute w-[2px] z-20 origin-bottom flex flex-col items-center justify-start pointer-events-none has-[button:hover]:z-[250]" style={{ height: '17.5%', bottom: '50%', left: 'calc(50% - 1px)', transform: `rotate(${rot}deg)` }}>
                <button type="button" onClick={() => onSymbolClick?.(planetInfo(p, 'Natal', lagnaIndex))} className={`relative pointer-events-auto cursor-pointer group flex items-center justify-center w-4.5 h-4.5 bg-white rounded-full border border-slate-300 shadow-md z-40 hover:scale-125 transition-transform ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`} style={{ transform: `rotate(-${rot}deg)` }}>
                   <span className="font-bold text-[9px] pb-[1px]">{AstroEngine.PLANET_SYMBOLS[p.planet]}</span>
                   <InfoTooltip title={`${p.planet} (Natal)`} subtitle={`${(p.fullDegree || 0).toFixed(1)} deg`} />
                </button>
                <div className={`w-[1px] h-full ${colors[p.planet]} opacity-60`}></div>
             </div>
           );
      })}

      {/* 🚀 FIXED HIGH-PRECISION ORRERY INDICATOR HANDS (OUTER ORBITS) */}
      {transits?.map(p => {
           const rot = p.fullDegree;
           return (
             <div key={`orrery-${p.planet}`} className="absolute w-[2px] z-30 origin-bottom flex flex-col items-center justify-start pointer-events-none has-[button:hover]:z-[250]" style={{ height: lengths[p.planet] || '30%', bottom: '50%', left: 'calc(50% - 1px)', transform: `rotate(${rot}deg)` }}>
                <button type="button" onClick={() => onSymbolClick?.(planetInfo(p, 'Transit', lagnaIndex))} className={`relative pointer-events-auto cursor-pointer group flex items-center justify-center w-5 h-5 bg-white rounded-full border border-slate-300 shadow-md z-45 hover:scale-125 transition-transform ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`} style={{ transform: `rotate(-${rot}deg)` }}>
                   <span className="font-bold text-[10px] pb-[1px]">{AstroEngine.PLANET_SYMBOLS[p.planet]}</span>
                   <span className="text-[6px] align-super text-amber-600 font-sans font-black">t</span>
                   <InfoTooltip title={`${p.planet} (Transit)`} subtitle={`${(p.fullDegree || 0).toFixed(1)} deg`} />
                </button>
                <div className={`w-[2.5px] h-full ${colors[p.planet]} opacity-85`}></div>
             </div>
           );
      })}
      <div className="absolute w-8 h-8 bg-blue-100 rounded-full border-[3px] border-blue-400 shadow flex items-center justify-center z-50 text-md">🌍</div>
    </div>
  );
};

const WatchFace = ({ time, transits, natalPlanets, lagnaIndex, sunTimes, onSymbolClick }) => {
  const timeDeg = { s: (time.getSeconds() / 60) * 360, m: ((time.getMinutes() + time.getSeconds() / 60) / 60) * 360, h: ((time.getHours() % 12 + time.getMinutes() / 60) / 12) * 360 };
  const currentSunDeg = ((time.getHours() + time.getMinutes() / 60 + 12) % 24) * 15;
  const sunsetDeg = sunTimes ? ((sunTimes.sunset.frac + 12) % 24) * 15 : 270;
  const sunriseDeg = sunTimes ? ((sunTimes.sunrise.frac + 12) % 24) * 15 : 90;
  const sunTransit = transits?.find(p => p.planet === 'Sun');
  const moonTransit = transits?.find(p => p.planet === 'Moon');
  const lunarElongation = sunTransit && moonTransit ? ((moonTransit.fullDegree - sunTransit.fullDegree + 360) % 360) : 0;
  const tithiNum = Math.floor(lunarElongation / 12) + 1;
  const tithiNames = "Pratipada,Dwitiya,Tritiya,Chaturthi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dwadashi,Trayodashi,Chaturdashi,Purnima,Pratipada,Dwitiya,Tritiya,Chaturthi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dwadashi,Trayodashi,Chaturdashi,Amavasya".split(',');
  const tithiInfo = sunTransit && moonTransit
    ? `${tithiNames[(tithiNum || 1) - 1] || 'Unknown'} • ${tithiNum <= 15 ? 'Shukla Paksha' : 'Krishna Paksha'}`
    : 'Calculating...';
  const moonDialDeg = sunTransit && moonTransit
    ? (currentSunDeg - lunarElongation + 360) % 360
    : currentSunDeg;

  const renderPlanets = (planets, baseTopPercent, isTransit) => {
    if (!planets || !Array.isArray(planets)) return null;
    const grouped = {};
    planets.forEach(p => {
      if (!p) return;
      const idx = isNaN(p.rasiIndex) ? 0 : p.rasiIndex;
      grouped[idx] = grouped[idx] || [];
      grouped[idx].push(p);
    });

    return Object.keys(grouped).map(rasiIndexStr => {
      const rasiIndex = parseInt(rasiIndexStr, 10);
      const group = grouped[rasiIndexStr];
      const centerAngle = rasiIndex * 30 + 15;

      return group.map((p, idx) => {
        const angleOffset = (idx - (group.length - 1) / 2) * 5.5;
        const angle = centerAngle + angleOffset;
        return (
          <div key={`${p.planet}-${isTransit ? 'tr' : 'nt'}`} className="absolute inset-0 pointer-events-none z-20 has-[button:hover]:z-[250]" style={{ transform: `rotate(${angle}deg)` }}>
            <button
              type="button"
              className={`absolute left-1/2 -translate-x-1/2 pointer-events-auto cursor-pointer group font-serif font-bold text-[10px] md:text-[14px] drop-shadow-sm hover:scale-150 transition-transform ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`}
              style={{ top: `${baseTopPercent}%`, transform: `rotate(-${angle}deg)` }}
              onClick={() => onSymbolClick?.(planetInfo(p, isTransit ? 'Transit' : 'Natal', lagnaIndex))}
            >
              <span>{AstroEngine.PLANET_SYMBOLS[p.planet]}</span>
              {isTransit && <span className="text-[6px] align-super text-amber-600 font-sans font-black">t</span>}
              <InfoTooltip title={`${p.planet}${isTransit ? ' Transit' : ' Natal'}`} subtitle={`${(p.fullDegree || 0).toFixed(1)} deg`} />
            </button>
          </div>
        );
      });
    });
  };

  return (
    <div className="relative w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] md:w-[500px] md:h-[500px] lg:w-[550px] lg:h-[550px] rounded-full bg-[#fdfde8] shadow-2xl flex items-center justify-center font-serif shrink-0 select-none animate-in fade-in duration-300">
      <div className="absolute inset-0 rounded-full border-[3px] border-[#d8d8b6] bg-white"></div>
      <div className="absolute inset-[6%] rounded-full border border-[#d8d8b6] bg-[#fbfbf0]"></div>
      <div className="absolute inset-[12%] rounded-full border border-[#d8d8b6] bg-[#fdfde8]"></div>
      <div className="absolute inset-[18%] rounded-full border border-[#d8d8b6] bg-[#fbfbf0]"></div>
      <div className="absolute inset-[26%] rounded-full border border-[#d8d8b6] bg-[#fdfde8]"></div>
      
      <div className="absolute inset-[34%] rounded-full border border-[#d8d8b6] shadow-inner overflow-hidden" style={{ background: `conic-gradient(from 0deg, #bae6fd 0deg, #bae6fd ${sunsetDeg}deg, #1e293b ${sunsetDeg}deg, #1e293b ${sunriseDeg}deg, #bae6fd ${sunriseDeg}deg)` }}><div className="absolute inset-[25%] rounded-full bg-[#fdfde8] border border-slate-300"></div></div>
      
      <div className="absolute w-[2px] z-30 origin-bottom flex flex-col items-center justify-start pointer-events-none has-[button:hover]:z-[250]" style={{ height: '34%', bottom: '50%', left: 'calc(50% - 1px)', transform: `rotate(${currentSunDeg}deg)` }}>
         <button type="button" onClick={() => onSymbolClick?.({ title: '24-Hour Sunclock', subtitle: 'Diurnal Indicator', text: 'This hand completes one revolution every 24 hours. The light band shows daytime and the dark band shows nighttime.' })} style={{ transform: `rotate(-${currentSunDeg}deg)` }} className="pointer-events-auto cursor-pointer group bg-amber-400 rounded-full border border-amber-600 text-[10px] w-4 h-4 flex items-center justify-center mt-1 font-sans shadow hover:scale-125 transition-transform">☀️<InfoTooltip title="Sunclock" subtitle="24-hour hand" /></button>
         <div className="w-[1.5px] h-full bg-amber-400/80"></div>
      </div>

      <div className="absolute w-[2px] z-20 origin-bottom flex flex-col items-center justify-start pointer-events-none has-[button:hover]:z-[250]" style={{ height: '28%', bottom: '50%', left: 'calc(50% - 1px)', transform: `rotate(${moonDialDeg}deg)` }}>
         <button type="button" onClick={() => onSymbolClick?.({ title: 'Lunar Position & Tithi', subtitle: tithiInfo, text: `The Moon hand is derived from the angular separation between the transit Moon and transit Sun.\n\nCurrent tithi: ${tithiInfo}\nSun-Moon distance: ${lunarElongation.toFixed(2)} degrees.` })} style={{ transform: `rotate(-${moonDialDeg}deg)` }} className="pointer-events-auto cursor-pointer group bg-slate-100 rounded-full border border-slate-400 text-[10px] w-4 h-4 flex items-center justify-center mt-1 font-sans shadow hover:scale-125 transition-transform">🌙<InfoTooltip title="Moon hand" subtitle={tithiInfo} /></button>
         <div className="w-[1.5px] h-full bg-slate-300/80"></div>
      </div>

      <BaseRings lagnaIndex={lagnaIndex} onSymbolClick={onSymbolClick} />
{renderPlanets(transits, 20.5, true)}
      {renderPlanets(natalPlanets, 28.5, false)}
      <div className="absolute w-3 h-3 bg-slate-800 rounded-full z-40"></div>
      <div className="absolute w-1.5 bg-slate-800 rounded-full z-30 origin-bottom" style={{ height: '35%', bottom: '50%', left: 'calc(50% - 3px)', transform: `rotate(${timeDeg.h}deg)` }}></div>
      <div className="absolute w-1 bg-slate-600 rounded-full z-30 origin-bottom" style={{ height: '45%', bottom: '50%', left: 'calc(50% - 2px)', transform: `rotate(${timeDeg.m}deg)` }}></div>
      <div className="absolute w-0.5 bg-red-600 rounded-full z-30 origin-bottom" style={{ height: '50%', bottom: '50%', left: 'calc(50% - 1px)', transform: `rotate(${timeDeg.s}deg)` }}></div>
    </div>
  );
};

export default function AstroWatchView({
  profile,
  savedProfiles = [],
  currentProfileName,
  onSelectProfile,
  onOpenQuickEdit,
  onOpenProfileManager,
  onBack,
  geminiKey,
  astroLevel = 'beginner',
  language = 'English',
  watchViewMode,
  onChangeWatchViewMode
}) {
  const [preciseToggle, setPreciseToggle] = useState(() => localStorage.getItem('use_precise_api') === 'true');
  const [calcTrigger, setCalcTrigger] = useState(0);
  const [locMode, setLocMode] = useState('current'); // 'current', 'birth', 'astrologer'
  useEffect(() => {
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

  const [viewModeState, setViewModeState] = useState('calendar'); 
  const viewMode = watchViewMode || viewModeState;
  const setViewMode = (val) => {
    setViewModeState(val);
    if (onChangeWatchViewMode) {
      onChangeWatchViewMode(val);
    }
  };

  const generateWatchProfileId = (p) => {
    if (!p) return '';
    if (p.id) return p.id;
    const name = String(p.name || '').trim().toLowerCase();
    const dob = String(p.dob || '').trim();
    return `${name}_${dob}`.replace(/[^a-z0-9_-]/g, '_');
  };
  const [popupInfo, setPopupInfo] = useState(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - dragPosition.x,
      y: e.clientY - dragPosition.y
    };
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e) => {
      setDragPosition({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    };
    const handleMouseUp = () => {
      setIsDragging(false);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  useEffect(() => {
    setDragPosition({ x: 0, y: 0 });
  }, [popupInfo]);

  const [time, setTime] = useState(new Date());
  const [isRealtime, setIsRealtime] = useState(true);
  const [timeMode, setTimeMode] = useState('realtime'); // 'realtime', 'custom', 'natal'
  const [localTimeStr, setLocalTimeStr] = useState('');

  const getNatalDateObj = useMemo(() => {
    if (!profile || !profile.dob) return null;
    const parts = String(profile.dob).split('-');
    let y = 2000, m = 1, d = 1;
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        [y, m, d] = parts.map(Number);
      } else {
        [d, m, y] = parts.map(Number);
      }
    }
    const timeStr = profile.time || profile.tob || '12:00';
    const [hr, min] = String(timeStr).split(':').map(Number);
    if (![y, m, d, hr, min].every(Number.isFinite)) return null;
    return new Date(y, m - 1, d, hr, min, 0);
  }, [profile]);

  useEffect(() => {
    if (time) {
      const formatted = new Date(time.getTime() - time.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      setLocalTimeStr(formatted);
    }
  }, [time]);

  const handleWatchClick = (clickData) => {
    setPopupInfo(clickData);
  };

  const coreAstro = useMemo(() => {
    return getPositionsForProfile(profile);
  }, [profile, preciseToggle, calcTrigger]);

  useEffect(() => {
    if (!isRealtime) return;
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [isRealtime]);

  const natalPlanets = useMemo(() => {
    if (!coreAstro) return [];
    return coreAstro.planets.map(p => ({ planet: p.planet, fullDegree: p.fullDegree, rasiIndex: p.rasiIndex, isRetro: p.isRetro }));
  }, [coreAstro]);

  const lagnaIndex = coreAstro ? coreAstro.lagnaIndex : 0;
  const lagnaDegree = coreAstro ? coreAstro.lagnaDegree : 0;
  const functionalNature = AstroEngine.FUNCTIONAL_ROLES[lagnaIndex] || AstroEngine.FUNCTIONAL_ROLES[0];

  const resolvedLoc = useMemo(() => {
    if (!profile) {
      return { lat: 17.3850, lon: 78.4867, tzone: 5.5, city: 'Hyderabad' };
    }
    if (locMode === 'astrologer') {
      return { lat: 17.3850, lon: 78.4867, tzone: 5.5, city: 'Hyderabad (Astrologer)' };
    }
    if (locMode === 'birth') {
      return {
        lat: numOr(profile.lat, 17.3850),
        lon: numOr(profile.lon, 78.4867),
        tzone: numOr(profile.tzone, 5.5),
        city: profile.city || 'Birth Location'
      };
    }
    // Default: 'current' (Current location of the profile chosen)
    const sameAsBirth = profile.sameAsBirth !== false;
    return {
      lat: sameAsBirth ? numOr(profile.lat, 17.3850) : numOr(profile.currentLat, numOr(profile.lat, 17.3850)),
      lon: sameAsBirth ? numOr(profile.lon, 78.4867) : numOr(profile.currentLon, numOr(profile.lon, 78.4867)),
      tzone: sameAsBirth ? numOr(profile.tzone, 5.5) : numOr(profile.currentTzone, numOr(profile.tzone, 5.5)),
      city: sameAsBirth ? (profile.city || 'Birth Location') : (profile.currentCity || profile.city || 'Current Location')
    };
  }, [profile, locMode]);

  const activeProfileForDials = useMemo(() => {
    if (!profile) return null;
    return {
      ...profile,
      lat: resolvedLoc.lat,
      lon: resolvedLoc.lon,
      tzone: resolvedLoc.tzone,
      city: resolvedLoc.city
    };
  }, [profile, resolvedLoc]);

  const transits = useMemo(() => {
    if (!profile) return [];
    const tp = getTransitPositions(time, resolvedLoc.lat, resolvedLoc.lon, resolvedLoc.tzone);
    return tp ? tp.planets : [];
  }, [resolvedLoc, time, preciseToggle, calcTrigger]);

  const sunTimes = useMemo(() => {
    return AstroEngine.getSunTimes(time, resolvedLoc.lat, resolvedLoc.lon, resolvedLoc.tzone);
  }, [resolvedLoc, time]);

  const dasaResult = useMemo(() => {
    if (!profile) return null;
    const moonDegree = coreAstro ? coreAstro.moonDegree : 0;
    return AstroEngine.getDasaData(profile, time, moonDegree);
  }, [profile, time, coreAstro]);

  const currentDasa = useMemo(() => dasaResult?.current || {}, [dasaResult]);
  const upcomingDasas = useMemo(() => dasaResult?.upcoming || [], [dasaResult]);

  return (
    <div className="min-h-screen bg-[#ececd6] text-slate-800 font-sans antialiased flex flex-col">

      <div className="flex-grow min-h-0 flex flex-col lg:flex-row gap-4 p-4">
        <main className="flex-1 min-w-0 flex flex-col items-center justify-start relative overflow-hidden">
          <div className="mb-4 flex flex-col items-center gap-2.5 shrink-0 w-full max-w-5xl px-2">
            <div className="flex bg-slate-800 rounded-full p-1 text-[11px] font-black shadow-lg flex-wrap justify-center gap-1">
              <button 
                onClick={() => setViewMode('chart')} 
                className={`px-4 py-1.5 rounded-full transition-all duration-200 uppercase tracking-wider ${viewMode === 'chart' ? 'bg-amber-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
              >
                Transit Watch
              </button>
              <button 
                onClick={() => setViewMode('orrery')} 
                className={`px-4 py-1.5 rounded-full transition-all duration-200 uppercase tracking-wider ${viewMode === 'orrery' ? 'bg-cyan-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
              >
                Cosmic Orrery
              </button>
              <button 
                onClick={() => setViewMode('calendar')} 
                className={`px-4 py-1.5 rounded-full transition-all duration-200 uppercase tracking-wider ${viewMode === 'calendar' ? 'bg-emerald-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
              >
                Calendar
              </button>
              <button 
                onClick={() => setViewMode('muhurtha')} 
                className={`px-4 py-1.5 rounded-full transition-all duration-200 uppercase tracking-wider ${viewMode === 'muhurtha' ? 'bg-[#fbbf24] text-[#1c0b00] shadow' : 'text-slate-300 hover:text-white'}`}
              >
                Muhurtha Dial
              </button>
            </div>

            {/* TOP PROFILE BAR BELOW ASTROWATCH TABS */}
            {savedProfiles && savedProfiles.length > 0 && (
              <div className="w-full bg-[#fdfde8] border border-amber-300/80 rounded-2xl px-3.5 py-2 shadow-sm flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2 flex-1 min-w-[260px]">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-900 uppercase tracking-wider shrink-0">
                    <User size={13} className="text-amber-600" />
                    <span>Native Profile:</span>
                  </div>
                  <div className="flex-1 max-w-xs min-w-[170px]">
                    <SearchableDropdown
                      options={savedProfiles}
                      value={profile?.id || (profile?.name ? generateWatchProfileId(profile) : '')}
                      onChange={(selectedId) => {
                        const target = savedProfiles.find(p => (p.id && p.id === selectedId) || generateWatchProfileId(p) === selectedId);
                        if (target && onSelectProfile) {
                          onSelectProfile(target);
                        } else if (onSelectProfile) {
                          onSelectProfile(selectedId);
                        }
                      }}
                      placeholder="Select Profile..."
                      buttonClassName="w-full bg-white border border-slate-300 hover:border-amber-500 text-slate-800 py-1 px-2.5 rounded-lg text-xs font-semibold shadow-sm flex items-center justify-between truncate"
                      groupByCategory={true}
                    />
                  </div>
                  {onOpenQuickEdit && (
                    <button
                      onClick={onOpenQuickEdit}
                      className="p-1.5 bg-amber-100/70 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-lg transition-colors shrink-0"
                      title="Edit Native Details"
                    >
                      <Edit3 size={13} />
                    </button>
                  )}
                  {onOpenProfileManager && (
                    <button
                      onClick={onOpenProfileManager}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1 shrink-0"
                      title="Manage Saved Profiles"
                    >
                      <Users size={13} />
                      <span className="hidden sm:inline text-[11px]">Manage</span>
                    </button>
                  )}
                </div>

                {profile && (
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium flex-wrap">
                    <span className="font-serif font-bold text-amber-950 text-xs px-2.5 py-0.5 bg-amber-100 border border-amber-200 rounded-lg truncate max-w-[160px]" title={profile.name}>
                      {profile.name || 'Unknown'}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900 capitalize shrink-0">
                      {profile.category || 'Family'}
                    </span>
                    {profile.dob && (
                      <span className="flex items-center gap-1 text-slate-700 font-semibold truncate" title={`DOB: ${profile.dob} ${profile.time || ''}`}>
                        <CalendarIcon size={11} className="text-amber-600 shrink-0" />
                        <span>{profile.dob}{profile.time ? ` (${profile.time})` : ''}</span>
                      </span>
                    )}
                    {(profile.city || profile.currentCity) && (
                      <span className="flex items-center gap-1 text-slate-700 font-semibold truncate" title={`Location: ${profile.currentCity || profile.city}`}>
                        <MapPin size={11} className="text-emerald-600 shrink-0" />
                        <span>{profile.currentCity || profile.city}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-start justify-center flex-1 w-full min-h-0 overflow-auto pb-4">
          {viewMode === 'chart' && <WatchFace time={time} transits={transits} natalPlanets={natalPlanets} lagnaIndex={lagnaIndex} sunTimes={sunTimes} onSymbolClick={handleWatchClick} />}
          {viewMode === 'orrery' && <CosmicOrrery transits={transits} natalPlanets={natalPlanets} lagnaIndex={lagnaIndex} sunTimes={sunTimes} onSymbolClick={handleWatchClick} />}
          {viewMode === 'muhurtha' && <MuhurthaDialView profile={activeProfileForDials} time={time} geminiKey={geminiKey} astroLevel={astroLevel} language={language} />}
          {viewMode === 'calendar' && <CalendarModule profile={activeProfileForDials} time={time} />}
          </div>
        </main>

        <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-4 h-auto lg:h-[calc(100vh-120px)]">
          {/* VIMSHOTTARI DASA BOX */}
          <div className="bg-white border-2 border-green-800 rounded-2xl overflow-hidden shadow-lg w-full h-[300px] lg:h-auto lg:flex-grow flex flex-col min-h-0">
            <div className="bg-green-800 text-white px-4 py-3 text-xs font-bold uppercase flex items-center gap-2 shrink-0">
              <Sparkles size={14}/> Vimshottari Dasa
            </div>
            
            <div className="bg-slate-50 flex-1 overflow-y-auto p-3 custom-scrollbar">
              {upcomingDasas.filter(dasa => {
                if (!profile?.dod) return true;
                return new Date(dasa.dateStr) <= new Date(profile.dod);
              }).map((dasa, i) => {
                const md = String(AstroEngine.PLANET_SHORTS[dasa.planets[0]]);
                const ad = String(AstroEngine.PLANET_SHORTS[dasa.planets[1]]);
                const isCurrent = currentDasa && currentDasa.mahadasha === dasa.planets[0] && currentDasa.antardasha === dasa.planets[1];

                return (
                  <details key={i} className={`mb-2 border rounded-xl shadow-sm group transition-all ${isCurrent ? 'bg-green-50 border-green-400 ring-1 ring-green-400' : 'bg-white border-slate-200'}`}>
                    <summary className="list-none cursor-pointer p-3 text-sm font-bold flex items-center hover:bg-slate-50 transition-colors rounded-xl outline-none">
                      <span className={`text-[10px] mr-3 transition-transform duration-200 group-open:rotate-90 ${isCurrent ? 'text-green-600' : 'text-blue-500'}`}>▶</span>
                      <span className={`w-7 text-center ${AstroEngine.PLANET_TEXT_COLORS[dasa.planets[0]] || 'text-slate-700'}`}>{md}</span>
                      <span className="text-slate-300 mx-1">▶</span>
                      <span className={`w-7 text-center ${AstroEngine.PLANET_TEXT_COLORS[dasa.planets[1]] || 'text-slate-700'}`}>{ad}</span>
                      <span className={`ml-auto text-xs ${isCurrent ? 'text-green-700 font-extrabold' : 'text-slate-500 font-normal'}`}>
                        {isCurrent ? `CURRENT (Ends: ${dasa.endDateStr})` : String(dasa.dateStr)}
                      </span>
                    </summary>
                    
                    <div className="px-2 pb-2 pt-1 border-t border-slate-100 bg-slate-50/50 rounded-b-xl text-xs">
                      {dasa.pd && dasa.pd.length > 0 ? (
                        dasa.pd.map((pd, j) => {
                          const pdName = String(AstroEngine.PLANET_SHORTS[pd.planet]);
                          return (
                            <div key={j} className="flex justify-between items-center py-1.5 px-6 text-slate-600 border-b border-slate-200/50 last:border-0 hover:bg-slate-100/50 rounded">
                              <span className="flex gap-2">
                                <span className="text-slate-400">{md} - {ad} -</span> 
                                <span className={`font-bold ${AstroEngine.PLANET_TEXT_COLORS[pd.planet] || 'text-slate-700'}`}>{pdName}</span>
                              </span>
                              <span>{pd.dateStr}</span>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-slate-400 italic px-4 py-2 text-center">PD calculations not available for this period.</div>
                      )}
                    </div>
                  </details>
                );
              })}
            </div>
          </div>

          {/* LOCATION CONTROL BOX */}
          <div className="bg-[#fdfbf6] border border-amber-200 rounded-2xl shadow-lg p-4 shrink-0 transition-all">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-amber-200/50">
              <div className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                OBSERVATION LOCATION
              </div>
              <div className="bg-amber-100/70 border border-amber-300 px-2 py-0.5 rounded text-[9.5px] font-bold text-amber-800 max-w-[150px] truncate" title={resolvedLoc.city}>
                {resolvedLoc.city}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-3 text-xs font-bold text-slate-800 cursor-pointer">
                <input 
                  type="radio" 
                  name="locMode" 
                  value="current"
                  checked={locMode === 'current'} 
                  onChange={() => setLocMode('current')}
                  className="w-3.5 h-3.5 cursor-pointer accent-amber-600 animate-in zoom-in-50" 
                />
                <span className={locMode === 'current' ? "text-slate-900 font-extrabold" : "text-slate-650 font-medium"}>
                  Person's Current: <span className="text-slate-500 font-normal">{profile?.sameAsBirth !== false ? (profile?.city || 'Birth Loc') : (profile?.currentCity || 'Rishikesh')}</span>
                </span>
              </label>

              <label className="flex items-center gap-3 text-xs font-bold text-slate-800 cursor-pointer">
                <input 
                  type="radio" 
                  name="locMode" 
                  value="astrologer"
                  checked={locMode === 'astrologer'} 
                  onChange={() => setLocMode('astrologer')}
                  className="w-3.5 h-3.5 cursor-pointer accent-amber-600" 
                />
                <span className={locMode === 'astrologer' ? "text-slate-900 font-extrabold" : "text-slate-650 font-medium"}>
                  Astrologer (Hyderabad)
                </span>
              </label>

              <label className="flex items-center gap-3 text-xs font-bold text-slate-800 cursor-pointer">
                <input 
                  type="radio" 
                  name="locMode" 
                  value="birth"
                  checked={locMode === 'birth'} 
                  onChange={() => setLocMode('birth')}
                  className="w-3.5 h-3.5 cursor-pointer accent-amber-600" 
                />
                <span className={locMode === 'birth' ? "text-slate-900 font-extrabold" : "text-slate-650 font-medium"}>
                  Person's Birth: <span className="text-slate-500 font-normal">{profile?.city || 'Hyderabad'}</span>
                </span>
              </label>
            </div>
            
            <div className="mt-2.5 pt-2 border-t border-amber-100/50 text-[10px] text-slate-500 font-mono flex items-center justify-between">
              <span>Lat: {resolvedLoc.lat.toFixed(4)}°</span>
              <span>Lon: {resolvedLoc.lon.toFixed(4)}°</span>
              <span>TZ: UTC+{resolvedLoc.tzone}</span>
            </div>
          </div>

          {/* TIME CONTROL BOX */}
          <div className="bg-[#fdfbf6] border border-amber-200 rounded-2xl shadow-lg p-4 shrink-0 transition-all">
            
            {/* HEADER WITH NEW DIGITAL CLOCK DISPLAY */}
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-amber-200/50">
              <div className="text-[11px] font-extrabold text-slate-700 uppercase flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg> 
                TIME CONTROL
              </div>
              
              {/* LIVE WATCH BADGE */}
              <div className="bg-white border border-amber-200 px-2 py-1 rounded text-[10px] font-bold text-amber-700 shadow-inner tabular-nums tracking-wide">
                {time.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} • {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {/* NATAL (PERSON'S BIRTH) RADIO */}
              <label className="flex items-center gap-3 text-sm font-bold text-slate-800 cursor-pointer">
                <input 
                  type="radio" 
                  name="watchTimeMode" 
                  checked={timeMode === 'natal'} 
                  onChange={() => {
                    setTimeMode('natal');
                    setIsRealtime(false);
                    if (getNatalDateObj) {
                      setTime(getNatalDateObj);
                    }
                    setLocMode('birth');
                  }}
                  className="w-4 h-4 cursor-pointer accent-amber-800" 
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={timeMode === 'natal' ? "text-amber-950 font-bold" : "text-slate-600 font-medium"}>
                    Natal (Person's Birth)
                  </span>
                  {profile?.dob && (
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">
                      {profile.dob} {profile.time || profile.tob || ''}
                    </span>
                  )}
                </div>
              </label>

              {/* CUSTOM RADIO */}
              <label className="flex items-center gap-3 text-sm font-bold text-slate-800 cursor-pointer">
                <input 
                  type="radio" 
                  name="watchTimeMode" 
                  checked={timeMode === 'custom'} 
                  onChange={() => {
                    setTimeMode('custom');
                    setIsRealtime(false);
                  }}
                  className="w-4 h-4 cursor-pointer accent-slate-800" 
                />
                <span className={timeMode === 'custom' ? "text-slate-900" : "text-slate-600 font-medium"}>Custom</span>
              </label>
              
              {/* REALTIME RADIO */}
              <label className="flex items-center gap-3 text-sm font-bold text-slate-800 cursor-pointer">
                <input 
                  type="radio" 
                  name="watchTimeMode" 
                  checked={timeMode === 'realtime'} 
                  onChange={() => {
                    setTimeMode('realtime');
                    setIsRealtime(true);
                    setTime(new Date()); 
                  }}
                  className="w-4 h-4 cursor-pointer accent-green-600" 
                />
                <div className="flex items-center gap-2">
                  {isRealtime && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.6)]"></span>}
                  <span className={timeMode === 'realtime' ? "text-slate-900" : "text-slate-600 font-medium"}>Realtime</span>
                </div>
              </label>

              {/* EXPANDING TIME BUTTONS & EXACT CALENDAR PICKER */}
              {!isRealtime && (
                <div className="mt-2 pt-3 border-t border-slate-200/60 animate-in slide-in-from-top-2 fade-in duration-200">
                  
                  {/* NEW: EXACT DATE/TIME INPUT */}
                  <div className="mb-2">
                    <input 
                      type="datetime-local" 
                      value={localTimeStr}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLocalTimeStr(val);
                        if (val) {
                          const newDate = new Date(val);
                          if (!isNaN(newDate.getTime())) {
                            // Only update parent state if year is complete (>= 1000) to prevent input locking during typing
                            if (newDate.getFullYear() >= 1000) {
                              setTime(newDate);
                            }
                          }
                        }
                      }}
                      onBlur={() => {
                        if (time) {
                          const formatted = new Date(time.getTime() - time.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                          setLocalTimeStr(formatted);
                        }
                      }}
                      className="w-full text-xs p-2 border border-amber-200 rounded-lg text-slate-700 bg-white shadow-inner focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-medium cursor-pointer"
                    />
                  </div>

                  {/* QUICK JUMP BUTTONS */}
                  <div className="flex justify-between gap-1">
                    <button onClick={() => { const d = new Date(time); d.setDate(d.getDate() - 1); setTime(d); }} className="flex-1 py-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold rounded-lg transition-colors">-1D</button>
                    <button onClick={() => { const d = new Date(time); d.setDate(d.getDate() + 1); setTime(d); }} className="flex-1 py-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold rounded-lg transition-colors">+1D</button>
                    <button onClick={() => { const d = new Date(time); d.setMonth(d.getMonth() - 1); setTime(d); }} className="flex-1 py-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold rounded-lg transition-colors">-1M</button>
                    <button onClick={() => { const d = new Date(time); d.setMonth(d.getMonth() + 1); setTime(d); }} className="flex-1 py-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold rounded-lg transition-colors">+1M</button>
                    <button onClick={() => { const d = new Date(time); d.setFullYear(d.getFullYear() - 1); setTime(d); }} className="flex-1 py-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold rounded-lg transition-colors">-1Y</button>
                    <button onClick={() => { const d = new Date(time); d.setFullYear(d.getFullYear() + 1); setTime(d); }} className="flex-1 py-1.5 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold rounded-lg transition-colors">+1Y</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
    </div>
      {popupInfo ? (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setPopupInfo(null)}>
          <div 
            className="bg-[#fdfde8] border-2 border-amber-600 rounded-xl p-6 max-w-md w-full shadow-2xl relative text-left animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto" 
            onClick={e => e.stopPropagation()}
            style={{ transform: `translate(${dragPosition.x}px, ${dragPosition.y}px)` }}
          >
            <button onClick={() => setPopupInfo(null)} className="absolute top-3 right-3 text-slate-400 hover:text-red-500"><X size={20} /></button>
            <div className="flex items-center gap-3 mb-4 border-b border-amber-200 pb-3 cursor-move select-none" onMouseDown={handleMouseDown}>
              <Sparkles className="text-amber-500 shrink-0" size={28} />
              <div>
                <h3 className="font-bold font-serif text-lg text-green-900 leading-none mb-1">{String(popupInfo.title)}</h3>
                {popupInfo.subtitle ? <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{String(popupInfo.subtitle)}</p> : null}
              </div>
            </div>

            <div className="mb-4 bg-white p-4 rounded-lg shadow-inner border border-amber-100 min-h-[80px]">
              {popupInfo.isLoadingAI ? (
                <div className="flex flex-col items-center gap-2 text-amber-600 py-4"><Loader2 className="w-6 h-6 animate-spin" /><span className="text-xs font-bold font-serif">Consulting AI...</span></div>
              ) : popupInfo.aiText ? (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-amber-600">
                      <Cpu size={12} /> AI Prediction
                    </div>
                    <AiReadingToolbar
                      text={popupInfo.aiText}
                      title={`${popupInfo.title || 'Chart Reading'}${popupInfo.subtitle ? ` - ${popupInfo.subtitle}` : ''}`}
                      profile={profile}
                      type="general"
                      compact={true}
                    />
                  </div>
                  <p className="text-sm text-slate-800 font-serif leading-relaxed italic border-l-2 border-amber-300 pl-3 max-h-96 overflow-y-auto pr-4">{String(popupInfo.aiText)}</p>
                </div>
              ) : (
                <div>
                  <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1 font-sans">Classical Significance</div>
                  <p className="text-sm text-slate-650 font-serif leading-relaxed whitespace-pre-wrap">{String(popupInfo.text || '')}</p>
                </div>
              )}
            </div>

            {popupInfo.aiText && (
              <div>
                 <div className="text-[10px] uppercase font-bold tracking-widest text-slate-450 mb-1 font-sans">Classical Significance</div>
                 <p className="text-sm text-slate-600 font-serif leading-relaxed whitespace-pre-wrap">{String(popupInfo.text || '')}</p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
