import { OfflineEphemeris, AstroEngine, NAKSHATRAS, getLunarMonthDetails, getExactSankrantiTime } from './ephemerisEngine.js';

const TITHI_NAMES = ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima","Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Amavasya"];
const LUNAR_MONTHS = ["Chaitra","Vaishakha","Jyeshtha","Ashadha","Shravana","Bhadrapada","Ashvin","Kartika","Margashirsha","Pausha","Magha","Phalguna"];
const SOLAR_MONTHS = ["Baishakh", "Jaishtha", "Ashar", "Shrabon", "Bhadro", "Ashwin", "Kartik", "Ogrohayon", "Poush", "Magh", "Falgun", "Choitro"];
const TAMIL_MONTHS = ["Chithirai", "Vaikasi", "Ani", "Adi", "Avani", "Purattasi", "Aippasi", "Karthigai", "Margazhi", "Thai", "Masi", "Panguni"];
const TAMIL_YEARS_60 = ["Prabhava", "Vibhava", "Sukla", "Pramodoota", "Prachorpatha", "Angirasa", "Srimukha", "Bhava", "Yuva", "Dhatu", "Eswara", "Bahudhanya", "Pramathi", "Vikrama", "Vishu", "Chitrabhanu", "Subhanu", "Tarana", "Parthiva", "Vyaya", "Sarvajit", "Sarvadhari", "Virodhi", "Vikruti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi", "Hevilambi", "Vilambi", "Vikari", "Sarvari", "Plava", "Subhakrit", "Sobhakrit", "Krodhi", "Viswavasu", "Parabhava", "Plavanga", "Kilaka", "Saumya", "Sadharana", "Virodhikrit", "Paridhavi", "Pramadee", "Ananda", "Rakshasa", "Nala", "Pingala", "Kalayukti", "Siddharthi", "Raudri", "Durmati", "Dundubhi", "Rudhrodgari", "Raktakshi", "Krodhana", "Akshaya"];
const RASI_NAMES = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'];

export function getTithiFromDegrees(sunDeg, moonDeg) {
  const elongation = (moonDeg - sunDeg + 360) % 360;
  const tithiIndex = Math.floor(elongation / 12);
  const tithiNum = tithiIndex + 1; // 1 to 30
  const paksha = tithiNum <= 15 ? 'Shukla' : 'Krishna';
  const name = TITHI_NAMES[tithiIndex];
  return { tithiNum, name, paksha, elongation };
}

export function getDailyPanchang(dateObj, lat = 28.6139, lon = 77.2090, tzone = 5.5, isPurnimant = false, solarRegion = 'bangla', useExactTime = false) {
  // Get sunrise for the given date
  const sunTimes = OfflineEphemeris.getSunTimes(dateObj, lat, lon, tzone);
  
  // Calculate targets timezone-independently
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();
  const dateVal = dateObj.getDate();

  let targetDateUTC;
  if (useExactTime) {
    const hours = dateObj.getHours();
    const mins = dateObj.getMinutes();
    const secs = dateObj.getSeconds();
    targetDateUTC = new Date(Date.UTC(year, month, dateVal, hours, mins, secs) - tzone * 3600000);
  } else {
    // Exact Sunrise UTC
    targetDateUTC = new Date(Date.UTC(year, month, dateVal, 0, 0, 0) + (sunTimes.sunriseFrac - tzone) * 3600000);
  }

  // Calculate planetary positions at target date
  const positions = OfflineEphemeris.getPositions(targetDateUTC, lat, lon);
  const sunDeg = positions.planets.find(p => p.planet === 'Sun').longitude;
  const moonDeg = positions.planets.find(p => p.planet === 'Moon').longitude;

  const tithi = getTithiFromDegrees(sunDeg, moonDeg);
  
  // Calculate Nakshatra at Sunrise
  const totalNakshatras = (moonDeg * 27) / 360;
  const nakIndex = Math.floor(totalNakshatras) % 27;
  const nakshatra = NAKSHATRAS[nakIndex];

  // Calculate Yoga at Sunrise
  const yogaNames = ["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyana","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"];
  const yogaIndex = Math.floor(((moonDeg + sunDeg) % 360) / (40/3));
  const yoga = yogaNames[yogaIndex];

  // Calculate Karana
  const karanaNames = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti", "Shakuni", "Chatushpada", "Naga", "Kintughna"];
  const karanaIndex = Math.floor(tithi.elongation / 6);
  let karana = karanaNames[(karanaIndex - 1) % 7];
  if (karanaIndex === 0) karana = "Kintughna";
  if (karanaIndex === 57) karana = "Shakuni";
  if (karanaIndex === 58) karana = "Chatushpada";
  if (karanaIndex === 59) karana = "Naga";

  // Solar Month (Rasi)
  const sunRasiIdx = Math.floor(sunDeg / 30);
  const solarMonthName = solarRegion === 'tamil' ? TAMIL_MONTHS[sunRasiIdx] : SOLAR_MONTHS[sunRasiIdx];
  const sunRasiName = RASI_NAMES[sunRasiIdx];

  // Exact Sankranti Time & Solar Day calculation
  // Estimate time of most recent Sankranti
  const degIntoRasi = sunDeg % 30;
  const estimateSankrantiTime = targetDateUTC.getTime() - (degIntoRasi / 0.9856) * 86400000;
  const exactSankrantiDate = getExactSankrantiTime(sunRasiIdx, estimateSankrantiTime, lat, lon);
  
  // Apply Timezone to get local Gregorian date bounds
  const tzOffsetMs = tzone * 3600000;
  const localSankrantiDate = new Date(exactSankrantiDate.getTime() + tzOffsetMs);
  const localCurrentDate = new Date(dateObj.getTime() + tzOffsetMs);
  
  // Calculate difference in local days to find Solar Day of Month
  const sY = localSankrantiDate.getUTCFullYear();
  const sM = localSankrantiDate.getUTCMonth();
  const sD = localSankrantiDate.getUTCDate();
  
  const cY = localCurrentDate.getUTCFullYear();
  const cM = localCurrentDate.getUTCMonth();
  const cD = localCurrentDate.getUTCDate();
  
  const msDiff = Date.UTC(cY, cM, cD) - Date.UTC(sY, sM, sD);
  const solarDay = Math.floor(msDiff / 86400000) + 1;

  // Format Sankranti exact time for display
  const exactSankrantiTimeStr = exactSankrantiDate.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', timeZone: 'UTC' // We'll adjust using local conversion later if needed
  }); // Actually, better to build string manually for the chosen timezone:
  const localHrs = localSankrantiDate.getUTCHours();
  const localMins = localSankrantiDate.getUTCMinutes().toString().padStart(2, '0');
  const ampm = localHrs >= 12 ? 'PM' : 'AM';
  const displayHrs = localHrs % 12 || 12;
  const sankrantiTimeStr = `${displayHrs}:${localMins} ${ampm}`;
  
  // Lunar Month logic (Adhik Maas implementation)
  const monthDetails = getLunarMonthDetails(targetDateUTC, lat, lon);
  let lunarMonthIdx = monthDetails.amantaMonthIdx;
  let monthPrefix = monthDetails.isAdhik ? 'Adhik ' : (monthDetails.isNija ? 'Nija / Shuddha ' : '');
  
  // Purnimant adjustment: month starts a paksha earlier (during Krishna paksha)
  if (isPurnimant && tithi.paksha === 'Krishna') {
    if (monthDetails.isAdhik) {
      // In Adhik Maas, Krishna paksha name does NOT shift forward. 
      // It remains Adhik [Current Month].
    } else {
      // In Nija or Normal Maas, Krishna paksha shifts to the NEXT month.
      // And the next month is a normal month, so it loses the 'Nija' prefix.
      lunarMonthIdx = (lunarMonthIdx + 1) % 12;
      monthPrefix = ''; 
    }
  }
  
  const lunarMonth = monthPrefix + LUNAR_MONTHS[lunarMonthIdx];

  // Solar Sign change checking for Sankranti
  const nextDayPositions = OfflineEphemeris.getPositions(new Date(targetDateUTC.getTime() + 86400000), lat, lon);
  const nextSunDeg = nextDayPositions.planets.find(p => p.planet === 'Sun').longitude;
  const nextSunRasiIdx = Math.floor(nextSunDeg / 30);
  const isSankranti = sunRasiIdx !== nextSunRasiIdx;
  const sankrantiSign = isSankranti ? nextSunRasiIdx : null;

  return {
    tithi,
    nakshatra,
    yoga,
    karana,
    lunarMonth,
    lunarMonthIdx,
    solarMonthName,
    solarDay,
    sunRasiIdx,
    sunRasiName,
    sankrantiDateStr: `${localSankrantiDate.getUTCDate()} ${localSankrantiDate.toLocaleString('default', { month: 'short', timeZone: 'UTC' })}`,
    sankrantiTimeStr,
    isSankranti,
    sankrantiSign,
    sunriseTime: sunTimes.sunrise.timeStr,
    sunsetTime: sunTimes.sunset.timeStr,
    sunDeg,
    moonDeg
  };
}

// Convert Gregorian to various Eras
export function getEras(gYear, gMonth, gDate, lunarMonthIdx, sunRasiIdx) {
  // Epochs transition points:
  // Saka Samvat starts in Chaitra (idx 0)
  // Vikram Samvat usually starts in Chaitra Shukla Pratipada (idx 0, tithi 1)
  // Bangla Year starts mid-April (Mesha Sankranti, sunRasiIdx 0)
  
  let sakaYear = gYear - 78;
  if (gMonth < 3 || (gMonth === 3 && lunarMonthIdx === 11)) { 
    sakaYear -= 1; // Before Chaitra
  }

  let vikramYear = gYear + 57;
  if (gMonth < 3 || (gMonth === 3 && lunarMonthIdx === 11)) {
    vikramYear -= 1; // Before Chaitra
  }

  let kaliYear = gYear + 3101;
  if (gMonth < 3 || (gMonth === 3 && lunarMonthIdx === 11)) {
    kaliYear -= 1;
  }

  // Bangla Year starts on Mesha Sankranti (approx Apr 14/15)
  // If we are early in the Gregorian year (Jan-May) AND sun is in Dhanus(8) or later
  // it means we haven't crossed the upcoming Mesha transit yet.
  let banglaYear = gYear - 593;
  if (gMonth <= 5 && sunRasiIdx >= 8) {
    banglaYear -= 1;
  }

  // Tamil Era (Thiruvalluvar Aandu starts generally gYear + 31)
  let tamilYear = gYear + 31;
  
  // 60-Year Cycle (Samvatsara) tracking
  let tamilSamvatsaraYear = gYear;
  if (gMonth <= 5 && sunRasiIdx >= 8) {
    tamilSamvatsaraYear -= 1; // Prior to Mesha Sankranti / Puthandu
  }
  const tamilSamvatsara = TAMIL_YEARS_60[(tamilSamvatsaraYear + 11) % 60];

  return { sakaYear, vikramYear, kaliYear, banglaYear, tamilYear, tamilSamvatsara };
}

// Festival Lookup Engine
export function getFestivals(panchangInfo, solarRegion = 'bangla') {
  const festivals = [];
  const { tithi, lunarMonthIdx, isSankranti, sankrantiSign } = panchangInfo;

  // General Vratas
  if (tithi.tithiNum === 11 || tithi.tithiNum === 26) festivals.push('Ekadashi');
  if (tithi.tithiNum === 13 || tithi.tithiNum === 28) festivals.push('Pradosham');
  if (tithi.tithiNum === 15) festivals.push('Purnima');
  if (tithi.tithiNum === 30) festivals.push('Amavasya');
  if (tithi.tithiNum === 4 || tithi.tithiNum === 19) festivals.push('Chaturthi (Ganesh)');

  // Sankranti & Solar Observances
  if (isSankranti && sankrantiSign !== null) {
    festivals.push(`${RASI_NAMES[sankrantiSign]} Sankranti`);
    
    // Key Solar Observances
    if (sankrantiSign === 0) festivals.push(solarRegion === 'tamil' ? 'Puthandu / Tamil New Year' : '1st Baishakh / Bangla New Year');
    if (sankrantiSign === 3) festivals.push('Dakshinayana Begins (Summer Solstice)');
    if (sankrantiSign === 9) {
      festivals.push('Uttarayana Begins / Makar Sankranti');
      if (solarRegion === 'tamil') festivals.push('Thai Pongal');
    }
  }

  // Major Hindu Festivals based on Lunar Month (Chaitra=0, ... Phalguna=11)
  // Chaitra Shukla Pratipada -> Gudi Padwa / Ugadi
  if (lunarMonthIdx === 0 && tithi.tithiNum === 1) festivals.push('Ugadi / Gudi Padwa');
  // Chaitra Shukla Navami -> Rama Navami
  if (lunarMonthIdx === 0 && tithi.tithiNum === 9) festivals.push('Rama Navami');
  // Shravana Purnima -> Raksha Bandhan
  if (lunarMonthIdx === 4 && tithi.tithiNum === 15) festivals.push('Raksha Bandhan');
  // Bhadrapada Krishna Ashtami -> Krishna Janmashtami
  if (lunarMonthIdx === 5 && tithi.tithiNum === 23) festivals.push('Krishna Janmashtami');
  // Bhadrapada Shukla Chaturthi -> Ganesh Chaturthi
  if (lunarMonthIdx === 5 && tithi.tithiNum === 4) festivals.push('Ganesh Chaturthi');
  // Ashvin Shukla Pratipada -> Navratri Begins
  if (lunarMonthIdx === 6 && tithi.tithiNum === 1) festivals.push('Sharad Navratri Begins');
  // Ashvin Shukla Dashami -> Dussehra / Vijayadashami
  if (lunarMonthIdx === 6 && tithi.tithiNum === 10) festivals.push('Dussehra (Vijayadashami)');
  // Kartika Amavasya -> Diwali
  if (lunarMonthIdx === 7 && tithi.tithiNum === 30) festivals.push('Diwali (Deepavali)');
  // Magha Krishna Chaturdashi -> Maha Shivratri
  if (lunarMonthIdx === 10 && tithi.tithiNum === 29) festivals.push('Maha Shivratri');
  // Phalguna Purnima -> Holi
  if (lunarMonthIdx === 11 && tithi.tithiNum === 15) festivals.push('Holi');

  return festivals;
}

export function generateCalendarMonth(year, month, lat, lon, tzone, isPurnimant, solarRegion = 'bangla', customTime = null) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const calendarData = [];

  const targetHours = customTime ? customTime.getHours() : 12;
  const targetMinutes = customTime ? customTime.getMinutes() : 0;
  const targetSeconds = customTime ? customTime.getSeconds() : 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const currentDate = new Date(year, month - 1, d);
    currentDate.setHours(targetHours, targetMinutes, targetSeconds, 0);

    const panchang = getDailyPanchang(currentDate, lat, lon, tzone, isPurnimant, solarRegion, !!customTime);
    const eras = getEras(year, month, d, panchang.lunarMonthIdx, panchang.sunRasiIdx);
    const festivals = getFestivals(panchang, solarRegion);

    calendarData.push({
      date: new Date(year, month - 1, d),
      day: d,
      panchang,
      eras,
      festivals
    });
  }

  return calendarData;
}
