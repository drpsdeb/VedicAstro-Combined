import { getAuthHeaders } from './apiConfig.js';

// ============================================================================
// 🧠 KP ASTROLOGY AI SERVICE LAYER
// ============================================================================

/**
 * 2. AI Service Layer (Old helper)
 * Sends serialized KP chart data and the user's question to the Gemini API.
 * 
 * @param {object} serializedChartData - The JSON-serialized KP data from serializeKPData
 * @param {string} userQuestion - The question asked by the user
 * @param {string} geminiKey - The user's Gemini API Key
 * @param {string} [language='English'] - Language for the response
 * @returns {Promise<object>} Object containing { text: string } or { error: string }
 */
export async function fetchKPAiAnalysis(serializedChartData, userQuestion, geminiKey, language = 'English') {
  const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
  if (!activeKey || String(activeKey).trim().length < 10) {
    return { error: "Gemini API Key is not configured. Please add your key in the settings panel or profile." };
  }
  if (!userQuestion || String(userQuestion).trim().length === 0) {
    return { error: "Please enter a valid question for the AI Astrologer." };
  }
  if (!serializedChartData) {
    return { error: "No chart data was provided for serialization." };
  }

  const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-pro'];

  // 1. Establish the system instructions defining the expert KP Astrologer
  const systemInstruction = `You are a highly skilled, professional Krishnamurti Paddhati (KP) Astrologer.
Your goal is to answer the user's question by performing a precise analysis of their serialized natal KP chart data.
Under KP rules, the final verdict of an event depends on:
1. Identifying the primary house cusp for the queried event (e.g. 7th house for marriage, 10th house for job promotion, 4th house for property, 12th for foreign travel, 5th for child birth, etc.) and its supporting houses.
2. Analyzing the Sub-Lord of that primary house cusp.
3. Seeing whether that cusp Sub-Lord is a significator of the primary or supporting houses. If it does, the event is promised.
4. Timing of the event: The event is triggered during the joint Dasa, Bhukti, and Antara periods of the significator planets of the relevant houses.

Structure your analysis using clean Markdown headings:
### 1. Promise Verdict
State clearly whether the queried event is promised in the natal chart (Yes, No, or Weak) based on the primary cusp's sub-lord significations.

### 2. Cusp and Significations Analysis
Detail the primary house cusp, its sub-lord, and the significator levels (A, B, C, D) for the relevant houses.

### 3. Favorable Timing (Dasa & Transits)
Identify which planets' Dasa, Bhukti, or Antara periods will be most favorable for triggering the event, and explain what transits (e.g., Jupiter, Saturn, or Sun crossing cusp degrees) to watch for.

### 4. Consultative Advice
Provide positive, actionable lifestyle guidelines or preventative Upayas based on the planetary alignments.

Keep the tone warm, consultative, and expert. Avoid making medical diagnostics or specific stock market predictions. You MUST write the response in ${language}.`;

  // 2. Build the payload wrapping user query and serialized JSON
  const prompt = `User Question: "${userQuestion}"
Preferred Language: "${language}"

Here is the serialized KP Chart Data (JSON):
\`\`\`json
${JSON.stringify(serializedChartData, null, 2)}
\`\`\`

Analyze the above data according to Krishnamurti Paddhati (KP) rules and answer the user question.`;

  let lastError = '';
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] }
        })
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return { text: String(data.candidates[0].content.parts[0].text) };
      }
      lastError = (data.error && data.error.message) || `HTTP error! status: ${response.status}`;
      if (response.status === 400 || response.status === 403 || response.status === 404) {
        continue;
      }
    } catch (err) {
      lastError = err.message || "Failed to communicate with Gemini.";
    }
  }
  return { error: lastError || "Failed to communicate with Gemini. Check your network or API key." };
}

/**
 * 2. AI Service Layer (New standard function)
 * Securely communicates with the Gemini REST API using saved credentials/headers from apiConfig.js.
 * 
 * @param {object} chartObj - The serialized KP chart object
 * @param {string} userQuestion - The question asked by the native
 * @param {object} profile - Native's profile object containing dob
 * @param {string} [language='English'] - Preferred response language
 * @returns {Promise<object>} Object containing { text: string } or { error: string }
 */
export async function fetchKPAiConsultation(chartObj, userQuestion, profile, language = 'English') {
  const headers = getAuthHeaders();
  const geminiKey = headers['x-api-key'] || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY');

  if (!geminiKey || String(geminiKey).trim().length < 10) {
    return { error: "Gemini API Key is not configured. Please set your credentials/API key in the settings panel or profile." };
  }
  if (!userQuestion || String(userQuestion).trim().length === 0) {
    return { error: "Please enter a valid question for the AI Astrologer." };
  }
  if (!chartObj) {
    return { error: "No chart data was provided for serialization." };
  }

  const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-pro'];

  // Extract variables
  const lagnaRashi = chartObj.ascendant?.signLord || "Unknown";
  
  // Calculate Ayanamsha based on YOB
  let ayanamshaValue = "KP New"; // default
  if (profile && profile.dob) {
    const yob = new Date(profile.dob).getFullYear();
    if (yob < 2000) {
      ayanamshaValue = "KP Old";
    }
  }

  const houseCuspsJSON = JSON.stringify(chartObj.cusps || []);
  const activeDasaJSON = JSON.stringify(chartObj.activeDasaPeriods || []);
  const planetsJSON = JSON.stringify(chartObj.planets || []);

  const systemInstruction = `You are an expert Krishnamurti Paddhati (KP) Astrologer and software assistant. Your task is to analyze the provided astrological data and answer the user's specific question using deterministic KP rules (such as significators, Star Lords, Sub Lords, Maraka/Badhaka houses, and 4-step analysis). You MUST write the response in ${language}.`;

  const prompt = `[CLIENT AND CHART DATA]
- Ascendant (Lagna): ${lagnaRashi}
- Ayanamsha Applied: ${ayanamshaValue} (KP Old for YOB < 2000, KP New for YOB >= 2000)
- Placidus House Cusps & Sub-Lords: ${houseCuspsJSON}
- Active Dasa Periods: ${activeDasaJSON}
- Planet Longitudes & Subs: ${planetsJSON}

[USER QUERY]
${userQuestion}

[OUTPUT REQUIREMENTS]
1. Directly address the user's question with astrological validation.
2. Identify the governing primary house(s) for the matter (e.g., houses 2, 7, 11 for marriage).
3. State the ruling Sub-Lord of the primary cusp and list its significators (Levels A, B, C, D).
4. Clearly state if the event is promised (YES/NO) based on Sub-Lord significations.
5. Keep the tone warm, professional, highly analytical, and concise. Format the response using clean Markdown for easy scannability in the UI.`;

  let lastError = '';
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] }
        })
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return { text: String(data.candidates[0].content.parts[0].text) };
      }
      lastError = (data.error && data.error.message) || `HTTP error! status: ${response.status}`;
      if (response.status === 400 || response.status === 403 || response.status === 404) {
        continue;
      }
    } catch (err) {
      lastError = err.message || "Failed to communicate with Gemini.";
    }
  }
  return { error: lastError || "Failed to communicate with Gemini. Check your network or API key." };
}
