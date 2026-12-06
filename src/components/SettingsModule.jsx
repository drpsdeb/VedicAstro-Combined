import React, { useState, useEffect } from 'react';
import { Key, User, Save, Trash2, ShieldCheck, ShieldAlert, Sparkles, RefreshCw, Eye, EyeOff, Bot, ExternalLink } from 'lucide-react';
import { fetchPlanetaryData } from '../utils/apiService';
import { AstroEngine } from '../utils/ephemerisEngine';

export default function SettingsModule() {
  // AstrologyAPI State
  const [apiKey, setApiKey] = useState('');
  const [userId, setUserId] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [alert, setAlert] = useState(null);

  // Google Gemini AI Key State
  const [geminiKey, setGeminiKey] = useState('');
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [isGeminiSaved, setIsGeminiSaved] = useState(false);
  const [testingGemini, setTestingGemini] = useState(false);
  const [geminiAlert, setGeminiAlert] = useState(null);

  // Load initial values from localStorage
  useEffect(() => {
    // AstrologyAPI credentials
    const savedKey = localStorage.getItem('astrology_api_key') || localStorage.getItem('API_KEY') || '';
    const savedUser = localStorage.getItem('astrology_user_id') || localStorage.getItem('USER_ID') || '';
    setApiKey(savedKey);
    setUserId(savedUser);
    if (savedKey && savedUser) {
      setIsSaved(true);
    }

    // Gemini API key
    const savedGemini = localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || '';
    setGeminiKey(savedGemini);
    if (savedGemini && savedGemini.trim().length >= 10) {
      setIsGeminiSaved(true);
    }
  }, []);

  // --- GEMINI AI HANDLERS ---
  const handleSaveGemini = (e) => {
    if (e) e.preventDefault();
    const cleanKey = geminiKey.trim();

    if (!cleanKey) {
      setGeminiAlert({
        type: 'error',
        text: 'Please enter a valid Google Gemini API Key.'
      });
      return;
    }

    try {
      localStorage.setItem('geminiApiKey', cleanKey);
      localStorage.setItem('gemini_api_key', cleanKey);
      window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: cleanKey }));

      setIsGeminiSaved(true);
      setGeminiAlert({
        type: 'success',
        text: 'Google Gemini API Key saved successfully! AI modules are now enabled.'
      });
    } catch (err) {
      setGeminiAlert({
        type: 'error',
        text: `Failed to save Gemini key: ${err.message}`
      });
    }
  };

  const handleClearGemini = () => {
    try {
      localStorage.removeItem('geminiApiKey');
      localStorage.removeItem('gemini_api_key');
      setGeminiKey('');
      setIsGeminiSaved(false);
      window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: '' }));

      setGeminiAlert({
        type: 'info',
        text: 'Gemini API Key removed from local storage.'
      });
    } catch (err) {
      setGeminiAlert({
        type: 'error',
        text: `Failed to clear Gemini key: ${err.message}`
      });
    }
  };

  const handleTestGemini = async () => {
    const testKey = geminiKey.trim();
    if (!testKey || testKey.length < 10) {
      setGeminiAlert({
        type: 'error',
        text: 'Please enter a valid Gemini API Key first before testing.'
      });
      return;
    }

    setTestingGemini(true);
    setGeminiAlert({ type: 'info', text: 'Testing connection to Google Gemini AI API...' });

    try {
      // Temporarily write to localStorage for test call
      localStorage.setItem('geminiApiKey', testKey);
      localStorage.setItem('gemini_api_key', testKey);
      window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: testKey }));

      const res = await AstroEngine.callGemini(
        "Respond in 5 words: Confirming Vedic Astrology AI connection active.",
        testKey,
        'beginner',
        'English'
      );

      if (res && res.text) {
        setIsGeminiSaved(true);
        setGeminiAlert({
          type: 'success',
          text: `Success! Gemini AI responded: "${res.text.trim()}"`
        });
      } else {
        throw new Error(res?.error || 'No valid response received from Gemini API.');
      }
    } catch (err) {
      setGeminiAlert({
        type: 'error',
        text: `Gemini connection failed: ${err.message}`
      });
    } finally {
      setTestingGemini(false);
    }
  };

  // --- ASTROLOGY API HANDLERS ---
  const handleSave = (e) => {
    if (e) e.preventDefault();
    
    if (!apiKey.trim() || !userId.trim()) {
      setAlert({
        type: 'error',
        text: 'Both User ID and API Key are required to save.'
      });
      return;
    }

    try {
      localStorage.setItem('astrology_api_key', apiKey.trim());
      localStorage.setItem('astrology_user_id', userId.trim());
      localStorage.setItem('API_KEY', apiKey.trim());
      localStorage.setItem('USER_ID', userId.trim());
      
      setIsSaved(true);
      setAlert({
        type: 'success',
        text: 'AstrologyAPI credentials saved successfully!'
      });
    } catch (err) {
      setAlert({
        type: 'error',
        text: `Failed to save credentials: ${err.message}`
      });
    }
  };

  const handleClear = () => {
    try {
      localStorage.removeItem('astrology_api_key');
      localStorage.removeItem('astrology_user_id');
      localStorage.removeItem('API_KEY');
      localStorage.removeItem('USER_ID');
      
      setApiKey('');
      setUserId('');
      setIsSaved(false);
      
      setAlert({
        type: 'info',
        text: 'Credentials cleared from local storage.'
      });
    } catch (err) {
      setAlert({
        type: 'error',
        text: `Failed to clear credentials: ${err.message}`
      });
    }
  };

  const handleTestConnection = async () => {
    const originalKey = localStorage.getItem('astrology_api_key');
    const originalUser = localStorage.getItem('astrology_user_id');
    
    setTesting(true);
    setAlert({ type: 'info', text: 'Testing connection to astrologyapi.com...' });

    try {
      localStorage.setItem('astrology_api_key', apiKey.trim());
      localStorage.setItem('astrology_user_id', userId.trim());
      localStorage.setItem('API_KEY', apiKey.trim());
      localStorage.setItem('USER_ID', userId.trim());

      const testData = {
        dob: '2000-01-01',
        time: '12:00',
        lat: 17.3850,
        lon: 78.4867,
        tzone: 5.5
      };

      const result = await fetchPlanetaryData(testData);
      
      if (Array.isArray(result) && result.length > 0) {
        setIsSaved(true);
        setAlert({
          type: 'success',
          text: `Success! Connected to AstrologyAPI (received data for ${result.length} celestial points).`
        });
      } else {
        throw new Error(result?.msg || 'Invalid response format received from AstrologyAPI.');
      }
    } catch (err) {
      setAlert({
        type: 'error',
        text: `Connection failed: ${err.message}`
      });
      
      if (originalKey !== null) localStorage.setItem('astrology_api_key', originalKey);
      else localStorage.removeItem('astrology_api_key');
      
      if (originalUser !== null) localStorage.setItem('astrology_user_id', originalUser);
      else localStorage.removeItem('astrology_user_id');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 space-y-8">
      {/* 1. GOOGLE GEMINI AI SECTION */}
      <div className="bg-white rounded-3xl border border-amber-200 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-amber-900 p-6 md:p-8 text-white relative">
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
            {isGeminiSaved ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[10px] uppercase tracking-wider text-emerald-200">Active</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-300"></span>
                <span className="text-[10px] uppercase tracking-wider text-amber-200">Key Required</span>
              </>
            )}
          </div>
          
          <h2 className="text-2xl md:text-3xl font-serif font-black tracking-wide flex items-center gap-2">
            <Bot className="text-amber-300 w-7 h-7" />
            Google Gemini AI Configuration
          </h2>
          <p className="text-sm text-amber-100 mt-2 font-light">
            Powers Ask Parashari AI, AI Relationship Counseling (AstroMatch), Medical Vitality, KP AI Consultation, and Varshfal insights.
          </p>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          {geminiAlert && (
            <div className={`p-4 rounded-2xl flex items-start gap-3 border text-sm transition-all duration-300 animate-fade-in ${
              geminiAlert.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
              geminiAlert.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' :
              'bg-blue-50 text-blue-800 border-blue-200'
            }`}>
              <div className="mt-0.5 shrink-0">
                {geminiAlert.type === 'success' ? <ShieldCheck className="w-5 h-5 text-emerald-600" /> : <ShieldAlert className="w-5 h-5 text-rose-600" />}
              </div>
              <div className="flex-1 font-medium">{geminiAlert.text}</div>
              <button 
                onClick={() => setGeminiAlert(null)} 
                className="text-xs uppercase font-bold opacity-60 hover:opacity-100 transition-opacity ml-2"
              >
                Dismiss
              </button>
            </div>
          )}

          <form onSubmit={handleSaveGemini} className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                  Google Gemini API Key <span className="text-rose-500">*</span>
                </label>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline flex items-center gap-1 transition-colors"
                >
                  <span>Get Free Key from Google AI Studio</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-amber-700 transition-colors">
                  <Key size={18} />
                </div>
                <input
                  type={showGeminiKey ? 'text' : 'password'}
                  placeholder="Enter your Google Gemini API Key (e.g. AIzaSy...)"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm transition-all duration-300 focus:border-amber-600 focus:bg-white focus:ring-4 focus:ring-amber-100 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowGeminiKey(!showGeminiKey)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showGeminiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Your key is stored securely in your browser's local storage and used directly for Google Generative AI requests.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 bg-amber-700 hover:bg-amber-800 active:scale-[0.98] text-white font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 shadow-md shadow-amber-700/10 flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Save Gemini Key
              </button>

              <button
                type="button"
                onClick={handleTestGemini}
                disabled={testingGemini || !geminiKey.trim()}
                className="flex-1 bg-amber-50 hover:bg-amber-100 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-amber-900 font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 border border-amber-200"
              >
                <RefreshCw size={18} className={testingGemini ? 'animate-spin' : ''} />
                {testingGemini ? 'Testing Gemini...' : 'Test AI Connection'}
              </button>

              {isGeminiSaved && (
                <button
                  type="button"
                  onClick={handleClearGemini}
                  className="bg-rose-50 hover:bg-rose-100 active:scale-[0.98] text-rose-700 font-bold py-3.5 px-5 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 border border-rose-200"
                  title="Clear saved key"
                >
                  <Trash2 size={18} />
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* 2. ASTROLOGY API CREDENTIALS SECTION */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        <div className="bg-gradient-to-r from-emerald-800 to-green-700 p-6 md:p-8 text-white relative">
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
            {isSaved ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[10px] uppercase tracking-wider text-emerald-200">Active</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                <span className="text-[10px] uppercase tracking-wider text-emerald-200">Optional</span>
              </>
            )}
          </div>
          
          <h2 className="text-2xl md:text-3xl font-serif font-black tracking-wide flex items-center gap-2">
            <Sparkles className="text-amber-300 w-6 h-6 animate-spin-slow" />
            AstrologyAPI.com Credentials
          </h2>
          <p className="text-sm text-emerald-100 mt-2 font-light">
            Optional external API credentials from <a href="https://astrologyapi.com" target="_blank" rel="noreferrer" className="underline hover:text-white font-medium transition-colors">astrologyapi.com</a> for server-side ephemeris comparisons.
          </p>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          {alert && (
            <div className={`p-4 rounded-2xl flex items-start gap-3 border text-sm transition-all duration-300 animate-fade-in ${
              alert.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
              alert.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' :
              'bg-blue-50 text-blue-800 border-blue-200'
            }`}>
              <div className="mt-0.5 shrink-0">
                {alert.type === 'success' ? <ShieldCheck className="w-5 h-5 text-emerald-600" /> : <ShieldAlert className="w-5 h-5 text-rose-600" />}
              </div>
              <div className="flex-1 font-medium">{alert.text}</div>
              <button 
                onClick={() => setAlert(null)} 
                className="text-xs uppercase font-bold opacity-60 hover:opacity-100 transition-opacity ml-2"
              >
                Dismiss
              </button>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                User ID <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-700 transition-colors">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Enter your AstrologyAPI User ID (e.g. 600123)"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm transition-all duration-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                API Key (Password) <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-700 transition-colors">
                  <Key size={18} />
                </div>
                <input
                  type={showKey ? 'text' : 'password'}
                  placeholder="Enter your AstrologyAPI Key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm transition-all duration-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 shadow-md shadow-emerald-700/10 flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Save Credentials
              </button>

              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing || !apiKey.trim() || !userId.trim()}
                className="flex-1 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 border border-slate-200"
              >
                <RefreshCw size={18} className={testing ? 'animate-spin' : ''} />
                {testing ? 'Testing...' : 'Test Connection'}
              </button>

              {isSaved && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="bg-rose-50 hover:bg-rose-100 active:scale-[0.98] text-rose-700 font-bold py-3.5 px-5 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 border border-rose-200"
                  title="Clear saved keys"
                >
                  <Trash2 size={18} />
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
