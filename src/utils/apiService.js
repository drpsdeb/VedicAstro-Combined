import { getAuthHeaders } from './apiConfig.js';

/**
 * Service function to fetch planetary positions from astrologyapi.com
 * @param {Object} birthData - Birth details (dob, time, lat, lon, tzone)
 * @returns {Promise<Object>} AstrologyAPI planetary response data
 */
export async function fetchPlanetaryData(birthData) {
  const apiKey = localStorage.getItem('astrology_api_key') || localStorage.getItem('API_KEY');
  const userId = localStorage.getItem('astrology_user_id') || localStorage.getItem('USER_ID');

  // If credentials are missing, throw the required error message
  if (!apiKey || !userId) {
    throw new Error('Please set both User ID and API Key in Settings');
  }

  const headers = getAuthHeaders();
  if (!headers['Authorization']) {
    throw new Error('Please set your API credentials in Settings');
  }

  if (!birthData || !birthData.dob || !birthData.time) {
    throw new Error('Invalid birth data provided. Require dob and time.');
  }

  // Parse birthData fields (dob: 'YYYY-MM-DD' or 'DD-MM-YYYY', time: 'HH:MM')
  const parts = String(birthData.dob).split('-');
  let year, month, day;
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      [year, month, day] = parts.map(Number);
    } else {
      [day, month, year] = parts.map(Number);
    }
  }

  const timeStr = birthData.time || birthData.tob || '12:00';
  const [hour, min] = timeStr.split(':').map(Number);
  const lat = Number(birthData.lat ?? 0);
  const lon = Number(birthData.lon ?? 0);
  const tzone = Number(birthData.tzone ?? birthData.tz ?? 5.5);

  // Validate request parameters locally
  const errors = [];
  if (!Number.isInteger(day) || day < 1 || day > 31) errors.push(`day (${day}) must be an integer between 1 and 31`);
  if (!Number.isInteger(month) || month < 1 || month > 12) errors.push(`month (${month}) must be an integer between 1 and 12`);
  if (!Number.isInteger(year) || year < 1800 || year > 2100) errors.push(`year (${year}) must be an integer between 1800 and 2100`);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) errors.push(`hour (${hour}) must be an integer between 0 and 23`);
  if (!Number.isInteger(min) || min < 0 || min > 59) errors.push(`min (${min}) must be an integer between 0 and 59`);
  if (typeof lat !== 'number' || isNaN(lat) || lat < -90 || lat > 90) errors.push(`lat (${lat}) must be a number between -90 and 90`);
  if (typeof lon !== 'number' || isNaN(lon) || lon < -180 || lon > 180) errors.push(`lon (${lon}) must be a number between -180 and 180`);
  if (typeof tzone !== 'number' || isNaN(tzone) || tzone < -12 || tzone > 14) errors.push(`tzone (${tzone}) must be a number between -12 and 14`);

  if (errors.length > 0) {
    console.error("AstrologyAPI local validation failed:", errors);
    throw new Error(`Local Validation Error: ${errors.join(', ')}`);
  }

  const payload = {
    day,
    month,
    year,
    hour,
    min,
    lat,
    lon,
    tzone
  };

  console.log("AstrologyAPI sending payload:", payload);

  const targetUrl = 'https://json.astrologyapi.com/v1/planets';

  const response = await fetch(targetUrl, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  console.log("AstrologyAPI response status:", response.status);

  const data = await response.json().catch(() => ({}));

  if (!response.ok || (data && data.status === false) || (data && data.error)) {
    console.error("AstrologyAPI response error data:", data);
    const msg = data?.msg || data?.error_msg || data?.error || data?.message || `HTTP error! status: ${response.status}`;
    throw new Error(msg);
  }

  if (!Array.isArray(data)) {
    console.error("AstrologyAPI response is not an array:", data);
    throw new Error(data?.msg || 'AstrologyAPI returned unexpected response structure.');
  }

  return data;
}
