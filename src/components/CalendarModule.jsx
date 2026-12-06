import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sun, Moon, Info } from 'lucide-react';
import { generateCalendarMonth } from '../utils/calendarEngine.js';
import { OfflineEphemeris, AstroEngine } from '../utils/ephemerisEngine.js';

export default function CalendarModule({ profile, time }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isPurnimant, setIsPurnimant] = useState(false);
  const [calendarMode, setCalendarMode] = useState('lunar'); // 'lunar' or 'solar'
  const [solarRegion, setSolarRegion] = useState('bangla'); // 'bangla' or 'tamil'
  const [selectedDay, setSelectedDay] = useState(null);
  
  const lastSyncedTimeRef = useRef({ day: null, month: null, year: null });
  const lastSelectedDaySyncedRef = useRef({ day: null, month: null, year: null });
  const lastViewedMonthRef = useRef({ month: null, year: null });

  // Sync calendar view when time prop changes
  useEffect(() => {
    if (!time) return;
    const targetDate = new Date(time);
    const day = targetDate.getDate();
    const month = targetDate.getMonth() + 1;
    const year = targetDate.getFullYear();
    
    const lastSynced = lastSyncedTimeRef.current;
    if (day !== lastSynced.day || month !== lastSynced.month || year !== lastSynced.year) {
      setCurrentDate(targetDate);
      lastSyncedTimeRef.current = { day, month, year };
    }
  }, [time]);
  
  // Default to New Delhi coordinates if profile not set
  const lat = profile?.lat ? Number(profile.lat) : 28.6139;
  const lon = profile?.lon ? Number(profile.lon) : 77.2090;
  const tzone = profile?.tzone ? Number(profile.tzone) : 5.5;

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const LUNAR_MONTH_NAMES = ["Chaitra","Vaishakha","Jyeshtha","Ashadha","Shravana","Bhadrapada","Ashvin","Kartika","Margashirsha","Pausha","Magha","Phalguna"];

  // Extract date, hour, and minute to throttle re-renders (only re-generate calendar when minute changes, not every second)
  const timeKey = useMemo(() => {
    if (!time) return '';
    return `${time.getFullYear()}-${time.getMonth()}-${time.getDate()}-${time.getHours()}:${time.getMinutes()}`;
  }, [time]);

  // Generate calendar data for the current month view at the observation time
  const calendarData = useMemo(() => {
    return generateCalendarMonth(currentYear, currentMonth, lat, lon, tzone, isPurnimant, solarRegion, time);
  }, [currentYear, currentMonth, lat, lon, tzone, isPurnimant, solarRegion, timeKey]);

  // Calculate exact Panchang at the user-specified custom time for the selected day
  const selectedDayExactPanchang = useMemo(() => {
    if (!selectedDay) return null;
    
    const targetDate = new Date(selectedDay.date);
    if (time) {
      const t = new Date(time);
      targetDate.setHours(t.getHours(), t.getMinutes(), t.getSeconds(), t.getMilliseconds());
    } else {
      targetDate.setHours(12, 0, 0, 0);
    }
    
    try {
      const pos = OfflineEphemeris.getPositions(targetDate, lat, lon);
      const sunP = pos.planets.find(p => p.planet === 'Sun');
      const moonP = pos.planets.find(p => p.planet === 'Moon');
      if (sunP && moonP) {
        return AstroEngine.getPanchang(sunP.fullDegree, moonP.fullDegree, targetDate, lat, lon);
      }
    } catch (e) {
      console.error("Exact Panchang calculation error:", e);
    }
    return null;
  }, [selectedDay, time, lat, lon]);

  // Adjust Lunar Month based on Purnimant/Amanta settings for the selected day's exact Panchang
  const displayLunarMonth = useMemo(() => {
    if (!selectedDayExactPanchang) return selectedDay?.panchang?.lunarMonth || '';
    
    const cleanMonth = selectedDayExactPanchang.month.replace('Adhik ', '').replace('Nija / Shuddha ', '');
    const monthIdx = LUNAR_MONTH_NAMES.indexOf(cleanMonth);
    if (monthIdx === -1) return selectedDayExactPanchang.month;
    
    let monthPrefix = selectedDayExactPanchang.month.includes('Adhik') ? 'Adhik ' : (selectedDayExactPanchang.month.includes('Nija') ? 'Nija / Shuddha ' : '');
    
    let displayIdx = monthIdx;
    if (isPurnimant && selectedDayExactPanchang.tithiObj?.paksha === 'Krishna') {
      if (!selectedDayExactPanchang.month.includes('Adhik')) {
        displayIdx = (monthIdx + 1) % 12;
        monthPrefix = '';
      }
    }
    return monthPrefix + LUNAR_MONTH_NAMES[displayIdx];
  }, [selectedDayExactPanchang, selectedDay, isPurnimant]);

  // Update selectedDay when calendar month view changes or when the time date changes
  useEffect(() => {
    if (!calendarData || calendarData.length === 0) return;
    
    const targetDate = time ? new Date(time) : new Date();
    const targetDay = targetDate.getDate();
    const targetMonth = targetDate.getMonth() + 1;
    const targetYear = targetDate.getFullYear();
    
    const lastViewed = lastViewedMonthRef.current;
    const monthChanged = currentMonth !== lastViewed.month || currentYear !== lastViewed.year;
    
    const lastSelectedDaySynced = lastSelectedDaySyncedRef.current;
    const timeDateChanged = targetDay !== lastSelectedDaySynced.day || targetMonth !== lastSelectedDaySynced.month || targetYear !== lastSelectedDaySynced.year;
    
    if (monthChanged || timeDateChanged || !selectedDay) {
      if (currentYear === targetYear && currentMonth === targetMonth) {
        const matchingDay = calendarData.find(d => d.day === targetDay);
        if (matchingDay) {
          setSelectedDay(matchingDay);
        }
      } else {
        setSelectedDay(calendarData[0]);
      }
      
      lastViewedMonthRef.current = { month: currentMonth, year: currentYear };
      lastSelectedDaySyncedRef.current = { day: targetDay, month: targetMonth, year: targetYear };
    }
  }, [calendarData, currentYear, currentMonth, time, selectedDay]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 2, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth, 1));
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // Helper to get days of week
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Get leading empty cells for grid padding
  const firstDayOfWeek = new Date(currentYear, currentMonth - 1, 1).getDay();
  const emptyCells = Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`empty-${i}`} className="p-2 border border-transparent"></div>);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 xl:p-8 animate-in fade-in duration-500 text-slate-800 font-sans">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
            <CalendarIcon size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold font-serif text-slate-900">Vedic Calendar & Festivals</h2>
            <p className="text-xs text-slate-500 font-medium">Dual Solar-Lunar Ephemeris Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          <div className="flex items-center bg-slate-50 p-1 rounded-xl border border-slate-200">
            <button 
              onClick={() => setCalendarMode('lunar')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${calendarMode === 'lunar' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Lunar
            </button>
            <button 
              onClick={() => setCalendarMode('solar')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${calendarMode === 'solar' ? 'bg-white shadow-sm text-amber-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Solar
            </button>
          </div>

          {calendarMode === 'lunar' && (
            <div className="flex items-center bg-slate-50 p-1 rounded-xl border border-slate-200">
              <button 
                onClick={() => setIsPurnimant(false)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${!isPurnimant ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Amanta
              </button>
              <button 
                onClick={() => setIsPurnimant(true)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${isPurnimant ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Purnimant
              </button>
            </div>
          )}

          {/* Secondary Sub-Toggle: Visible only when 'Solar' is active */}
          {calendarMode === 'solar' && (
            <div className="flex items-center bg-amber-50/60 p-1 rounded-xl border border-amber-200 animate-in fade-in duration-200">
              <button 
                onClick={() => setSolarRegion('bangla')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${solarRegion === 'bangla' ? 'bg-amber-500 shadow-sm text-slate-950' : 'text-slate-600 hover:bg-white/50'}`}
              >
                Bangla
              </button>
              <button 
                onClick={() => setSolarRegion('tamil')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${solarRegion === 'tamil' ? 'bg-amber-500 shadow-sm text-slate-950' : 'text-slate-600 hover:bg-white/50'}`}
              >
                Tamil
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
            <button onClick={handlePrevMonth} className="p-1 hover:bg-slate-200 rounded-md transition-colors text-slate-600">
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-[120px] text-center font-bold text-sm">
              {monthNames[currentMonth - 1]} {currentYear}
            </span>
            <button onClick={handleNextMonth} className="p-1 hover:bg-slate-200 rounded-md transition-colors text-slate-600">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Main: Calendar Grid */}
        <div className="lg:col-span-2">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 pb-2">
                {day}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {emptyCells}
            {calendarData.map((dayData, idx) => {
              const isSelected = selectedDay?.day === dayData.day;
              // In Solar mode, hide lunar festivals (most of them) and Tithi logic.
              // For simplicity, we just filter festivals visually in the panel, or we can leave them.
              // The prompt asks to hide Tithi/Paksha and lunar festivals in Solar view.
              const lunarFestivals = dayData.festivals.filter(f => !f.includes('Sankranti') && !f.includes('Baishakh') && !f.includes('Puthandu') && !f.includes('Pongal') && !f.includes('Solstice') && !f.includes('Equinox') && !f.includes('Uttarayana') && !f.includes('Dakshinayana'));
              const solarFestivals = dayData.festivals.filter(f => f.includes('Sankranti') || f.includes('Baishakh') || f.includes('Puthandu') || f.includes('Pongal') || f.includes('Solstice') || f.includes('Equinox') || f.includes('Uttarayana') || f.includes('Dakshinayana'));
              
              const displayFestivals = calendarMode === 'solar' ? solarFestivals : dayData.festivals;
              const hasFestivals = displayFestivals.length > 0;
              const tithiInfo = dayData.panchang.tithi;

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDay(dayData)}
                  className={`
                    flex flex-col relative h-24 p-2 rounded-2xl border transition-all text-left overflow-hidden group
                    ${isSelected ? 'border-amber-400 bg-amber-50/50 shadow-sm ring-1 ring-amber-400/20' : 'border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50'}
                  `}
                >
                  <div className="flex justify-between items-start w-full">
                    {calendarMode === 'solar' ? (
                      <div className="flex flex-col">
                        <span className={`text-base font-black ${isSelected ? 'text-amber-700' : 'text-slate-800'}`}>
                          {dayData.panchang.solarDay}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight mt-0.5">
                          {dayData.panchang.solarMonthName}
                        </span>
                      </div>
                    ) : (
                      <span className={`text-sm font-bold ${isSelected ? 'text-amber-900' : 'text-slate-700'}`}>
                        {dayData.day}
                      </span>
                    )}
                    
                    {hasFestivals && (
                      <span className={`w-1.5 h-1.5 rounded-full ${calendarMode === 'solar' ? 'bg-amber-500' : 'bg-rose-500'} mt-1.5 mr-0.5`}></span>
                    )}
                  </div>
                  
                  {calendarMode === 'lunar' && (
                    <div className="mt-auto space-y-0.5">
                      <div className="text-[9px] font-medium text-slate-500 truncate" title={tithiInfo.name}>
                        {tithiInfo.name}
                      </div>
                      <div className={`text-[8.5px] font-bold ${tithiInfo.paksha === 'Shukla' ? 'text-slate-400' : 'text-slate-700'}`}>
                        {tithiInfo.paksha}
                      </div>
                    </div>
                  )}

                  {calendarMode === 'solar' && (
                    <div className="mt-auto flex justify-between items-end w-full opacity-60">
                      <div className="text-[8.5px] font-bold text-slate-400">
                        {dayData.day} {monthNames[currentMonth - 1].substring(0, 3)}
                      </div>
                      {dayData.panchang.isSankranti && (
                        <div className="text-[8.5px] font-bold text-amber-600 bg-amber-100 px-1 py-0.5 rounded">
                          Sankranti
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Day Detail Panel */}
        <div className="lg:col-span-1">
          {selectedDay ? (
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 h-full shadow-sm flex flex-col relative overflow-hidden">
              <div className="absolute -top-10 -right-10 text-amber-500/5 rotate-12 pointer-events-none">
                <Sun size={180} />
              </div>

              <div className="relative z-10">
                {/* Panel Header */}
                <div className="mb-6 border-b border-slate-200 pb-5">
                  {calendarMode === 'solar' ? (
                    <>
                      <h3 className="text-3xl font-black font-serif text-amber-800 mb-1">
                        {selectedDay.panchang.solarDay} {selectedDay.panchang.solarMonthName}
                      </h3>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {solarRegion === 'tamil' 
                          ? `Thiruvalluvar Aandu ${selectedDay.eras.tamilYear}` 
                          : `Bangabda ${selectedDay.eras.banglaYear}`
                        } • {selectedDay.date.getDate()} {monthNames[selectedDay.date.getMonth()]}
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="text-3xl font-black font-serif text-slate-800 mb-1">
                        {selectedDay.date.getDate()} {monthNames[selectedDay.date.getMonth()]}
                      </h3>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {selectedDay.date.getFullYear()} • {displayLunarMonth} Masa
                      </p>
                    </>
                  )}
                </div>

                <div className="space-y-5">
                  {/* Festivals Block */}
                  {(() => {
                    const solarFestivals = selectedDay.festivals.filter(f => f.includes('Sankranti') || f.includes('Baishakh') || f.includes('Puthandu') || f.includes('Pongal') || f.includes('Solstice') || f.includes('Equinox') || f.includes('Uttarayana') || f.includes('Dakshinayana'));
                    const displayFestivals = calendarMode === 'solar' ? solarFestivals : selectedDay.festivals;
                    if (displayFestivals.length === 0) return null;
                    return (
                      <div className={`border rounded-2xl p-4 ${calendarMode === 'solar' ? 'bg-amber-50/80 border-amber-100' : 'bg-rose-50/80 border-rose-100'}`}>
                        <div className={`text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 ${calendarMode === 'solar' ? 'text-amber-800' : 'text-rose-800'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${calendarMode === 'solar' ? 'bg-amber-500' : 'bg-rose-500'}`}></span>
                          {calendarMode === 'solar' ? 'Solar Observances' : 'Festivals & Vratas'}
                        </div>
                        <div className="space-y-1.5">
                          {displayFestivals.map((f, i) => (
                            <div key={i} className={`text-sm font-bold font-serif ${calendarMode === 'solar' ? 'text-amber-950' : 'text-rose-950'}`}>{f}</div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Panchang Details */}
                  {calendarMode === 'solar' ? (
                    <div className="grid grid-cols-1 gap-3">
                      <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Sun Transit (Rashi)</div>
                          <div className="text-lg font-bold text-slate-800">{selectedDay.panchang.sunRasiName}</div>
                          <div className="text-xs text-slate-500 mt-1">{Math.floor(selectedDay.panchang.sunDeg % 30)}° {(selectedDay.panchang.sunDeg % 30).toFixed(2).split('.')[1]}' sidereal</div>
                        </div>
                        <Sun size={32} className="text-amber-400 opacity-20" />
                      </div>
                      
                      <div className="bg-white border border-amber-200/50 p-4 rounded-2xl relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-16 h-16 bg-amber-50 rounded-bl-full -z-0"></div>
                        <div className="relative z-10">
                          <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">Month Sankranti Time</div>
                          <div className="text-sm font-bold text-slate-800">{selectedDay.panchang.sankrantiDateStr}</div>
                          <div className="text-xl font-black text-amber-600 font-serif tracking-tight mt-0.5">{selectedDay.panchang.sankrantiTimeStr}</div>
                          <div className="text-[10px] text-slate-500 mt-1">Exact Ingress Moment</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-1">
                        <div className="bg-white border border-slate-200 p-3 rounded-2xl">
                          <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Sunrise</div>
                          <div className="text-sm font-bold text-slate-700">{selectedDay.panchang.sunriseTime}</div>
                        </div>
                        <div className="bg-white border border-slate-200 p-3 rounded-2xl">
                          <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Sunset</div>
                          <div className="text-sm font-bold text-slate-700">{selectedDay.panchang.sunsetTime}</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white border border-slate-200 p-3 rounded-2xl">
                        <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Tithi (Active)</div>
                        {selectedDayExactPanchang ? (
                          <>
                            <div className="text-sm font-bold text-slate-800">{selectedDayExactPanchang.tithiObj.name}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{selectedDayExactPanchang.tithiObj.paksha} Paksha</div>
                            {selectedDayExactPanchang.tithiObj.name !== selectedDay.panchang.tithi.name && (
                              <div className="text-[9px] text-slate-400 mt-1 italic font-sans">
                                (Sunrise: {selectedDay.panchang.tithi.name})
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="text-sm font-bold text-slate-800">{selectedDay.panchang.tithi.name}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{selectedDay.panchang.tithi.paksha} Paksha</div>
                          </>
                        )}
                      </div>
                      <div className="bg-white border border-slate-200 p-3 rounded-2xl">
                        <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Nakshatra</div>
                        {selectedDayExactPanchang ? (
                          <>
                            <div className="text-sm font-bold text-slate-800">{selectedDayExactPanchang.nakshatra}</div>
                            {selectedDayExactPanchang.nakshatra !== selectedDay.panchang.nakshatra && (
                              <div className="text-[9px] text-slate-400 mt-1 italic font-sans">
                                (Sunrise: {selectedDay.panchang.nakshatra})
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-sm font-bold text-slate-800">{selectedDay.panchang.nakshatra}</div>
                        )}
                      </div>
                      <div className="bg-white border border-slate-200 p-3 rounded-2xl">
                        <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Yoga & Karana</div>
                        {selectedDayExactPanchang ? (
                          <>
                            <div className="text-sm font-bold text-slate-800">{selectedDayExactPanchang.yoga}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{selectedDayExactPanchang.karana}</div>
                            {(selectedDayExactPanchang.yoga !== selectedDay.panchang.yoga || selectedDayExactPanchang.karana !== selectedDay.panchang.karana) && (
                              <div className="text-[9px] text-slate-400 mt-1 italic font-sans">
                                (Sunrise: {selectedDay.panchang.yoga} / {selectedDay.panchang.karana})
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="text-sm font-bold text-slate-800">{selectedDay.panchang.yoga}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{selectedDay.panchang.karana}</div>
                          </>
                        )}
                      </div>
                      <div className="bg-white border border-slate-200 p-3 rounded-2xl">
                        <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Solar Timing</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Sun size={12} className="text-amber-500" />
                          <span className="text-[11px] font-bold text-slate-700">{selectedDay.panchang.sunriseTime}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Moon size={12} className="text-slate-500" />
                          <span className="text-[11px] font-bold text-slate-700">{selectedDay.panchang.sunsetTime}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Era Details */}
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl mt-2">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Epoch Conversions</div>
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                      <div>
                        <span className="text-[9px] text-slate-500 block">Vikram Samvat</span>
                        <span className="text-xs font-bold text-slate-800">{selectedDay.eras.vikramYear}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">Saka Samvat</span>
                        <span className="text-xs font-bold text-slate-800">{selectedDay.eras.sakaYear}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">Kali Yuga</span>
                        <span className="text-xs font-bold text-slate-800">{selectedDay.eras.kaliYear}</span>
                      </div>
                      {calendarMode === 'solar' && solarRegion === 'tamil' ? (
                        <div>
                          <span className="text-[9px] text-slate-500 block">Tamil Era & Samvatsara</span>
                          <span className="text-xs font-bold text-slate-800">{selectedDay.eras.tamilYear} • {selectedDay.eras.tamilSamvatsara}</span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-[9px] text-slate-500 block">Bangabda</span>
                          <span className="text-xs font-bold text-slate-800">{selectedDay.eras.banglaYear}</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 border-dashed rounded-3xl h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <Info size={32} className="mb-4 text-slate-300" />
              <p className="text-sm font-medium">Select a date from the calendar grid to view detailed Panchang and astrological observances.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
