import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Star, Info, Settings, Loader2, Search, Cloud, Plus, Cpu, AlertTriangle, X, Home, MessageCircle, Moon, Sun, Sparkles, Key, CheckCircle2, Compass, HelpCircle, BarChart2, ShieldAlert, Zap, BookOpen, Heart, Activity, Menu, Users, Clock, Globe, CalendarDays, User, Edit3, Calendar, MapPin, Navigation, Eye, EyeOff, Pill, Maximize2, LayoutGrid } from 'lucide-react';

// 🚀 CUSTOM SANDBOX COMPONENT IMPORTS
import AstroWatchView from './components/AstroWatchView';
import AstroMatchView from './components/AstroMatchView'; // If you use it here as well
import ProfileManager from './components/ProfileManager';
import SearchableDropdown from './components/SearchableDropdown';
import JaiminiView from './components/JaiminiView';
import MedicalAstroView from './components/MedicalAstroView';
import AstroHomeopathyView from './components/AstroHomeopathyView';
import AstroVastuView from './components/AstroVastuView';
import LalKitabView from './components/LalKitabView';
import BirthTimeRectification from './components/BirthTimeRectification';
import SettingsModule from './components/SettingsModule';
import PreciseCalculationToggle from './components/PreciseCalculationToggle';
import KPAstrology from './components/KPAstrology';
import MundaneAstroView from './components/MundaneAstroView';
import VarshfalView from './components/VarshfalView';
import AiReadingToolbar from './components/AiReadingToolbar';
import AstroVastuHelpModal from './components/AstroVastuHelpModal.jsx';

// ==========================================
// FIREBASE CLOUD SETUP
// ==========================================
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInAnonymously } from "firebase/auth";
import { getFirestore, doc, setDoc, deleteDoc, collection, onSnapshot, getDocs } from 'firebase/firestore';

// PASTE YOUR REAL KEYS HERE:
const firebaseConfig = {
  apiKey: "AIzaSyCioK1ECb7E3hSuytE22Ykg4sDpWcnNmUw",
  authDomain: "vedicastro-2026.firebaseapp.com",
  projectId: "vedicastro-2026",
  storageBucket: "vedicastro-2026.firebasestorage.app",
  messagingSenderId: "261708630120",
  appId: "1:261708630120:web:c70b4159741593031853dd",
  measurementId: "G-GEVLSRCOK6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "vedic-astro-live";

// ==========================================
// BUILT-IN ASSETS & HELPERS
// ==========================================
const LogoSVG = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={`drop-shadow-md ${className}`}>
    <circle cx="50" cy="50" r="45" fill="#431407" />
    <path d="M50 15 L53 42 L80 45 L53 48 L50 75 L47 48 L20 45 L47 42 Z" fill="#fbbf24" />
    <circle cx="50" cy="50" r="20" fill="none" stroke="#fef3c7" strokeWidth="2" strokeDasharray="4 4" />
    <circle cx="50" cy="50" r="5" fill="#fef3c7" />
  </svg>
);

const renderFormattedText = (text) => {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

const renderRamanLines = (ramanText) => {
  if (!ramanText) return null;
  const lines = ramanText.split('\n').filter(line => line.trim() !== '');
  return (
    <ul className="space-y-1.5 pl-1 list-none text-left">
      {lines.map((line, idx) => {
        let cleanLine = line.trim();
        let isBullet = false;
        if (cleanLine.startsWith('•')) {
          cleanLine = cleanLine.substring(1).trim();
          isBullet = true;
        }
        return (
          <li key={idx} className="text-[10.5px] leading-relaxed text-slate-700 flex items-start gap-1.5">
            {isBullet && <span className="text-amber-600 font-bold shrink-0">•</span>}
            <span>{renderFormattedText(cleanLine)}</span>
          </li>
        );
      })}
    </ul>
  );
};

const safeStr = (str, delimiter) => {
    if (!str || typeof str !== 'string') return '';
    const parts = str.split(delimiter);
    return parts.length > 0 ? String(parts[0]) : '';
};

const generateProfileId = (profile = {}) => {
  const name = String(profile.name || '').trim().toLowerCase().replace(/\s+/g, '_');
  const dob = String(profile.dob || '').trim();
  return encodeURIComponent(`${name}_${dob}`);
};

const isSameProfile = (a, b) => {
  if (!a || !b) return false;
  if (a.id && b.id && String(a.id) === String(b.id)) return true;
  const nameA = String(a.name || `${a.firstName || ''} ${a.lastName || ''}`).trim().toLowerCase();
  const nameB = String(b.name || `${b.firstName || ''} ${b.lastName || ''}`).trim().toLowerCase();
  const dobA = String(a.dob || '').trim();
  const dobB = String(b.dob || '').trim();
  if (nameA && nameB && nameA === nameB && dobA && dobB && dobA === dobB) return true;
  const genA = generateProfileId(a);
  const genB = generateProfileId(b);
  if (genA && genB && genA === genB) return true;
  return false;
};

const normalizeProfile = (profile = {}) => {
  const isMundane = String(profile.profileType || '').toLowerCase() === 'mundane';
  const firstName = String(profile.firstName || profile.firstname || '').trim();
  const lastName = String(profile.lastName || profile.lastname || '').trim();
  const explicitName = String(profile.name || profile.fullName || profile.fullname || profile.displayName || '').trim();
  const constructedName = `${firstName} ${lastName}`.trim();
  const fallbackName = String(profile.city || profile.location || '').trim();
  const name = explicitName || constructedName || fallbackName || 'Unknown Profile';
  const dob = String(profile.dob || profile.birthDate || profile.dateOfBirth || '').trim();
  const time = String(profile.time || profile.tob || profile.birthTime || '12:00').trim();
  const lat = Number(profile.lat ?? profile.latitude ?? profile.currentLat ?? profile.currentLatitude ?? 0);
  const lon = Number(profile.lon ?? profile.longitude ?? profile.currentLon ?? profile.currentLongitude ?? 0);
  const tzone = Number(profile.tzone ?? profile.tz ?? profile.timezone ?? profile.currentTzone ?? profile.currentTimezone ?? 5.5);
  const isMundaneCat = String(profile.profileType || '').toLowerCase() === 'mundane';
  const rawCategory = String(profile.category || '').trim();
  const category = isMundaneCat ? 'Place / Event' : (rawCategory || 'Family');
  const familyHeadId = String(profile.familyHeadId || '').trim();
  const relationship = String(profile.relationship || '').trim();
  const gender = String(profile.gender || '').trim();

  return {
    ...profile,
    profileType: isMundane ? 'mundane' : (profile.profileType || 'individual'),
    name,
    gender,
    dob,
    time,
    lat: Number.isFinite(lat) ? lat : 0,
    lon: Number.isFinite(lon) ? lon : 0,
    tzone: Number.isFinite(tzone) ? tzone : 5.5,
    category,
    familyHeadId,
    relationship,
    id: profile.id || generateProfileId({ name, dob })
  };
};

const HARDCODED_PROFILES = [];
let memoryStorage = {}; 
const safeStorage = {
  get: (k) => { 
    try { 
      const i = window.localStorage.getItem(k); 
      return i ? JSON.parse(i) : memoryStorage[k] || null; 
    } catch (e) { 
      console.error("Storage GET Error:", e);
      return memoryStorage[k] || null; 
    } 
  },
  set: (k, v) => { 
    memoryStorage[k] = v; 
    try { 
      window.localStorage.setItem(k, JSON.stringify(v)); 
      console.log(`✅ SUCCESS: Browser hard drive accepted ${v.length} profiles.`);
    } catch (e) {
      console.error("🚨 SILENT KILLER CAUGHT! Browser refused to save:", e);
    } 
  },
  remove: (k) => { 
    delete memoryStorage[k]; 
    try { 
      window.localStorage.removeItem(k); 
    } catch (e) {} 
  }
};

// Exponential Backoff Fetch
const fetchWithRetry = async (url, options, retries = 5) => {
    for (let i = 0; i < retries; i++) {
        try {
            const res = await fetch(url, options);
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData?.error?.message || `HTTP error! status: ${res.status}`);
            }
            return await res.json();
        } catch (err) {
            if (i === retries - 1) throw err;
            await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000));
        }
    }
};

import { OfflineEphemeris, AstroEngine, getPositionsForProfile, getTransitPositions } from './utils/ephemerisEngine';
import { calculatePlacidusCusps } from './utils/kpEngine';

// ==========================================
// UI COMPONENTS
// ==========================================
const BirthForm = ({ onStartApp, savedProfiles, onSaveProfile, onDeleteProfile, onGoogleLogin , isLoggedIn }) => {
  const emptyClient = { name: '', gender: 'Unknown', dob: '',dod: '', time: '', city: '', state: '', lat: 17.3850, lon: 78.4867, tzone: 5.5, sameAsBirth: true, currentCity: '', currentLat: 17.3850, currentLon: 78.4867, currentTzone: 5.5, astroLevel: 'beginner', language: 'English', chartStyle: 'North Indian', maritalStatus: 'Unknown', careerStatus: 'Unknown', parentsStatus: 'Unknown', children: 'Unknown', lifeContext: '', category: 'Family', familyHeadId: '', relationship: '' };
   
  const [formData, setFormData] = useState(() => {
    const savedData = safeStorage.get('astroFormData');
    return (savedData && typeof savedData === 'object' && savedData.name) ? { ...emptyClient, ...savedData } : (savedProfiles[0] || emptyClient);
  });
  
  const [geminiKey, setGeminiKey] = useState(() => safeStorage.get('geminiApiKey') || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || '');
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [profileSearch, setProfileSearch] = useState('');
  const [showAdvancedCtx, setShowAdvancedCtx] = useState(false);
  const [isLocating, setIsLocating] = useState({ birth: false, current: false });
  const [suggestions, setSuggestions] = useState({ birth: [], current: [] });
  const [isSaving, setIsSaving] = useState(false);

  const searchLocation = async (query, type) => {
    if (!query) return;
    setIsLocating({ ...isLocating, [type]: true });
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`);
      const data = await res.json();
      if (Array.isArray(data)) setSuggestions({ ...suggestions, [type]: data });
    } catch (e) {}
    setIsLocating({ ...isLocating, [type]: false });
  };

  const selectLocation = async (loc, type) => {
    const lat = parseFloat(loc.lat);
    const lon = parseFloat(loc.lon);
    let tzone = formData[type === 'birth' ? 'tzone' : 'currentTzone'];

    setIsLocating({ ...isLocating, [type]: true });
    try {
      const tzRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto`);
      const tzData = await tzRes.json();
      if (tzData && tzData.utc_offset_seconds !== undefined) tzone = tzData.utc_offset_seconds / 3600;
    } catch (e) {}

    const cityStr = loc.name || loc.address?.city || loc.address?.town || loc.address?.county || '';
    const stateStr = [loc.address?.state, loc.address?.country].filter(Boolean).join(', ');
    if (type === 'birth') setFormData({ ...formData, city: cityStr, state: stateStr, lat, lon, tzone });
    else setFormData({ ...formData, currentCity: cityStr, currentLat: lat, currentLon: lon, currentTzone: tzone });

    setSuggestions({ ...suggestions, [type]: [] });
    setIsLocating({ ...isLocating, [type]: false });
  };

  const handleNewClient = () => setFormData(emptyClient);
  const handleClientSelect = (e) => {
    const selectedId = e.target.value;
    const selected = (savedProfiles || []).map(normalizeProfile).find(profile => profile.id === selectedId || generateProfileId(profile) === selectedId);
    if (selected) {
      const normalizedSelected = normalizeProfile(selected);
      setFormData({
        ...emptyClient,
        ...normalizedSelected,
        profileType: normalizedSelected.profileType || 'individual',
        category: normalizedSelected.category || (normalizedSelected.profileType === 'mundane' ? 'Mundane' : 'Family')
      });
    }
  };
  const handleDeleteClient = () => {
    onDeleteProfile(formData);
    const remaining = savedProfiles.filter(p => !isSameProfile(p, formData));
    setFormData(remaining.length > 0 ? { ...emptyClient, ...remaining[0] } : emptyClient);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData || !formData.name || !formData.dob) return;

    setIsSaving(true);
    try {
      const payload = { ...formData, profileType: formData.profileType || (formData.mundaneCategory ? 'mundane' : 'individual') };
      await onSaveProfile?.(payload);
      safeStorage.set('astroFormData', payload);
      const cleanKey = (geminiKey || '').trim();
      safeStorage.set('geminiApiKey', cleanKey);
      try {
        localStorage.setItem('geminiApiKey', cleanKey);
        localStorage.setItem('gemini_api_key', cleanKey);
      } catch (err) {}
      window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: cleanKey }));
      if (typeof onStartApp === 'function') {
        try {
          onStartApp({ formData: payload, geminiKey: cleanKey });
        } catch (e) {
          onStartApp();
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  const dedupedProfiles = useMemo(() => {
    if (!savedProfiles) return [];
    const seen = new Set();
    const unique = [];
    for (const p of savedProfiles) {
      if (!p || !p.name) continue;
      const normalized = normalizeProfile(p);
      const uniqueKey = normalized.id || generateProfileId(normalized);
      if (!seen.has(uniqueKey)) {
        seen.add(uniqueKey);
        unique.push(normalized);
      }
    }
    return unique;
  }, [savedProfiles]);

  const handleSaveOnly = async () => {
    if (!formData || !formData.name || !formData.dob) return;

    setIsSaving(true);
    try {
      const payload = { ...formData, profileType: formData.profileType || (formData.mundaneCategory ? 'mundane' : 'individual') };
      await onSaveProfile?.(payload);
      safeStorage.set('astroFormData', payload);
      const cleanKey = (geminiKey || '').trim();
      safeStorage.set('geminiApiKey', cleanKey);
      try {
        localStorage.setItem('geminiApiKey', cleanKey);
        localStorage.setItem('gemini_api_key', cleanKey);
      } catch (err) {}
      window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: cleanKey }));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndBack = async () => {
    if (!formData || !formData.name || !formData.dob) return;

    setIsSaving(true);
    try {
      const payload = { ...formData, profileType: formData.profileType || (formData.mundaneCategory ? 'mundane' : 'individual') };
      await onSaveProfile?.(payload);
      safeStorage.set('astroFormData', payload);
      const cleanKey = (geminiKey || '').trim();
      safeStorage.set('geminiApiKey', cleanKey);
      try {
        localStorage.setItem('geminiApiKey', cleanKey);
        localStorage.setItem('gemini_api_key', cleanKey);
      } catch (err) {}
      window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: cleanKey }));
      if (typeof onStartApp === 'function') {
        try {
          onStartApp({ formData: payload, geminiKey: cleanKey });
        } catch (e) {
          onStartApp();
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-[#fdfde8] border-2 border-green-800 rounded-2xl p-6 md:p-8 max-w-4xl w-full shadow-2xl relative font-sans text-slate-800 my-8">
      <div className="flex justify-between items-center mb-6 border-b border-green-200 pb-4">
        <div className="flex gap-3 items-center">
            <LogoSVG />
            <h2 className="text-2xl font-bold font-serif text-green-800">Profile</h2>
          </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setShowHelp(true)} className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 p-2 rounded-full transition-colors shadow-sm bg-white border border-blue-200" title="Quick Start Guide">
            <HelpCircle size={20} />
          </button>
          {typeof onStartApp === 'function' && (
            <button type="button" onClick={() => onStartApp?.({ formData: { ...formData, profileType: formData.profileType || 'individual' }, geminiKey })} className="text-slate-600 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-colors shadow-sm bg-white border border-slate-200" title="Close Profile Manager">
              <X size={20} />
            </button>
          )}
        </div>
      </div>
      
      {showHelp ? (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={() => setShowHelp(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><HelpCircle size={20}/> AstroWatch Quick Start Guide</h3>
              <button type="button" onClick={() => setShowHelp(false)} className="text-slate-500 hover:text-red-500 transition-colors"><X size={24}/></button>
            </div>
            <div className="p-6 overflow-y-auto text-sm text-slate-700 space-y-4 font-sans leading-relaxed text-left">
              <p>Welcome to AstroWatch! This is a powerful, locally-run Vedic Astrology application that combines a high-precision mathematical engine with Google's Gemini AI.</p>
              <button type="button" onClick={() => setShowHelp(false)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 mt-4 rounded shadow transition-colors">Got it, let's start!</button>
            </div>
          </div>
        </div>
      ) : null}
      {/* PROFILE TYPE TOGGLE */}
      <div className="w-full flex bg-slate-200 rounded-lg p-1 text-xs font-bold mb-6 max-w-md">
        <button
          type="button"
          onClick={() => {
            if (String(formData.profileType || '').toLowerCase() === 'mundane') {
              const firstInd = dedupedProfiles.find(p => String(p.profileType || 'individual').toLowerCase() !== 'mundane');
              setFormData(firstInd ? { ...emptyClient, ...firstInd, profileType: 'individual' } : { ...emptyClient, profileType: 'individual' });
            } else {
              setFormData({ ...formData, profileType: 'individual' });
            }
          }}
          className={`flex-1 py-2 rounded-md transition-all ${
            (formData.profileType || 'individual') === 'individual'
              ? 'bg-amber-600 text-white shadow'
              : 'text-slate-600 hover:bg-slate-300'
          }`}
        >
          👤 Individual Profile
        </button>
        <button
          type="button"
          onClick={() => {
            if (String(formData.profileType || '').toLowerCase() !== 'mundane') {
              const firstMun = dedupedProfiles.find(p => String(p.profileType || 'individual').toLowerCase() === 'mundane');
              setFormData(firstMun ? { ...emptyClient, ...firstMun, profileType: 'mundane' } : { ...emptyClient, profileType: 'mundane', category: 'Mundane' });
            } else {
              setFormData({ ...formData, profileType: 'mundane', category: 'Mundane' });
            }
          }}
          className={`flex-1 py-2 rounded-md transition-all ${
            (formData.profileType || 'individual') === 'mundane'
              ? 'bg-amber-600 text-white shadow'
              : 'text-slate-600 hover:bg-slate-300'
          }`}
        >
          🌐 Mundane / Event
        </button>
      </div>

      <form onSubmit={handleSubmit} className="w-full grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 xl:gap-8 items-start xl:items-stretch">
        <div className="space-y-4 h-full">
          {/* SAVED CLOUD PROFILES & NEW BUTTON */}
        <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mb-2">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Cloud size={14} className="text-blue-600" />
                <span>Saved Cloud Profiles</span>
              </span>
              <button 
                type="button" 
                onClick={handleNewClient}
                className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded text-xs font-bold transition-all shadow-sm flex items-center gap-1"
              >
                <Plus size={12} /> New
              </button>
            </label>

            <div className="flex gap-2 items-center w-full">
              <SearchableDropdown
                options={dedupedProfiles}
                value={formData.id || generateProfileId(formData)}
                onChange={(selectedId) => {
                  const selected = dedupedProfiles.find(profile => profile.id === selectedId || generateProfileId(profile) === selectedId);
                  if (selected) {
                    const normalizedSelected = normalizeProfile(selected);
                    setFormData({
                      ...emptyClient,
                      ...normalizedSelected,
                      profileType: normalizedSelected.profileType || 'individual',
                      category: normalizedSelected.category || (normalizedSelected.profileType === 'mundane' ? 'Mundane' : 'Family')
                    });
                  }
                }}
                placeholder="-- Select a Profile --"
                variant="form"
                groupByCategory={true}
                className="flex-1"
              />
              <button type="button" onClick={handleDeleteClient} className="p-2.5 bg-red-100 text-red-600 hover:bg-red-200 border border-red-200 rounded-lg shadow-sm transition-colors" title="Delete Profile">
                🗑️
              </button>
            
  <button
  type="button"
  onClick={onGoogleLogin}
  disabled={isLoggedIn}
  className={`px-3 py-1.5 rounded shadow-sm text-sm font-bold ml-2 transition-all ${
    isLoggedIn
      ? "bg-slate-300 text-slate-500 cursor-not-allowed"
      : "bg-blue-500 text-white hover:bg-blue-600"
  }`}
>
  {isLoggedIn ? "✅ Signed In" : "Sign in with Google 🚀"}
</button>
            </div>
          </div>
        </div>
        {(formData.profileType || 'individual') === 'individual' ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs text-slate-600 mb-1 font-bold">FULL NAME</label>
                <input type="text" value={formData.name || ''} className="w-full p-2 bg-white rounded border border-slate-300 focus:border-green-500 outline-none text-sm shadow-inner" required onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1 font-bold">GENDER</label>
                <select value={formData.gender || 'Unknown'} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full p-2 bg-white rounded border border-slate-300 focus:border-green-500 outline-none text-sm cursor-pointer">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
            </div>

            <div className="bg-[#f0f9ff] p-3 rounded-lg border border-blue-200 space-y-3">
              <div>
                <label className="block text-xs font-bold text-blue-900 uppercase mb-1">Category / Group Tag</label>
                <select 
                  value={formData.category || 'Family'} 
                  onChange={e => {
                    const cat = e.target.value;
                    setFormData({
                      ...formData,
                      category: cat
                    });
                  }}
                  className="w-full p-2 bg-white rounded border border-blue-200 outline-none text-sm font-semibold text-blue-955 cursor-pointer"
                >
                  <option value="Family">👨‍👩‍👧‍👦 Family</option>
                  <option value="Friend">🤝 Friend</option>
                  <option value="Patient">🩺 Patient</option>
                  <option value="Facebook">🌐 Facebook / Social</option>
                  <option value="Client">💼 Client</option>
                  <option value="Other">❓ Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-blue-100">
                <div>
                  <label className="block text-[10px] font-bold text-blue-800 uppercase mb-1">
                    {formData.category === 'Family' ? 'Family Group / Head' : 'Group / Head Profile'}
                  </label>
                  <select
                    value={formData.familyHeadId || ''}
                    onChange={e => setFormData({ ...formData, familyHeadId: e.target.value })}
                    className="w-full p-1.5 bg-white rounded border border-blue-200 outline-none text-xs text-slate-800 cursor-pointer"
                  >
                    <option value="">
                      {formData.category === 'Family' ? '-- None (Is Family Head) --' : '-- None (Is Group Head) --'}
                    </option>
                    {savedProfiles
                      .filter(p => p && p.name && (!p.familyHeadId || p.familyHeadId === p.id) && p.id !== formData.id)
                      .map(head => (
                        <option key={head.id} value={head.id}>{head.name}</option>
                      ))
                    }
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-blue-800 uppercase mb-1">
                    {formData.category === 'Family' ? 'Relationship to Head' : 'Relationship / Role'}
                  </label>
                  <select
                    value={formData.relationship || ''}
                    onChange={e => setFormData({ ...formData, relationship: e.target.value })}
                    disabled={!formData.familyHeadId}
                    className="w-full p-1.5 bg-white rounded border border-blue-200 outline-none text-xs text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <option value="">-- Select Role --</option>
                    <optgroup label="Family / Relatives">
                      <option value="Spouse">Spouse</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Son">Son</option>
                      <option value="Daughter">Daughter</option>
                      <option value="Daughter-in-law">Daughter-in-law</option>
                      <option value="Son-in-law">Son-in-law</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                      <option value="Grandchild">Grandchild</option>
                      <option value="Relative">Relative</option>
                    </optgroup>
                    <optgroup label="Social / Professional">
                      <option value="Friend">Friend</option>
                      <option value="Colleague">Colleague</option>
                      <option value="Neighbor">Neighbor</option>
                      <option value="Classmate">Classmate</option>
                      <option value="Patient">Patient</option>
                      <option value="Client">Client</option>
                      <option value="Partner">Partner</option>
                      <option value="Referral">Referral</option>
                      <option value="Social Contact">Social Contact</option>
                      <option value="Online Friend">Online Friend</option>
                      <option value="Follower">Follower</option>
                      <option value="Vendor">Vendor</option>
                      <option value="Consultant">Consultant</option>
                      <option value="Associate">Associate</option>
                    </optgroup>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs text-slate-600 mb-1 font-bold">ENTITY / EVENT NAME</label>
                <input type="text" value={formData.name || ''} placeholder="e.g. India Independence" className="w-full p-2 bg-white rounded border border-slate-300 focus:border-indigo-500 outline-none text-sm shadow-inner" required onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1 font-bold">MUNDANE TYPE</label>
                <select value={formData.mundaneCategory || 'country'} onChange={e => setFormData({...formData, mundaneCategory: e.target.value})} className="w-full p-2 bg-white rounded border border-slate-300 focus:border-indigo-500 outline-none text-sm cursor-pointer">
                  <option value="country">Country</option>
                  <option value="state">State/Province</option>
                  <option value="city">City</option>
                  <option value="organization">Organization/Corp</option>
                  <option value="event">Historical Event</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            
            <div className="bg-[#f5f3ff] p-3 rounded-lg border border-indigo-200 space-y-3">
              <div>
                <label className="block text-xs font-bold text-indigo-900 uppercase mb-1">Mundane Description / Context</label>
                <textarea 
                  placeholder="E.g., Proclamation of the republic, corporation incorporation, treaty signature..." 
                  value={formData.description || ''} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  className="w-full p-2 bg-white rounded border border-indigo-200 outline-none text-xs text-slate-700 h-24 resize-none shadow-inner"
                />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="space-y-4 h-full">
        <div className="grid grid-cols-3 gap-2">
          <div><label className="block text-xs text-slate-600 mb-1 font-bold">DATE OF BIRTH</label><input type="date" value={formData.dob || ''} onChange={(e) => setFormData({...formData, dob: e.target.value})} className="w-full p-2 bg-white rounded border border-slate-300 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all" /></div>
          <div><label className="block text-xs text-slate-600 mb-1 font-bold">TIME OF BIRTH</label><input type="time" value={formData.time || ''} onChange={(e) => setFormData({...formData, time: e.target.value})} className="w-full p-2 bg-white rounded border border-slate-300 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all" /></div>
          <div><label className="block text-xs text-slate-400 mb-1 font-bold">DATE OF DEATH <span className="font-normal normal-case">(Opt)</span></label><input type="date" value={formData.dod || ''} onChange={(e) => setFormData({...formData, dod: e.target.value})} className="w-full p-2 bg-white rounded border border-slate-300 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none transition-all text-slate-600" /></div>
        </div>

        <div className="bg-stone-50 p-3 rounded-lg border border-stone-200">
          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-2">Birth Location</label>
          <div className="relative mb-2">
            <div className="flex">
              <input type="text" placeholder="Search City..." value={formData.city || ''} className="w-full p-2 bg-white rounded-l border border-slate-300 focus:border-green-500 outline-none text-sm shadow-inner" required onChange={e => setFormData({...formData, city: e.target.value})} />
              <button type="button" onClick={() => searchLocation(formData.city, 'birth')} className="bg-green-100 hover:bg-green-200 border border-slate-300 border-l-0 rounded-r px-3 text-green-800 transition-colors">
                {isLocating.birth ? <Loader2 size={16} className="animate-spin text-green-600"/> : <Search size={16} />}
              </button>
            </div>
            {suggestions.birth.length > 0 ? (
              <div className="absolute top-full left-0 w-full mt-1 bg-white border border-slate-300 rounded shadow-xl z-50 max-h-48 overflow-y-auto">
                 {suggestions.birth.map((s, i) => (
                    <div key={i} className="p-2 text-xs text-slate-700 hover:bg-green-50 cursor-pointer border-b border-slate-100 last:border-0" onClick={() => selectLocation(s, 'birth')}>{String(s.display_name || '')}</div>
                 ))}
              </div>
            ) : null}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="block text-[9px] font-bold text-slate-500 uppercase">Lat</label><input type="number" step="any" value={formData.lat !== undefined ? formData.lat : ''} className="w-full p-1.5 bg-white rounded border border-slate-300 focus:border-green-500 outline-none text-sm shadow-inner" required onChange={e => setFormData({...formData, lat: parseFloat(e.target.value)})} /></div>
            <div><label className="block text-[9px] font-bold text-slate-500 uppercase">Lon</label><input type="number" step="any" value={formData.lon !== undefined ? formData.lon : ''} className="w-full p-1.5 bg-white rounded border border-slate-300 focus:border-green-500 outline-none text-sm shadow-inner" required onChange={e => setFormData({...formData, lon: parseFloat(e.target.value)})} /></div>
            <div><label className="block text-[9px] font-bold text-slate-500 uppercase">T.Zone</label><input type="number" step="any" value={formData.tzone !== undefined ? formData.tzone : ''} className="w-full p-1.5 bg-white rounded border border-slate-300 focus:border-green-500 outline-none text-sm shadow-inner" required onChange={e => setFormData({...formData, tzone: parseFloat(e.target.value)})} /></div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <input type="checkbox" id="sameLoc" checked={formData.sameAsBirth !== false} onChange={e => setFormData({...formData, sameAsBirth: e.target.checked})} className="w-4 h-4 accent-green-700 cursor-pointer" />
          <label htmlFor="sameLoc" className="text-xs font-bold text-slate-700 cursor-pointer">Current Location same as Birth Location</label>
        </div>

        {formData.sameAsBirth === false ? (
          <div className="bg-green-50 p-3 rounded border border-green-200 shadow-inner">
            <label className="block text-[10px] text-green-800 mb-2 font-bold tracking-wider">CURRENT LOCATION (FOR GOCHARA/TRANSITS)</label>
            <div className="relative mb-2">
              <div className="flex">
                <input type="text" placeholder="Current City" value={formData.currentCity || ''} className="w-full p-2 bg-white rounded-l border border-slate-300 focus:border-green-500 outline-none text-sm" onChange={e => setFormData({...formData, currentCity: e.target.value})} />
                <button type="button" onClick={() => searchLocation(formData.currentCity, 'current')} className="bg-green-200 hover:bg-green-300 border border-slate-300 border-l-0 rounded-r px-3 text-green-900 transition-colors">
                  {isLocating.current ? <Loader2 size={16} className="animate-spin"/> : <Search size={16} />}
                </button>
              </div>
              {suggestions.current.length > 0 ? (
                <div className="absolute top-full left-0 w-full mt-1 bg-white border border-slate-300 rounded shadow-xl z-50 max-h-48 overflow-y-auto">
                   {suggestions.current.map((s, i) => (
                      <div key={i} className="p-2 text-xs text-slate-700 hover:bg-green-50 cursor-pointer border-b border-slate-100 last:border-0" onClick={() => selectLocation(s, 'current')}>{String(s.display_name || '')}</div>
                   ))}
                </div>
              ) : null}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1"><label className="block text-[9px] text-slate-500 mb-1 uppercase">Lat</label><input type="number" step="any" value={formData.currentLat !== undefined ? formData.currentLat : ''} className="w-full p-1.5 bg-white rounded border border-slate-300 outline-none text-sm" onChange={e => setFormData({...formData, currentLat: parseFloat(e.target.value)})} /></div>
              <div className="col-span-1"><label className="block text-[9px] text-slate-500 mb-1 uppercase">Lon</label><input type="number" step="any" value={formData.currentLon !== undefined ? formData.currentLon : ''} className="w-full p-1.5 bg-white rounded border border-slate-300 outline-none text-sm" onChange={e => setFormData({...formData, currentLon: parseFloat(e.target.value)})} /></div>
              <div className="col-span-1"><label className="block text-[9px] text-slate-500 mb-1 uppercase">TZone</label><input type="number" step="any" value={formData.currentTzone !== undefined ? formData.currentTzone : ''} className="w-full p-1.5 bg-white rounded border border-slate-300 outline-none text-sm" onChange={e => setFormData({...formData, currentTzone: parseFloat(e.target.value)})} /></div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="space-y-4 h-full">

        <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
          <label className="block text-[10px] font-bold text-purple-800 uppercase mb-2">Preferred Language</label>
          <select value={formData.language || 'English'} onChange={e => setFormData({...formData, language: e.target.value})} className="w-full p-2 bg-white rounded border border-purple-200 focus:border-purple-500 outline-none text-sm shadow-inner font-bold text-purple-900 cursor-pointer">
            <option value="English">English</option><option value="Hindi">हिंदी (Hindi)</option><option value="Bengali">বাংলা (Bengali)</option><option value="Tamil">தமிழ் (Tamil)</option><option value="Telugu">తెలుగు (Telugu)</option><option value="Malayalam">മലയാളം (Malayalam)</option><option value="Assamese">অসমীয়া (Assamese)</option>
          </select>
        </div>

        <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
          <label className="block text-[10px] font-bold text-amber-800 uppercase mb-2">Astrology Knowledge Level</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-amber-900 font-bold"><input type="radio" checked={formData.astroLevel !== 'expert'} onChange={() => setFormData({...formData, astroLevel: 'beginner'})} className="w-4 h-4 accent-amber-600 cursor-pointer" /> Beginner</label>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-amber-900 font-bold"><input type="radio" checked={formData.astroLevel === 'expert'} onChange={() => setFormData({...formData, astroLevel: 'expert'})} className="w-4 h-4 accent-amber-600 cursor-pointer" /> Expert</label>
          </div>
        </div>

        <div className="bg-teal-50 p-3 rounded-lg border border-teal-200">
          <label className="block text-[10px] font-bold text-teal-800 uppercase mb-2">Preferred Chart Style</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-teal-900 font-bold"><input type="radio" checked={formData.chartStyle !== 'South Indian'} onChange={() => setFormData({...formData, chartStyle: 'North Indian'})} className="w-4 h-4 accent-teal-600 cursor-pointer" /> North Indian</label>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-teal-900 font-bold"><input type="radio" checked={formData.chartStyle === 'South Indian'} onChange={() => setFormData({...formData, chartStyle: 'South Indian'})} className="w-4 h-4 accent-teal-600 cursor-pointer" /> South Indian</label>
          </div>
        </div>

        {/* 🤖 GOOGLE GEMINI API KEY FIELD */}
        <div className="bg-amber-50/80 p-3 rounded-lg border border-amber-300 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[10px] font-bold text-amber-900 uppercase flex items-center gap-1.5">
              <Sparkles size={13} className="text-amber-600" />
              <span>Google Gemini API Key</span>
            </label>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-bold text-amber-800 hover:text-amber-950 underline flex items-center gap-0.5"
            >
              Get Free Key ↗
            </a>
          </div>
          <div className="relative flex items-center">
            <input
              type={showGeminiKey ? 'text' : 'password'}
              placeholder="Enter Gemini Key (AIzaSy...)"
              value={geminiKey}
              onChange={(e) => {
                const val = e.target.value;
                setGeminiKey(val);
                const trimmed = val.trim();
                safeStorage.set('geminiApiKey', trimmed);
                try {
                  localStorage.setItem('geminiApiKey', trimmed);
                  localStorage.setItem('gemini_api_key', trimmed);
                } catch (err) {}
                window.dispatchEvent(new CustomEvent('gemini_api_key_updated', { detail: trimmed }));
              }}
              className="w-full p-2 pr-9 bg-white rounded border border-amber-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-500 outline-none text-xs font-mono shadow-inner text-slate-800"
            />
            <button
              type="button"
              onClick={() => setShowGeminiKey(!showGeminiKey)}
              className="absolute right-2 text-slate-400 hover:text-slate-600 p-1 transition-colors"
              title={showGeminiKey ? "Hide API Key" : "Show API Key"}
            >
              {showGeminiKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <p className="text-[9px] text-amber-800/80 leading-tight">
            Enables Ask Parashari AI, Relationship Counseling, Medical AI, & Predictions. Stored locally.
          </p>
        </div>

        <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200 shadow-inner">
          <button type="button" onClick={() => setShowAdvancedCtx(!showAdvancedCtx)} className="w-full flex justify-between items-center text-[10px] font-bold text-indigo-800 uppercase hover:text-indigo-600 transition-colors">
            <span className="flex items-center gap-1.5"><Cpu size={14}/> Optional Life Context (For Smarter AI)</span><span className="text-lg leading-none">{showAdvancedCtx ? '−' : '+'}</span>
          </button>
          {showAdvancedCtx ? (
            <div className="mt-3 space-y-3 border-t border-indigo-200 pt-3">
              <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><label className="block text-[9px] text-indigo-800 font-bold mb-1 uppercase">Marital Status</label><select value={formData.maritalStatus || 'Unknown'} onChange={e => setFormData({...formData, maritalStatus: e.target.value})} className="w-full p-1.5 bg-white rounded border border-indigo-200 outline-none text-xs text-slate-700"><option value="Unknown">-- Select --</option><option value="Single">Single</option><option value="Married">Married</option><option value="Divorced">Divorced</option><option value="Widowed">Widowed</option></select></div>
                  <div><label className="block text-[9px] text-indigo-800 font-bold mb-1 uppercase">Career Phase</label><select value={formData.careerStatus || 'Unknown'} onChange={e => setFormData({...formData, careerStatus: e.target.value})} className="w-full p-1.5 bg-white rounded border border-indigo-200 outline-none text-xs text-slate-700"><option value="Unknown">-- Select --</option><option value="Student">Student</option><option value="Employed">Employed</option><option value="Business Owner">Business Owner</option><option value="Unemployed">Unemployed</option><option value="Retired">Retired</option></select></div>
                  <div><label className="block text-[9px] text-indigo-800 font-bold mb-1 uppercase">Parents Living?</label><select value={formData.parentsStatus || 'Unknown'} onChange={e => setFormData({...formData, parentsStatus: e.target.value})} className="w-full p-1.5 bg-white rounded border border-indigo-200 outline-none text-xs text-slate-700"><option value="Unknown">-- Select --</option><option value="Both Living">Both Living</option><option value="Father Only">Father Only</option><option value="Mother Only">Mother Only</option><option value="Both Deceased">Both Deceased</option></select></div>
                  <div><label className="block text-[9px] text-indigo-800 font-bold mb-1 uppercase">Children</label><select value={formData.children || 'Unknown'} onChange={e => setFormData({...formData, children: e.target.value})} className="w-full p-1.5 bg-white rounded border border-indigo-200 outline-none text-xs text-slate-700"><option value="Unknown">-- Select --</option><option value="None">None</option><option value="1 Child">1 Child</option><option value="2 Children">2 Children</option><option value="3+ Children">3+ Children</option></select></div>
              </div>
              <div><label className="block text-[9px] text-indigo-800 font-bold mb-1 uppercase">Specific Concerns / Life Notes</label><textarea placeholder="E.g., Dealing with heavy debt, recovering from a recent accident..." value={formData.lifeContext || ''} onChange={e => setFormData({...formData, lifeContext: e.target.value})} className="w-full p-2 bg-white rounded border border-indigo-200 outline-none text-xs text-slate-700 resize-none h-16 shadow-inner" /></div>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleSaveOnly}
            disabled={isSaving}
            className={`w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 px-4 rounded shadow-md transition-colors text-sm uppercase tracking-wider font-serif ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isSaving ? 'Saving...' : (savedProfiles?.some(profile => profile.id === generateProfileId(formData)) ? 'Save / Update' : 'Save to Cloud')}
          </button>
        </div>
      </div>
      </form>
    </div>
  );
};

const ProfileLibrary = ({ savedProfiles, onSaveProfile, onDeleteProfile, onLoadProfile, onBack }) => {
  const emptyClient = { name: '', dob: '', time: '', city: '', state: '', lat: 17.385, lon: 78.4867, tzone: 5.5, currentCity: '', currentLat: 17.385, currentLon: 78.4867, currentTzone: 5.5, astroLevel: 'beginner', language: 'English', chartStyle: 'North Indian', maritalStatus: 'Unknown', careerStatus: 'Unknown', parentsStatus: 'Unknown', children: 'Unknown', lifeContext: '' };
  const [editProfile, setEditProfile] = useState(() => (savedProfiles?.[0] ? { ...savedProfiles[0] } : emptyClient));

  useEffect(() => {
    if (savedProfiles?.length > 0) setEditProfile(prev => {
      if (!prev?.id) return { ...savedProfiles[0] };
      const selected = savedProfiles.find(p => p.id === prev.id);
      return selected ? { ...selected } : { ...savedProfiles[0] };
    });
  }, [savedProfiles]);

  const handleSelect = (e) => {
    const targetId = e.target.value;
    const selected = savedProfiles.find(profile => profile.id === targetId);
    if (selected) setEditProfile({ ...selected });
  };

  const handleChange = (key, value) => setEditProfile(prev => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (!editProfile?.name || !editProfile?.dob) return;
    const payload = normalizeProfile({
      ...editProfile,
      profileType: editProfile.profileType || 'individual'
    });
    await onSaveProfile(payload);
    setEditProfile(payload);
  };

  const handleDelete = () => {
    if (!editProfile?.name || !editProfile?.dob) return;
    onDeleteProfile(editProfile);
    const remaining = savedProfiles.filter(p => !isSameProfile(p, editProfile));
    setEditProfile(remaining.length > 0 ? { ...remaining[0] } : emptyClient);
  };

  return (
    <div className="min-h-screen bg-[#f2f2e9] text-slate-900 p-6">
      <div className="max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl border border-slate-200 overflow-hidden">
        <div className="flex flex-col lg:flex-row gap-4 p-6 bg-slate-50 border-b border-slate-200">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">Profile Library</h2>
            <p className="text-sm text-slate-600 mt-2">Manage your saved natal profiles and sync them between local storage and Firebase.</p>
            {cloudStatus && (
              <div className={`mt-2 text-xs font-semibold px-3 py-1.5 rounded-lg border max-w-fit flex items-center gap-1.5 ${cloudStatus.includes('Error') ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-sky-50 text-sky-700 border-sky-200'}`}>
                <span className="shrink-0">{cloudStatus.includes('Error') ? '⚠️' : '☁️'}</span>
                <span>{cloudStatus}</span>
              </div>
            )}
          </div>
          <div className="ml-auto flex flex-wrap gap-3 items-center">
            <button onClick={() => setEditProfile(emptyClient)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold">New Profile</button>
            <button onClick={() => onLoadProfile(editProfile)} className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold">Load to AstroWatch</button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Saved Profiles</h3>
              <span className="text-xs uppercase tracking-widest text-slate-500">{savedProfiles?.length || 0}</span>
            </div>
            <div className="space-y-2">
              {savedProfiles && savedProfiles.length > 0 ? savedProfiles.map(profile => (
                <button key={profile.id} type="button" onClick={() => setEditProfile({ ...profile })} className={`w-full text-left p-3 rounded-2xl border ${profile.id === editProfile?.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'} hover:border-emerald-400 transition-all`}>
                  <div className="font-semibold text-slate-800">{profile.name}</div>
                  <div className="text-xs text-slate-500">{profile.dob} • {profile.time || 'No time'}</div>
                </button>
              )) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">No saved profiles found yet.</div>
              )}
            </div>
          </div>

          <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Profile</label>
                <select value={editProfile?.id || ''} onChange={handleSelect} className="w-full rounded-xl border border-slate-200 p-3 text-sm bg-slate-50 focus:border-emerald-500 outline-none">
                  <option value="">-- Choose existing profile --</option>
                  {savedProfiles.map(profile => (
                    <option key={profile.id} value={profile.id}>{profile.name} • {profile.dob}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end gap-3">
                <button type="button" onClick={handleSave} className="w-full px-4 py-3 bg-emerald-600 text-white rounded-2xl font-semibold hover:bg-emerald-700">Save / Update</button>
                <button type="button" onClick={handleDelete} className="w-full px-4 py-3 bg-rose-100 text-rose-700 rounded-2xl font-semibold hover:bg-rose-200">Delete</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Full Name</label>
                <input value={editProfile.name || ''} onChange={(e) => handleChange('name', e.target.value)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Date of Birth</label>
                <input type="date" value={editProfile.dob || ''} onChange={(e) => handleChange('dob', e.target.value)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Time of Birth</label>
                <input type="time" value={editProfile.time || ''} onChange={(e) => handleChange('time', e.target.value)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Time Zone</label>
                <input type="number" step="0.25" value={editProfile.tzone || ''} onChange={(e) => handleChange('tzone', parseFloat(e.target.value) || 0)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Latitude</label>
                <input type="number" step="0.0001" value={editProfile.lat || ''} onChange={(e) => handleChange('lat', parseFloat(e.target.value) || 0)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Longitude</label>
                <input type="number" step="0.0001" value={editProfile.lon || ''} onChange={(e) => handleChange('lon', parseFloat(e.target.value) || 0)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs text-slate-600 uppercase font-bold mb-1">Current City / Notes</label>
              <input value={editProfile.currentCity || ''} onChange={(e) => handleChange('currentCity', e.target.value)} className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500" placeholder="Current City" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// CHART METADATA & DIVISIONAL DEFINITIONS
// ==========================================
const CHART_METADATA = {
  natal: { id: 'natal', short: 'D1', title: 'Natal (D1)', southTitle: 'Rasi (D1)', group: 'Primary Charts', desc: 'Rashi / Birth Chart' },
  transit: { id: 'transit', short: 'Transit', title: 'Current Transit', southTitle: 'Gochar Transit', group: 'Primary Charts', desc: 'Realtime Planetary Transits' },
  moon: { id: 'moon', short: 'Chandra', title: 'Moon Chart', southTitle: 'Chandra Lagna', group: 'Primary Charts', desc: 'Chandra Kundali (Moon as Lagna)' },
  bhav_vedic: { id: 'bhav_vedic', short: 'Bhav (Vedic)', title: 'Vedic Bhava Chalit', southTitle: 'Vedic Bhava Chalit', group: 'Bhava Chalit Charts', desc: 'Equal houses centered on the Lagna (15° on either side)' },
  bhav_kp: { id: 'bhav_kp', short: 'Bhav (KP)', title: 'KP Cuspal Bhava Chalit', southTitle: 'KP Cuspal Bhava Chalit', group: 'Bhava Chalit Charts', desc: 'Placidus Unequal Cusps (KP System)' },
  sav: { id: 'sav', short: 'SAV', title: 'Sarvashtakavarga', southTitle: 'Ashtakavarga (SAV)', group: 'Primary Charts', desc: 'House Strengths & Bindus' },
  prashna: { id: 'prashna', short: 'Prashna', title: 'Prashna Chart', southTitle: 'Prashna (Horary)', group: 'Primary Charts', desc: 'Horary Query Kundali' },

  d9: { id: 'd9', short: 'D9', title: 'Navamsha (D9)', southTitle: 'Navamsha (D9)', group: 'Core Divisional Charts', desc: 'Spouse, Dharma & Inner Destiny' },
  d10: { id: 'd10', short: 'D10', title: 'Dashamsha (D10)', southTitle: 'Dashamsha (D10)', group: 'Core Divisional Charts', desc: 'Career, Profession & Status' },
  d7: { id: 'd7', short: 'D7', title: 'Saptamsha (D7)', southTitle: 'Saptamsha (D7)', group: 'Core Divisional Charts', desc: 'Children, Lineage & Progeny' },
  d6: { id: 'd6', short: 'D6', title: 'Shashthamsha (D6)', southTitle: 'Shashthamsha (D6)', group: 'Core Divisional Charts', desc: 'Health, Debts & Obstacles' },

  d2: { id: 'd2', short: 'D2', title: 'Hora (D2)', southTitle: 'Hora (D2)', group: 'Shodashvarga & Higher', desc: 'Wealth & Treasury' },
  d3: { id: 'd3', short: 'D3', title: 'Drekkana (D3)', southTitle: 'Drekkana (D3)', group: 'Shodashvarga & Higher', desc: 'Siblings, Courage & Initiative' },
  d4: { id: 'd4', short: 'D4', title: 'Chaturthamsha (D4)', southTitle: 'Chaturthamsha (D4)', group: 'Shodashvarga & Higher', desc: 'Fortune, Home & Fixed Assets' },
  d11: { id: 'd11', short: 'D11', title: 'Rudramsha (D11)', southTitle: 'Rudramsha (D11)', group: 'Shodashvarga & Higher', desc: 'Gains, Victory & Challenges' },
  d12: { id: 'd12', short: 'D12', title: 'Dwadashamsha (D12)', southTitle: 'Dwadashamsha (D12)', group: 'Shodashvarga & Higher', desc: 'Parents & Ancestral Lineage' },
  d16: { id: 'd16', short: 'D16', title: 'Shodashamsha (D16)', southTitle: 'Shodashamsha (D16)', group: 'Shodashvarga & Higher', desc: 'Vehicles, Travel & Luxuries' },
  d20: { id: 'd20', short: 'D20', title: 'Vimshamsha (D20)', southTitle: 'Vimshamsha (D20)', group: 'Shodashvarga & Higher', desc: 'Spiritual Progress & Worship' },
  d24: { id: 'd24', short: 'D24', title: 'Chaturvimshamsha (D24)', southTitle: 'Chaturvimshamsha (D24)', group: 'Shodashvarga & Higher', desc: 'Higher Learning & Intellect' },
  d27: { id: 'd27', short: 'D27', title: 'Saptavimshamsha (D27)', southTitle: 'Saptavimshamsha (D27)', group: 'Shodashvarga & Higher', desc: 'Core Strengths & Vitality' },
  d30: { id: 'd30', short: 'D30', title: 'Trimshamsha (D30)', southTitle: 'Trimshamsha (D30)', group: 'Shodashvarga & Higher', desc: 'Misfortunes, Evils & Arishta' },
  d60: { id: 'd60', short: 'D60', title: 'Shashtiamsha (D60)', southTitle: 'Shashtiamsha (D60)', group: 'Shodashvarga & Higher', desc: 'Past Life Karma & Micro-destiny' }
};

const CHART_PRESETS = [
  { label: '🌟 D1 + Transit | D9 + D10', value: ['natal', 'transit', 'd9', 'd10'], desc: 'Parashari Core' },
  { label: '🏠 D1 + Vedic Bhav | D9 + D10', value: ['natal', 'bhav_vedic', 'd9', 'd10'], desc: 'Natal & Vedic Bhava' },
  { label: '🎯 D1 + KP Bhav | D9 + D10', value: ['natal', 'bhav_kp', 'd9', 'd10'], desc: 'Natal & KP Bhava' },
  { label: '📐 D1 + Vedic Bhav | KP Bhav + D9', value: ['natal', 'bhav_vedic', 'bhav_kp', 'd9'], desc: 'Dual Bhava Chalit' },
  { label: '🌙 D1 + Moon | D9 + D10', value: ['natal', 'moon', 'd9', 'd10'], desc: 'Natal & Lunar' },
  { label: '💼 D1 + D9 | D10 + D6', value: ['natal', 'd9', 'd10', 'd6'], desc: 'Destiny & Career' },
  { label: '💰 D1 + D2 | D9 + D11', value: ['natal', 'd2', 'd9', 'd11'], desc: 'Wealth & Gains' },
  { label: '⚡ D1 + Transit | SAV + D9', value: ['natal', 'transit', 'sav', 'd9'], desc: 'Transit & Ashtakavarga' },
  { label: '🔮 D1 + Transit | Prashna + D9', value: ['natal', 'transit', 'prashna', 'd9'], desc: 'Horary & Transit' },
  { label: '👨‍👩‍👧 D1 + D7 | D9 + D12', value: ['natal', 'd7', 'd9', 'd12'], desc: 'Family & Progeny' },
  { label: '🧘 D1 + D9 | D20 + D60', value: ['natal', 'd9', 'd20', 'd60'], desc: 'Spiritual & Karma' }
];

const normalizeChartLongitude = (longitude) => ((longitude % 360) + 360) % 360;

const getHouseFromCusps = (longitude, cusps) => {
  if (!Number.isFinite(longitude)) return null;
  const degree = normalizeChartLongitude(longitude);
  for (let house = 1; house <= 12; house++) {
    const start = cusps[house];
    const end = cusps[house === 12 ? 1 : house + 1];
    if (start < end ? degree >= start && degree < end : degree >= start || degree < end) {
      return house;
    }
  }
  return 1;
};

// ==========================================
// TRADITIONAL CHARTS & SAV CHARTS
// ==========================================
const handleChartPlanetClick = (p, lagnaIndex, onSymbolClick, chartType, allPlanetsInChart, avData) => {
    const rasiIndex = p.rasiIndex;
    const houseNum = p.bhavaHouse || ((rasiIndex - (isNaN(lagnaIndex) ? 0 : lagnaIndex) + 12) % 12) + 1;
    const rashiName = String(safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' ('));
    
    const titleLabel = CHART_METADATA[chartType]?.title || 'Natal (D1)';
    let subtitleText = `House ${houseNum}`;
    
    if (chartType === 'natal' || chartType === 'transit' || chartType === 'moon' || chartType === 'bhav_vedic' || chartType === 'bhav_kp') {
        const safeDeg = (((p.fullDegree !== undefined ? p.fullDegree : 0) % 360) + 360) % 360; 
        const nakExact = safeDeg / (40 / 3);
        const nakIndex = Math.floor(nakExact);
        const nakName = String(safeStr(AstroEngine.NAKSHATRAS[nakIndex], ','));
        const pada = Math.floor((nakExact - nakIndex) * 4) + 1;
        subtitleText += ` • ${nakName} P${pada}`;
    }
    
    const isRetroUI = p.isRetro && p.planet !== 'Rahu' && p.planet !== 'Ketu';
    if (isRetroUI) subtitleText += ' • Retrograde';

    const isChalit = chartType === 'bhav_vedic' || chartType === 'bhav_kp';
    const locationStr = isChalit ? `Bhava ${houseNum} (${rashiName})` : rashiName;

    onSymbolClick({
        title: `${p.planet} ${isRetroUI ? '(℞)' : ''} in ${locationStr}`,
        subtitle: `${titleLabel} • ${subtitleText}`,
        text: AstroEngine.VEDIC_LORE.planets[p.planet] || 'Vedic Significance',
        promptData: { type: chartType, planet: p.planet, rashi: rashiName, house: houseNum, isRetro: p.isRetro, rasiIndex: p.rasiIndex, chartPlanets: allPlanetsInChart, avData: avData }
    });
};

const handleAVClick = (rasiIndex, lagnaIndex, onSymbolClick) => {
    const houseNum = ((rasiIndex - (isNaN(lagnaIndex) ? 0 : lagnaIndex) + 12) % 12) + 1;
    const rashiName = String(safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' ('));
    onSymbolClick({
        title: `House ${houseNum} Strength`,
        subtitle: `Sarvashtakavarga (SAV) • ${rashiName}`,
        text: `Ashtakavarga translates to "8-fold division". It calculates a house's strength out of a maximum possible score of 56. Scores below 25 indicate challenges or delays. Scores between 25-28 are average. Scores above 30 indicate immense strength, ease of results, and success in the matters of that house when activated by transits.`,
        promptData: { type: 'sav_house', rasiIndex, house: houseNum, rashi: rashiName }
    });
};

const handleChartHouseClick = (houseNum, rasiIndex, lagnaIndex, onSymbolClick, chartType, allPlanetsInChart, avData) => {
    const rashiName = String(safeStr(AstroEngine.SIDEREAL_RASIS[rasiIndex], ' ('));
    const titleLabel = CHART_METADATA[chartType]?.title || 'Natal (D1)';
    const housePlanets = Array.isArray(allPlanetsInChart) 
      ? allPlanetsInChart.filter(p => p && (chartType === 'bhav_vedic' || chartType === 'bhav_kp' ? p.bhavaHouse === houseNum : p.rasiIndex === rasiIndex)).map(p => p.planet)
      : [];
    const planetsStr = housePlanets.length > 0 ? `Planets in this house: ${housePlanets.join(', ')}.` : 'No planets reside in this house.';
    const houseLore = AstroEngine.VEDIC_LORE.houses[houseNum - 1] || 'Astrological House Significance';

    onSymbolClick({
        title: `House ${houseNum} (${rashiName})`,
        subtitle: `${titleLabel} • ${planetsStr}`,
        text: `Vedic Significance of House ${houseNum}: ${houseLore}`,
        promptData: { type: 'house', placementType: chartType, house: houseNum, rashi: rashiName, rasiIndex: rasiIndex, chartPlanets: allPlanetsInChart, avData: avData, chartLabel: titleLabel, lagnaIndex: lagnaIndex }
    });
};

const getPlanetDegreeInfo = (p) => {
  if (!p) return null;

  let deg = p.rasiDegrees;
  let fullDeg = p.fullDegree ?? p.longitude ?? p.l;

  if (deg === undefined || deg === null || isNaN(deg)) {
    if (typeof fullDeg === 'number' && !isNaN(fullDeg)) {
      deg = ((fullDeg % 360 + 360) % 360) % 30;
    }
  }

  if (deg === undefined || deg === null || isNaN(deg)) {
    return {
      name: p.planet || p.name || 'Planet',
      degFormatted: '',
      fullStr: p.planet || p.name || 'Planet',
      nakStr: '',
      rasiName: ''
    };
  }

  const safeDeg = (deg % 30 + 30) % 30;
  const degFloor = Math.floor(safeDeg);
  const minutes = Math.floor((safeDeg - degFloor) * 60);
  const seconds = Math.floor((((safeDeg - degFloor) * 60) - minutes) * 60);
  const degFormatted = `${degFloor}° ${String(minutes).padStart(2, '0')}' ${String(seconds).padStart(2, '0')}"`;

  let nakStr = '';
  if (typeof fullDeg === 'number' && !isNaN(fullDeg)) {
    const safeFull = (fullDeg % 360 + 360) % 360;
    const nakIndex = Math.floor((safeFull * 27) / 360) % 27;
    const pada = Math.floor(((safeFull * 27 / 360) % 1) * 4) + 1;
    const rawNak = AstroEngine?.NAKSHATRAS?.[nakIndex];
    const nakName = rawNak ? String(rawNak).split(',')[0].trim() : '';
    if (nakName) {
      nakStr = `${nakName} P${pada}`;
    }
  }

  const rasiIdx = p.rasiIndex !== undefined ? p.rasiIndex : (typeof fullDeg === 'number' ? Math.floor(((fullDeg % 360 + 360) % 360) / 30) : undefined);
  const rasiName = rasiIdx !== undefined && AstroEngine?.SIDEREAL_RASIS?.[rasiIdx] ? safeStr(AstroEngine.SIDEREAL_RASIS[rasiIdx], ' ') : '';
  const retroStr = p.isRetro && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? ' (℞)' : '';
  const name = p.planet || p.name || 'Planet';

  const fullStr = `${name}${retroStr}: ${degFormatted}${rasiName ? ` in ${rasiName}` : ''}${nakStr ? ` • ${nakStr}` : ''}`;

  return {
    name,
    retroStr,
    degFormatted,
    rasiName,
    nakStr,
    fullStr
  };
};

const SouthIndianChart = ({ planets, lagnaIndex, lagnaDegree, onSymbolClick, chartType, viewMode, avData, onHouseContextMenu, onPlanetContextMenu, customSize, customTitle }) => {
    const grid = [
      { rasi: 11, col: 1, row: 1 }, { rasi: 0, col: 2, row: 1 }, { rasi: 1, col: 3, row: 1 }, { rasi: 2, col: 4, row: 1 },
      { rasi: 10, col: 1, row: 2 }, { rasi: 3, col: 4, row: 2 },
      { rasi: 9, col: 1, row: 3 },  { rasi: 4, col: 4, row: 3 },
      { rasi: 8, col: 1, row: 4 },  { rasi: 7, col: 2, row: 4 }, { rasi: 6, col: 3, row: 4 }, { rasi: 5, col: 4, row: 4 }
    ];
    const displayTitle = customTitle || (viewMode === 'sav' ? 'Ashtakavarga' : (CHART_METADATA[chartType]?.southTitle || CHART_METADATA[chartType]?.title || chartType?.toUpperCase() || 'Rasi Chart'));
    const isBhavaChalit = chartType === 'bhav_vedic' || chartType === 'bhav_kp';

    const hasLagnaDeg = typeof lagnaDegree === 'number' && !isNaN(lagnaDegree);
    let lagnaFormatted = '', lagnaRasiName = '', lagnaNakStr = '';
    if (hasLagnaDeg) {
      const safeDeg = (lagnaDegree % 360 + 360) % 360;
      const rasiDegrees = safeDeg % 30;
      const degFloor = Math.floor(rasiDegrees);
      const minutes = Math.floor((rasiDegrees - degFloor) * 60);
      const seconds = Math.floor((((rasiDegrees - degFloor) * 60) - minutes) * 60);
      lagnaFormatted = `${degFloor}° ${String(minutes).padStart(2, '0')}' ${String(seconds).padStart(2, '0')}"`;
      const rIdx = lagnaIndex !== null && lagnaIndex !== undefined ? lagnaIndex : Math.floor(safeDeg / 30);
      lagnaRasiName = AstroEngine?.SIDEREAL_RASIS?.[rIdx] ? safeStr(AstroEngine.SIDEREAL_RASIS[rIdx], ' ') : '';
      const nakIdx = Math.floor((safeDeg * 27) / 360) % 27;
      const pada = Math.floor(((safeDeg * 27 / 360) % 1) * 4) + 1;
      const nakName = AstroEngine?.NAKSHATRAS?.[nakIdx] ? String(AstroEngine.NAKSHATRAS[nakIdx]).split(',')[0].trim() : '';
      if (nakName) lagnaNakStr = `${nakName} P${pada}`;
    }

    return (
      <div className={`grid grid-cols-4 grid-rows-4 border-2 border-amber-800 bg-[#fdfde8] shadow-lg shrink-0 overflow-visible ${customSize || "w-[270px] h-[270px] sm:w-[290px] sm:h-[290px] md:w-[310px] md:h-[310px] xl:w-[340px] xl:h-[340px] max-w-full"}`}>
         <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center text-center p-2 border border-amber-800/20 bg-[#fbfbf0]">
            <h3 className="font-serif font-bold text-amber-900 text-sm md:text-base leading-tight">{displayTitle}</h3>
            <p className="text-[9px] text-amber-700 font-bold uppercase tracking-widest mt-0.5">South Indian</p>
         </div>
         {grid.map(cell => {
            const isLagna = lagnaIndex === cell.rasi;
            const houseNum = ((cell.rasi - (isNaN(lagnaIndex) ? 0 : lagnaIndex) + 12) % 12) + 1;
            return (
               <div 
                  key={`si-${cell.rasi}`} 
                  style={{ gridColumnStart: cell.col, gridRowStart: cell.row }} 
                  className="border border-amber-800/30 p-1 flex flex-col relative overflow-visible bg-white cursor-pointer hover:bg-amber-50/40 transition-colors"
                  onClick={() => {
                      if (viewMode !== 'sav') {
                          handleChartHouseClick(houseNum, cell.rasi, lagnaIndex, onSymbolClick, chartType, planets, avData);
                      }
                  }}
                  onContextMenu={(e) => {
                      if (onHouseContextMenu) {
                          e.preventDefault();
                          onHouseContextMenu(e, houseNum, cell.rasi);
                      }
                  }}
               >
                  <div className="text-[9px] md:text-[10px] text-amber-800/40 font-bold absolute top-1 left-1 uppercase">{String(safeStr(AstroEngine.SIDEREAL_RASIS[cell.rasi], ' ').substring(0,3))}</div>
                  {isLagna ? (
                    <div 
                      className="text-[10px] md:text-xs font-bold text-red-600 absolute top-1 right-1 cursor-pointer group z-20"
                      title={hasLagnaDeg ? `Ascendant: ${lagnaFormatted} in ${lagnaRasiName}` : 'Ascendant'}
                    >
                      Asc
                      {hasLagnaDeg && (
                        <div className="absolute bottom-full mb-1 right-0 hidden group-hover:flex flex-col items-center pointer-events-none z-[120] w-max bg-slate-900/95 text-white text-[9.5px] px-2 py-1 rounded-lg shadow-xl text-center leading-tight border border-red-500/50 font-sans normal-case tracking-normal font-medium backdrop-blur-xs">
                          <span className="font-bold text-red-300">Ascendant</span>
                          <span className="text-white font-mono font-bold mt-0.5 text-[10px]">{lagnaFormatted}</span>
                          {lagnaRasiName && <span className="text-amber-200/90 text-[8.5px] mt-0.5">{lagnaRasiName}</span>}
                          {lagnaNakStr && <span className="text-slate-300 text-[8px] mt-0.5">{lagnaNakStr}</span>}
                        </div>
                      )}
                    </div>
                  ) : null}
                  
                  {viewMode !== 'sav' ? (
                     <div className="absolute bottom-0.5 right-1 text-[8px] text-amber-800/30 font-bold uppercase select-none pointer-events-none">H{houseNum}</div>
                  ) : null}
                  
                  {viewMode === 'sav' && avData ? (
                     <div className="absolute inset-0 flex flex-col items-center justify-center z-10 cursor-pointer hover:bg-purple-50 transition-colors" onClick={(e) => { e.stopPropagation(); handleAVClick(cell.rasi, lagnaIndex, onSymbolClick); }}>
                         <span className={`text-2xl font-black ${avData.SAV[cell.rasi] >= 28 ? 'text-green-600' : 'text-red-600'}`}>{avData.SAV[cell.rasi]}</span>
                     </div>
                  ) : (
                     <div className="flex-1 flex flex-wrap content-center justify-center gap-1.5 md:gap-2 mt-3 z-10">
                         {Array.isArray(planets) && planets.filter(p => p && (isBhavaChalit ? p.bhavaHouse === houseNum : p.rasiIndex === cell.rasi)).map(p => {
                             const degInfo = getPlanetDegreeInfo(p);
                             return (
                               <span 
                                  key={`si-p-${p.planet}`} 
                                  onClick={(e) => { 
                                      e.stopPropagation(); 
                                      handleChartPlanetClick(p, lagnaIndex, onSymbolClick, chartType, planets, avData); 
                                  }} 
                                  onContextMenu={(e) => {
                                      if (onPlanetContextMenu) {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          onPlanetContextMenu(e, p, isBhavaChalit ? p.bhavaHouse : houseNum, cell.rasi);
                                      }
                                  }}
                                  className={`cursor-pointer hover:scale-125 transition-transform font-bold text-xs md:text-sm relative group ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`} 
                                  title={degInfo ? degInfo.fullStr : p.planet}
                               >
                                  {String(AstroEngine.PLANET_SHORTS[p.planet])}
                                  {p.isRetro && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? <sub className="absolute -top-1 -right-1.5 text-[7px] text-red-500 font-sans">R</sub> : null}

                                  {/* FLOATING HOVER TOOLTIP */}
                                  {degInfo && degInfo.degFormatted && (
                                    <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center pointer-events-none z-[120] w-max max-w-[180px] bg-slate-900/95 text-white text-[9.5px] px-2.5 py-1.5 rounded-lg shadow-2xl text-center leading-tight border border-amber-400/50 font-sans normal-case tracking-normal font-medium backdrop-blur-xs">
                                      <div className="flex items-center gap-1 font-bold text-amber-300">
                                        <span>{degInfo.name}</span>
                                        {degInfo.retroStr && <span className="text-red-400 text-[8.5px]">{degInfo.retroStr}</span>}
                                      </div>
                                      <span className="text-white font-mono font-bold mt-0.5 text-[10px] tracking-wide">{degInfo.degFormatted}</span>
                                      {degInfo.rasiName && <span className="text-amber-200/90 text-[8.5px] mt-0.5 font-semibold">{degInfo.rasiName}</span>}
                                      {degInfo.nakStr && <span className="text-slate-300 text-[8px] mt-0.5">{degInfo.nakStr}</span>}
                                    </div>
                                  )}
                               </span>
                             );
                         })}
                     </div>
                  )}
               </div>
            )
         })}
      </div>
    )
};

const NorthIndianChart = ({ planets, lagnaIndex, lagnaDegree, onSymbolClick, chartType, viewMode, avData, onHouseContextMenu, onPlanetContextMenu, customSize, customTitle }) => {
    const houses = [
      { h: 1, x: 50, y: 25 }, { h: 2, x: 25, y: 12.5 }, { h: 3, x: 12.5, y: 25 }, { h: 4, x: 25, y: 50 },
      { h: 5, x: 12.5, y: 75 }, { h: 6, x: 25, y: 87.5 }, { h: 7, x: 50, y: 75 }, { h: 8, x: 75, y: 87.5 },
      { h: 9, x: 87.5, y: 75 }, { h: 10, x: 75, y: 50 }, { h: 11, x: 87.5, y: 25 }, { h: 12, x: 75, y: 12.5 }
    ];
    const displayTitle = customTitle || (viewMode === 'sav' ? 'SAV' : (CHART_METADATA[chartType]?.short || CHART_METADATA[chartType]?.title || chartType?.toUpperCase() || 'D1'));
    const isBhavaChalit = chartType === 'bhav_vedic' || chartType === 'bhav_kp';

    const hasLagnaDeg = typeof lagnaDegree === 'number' && !isNaN(lagnaDegree);
    let lagnaFormatted = '', lagnaRasiName = '', lagnaNakStr = '';
    if (hasLagnaDeg) {
      const safeDeg = (lagnaDegree % 360 + 360) % 360;
      const rasiDegrees = safeDeg % 30;
      const degFloor = Math.floor(rasiDegrees);
      const minutes = Math.floor((rasiDegrees - degFloor) * 60);
      const seconds = Math.floor((((rasiDegrees - degFloor) * 60) - minutes) * 60);
      lagnaFormatted = `${degFloor}° ${String(minutes).padStart(2, '0')}' ${String(seconds).padStart(2, '0')}"`;
      const rIdx = lagnaIndex !== null && lagnaIndex !== undefined ? lagnaIndex : Math.floor(safeDeg / 30);
      lagnaRasiName = AstroEngine?.SIDEREAL_RASIS?.[rIdx] ? safeStr(AstroEngine.SIDEREAL_RASIS[rIdx], ' ') : '';
      const nakIdx = Math.floor((safeDeg * 27) / 360) % 27;
      const pada = Math.floor(((safeDeg * 27 / 360) % 1) * 4) + 1;
      const nakName = AstroEngine?.NAKSHATRAS?.[nakIdx] ? String(AstroEngine.NAKSHATRAS[nakIdx]).split(',')[0].trim() : '';
      if (nakName) lagnaNakStr = `${nakName} P${pada}`;
    }

    return (
      <div className={`border-2 border-amber-800 bg-white shadow-lg relative shrink-0 overflow-visible ${customSize || "w-[270px] h-[270px] sm:w-[290px] sm:h-[290px] md:w-[310px] md:h-[310px] xl:w-[340px] xl:h-[340px] max-w-full"}`}>
         <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none stroke-amber-800/50" style={{ strokeWidth: 1.5 }}>
            <line x1="0" y1="0" x2="100%" y2="100%" /><line x1="100%" y1="0" x2="0" y2="100%" />
            <line x1="50%" y1="0" x2="100%" y2="50%" /><line x1="100%" y1="50%" x2="50%" y2="100%" />
            <line x1="50%" y1="100%" x2="0" y2="50%" /><line x1="0" y1="50%" x2="50%" y2="0" />
         </svg>
         <div className="absolute top-2 left-1/2 -translate-x-1/2 text-center text-amber-800/35 text-[9px] md:text-[10px] uppercase font-bold tracking-widest pointer-events-none select-none">{displayTitle} (North Indian)</div>
         {houses.map(house => {
            const rasiIndex = ((lagnaIndex || 0) + house.h - 1) % 12;
            const isTopHouse = house.y < 35;
            return (
               <div 
                  key={`ni-h-${house.h}`} 
                  className="absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 w-[22%] h-[22%] cursor-pointer hover:bg-amber-50/20 rounded transition-colors overflow-visible" 
                  style={{ left: `${house.x}%`, top: `${house.y}%` }}
                  onClick={() => {
                      if (viewMode !== 'sav') {
                          handleChartHouseClick(house.h, rasiIndex, lagnaIndex, onSymbolClick, chartType, planets, avData);
                      }
                  }}
                  onContextMenu={(e) => {
                      if (onHouseContextMenu) {
                          e.preventDefault();
                          onHouseContextMenu(e, house.h, rasiIndex);
                      }
                  }}
               >
                  <div className={`absolute top-0 text-[9px] md:text-[10px] font-bold ${house.h === 1 ? 'text-red-600' : 'text-amber-800/40'}`}>{String(rasiIndex + 1)}</div>
                  {house.h === 1 ? (
                    <div 
                      className="absolute -top-3 text-[8px] text-red-600 font-bold uppercase tracking-widest cursor-pointer group z-20"
                      title={hasLagnaDeg ? `Ascendant: ${lagnaFormatted} in ${lagnaRasiName}` : 'Ascendant'}
                    >
                      Asc
                      {hasLagnaDeg && (
                        <div className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center pointer-events-none z-[120] w-max bg-slate-900/95 text-white text-[9.5px] px-2.5 py-1.5 rounded-lg shadow-2xl text-center leading-tight border border-red-500/50 font-sans normal-case tracking-normal font-medium backdrop-blur-xs">
                          <span className="font-bold text-red-300">Ascendant</span>
                          <span className="text-white font-mono font-bold mt-0.5 text-[10px]">{lagnaFormatted}</span>
                          {lagnaRasiName && <span className="text-amber-200/90 text-[8.5px] mt-0.5 font-semibold">{lagnaRasiName}</span>}
                          {lagnaNakStr && <span className="text-slate-300 text-[8px] mt-0.5">{lagnaNakStr}</span>}
                        </div>
                      )}
                    </div>
                  ) : null}
                  
                  {viewMode !== 'sav' ? (
                     <div className="absolute bottom-0 text-[7px] text-amber-800/30 font-bold uppercase select-none pointer-events-none">H{house.h}</div>
                  ) : null}
                  
                  {viewMode === 'sav' && avData ? (
                     <div className="flex flex-col items-center justify-center z-10 pt-1 cursor-pointer hover:scale-110 transition-transform" onClick={(e) => { e.stopPropagation(); handleAVClick(rasiIndex, lagnaIndex, onSymbolClick); }}>
                         <span className={`text-xl md:text-2xl font-black ${avData.SAV[rasiIndex] >= 28 ? 'text-green-600' : 'text-red-600'}`}>{avData.SAV[rasiIndex]}</span>
                     </div>
                  ) : (
                     <div className="flex flex-wrap content-center justify-center gap-1 md:gap-1.5 z-10 pt-2 overflow-visible">
                         {Array.isArray(planets) && planets.filter(p => p && (isBhavaChalit ? p.bhavaHouse === house.h : p.rasiIndex === rasiIndex)).map(p => {
                             const degInfo = getPlanetDegreeInfo(p);
                             return (
                               <span 
                                  key={`ni-p-${p.planet}`} 
                                  onClick={(e) => { 
                                      e.stopPropagation(); 
                                      handleChartPlanetClick(p, lagnaIndex, onSymbolClick, chartType, planets, avData); 
                                  }} 
                                  onContextMenu={(e) => {
                                      if (onPlanetContextMenu) {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          onPlanetContextMenu(e, p, house.h, rasiIndex);
                                      }
                                  }}
                                  className={`cursor-pointer hover:scale-125 transition-transform font-bold text-[10px] md:text-xs relative group ${AstroEngine.PLANET_TEXT_COLORS[p.planet]}`} 
                                  title={degInfo ? degInfo.fullStr : p.planet}
                               >
                                  {String(AstroEngine.PLANET_SHORTS[p.planet])}
                                  {p.isRetro && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? <sub className="absolute -top-1 -right-1 text-[6px] text-red-500 font-sans">R</sub> : null}

                                  {/* FLOATING HOVER TOOLTIP */}
                                  {degInfo && degInfo.degFormatted && (
                                    <div 
                                      className={`absolute ${isTopHouse ? 'top-full mt-2' : 'bottom-full mb-2'} left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center pointer-events-none z-[120] w-max max-w-[180px] bg-slate-900/95 text-white text-[9.5px] px-2.5 py-1.5 rounded-lg shadow-2xl text-center leading-tight border border-amber-400/50 font-sans normal-case tracking-normal font-medium backdrop-blur-xs`}
                                    >
                                      <div className="flex items-center gap-1 font-bold text-amber-300">
                                        <span>{degInfo.name}</span>
                                        {degInfo.retroStr && <span className="text-red-400 text-[8.5px]">{degInfo.retroStr}</span>}
                                      </div>
                                      <span className="text-white font-mono font-bold mt-0.5 text-[10px] tracking-wide">{degInfo.degFormatted}</span>
                                      {degInfo.rasiName && <span className="text-amber-200/90 text-[8.5px] mt-0.5 font-semibold">{degInfo.rasiName}</span>}
                                      {degInfo.nakStr && <span className="text-slate-300 text-[8px] mt-0.5">{degInfo.nakStr}</span>}
                                    </div>
                                  )}
                               </span>
                             );
                         })}
                     </div>
                  )}
               </div>
            )
         })}
      </div>
    );
};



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

const navigationItems = [
  { id: 'natal', label: 'Vedic Astrology', icon: Compass, desc: 'Natal D1 & transits' },
  { id: 'prashna', label: 'Instant Prashna', icon: HelpCircle, desc: 'Ask any question' },
  { id: 'medical', label: 'Medical Astro', icon: Activity, desc: 'Biological signatures' },
  { id: 'astrohomeopathy', label: 'Astro-Homeopathy', icon: Pill, desc: 'Acute, chronic & cell salts' },
  { id: 'watch', label: 'AstroWatch', icon: Moon, desc: 'Real-time transits & events' },
  { id: 'match', label: 'AstroMatch', icon: Heart, desc: 'Compatibility Milan' },
  { id: 'jaimini', label: 'Jaimini Studio', icon: Cpu, desc: 'Chara Karaka analysis' },
  { id: 'lalkitab', label: 'Lal Kitab', icon: BookOpen, desc: 'Upayas & Kalpurush remedies' },
  { id: 'astrovastu', label: 'Astro-Vastu', icon: Home, desc: '16-Zone Spatial Kundli & Upayas' },
  { id: 'btr', label: 'Time Rectification', icon: Clock, desc: 'Rectify birth time' },
  { id: 'kp', label: 'KP Astrology', icon: Star, desc: 'Krishnamurti Paddhati' },
  { id: 'varshfal', label: 'Varshfal Studio', icon: CalendarDays, desc: 'Annual return charts' },
  { id: 'mundane', label: 'Mundane Studio', icon: Globe, desc: 'Global & event charts' },
  { id: 'profiles', label: 'Profile Manager', icon: Users, desc: 'Manage saved charts' },
  { id: 'settings', label: 'API Settings', icon: Settings, desc: 'AstrologyAPI integration' },
];

const appSearchItems = [
  ...navigationItems.map(item => ({
    id: item.id,
    label: item.label,
    description: item.desc,
    category: 'Module',
    icon: item.icon,
    keywords: item.id,
  })),
  ...Object.entries(CHART_METADATA)
    .filter(([id]) => id !== 'prashna')
    .map(([id, chart]) => ({
      id,
      label: chart.title,
      description: chart.desc,
      category: 'Function',
      icon: Compass,
      keywords: `${id} ${chart.short} ${chart.group}`,
    })),
];

export default function App() {
  const [user, setUser] = useState(null);
  const [preciseToggle, setPreciseToggle] = useState(() => localStorage.getItem('use_precise_api') === 'true');
  const [calcTrigger, setCalcTrigger] = useState(0);
  const [showFirstRunSetup, setShowFirstRunSetup] = useState(() => {
    try {
      return localStorage.getItem('vedicastro_setup_dismissed') !== 'true';
    } catch (error) {
      console.error('Unable to read first-run setup state:', error);
      return true;
    }
  });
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

  // Listen for real-time Gemini API key updates from Settings or Profile
  useEffect(() => {
    const handleKeyUpdate = (e) => {
      const newKey = e.detail || safeStorage.get('geminiApiKey') || localStorage.getItem('geminiApiKey') || '';
      setUserData(prev => prev ? { ...prev, geminiKey: newKey } : prev);
    };
    window.addEventListener('gemini_api_key_updated', handleKeyUpdate);
    return () => window.removeEventListener('gemini_api_key_updated', handleKeyUpdate);
  }, []);

  const [activeModule, setActiveModule] = useState(() => {
    try {
      const savedModule = localStorage.getItem('vedicastro_active_module');
      return localStorage.getItem('vedicastro_setup_dismissed') === 'true'
        ? savedModule || 'watch'
        : 'profiles';
    } catch (e) {
      console.error('Unable to read the saved app page:', e);
      return 'profiles';
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchActiveIndex, setSearchActiveIndex] = useState(0);
  const [isGuestMode, setIsGuestMode] = useState(false);  // Bypasses Firebase
  const [faqOpen, setFaqOpen] = useState(false);
  const [expandedFaqCat, setExpandedFaqCat] = useState(null);
  const [showAstroVastuHelp, setShowAstroVastuHelp] = useState(false);

  useEffect(() => {
    const handleSearchShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchQuery('');
        setSearchActiveIndex(0);
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('vedicastro_active_module', activeModule);
    } catch (e) {
      // Ignore localStorage write issues.
    }
  }, [activeModule]);
  const handleHideFirstRunSetup = () => {
    try {
      localStorage.setItem('vedicastro_setup_dismissed', 'true');
      setShowFirstRunSetup(false);
    } catch (error) {
      console.error('Unable to save first-run setup state:', error);
      setShowFirstRunSetup(false);
    }
  };
  const handleSaveToDatabase = async (data) => {
    // --- 🛡️ GUEST MODE CHECK ---
    if (isGuestMode) {
        console.log("Guest Mode Active: Skipping Firebase Save.");
        return; // Exit the function before it touches Firebase
    }

    try {
        // Your existing Firebase code (e.g., await addDoc(collection...))
        console.log("Data saved to Firebase successfully.");
    } catch (error) {
        console.error("Firebase Error:", error);
    }
};
const onSelectPath = (path, guest) => {
        setIsGuestMode(guest);
        setActiveModule(path);
        // This ensures the correct view is set immediately
        if (path === 'prashna') {
            setViewMode('prashna');
        } else {
            setViewMode('natal');
        }
    };
  
  // Load a profile from the hub/profile library into the main app
  const handleLoadProfile = (profile) => {
    if (!profile) return;
    const normalizedProfile = normalizeProfile(profile);
    setUserData({ formData: normalizedProfile, geminiKey: safeStorage.get('geminiApiKey') || '' });
    safeStorage.set('astroFormData', normalizedProfile);
    setActiveModule(String(normalizedProfile.profileType || 'individual').toLowerCase() === 'mundane' ? 'mundane' : 'watch');
  };

  const goToHub = () => setActiveModule('natal');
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
  const [qaInput, setQaInput] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaResult, setQaResult] = useState(null);
  const [mantraLoading, setMantraLoading] = useState(false);
  const [mantraResult, setMantraResult] = useState(null);
  const [dreamInput, setDreamInput] = useState('');
  const [dreamLoading, setDreamLoading] = useState(false);
  const [dreamResult, setDreamResult] = useState(null);
  const [luckyLoading, setLuckyLoading] = useState(false);
  const [luckyResult, setLuckyResult] = useState(null);
  const prevUserRef = useRef('');

  const [savedProfiles, setSavedProfiles] = useState(() => {
    // Try multiple localStorage keys in order of priority (migration support for older app versions)
    const candidateKeys = ['astroClients', 'savedClients', 'astroProfiles', 'savedProfiles', 'clients', 'profiles'];
    const seen = new Set();
    const allFound = [];
    for (const key of candidateKeys) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) continue;
        parsed.filter(p => p && typeof p === 'object' && p.name).map(normalizeProfile).forEach(p => {
          const uid = p.id || generateProfileId(p);
          if (!seen.has(uid)) { seen.add(uid); allFound.push(p); }
        });
      } catch (e) { /* ignore parse errors */ }
    }
    if (allFound.length > 0) {
      // Write all found profiles back to the canonical key
      try { window.localStorage.setItem('astroClients', JSON.stringify(allFound)); } catch(e) {}
      return allFound;
    }
    return [{ name: "Master Key", dob: "1954-10-29", time: "10:50", lat: 22.5, lon: 88.3, tzone: 5.5, id: generateProfileId({ name: "Master Key", dob: "1954-10-29" }) }];
  });

  const sortedProfiles = useMemo(() => {
    if (!savedProfiles) return [];
    const seen = new Set();
    const unique = [];
    for (const p of savedProfiles) {
      if (!p || !p.name) continue;
      const normalized = normalizeProfile(p);
      const uniqueKey = normalized.id || generateProfileId(normalized);
      if (!seen.has(uniqueKey)) {
        seen.add(uniqueKey);
        unique.push(normalized);
      }
    }
    return unique.sort((a, b) => {
      const nameA = String(a.name).trim().toLowerCase();
      const nameB = String(b.name).trim().toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [savedProfiles]);

  const [cloudStatus, setCloudStatus] = useState('');
  const [cloudLoading, setCloudLoading] = useState(false);

  const loadCloudProfiles = useCallback(async () => {
    if (!db) {
      setCloudStatus('Firebase unavailable.');
      return;
    }

    setCloudLoading(true);
    setCloudStatus('Connecting to Firebase...');

    try {
      if (!auth.currentUser) {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      }

      const user = auth.currentUser;
      if (!user) {
        setCloudStatus('Firebase sign-in failed.');
        setCloudLoading(false);
        return;
      }

      const profilesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'profiles');
      const snapshot = await getDocs(profilesRef);
      const cloudProfiles = snapshot.docs.map(doc => normalizeProfile({ id: doc.id, ...doc.data() }));
      if (cloudProfiles.length > 0) {
        // Merge cloud profiles with existing local profiles (cloud takes priority for same ID)
        const localRaw = safeStorage.get('astroClients');
        const localList = Array.isArray(localRaw)
          ? localRaw.filter(p => p && typeof p === 'object' && p.name).map(normalizeProfile)
          : [];
        const mergedSet = new Set();
        const merged = [];
        cloudProfiles.forEach(p => {
          const key = p.id || generateProfileId(p);
          if (!mergedSet.has(key)) { mergedSet.add(key); merged.push(p); }
        });
        localList.forEach(p => {
          const key = p.id || generateProfileId(p);
          if (!mergedSet.has(key)) { mergedSet.add(key); merged.push(p); }
        });
        setSavedProfiles(merged);
        safeStorage.set('astroClients', merged);
        setCloudStatus(`Loaded ${merged.length} cloud profiles.`);
      } else {
        setCloudStatus('No cloud profiles found.');
      }
    } catch (error) {
      console.error('Firebase load error:', error);
      setCloudStatus(error?.message || 'Failed to load cloud profiles.');
    } finally {
      setCloudLoading(false);
    }
  }, []);



  // 🔐 GOOGLE SIGN-IN FUNCTION
  const handleGoogleLogin = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
      .then((result) => console.log(`✅ Welcome, ${result.user.displayName}!`))
      .catch((error) => console.error("❌ Google Login Failed", error));
  };

  // Always keep LocalStorage perfectly in sync with React State
  useEffect(() => {
     safeStorage.set('astroClients', savedProfiles);
  }, [savedProfiles]);

  const [userData, setUserData] = useState(() => {
    const sf = safeStorage.get('astroFormData');
    const apiKey = safeStorage.get('geminiApiKey') || '';

    const localClients = safeStorage.get('astroClients');
    let firstIndividual = null;
    if (Array.isArray(localClients)) {
      firstIndividual = localClients.map(normalizeProfile).find(p => String(p.profileType || 'individual').toLowerCase() !== 'mundane');
    }

    if (sf && typeof sf === 'object' && sf.name && String(sf.profileType || 'individual').toLowerCase() !== 'mundane') {
      return { formData: normalizeProfile(sf), geminiKey: apiKey };
    }

    if (firstIndividual) {
      safeStorage.set('astroFormData', firstIndividual);
      return { formData: firstIndividual, geminiKey: apiKey };
    }

    if (sf && typeof sf === 'object' && sf.name) {
      return { formData: normalizeProfile(sf), geminiKey: apiKey };
    }

    const defaultProfile = normalizeProfile({ name: "Master Key", dob: "1954-10-29", time: "10:50", lat: 22.5, lon: 88.3, tzone: 5.5 });
    return { formData: defaultProfile, geminiKey: apiKey };
  });

  const hasCheckedInitialProfileRef = useRef(false);

  useEffect(() => {
    if (hasCheckedInitialProfileRef.current) return;
    if (!savedProfiles || savedProfiles.length === 0) return;

    hasCheckedInitialProfileRef.current = true;
    const currentType = String(userData?.formData?.profileType || '').toLowerCase();

    if (!userData?.formData || currentType === 'mundane') {
      const firstIndividual = savedProfiles.map(normalizeProfile).find(p => String(p.profileType || 'individual').toLowerCase() !== 'mundane');
      if (firstIndividual) {
        setUserData(prev => ({
          formData: firstIndividual,
          geminiKey: prev?.geminiKey || safeStorage.get('geminiApiKey') || ''
        }));
        safeStorage.set('astroFormData', firstIndividual);
        if (activeModule === 'mundane') {
          setActiveModule('watch');
        }
      }
    }
  }, [savedProfiles]);

  // Automatically default activeModule to watch if user profile is individual
  useEffect(() => {
    if (!userData?.formData) return;
    const currentProfileType = String(userData?.formData?.profileType || 'individual').toLowerCase();
    if (currentProfileType !== 'mundane' && activeModule === 'mundane') {
      setActiveModule('watch');
    }
  }, [userData?.formData?.profileType]);

  const [time, setTime] = useState(new Date());
  const [isRealtime, setIsRealtime] = useState(true);
  const [viewMode, setViewMode] = useState('natal'); 
  
  const [prashnaDetails, setPrashnaDetails] = useState({
  question: '',
  date: '', 
  time: '',
  city: '',
  lat: '',
  lon: '',
  tzone: ''
});
const [showPrashnaChart, setShowPrashnaChart] = useState(false);
const [prashnaChartData, setPrashnaChartData] = useState(null);

// PASTE THE FUNCTION RIGHT HERE:
const searchPrashnaLocation = async () => {
    if (!prashnaDetails.city) return;
    
    console.log("Searching for:", prashnaDetails.city);
    
    try {
        // Step 1: Get Lat & Lon from OpenStreetMap (Grabbing the top 1 result)
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(prashnaDetails.city)}&format=json&limit=1`);
        const data = await res.json();

        if (data && data.length > 0) {
            const loc = data[0];
            const lat = parseFloat(loc.lat);
            const lon = parseFloat(loc.lon);
            let tzone = "5.5"; // Default fallback to IST

            // Step 2: Get Timezone from Open-Meteo using the new Lat/Lon
            try {
                const tzRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`);
                const tzData = await tzRes.json();
                if (tzData && tzData.utc_offset_seconds !== undefined) {
                    tzone = (tzData.utc_offset_seconds / 3600).toString();
                }
            } catch (e) {
                console.error("Timezone fetch failed", e);
            }

            // Step 3: Automatically fill the Prashna form fields
            setPrashnaDetails({
                ...prashnaDetails,
                city: loc.name || loc.display_name.split(',')[0], // Updates to the clean city name
                lat: lat.toFixed(4),
                lon: lon.toFixed(4),
                tzone: tzone
            });
            
        } else {
            alert("Location not found. Please try adding the state or country (e.g., 'London, UK').");
        }
    } catch (error) {
        console.error("Search failed", error);
        alert("Network error while searching for location.");
    }
};
const getOverallPrashnaReading = async () => {
        if (!prashnaDetails?.question) return;

        // 1. Open the popup in a loading state
        setPopupInfo({ 
            title: "Overall Prashna Analysis", 
            subtitle: prashnaDetails.question, 
            text: "Analyzing the complete Horary chart dynamics...", 
            isLoadingAI: true, 
            aiText: null,
            aspectData: [],
            conjunctionData: null,
            exchangedData: null
        });

        // 2. Translate the chart math into text for Gemini
        const lIndex = prashnaChartData.lagnaIndex;
        const lagnaName = AstroEngine.SIDEREAL_RASIS[isNaN(lIndex) ? 0 : lIndex];

        const planetPositions = prashnaChartData.planets.map(p => {
             const rasiName = AstroEngine.SIDEREAL_RASIS[p.rasiIndex];
             const houseNum = ((p.rasiIndex - lIndex + 12) % 12) + 1;
             return `${p.planet} in ${rasiName} (House ${houseNum})`;
        }).join(', ');

        // 3. Write the Master Prashna Prompt
        const prompt = `CRITICAL INSTRUCTION: You are acting as a Master Vedic Astrologer analyzing a complete PRASHNA (Horary) chart.
THE CLIENT'S EXACT QUESTION IS: "${prashnaDetails.question}"

Here are the mathematical details of the Prashna chart cast for this exact moment:
- Ascendant (Lagna): ${lagnaName}
- Planetary Positions: ${planetPositions}

RULES FOR THIS READING:
1. Do NOT give a general life prediction.
2. Identify the 'Karya Bhava' (the house governing the query) based on the question.
3. Analyze the condition of the Lagna Lord (representing the querent) and the Karyaesh (Lord of the question).
4. Analyze the Moon's position and application.
5. Provide a direct, definitive answer to the question based on these classical Prashna Shastra principles.`;

        // 4. Send to Gemini
        const aiResponse = await AstroEngine.callGemini(
            prompt, 
            userData?.geminiKey, 
            userData?.formData?.astroLevel || 'expert', 
            userData?.formData?.language || 'English'
        );
        
        // 5. Update the popup with the final AI text
        setPopupInfo(prev => prev ? { 
            ...prev, 
            aiText: aiResponse?.text || aiResponse?.error || "Error generating reading.", 
            isLoadingAI: false 
        } : null);
    };
const generatePrashnaChart = () => {
    if (!prashnaDetails.date || !prashnaDetails.time) {
        alert("Please ensure Date and Time are filled out.");
        return;
    }

    console.log("Generating Prashna Chart...");

    // 1. Format the date and time
    const [y, m, d] = prashnaDetails.date.split('-').map(Number);
    const [hr, min] = prashnaDetails.time.split(':').map(Number);
    
    // 2. Auto-sync from the Client's CURRENT LOCATION (Gochara/Transits)
    // It prioritizes current location, but falls back to birth location if missing
    const form = userData?.formData || {};
    const tz = Number(form.currentTzone || form.tzone || 5.5);
    const finalLat = parseFloat(form.currentLat || form.lat || 17.3850); 
    const finalLon = parseFloat(form.currentLon || form.lon || 78.4867);
    const finalCity = form.currentCity || form.city || "Hyderabad";

    const pDate = new Date(Date.UTC(y, m - 1, d, hr, min) - (tz * 3600000));

    // 3. Run the Ephemeris calculations
    const prashnaPositions = OfflineEphemeris.getPositions(pDate, finalLat, finalLon);

    // 4. Save to Prashna state
    setPrashnaChartData({
        planets: prashnaPositions.planets,
        lagnaIndex: prashnaPositions.lagnaIndex,
        city: finalCity 
    });

    // 5. Show the chart!
    setShowPrashnaChart(true);
};
  const [subChart, setSubChart] = useState('d9'); 
  const [fourCharts, setFourCharts] = useState(() => {
    try {
      const saved = localStorage.getItem('vedic_four_charts_selection');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 4) return parsed;
      }
    } catch (e) {}
    return ['natal', 'transit', 'd9', 'd10'];
  });
  const [layoutMode, setLayoutMode] = useState('grid'); // 'grid' (2x2) | 'single'
  const [activeSingleChart, setActiveSingleChart] = useState('natal');
  const [showPrashnaFormInSlot, setShowPrashnaFormInSlot] = useState(null);

  const handleChartSlotChange = (slotIndex, newChartKey) => {
    setFourCharts(prev => {
      const next = [...prev];
      next[slotIndex] = newChartKey;
      try {
        localStorage.setItem('vedic_four_charts_selection', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const applyPresetCombo = (combo) => {
    setFourCharts(combo);
    try {
      localStorage.setItem('vedic_four_charts_selection', JSON.stringify(combo));
    } catch (e) {}
  };
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = appSearchItems
      .map(item => {
        const label = item.label.toLowerCase();
        const searchableText = `${item.label} ${item.description} ${item.keywords}`.toLowerCase();
        if (query && !searchableText.includes(query)) return null;
        const score = !query ? 0 : label.startsWith(query) ? 0 : label.includes(query) ? 1 : 2;
        return { ...item, score };
      })
      .filter(Boolean)
      .sort((a, b) => a.score - b.score || a.label.localeCompare(b.label));

    return (query ? matches : matches.slice(0, 6)).slice(0, 12);
  }, [searchQuery]);

  const handleAppNavigation = (moduleId) => {
    const currentProfileType = String(userData?.formData?.profileType || 'individual').toLowerCase();
    if (currentProfileType === 'mundane' && !['mundane', 'profiles', 'settings'].includes(moduleId)) {
      const firstInd = sortedProfiles.find(profile => String(profile.profileType || 'individual').toLowerCase() !== 'mundane');
      if (firstInd) {
        setUserData(prev => ({ ...prev, formData: firstInd }));
        safeStorage.set('astroFormData', firstInd);
      }
    }

    setActiveModule(moduleId);
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
    if (moduleId === 'prashna') {
      setIsGuestMode(true);
      setViewMode('prashna');
    } else {
      setIsGuestMode(false);
      setViewMode('natal');
    }
  };

  const handleSearchResultSelect = (result) => {
    if (result.category === 'Module') {
      handleAppNavigation(result.id);
      return;
    }

    handleAppNavigation('natal');
    setActiveSingleChart(result.id);
    setLayoutMode('single');
  };

  const openAppSearch = () => {
    setSearchQuery('');
    setSearchActiveIndex(0);
    setIsSearchOpen(true);
  };

  const [panchangView, setPanchangView] = useState('transit');
  const [functionalTab, setFunctionalTab] = useState('roles');

  const [currentDasa, setCurrentDasa] = useState({});
  const [upcomingDasas, setUpcomingDasas] = useState([]);
  const [transits, setTransits] = useState([]);
  const [natalPlanets, setNatalPlanets] = useState([]);
  const [lagnaIndex, setLagnaIndex] = useState(0);
  const [rotatedLagnaIndex, setRotatedLagnaIndex] = useState(null);
  const [chartContextMenu, setChartContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    planet: null,
    house: null,
    rasiIndex: null
  });

  useEffect(() => {
    const handleGlobalClick = () => {
      setChartContextMenu(prev => prev.visible ? { ...prev, visible: false } : prev);
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  const getVedicLagnaName = (planetName) => {
    if (!planetName) return '';
    const names = {
      Sun: 'Surya Lagna',
      Moon: 'Chandra Lagna',
      Mars: 'Mangal Lagna',
      Mercury: 'Budha Lagna',
      Jupiter: 'Guru Lagna',
      Venus: 'Shukra Lagna',
      Saturn: 'Shani Lagna',
      Rahu: 'Rahu Lagna',
      Ketu: 'Ketu Lagna'
    };
    return names[planetName] || `${planetName} Lagna`;
  };

  const handleHouseContextMenu = (e, houseNum, rasiIdx) => {
    e.preventDefault();
    setChartContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      planet: null,
      house: houseNum,
      rasiIndex: rasiIdx
    });
  };

  const handlePlanetContextMenu = (e, planetObj, houseNum, rasiIdx) => {
    e.preventDefault();
    e.stopPropagation();
    setChartContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      planet: planetObj,
      house: houseNum,
      rasiIndex: rasiIdx
    });
  };

  const effectiveLagnaIndex = rotatedLagnaIndex !== null ? rotatedLagnaIndex : lagnaIndex;

  const getLagnaLabel = (rotatedIdx) => {
    if (rotatedIdx === null || rotatedIdx === undefined) return '';
    const rasiName = safeStr(AstroEngine.SIDEREAL_RASIS[rotatedIdx]);
    const planetOnRasi = Array.isArray(natalPlanets) ? natalPlanets.find(p => p && p.rasiIndex === rotatedIdx) : null;
    const houseNum = ((rotatedIdx - lagnaIndex + 12) % 12) + 1;
    if (planetOnRasi) {
      return `${getVedicLagnaName(planetOnRasi.planet)} • Orig H${houseNum}`;
    }
    return `Orig H${houseNum}`;
  };
  const [lagnaDegree, setLagnaDegree] = useState(0); 
  const [natalMoonDegree, setNatalMoonDegree] = useState(0);
  const [sunTimes, setSunTimes] = useState(null);
  const [shadbalaScores, setShadbalaScores] = useState(null);
  const [natalPanchang, setNatalPanchang] = useState(null);
  const [isDay, setIsDay] = useState(true);

  // Initialize Auth
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
           await signInWithCustomToken(auth, __initial_auth_token);
        } else {
         //  await signInAnonymously(auth);
        }
      } catch (e) {
          console.error("Auth Init Error:", e);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Compute Natal Positions
  useEffect(() => {
    if (!userData || !userData.formData) {
      return;
    }

    const birthData = userData.formData;
    const dobStr = birthData.dob || '';
    const timeStr = birthData.time || '12:00';
    const tz = Number(birthData.currentTzone ?? birthData.tzone ?? 5.5);

    const parts = String(dobStr).split('-');
    let y = 2000;
    let m = 1;
    let d = 1;

    if (parts.length === 3) {
      if (parts[0].length === 4) {
        [y, m, d] = parts.map(Number);
      } else {
        [d, m, y] = parts.map(Number);
      }
    }

    const [hr = 12, min = 0] = String(timeStr).split(':').map(Number);
    const bDate = new Date(Date.UTC(y, m - 1, d, hr, min) - (tz * 3600000));

    const natalPositions = getPositionsForProfile(birthData);
    if (!natalPositions) {
      return;
    }

    setNatalPlanets(natalPositions.planets);
    setLagnaIndex(natalPositions.lagnaIndex);
    setLagnaDegree(natalPositions.lagnaDegree || natalPositions.lagna?.longitude || 0);
    setNatalMoonDegree(natalPositions.moonDegree);

    const sTimesNatal = OfflineEphemeris.getSunTimes(bDate, birthData.lat, birthData.lon, birthData.tzone);
    setShadbalaScores(
      AstroEngine.calculateShadbala(
        natalPositions.planets,
        natalPositions.lagnaDegree || natalPositions.lagna?.longitude || 0,
        bDate,
        sTimesNatal
      )
    );

    let dayFlag = true;
    if (sTimesNatal) {
      const localDate = new Date(bDate.getTime() + tz * 3600000);
      const currentMins = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();
      dayFlag = currentMins >= (sTimesNatal.sunriseFrac * 60) && currentMins <= (sTimesNatal.sunsetFrac * 60);
    }
    setIsDay(dayFlag);

    const sunNatal = natalPositions.planets.find((p) => p && p.planet === 'Sun');
    const moonNatal = natalPositions.planets.find((p) => p && p.planet === 'Moon');
    if (sunNatal && moonNatal) {
      const panchangDate = dobStr ? new Date(`${dobStr}T12:00:00`) : new Date();
      setNatalPanchang(AstroEngine.getPanchang(sunNatal.fullDegree, moonNatal.fullDegree, panchangDate));
    }
  }, [userData?.formData, preciseToggle, calcTrigger]);

  // Compute Transit & Dasha Positions
  useEffect(() => {
     if (!userData || !userData.formData) return;
     const tLat = userData.formData.currentLat || userData.formData.lat;
     const tLon = userData.formData.currentLon || userData.formData.lon;
     const tZone = userData.formData.currentTzone || userData.formData.tzone;
     
     const tp = getTransitPositions(time, tLat, tLon, tZone);
     setTransits(tp ? tp.planets : []);

     const dasaResult = AstroEngine.getDasaData(userData.formData, time, natalMoonDegree);
     setCurrentDasa(dasaResult.current);
     setUpcomingDasas(dasaResult.upcoming);
     setSunTimes(OfflineEphemeris.getSunTimes(time, tLat, tLon, tZone));
  }, [userData?.formData, time, natalMoonDegree, preciseToggle, calcTrigger]);

  // Reset UI specific state when User profile swaps
  useEffect(() => {
    if (userData && userData.formData) { 
      const currentUserKey = `${userData.formData.name}-${userData.formData.dob}`;
      const isNewUser = currentUserKey !== prevUserRef.current;
      if (isNewUser) {
         setQaResult(null); setMantraResult(null); setDreamResult(null); setLuckyResult(null); setPanchangView('transit'); setFunctionalTab('roles'); setRotatedLagnaIndex(null);
         prevUserRef.current = currentUserKey;
      }
    }
  }, [userData]);

// Fetch real-time IP location for Prashna when entering Guest Mode
  useEffect(() => {
    if (isGuestMode) {
      fetch('https://ipapi.co/json/')
        .then(response => response.json())
        .then(data => {
          console.log("Guest Location synced:", data.city);
          
          // Update the Prashna Chart Data state with real-time location
          // Update the main UserData state so the UI and Prashna math see it
          setUserData(prev => ({
            ...prev,
            formData: {
              ...prev?.formData,
              currentCity: data.city,
              city: data.city,
              currentLat: data.latitude,
              currentLon: data.longitude,
              currentTzone: parseFloat(data.utc_offset) || 5.5
            }
          }));
          }) // <--- Make sure this line closes the .then block cleanly before the .catch
        .catch(error => {
          console.error("Could not fetch IP location:", error);
        });
    }
  }, [isGuestMode]);

  const handleSaveProfile = async (formData) => {
    if (!formData || !formData.name || !formData.dob) return;
    let profile = normalizeProfile({
      ...formData,
      profileType: formData.profileType || (formData.mundaneCategory ? 'mundane' : 'individual')
    });
    console.log("🛠️ Saving profile:", profile.name, profile.dob, profile.profileType);

    // 1. LOCAL SAVE
    let currentList = [];
    try {
      const stored = window.localStorage.getItem('astroClients');
      currentList = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(currentList)) currentList = [];
    } catch (e) {
      currentList = [];
    }

    const idx = currentList.findIndex(p => isSameProfile(p, profile));
    const previousProfileData = (idx >= 0 ? currentList[idx] : null)
      || (savedProfiles || []).find(p => isSameProfile(p, profile))
      || (isSameProfile(userData?.formData, profile) ? userData.formData : null);
    const previousProfile = previousProfileData ? normalizeProfile(previousProfileData) : null;
    if (formData.homeopathyConstitutional === undefined && previousProfile?.homeopathyConstitutional !== undefined) {
      profile.homeopathyConstitutional = previousProfile.homeopathyConstitutional;
    }
    if (formData.lifeEvents === undefined && previousProfile?.lifeEvents !== undefined) {
      profile.lifeEvents = previousProfile.lifeEvents;
    }
    const birthDataChanged = previousProfile
      && ['dob', 'time', 'lat', 'lon', 'tzone']
        .some(field => previousProfile[field] !== profile[field]);
    if (birthDataChanged) delete profile.natalData;

    if (idx >= 0) {
      currentList[idx] = profile;
    } else {
      currentList.push(profile);
    }

    const normalizedList = currentList.map(normalizeProfile);
    window.localStorage.setItem('astroClients', JSON.stringify(normalizedList));
    setSavedProfiles(normalizedList);
    console.log("🛠️ Local storage updated.");

    if (userData && userData.formData && isSameProfile(userData.formData, profile)) {
      setUserData(prev => ({
        ...prev,
        formData: profile
      }));
      safeStorage.set('astroFormData', profile);
    }

    // 2. CLOUD SAVE
    if (typeof db !== 'undefined') {
      console.log("🛠️ Firebase found! Attempting cloud save...");
      try {
        if (!auth.currentUser) {
          console.log("🛠️ Signing in anonymously...");
          await signInAnonymously(auth);
        }
        const uid = auth.currentUser.uid;
        const targetId = profile.id || generateProfileId(profile);
        const docRef = doc(db, 'artifacts', appId, 'users', uid, 'profiles', targetId);
        await setDoc(docRef, profile);
        console.log("🔥 Cloud save successful!");
      } catch (error) {
        console.error("❌ Firebase Error:", error);
      }
    } else {
      console.error("❌ Error: 'db' variable not found!");
    }
  };

  const handleUpdateProfileEvents = async (updatedEvents) => {
    if (!userData || !userData.formData) return;
    const updatedProfile = {
      ...userData.formData,
      lifeEvents: updatedEvents
    };
    setUserData(prev => ({
      ...prev,
      formData: updatedProfile
    }));
    await handleSaveProfile(updatedProfile);
  };
  
  const handleDeleteProfile = async (formData) => {
    if (!formData || (!formData.name && !formData.id)) return;
    
    const updated = (savedProfiles || []).filter(p => !isSameProfile(p, formData));
    setSavedProfiles(updated);
    safeStorage.set('astroClients', updated);

    if (user && db) {
      try {
        const targetId = formData.id || generateProfileId(formData);
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', targetId));
        const genId = generateProfileId(formData);
        if (genId && genId !== targetId) {
          await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', genId));
        }
      } catch (e) {
        console.error("Error deleting profile from cloud:", e);
      }
    }
  };

  const handleTopBarProfileSwitch = (valOrEvent) => {
    const targetId = valOrEvent && valOrEvent.target ? valOrEvent.target.value : valOrEvent;
    if (!targetId) return;

    const allNormalized = (savedProfiles || []).map(normalizeProfile);
    const selected = (sortedProfiles || []).find(p => (p.id && p.id === targetId) || generateProfileId(p) === targetId)
      || allNormalized.find(p => (p.id && p.id === targetId) || generateProfileId(p) === targetId);

    if (selected) {
      const normalizedSelected = normalizeProfile(selected);
      setUserData(prev => ({ ...prev, formData: normalizedSelected }));
      safeStorage.set('astroFormData', normalizedSelected);

      const isMundane = String(normalizedSelected.profileType || '').toLowerCase() === 'mundane';
      if (isMundane) {
        setActiveModule('mundane');
      } else {
        if (activeModule === 'mundane') {
          setActiveModule('watch');
        }
      }
    }
  };

  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false);
  const [quickEditForm, setQuickEditForm] = useState(null);
  const [quickEditSearching, setQuickEditSearching] = useState(false);

  const handleOpenQuickEdit = () => {
    if (userData?.formData) {
      setQuickEditForm({ ...userData.formData });
      setIsQuickEditOpen(true);
    }
  };

  const handleSearchQuickLocation = async (query, type) => {
    if (!query) return;
    setQuickEditSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`);
      const data = await res.json();
      if (data && data[0]) {
        const loc = data[0];
        const lat = parseFloat(loc.lat);
        const lon = parseFloat(loc.lon);
        const cityStr = loc.name || loc.display_name.split(',')[0] || query;
        if (type === 'birth') {
          setQuickEditForm(prev => ({ ...prev, city: cityStr, lat, lon }));
        } else {
          setQuickEditForm(prev => ({ ...prev, currentCity: cityStr, currentLat: lat, currentLon: lon }));
        }
      }
    } catch (err) {
      console.error("Location search failed:", err);
    } finally {
      setQuickEditSearching(false);
    }
  };

  const handleSaveQuickEdit = async (e) => {
    if (e) e.preventDefault();
    if (!quickEditForm) return;
    const normalized = normalizeProfile(quickEditForm);
    setUserData(prev => ({ ...prev, formData: normalized }));
    safeStorage.set('astroFormData', normalized);
    await handleSaveProfile(normalized);
    setIsQuickEditOpen(false);
  };

  const profileManagerComponent = (
    <ProfileManager
      appId={appId}
      auth={auth}
      db={db}
      onUserChanged={setUser}
      onProfilesSynced={(profiles) => {
        // Only process if Firestore returned actual profiles
        if (!profiles || profiles.length === 0) return;

        // Load existing localStorage profiles as the base
        const localRaw = safeStorage.get('astroClients');
        const localList = Array.isArray(localRaw)
          ? localRaw.filter(p => p && typeof p === 'object' && p.name).map(normalizeProfile)
          : [];

        // Build a merged list: cloud profiles override localStorage for same ID,
        // but local-only profiles are preserved
        const seen = new Set();
        const merged = [];

        // Add cloud profiles first (authoritative)
        profiles.map(normalizeProfile).forEach(p => {
          const key = p.id || generateProfileId(p);
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(p);
          }
        });

        // Add any localStorage profiles NOT in Firestore
        localList.forEach(p => {
          const key = p.id || generateProfileId(p);
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(p);
          }
        });

        setSavedProfiles(merged);
        // Keep localStorage in sync with the merged list
        safeStorage.set('astroClients', merged);
        setCloudStatus(`Cloud Sync Active (${merged.length} profiles)`);
        
        // If active profile is currently Mundane (or unset), auto-switch to first Individual
        const currentType = String(userData?.formData?.profileType || '').toLowerCase();
        if (!userData?.formData || currentType === 'mundane') {
          const firstIndividual = merged.find(p => String(p.profileType || 'individual').toLowerCase() !== 'mundane');
          if (firstIndividual) {
            setUserData(prev => ({
              formData: firstIndividual,
              geminiKey: prev?.geminiKey || safeStorage.get('geminiApiKey') || ''
            }));
            safeStorage.set('astroFormData', firstIndividual);
            setActiveModule(prev => prev === 'mundane' ? 'watch' : prev);
          }
        } else {
          // Sync the currently active profile if it is in the synced list
          const matching = merged.find(p => p.id === userData.formData.id);
          if (matching) {
            const matchingStr = JSON.stringify(matching);
            const currentStr = JSON.stringify(userData.formData);
            if (matchingStr !== currentStr) {
              setUserData(prev => ({ ...prev, formData: matching }));
              safeStorage.set('astroFormData', matching);
            }
          }
        }
      }}
      onSyncError={(err) => {
        if (err?.code === 'permission-denied' || err?.message?.includes('permission')) {
          setCloudStatus('Firestore Sync Error: Missing or insufficient permissions.');
        } else {
          setCloudStatus(`Cloud Sync Error: ${err?.message || err}`);
        }
      }}
    />
  );

  const getShadbalaCtxStr = (planetNamesArray) => {
      if (!shadbalaScores) return '';
      let strengths = [];
      planetNamesArray.forEach(p => {
          if (shadbalaScores[p]) {
             let qual = shadbalaScores[p].percentage > 120 ? 'high' : (shadbalaScores[p].percentage < 80 ? 'weak' : 'moderate');
             strengths.push(`${p} has ${qual} Shadbala (${shadbalaScores[p].percentage}%)`);
          }
      });
      return strengths.length > 0 ? ` Planetary Strengths: ${strengths.join(', ')}.` : '';
  };

  const getFunctionalCtxStr = () => {
      if (isNaN(lagnaIndex)) return '';
      const fn = AstroEngine.FUNCTIONAL_ROLES[lagnaIndex];
      const lagnaName = safeStr(AstroEngine.SIDEREAL_RASIS[lagnaIndex], ' ');
      return `\n\nFUNCTIONAL NATURE (For ${lagnaName} Ascendant): Benefics are ${fn.ben.join(', ')}. Malefics are ${fn.mal.join(', ')}. MARAKA is ${fn.mar.join(' and ')}. BADHAKA is ${fn.bad.join(', ')}. Factor this heavily into the prediction.`;
  };

  const buildContextString = (fd) => {
      let parts = [];
      if (fd.maritalStatus && fd.maritalStatus !== 'Unknown') parts.push(`Marital Status: ${fd.maritalStatus}`);
      if (fd.careerStatus && fd.careerStatus !== 'Unknown') parts.push(`Career Phase: ${fd.careerStatus}`);
      if (fd.lifeContext) parts.push(`User Notes: ${fd.lifeContext}`);
      let baseCtx = parts.length > 0 ? `\n\nCRITICAL CONTEXT: The user's actual life situation is: [${parts.join(' | ')}]. You MUST tailor your prediction to fit this reality perfectly.` : '';
      
      // AI YOGA AWARENESS ENGINE
      let yogaCtx = '';
      if (fd.astroLevel === 'expert' && !isNaN(lagnaIndex) && natalPlanets.length > 0) {
          let isDay = true;
          if (fd.dob && fd.time) {
            const tz = Number(fd.tzone) || 5.5;
            const [y, m, d] = fd.dob.split('-').map(Number);
            const [hr, min] = fd.time.split(':').map(Number);
            const bDate = new Date(Date.UTC(y, m - 1, d, hr, min) - (tz * 3600000));
            const sTimesNatal = OfflineEphemeris.getSunTimes(bDate, fd.lat, fd.lon, fd.tzone);
            if (sTimesNatal) {
              const localDate = new Date(bDate.getTime() + tz * 3600000);
              const currentMins = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();
              isDay = currentMins >= (sTimesNatal.sunriseFrac * 60) && currentMins <= (sTimesNatal.sunsetFrac * 60);
            }
          }
          const navamsaLagnaIndex = AstroEngine.getD9RasiIndex(lagnaDegree);
          const navamsaPlacements = {};
          natalPlanets.forEach(p => {
              if (p) {
                navamsaPlacements[p.planet || p.name] = AstroEngine.getD9RasiIndex(p.fullDegree);
              }
          });
          const classicalAiYogas = AstroEngine.calculateYogas(natalPlanets, lagnaIndex, lagnaDegree, {
              gender: fd.gender || 'Male',
              isDay,
              navamsaLagnaIndex,
              navamsaPlacements
          }) || [];
          const spiritualAiYogas = AstroEngine.calculateSpiritualYogas ? (AstroEngine.calculateSpiritualYogas(natalPlanets, lagnaIndex, lagnaDegree) || []) : [];
          const aiYogas = [...classicalAiYogas, ...spiritualAiYogas];
          if (aiYogas.length > 0) {
              const yNames = aiYogas.map(y => `${y.name} (${y.desc})`).join(' | ');
              yogaCtx = `\n\nDETECTED YOGAS: The user has the following powerful classical and spiritual Yogas in their birth chart: [${yNames}]. You MUST seamlessly weave the implications of these Yogas into your reading where relevant.`;
          }
      }

      return baseCtx + getFunctionalCtxStr() + yogaCtx;
  };

  const handleSymbolClick = async (clickData) => {
    const { title, subtitle, text, promptData } = clickData;
    let aspectData = [], exchangeData = null, conjunctionData = null;
    const lagnaName = safeStr(AstroEngine.SIDEREAL_RASIS[isNaN(lagnaIndex) ? 0 : lagnaIndex], ' ');

    if (promptData && promptData.chartPlanets) {
       const targetArray = promptData.chartPlanets; 
       const conjuncts = targetArray.filter(p => safeStr(AstroEngine.SIDEREAL_RASIS[p.rasiIndex], ' ') === promptData.rashi).map(p => p.planet);
       if (conjuncts.length > 1) {
           conjunctionData = { planets: conjuncts, type: promptData.type, rashi: promptData.rashi, house: promptData.house };
       }

       const targetLord = AstroEngine.RASHI_LORDS[promptData.rasiIndex];
       targetArray.forEach(p => {
           if (p.planet === promptData.planet) return;
           const relHouse = ((promptData.rasiIndex - p.rasiIndex + 12) % 12) + 1;
           if (relHouse === 7) aspectData.push(p.planet);
           else if (p.planet === 'Mars' && (relHouse === 4 || relHouse === 8)) aspectData.push(p.planet);
           else if (p.planet === 'Jupiter' && (relHouse === 5 || relHouse === 9)) aspectData.push(p.planet);
           else if (p.planet === 'Saturn' && (relHouse === 3 || relHouse === 10)) aspectData.push(p.planet);
           
           if (p.planet === targetLord && AstroEngine.RASHI_LORDS[p.rasiIndex] === promptData.planet) {
               exchangeData = p.planet;
           }
       });
    }

    setPopupInfo({ title, subtitle, text, isLoadingAI: true, aiText: null, conjunctionData, aspectData, exchangeData });

    if (promptData) {
      const { type, planet, rashi, house, entity } = promptData;
      let prompt = '';
      const userName = userData.formData.name || 'This person';
      const dasaContext = currentDasa.mahadasha ? `They are currently in a ${currentDasa.mahadasha} Mahadasha and ${currentDasa.antardasha} Antardasha.` : '';
      const retroStr = promptData.isRetro ? ' (Retrograde / Vakri)' : '';
      const personalCtx = buildContextString(userData.formData);
      const sbStr = (type !== 'transit' && type !== 'panchang' && type !== 'yoga' && type !== 'shadbala' && type !== 'sav_house') ? getShadbalaCtxStr([planet]) : '';
      
      let pacContext = '';
      if (aspectData.length > 0) pacContext += ` Receives Drishti (Aspect) from ${aspectData.join(' and ')}.`;
      if (exchangeData) pacContext += ` Forms a Maha Parivartana Yoga (Mutual Exchange of Signs) with ${exchangeData}.`;
      if (pacContext) pacContext += ` Explicitly mention and analyze how this aspect or exchange modifies the results.`;

      let avContext = '';
      if (promptData.avData && planet && ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].includes(planet)) {
          const sav = promptData.avData.SAV[promptData.rasiIndex];
          const bav = promptData.avData.BAV[planet][promptData.rasiIndex];
          avContext = `\nASHTAKAVARGA INSIGHT: The sign of ${rashi} has a Sarvashtakavarga (SAV) score of ${sav} (28 is average). ${planet}'s specific Bhinnashtakavarga (BAV) score here is ${bav} out of 8. You MUST use these exact mathematical scores to predict if this specific placement or transit will yield highly positive, average, or negative results.`;
      }

      if (type === 'natal') {
         prompt = `Analyze the birth chart placement for ${userName}. ${planet}${retroStr} is in ${rashi} in the ${house} House.${sbStr}${pacContext}${avContext} ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining what this placement means for their personality and life path. Keep it highly insightful.${personalCtx}`;
      } else if (type === 'transit') {
         prompt = `Analyze the current planetary transit for ${userName}. Transit ${planet}${retroStr} is currently moving through ${rashi} in their ${house} House.${pacContext}${avContext} ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining what this current transit brings for them right now.${personalCtx}`;
      } else if (['d9','d10','d6','d20'].includes(type)) {
         prompt = `Analyze the ${type.toUpperCase()} chart placement for ${userName}. ${planet}${retroStr} is in ${rashi} in the ${house} House of the ${type.toUpperCase()} chart.${sbStr}${pacContext} ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining what this specific placement reveals.${personalCtx}`;
      } else if (type === 'house') {
         const targetPlanets = promptData.chartPlanets || transits;
         const activeLagnaIndex = isNaN(promptData.lagnaIndex) ? (isNaN(lagnaIndex) ? 0 : lagnaIndex) : promptData.lagnaIndex;
         const isBhavaChalit = promptData.placementType === 'bhav_vedic' || promptData.placementType === 'bhav_kp';
         const housePlanets = targetPlanets.filter(p => p && (isBhavaChalit ? p.bhavaHouse === house : (((p.rasiIndex - activeLagnaIndex + 12) % 12) + 1) === house)).map(p => p.planet);
         const pStr = housePlanets.length > 0 ? `Planets placed in this house: ${housePlanets.join(', ')}.` : 'No planets are currently in this house.';
         prompt = `Analyze the astrological house for ${userName}. Their ${house} House (${promptData.chartLabel || 'Natal'}) falls in the sign of ${rashi}. ${pStr} ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining the significance of this specific house, its sign, and the planets placed within it for their life.${personalCtx}`;
      } else if (type === 'rashi') {
         prompt = `Analyze the zodiac sign placement for ${userName}. The sign of ${rashi} occupies their ${house} House. ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining how this sign's energy manifests in that specific area of their life.${personalCtx}`;
      } else if (type === 'nakshatra') {
         prompt = `Analyze the Nakshatra (Lunar Mansion) influence for ${userName}. Focus on the ${entity} Nakshatra. ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining the deeper spiritual and psychological meaning of this Nakshatra for them.${personalCtx}`;
      } else if (type === 'panchang') {
         const pType = promptData.panchangType === 'natal' ? 'birth' : 'current transit';
         prompt = `Analyze the ${pType} Panchang for ${userName}. Vara (Day): ${promptData.data.vara}, Tithi (Phase): ${promptData.data.tithi}, Nakshatra: ${promptData.data.nakshatra}, Yoga: ${promptData.data.yoga}, Karana: ${promptData.data.karana}. ${dasaContext} Write a 3-sentence personalized Vedic astrology prediction explaining how these 5 temporal elements shape their ${pType === 'birth' ? 'core karma and life path' : 'current experience and immediate future'}.${personalCtx}`;
      } else if (type === 'yoga') {
          const involvedStr = Array.isArray(promptData.involvedPlanets) ? promptData.involvedPlanets.join(', ') : 'unknown planets';
          const pmpSbStr = promptData.yogaType === 'Mahapurusha' ? getShadbalaCtxStr(promptData.involvedPlanets) : '';
          const pacDetails = promptData.involvedPlanets.map(pName => {
              const pDetails = natalPlanets.find(p => p.planet === pName);
              if (!pDetails) return '';
              const aspectors = AstroEngine.GRAHAS.filter(a => {
                  if (a === pName || a === 'Rahu' || a === 'Ketu') return false;
                  const aDetails = natalPlanets.find(pd => pd.planet === a);
                  if (!aDetails) return false;
                  const relHouse = ((pDetails.rasiIndex - aDetails.rasiIndex + 12) % 12) + 1;
                  return relHouse === 7 || (a === 'Mars' && [4,8].includes(relHouse)) || (a === 'Jupiter' && [5,9].includes(relHouse)) || (a === 'Saturn' && [3,10].includes(relHouse));
              });
              return aspectors.length > 0 ? `${pName} receives Drishti from ${aspectors.join(', ')}.` : '';
          }).join(' ');
          prompt = `Analyze the Classical Vedic Yoga called ${title} for ${userName}. Description: "${text}". Chart Specifics: Formed by ${involvedStr}. ${pacDetails} ${pmpSbStr} ${dasaContext} Act as an expert Parashari Astrologer. Don't give a generic definition. Instead, write a highly personalized 3-4 sentence explanation on what this means specifically for them. ${personalCtx}`;
      } else if (type === 'functional') {
          const { role } = promptData;
          prompt = `Analyze the functional dignity for ${userName} (${lagnaName} Ascendant). ${planet} acts as a Functional ${role}. ${getShadbalaCtxStr([planet])} ${dasaContext} Act as an expert Parashari Astrologer. Write a highly personalized 3-4 sentence prediction explaining how ${planet}'s specific functional role (${role}) shapes their life path and current experiences. ${personalCtx}`;
      } else if (type === 'shadbala') {
          const { score } = promptData;
          const strLevel = score > 120 ? 'high' : (score < 80 ? 'low' : 'moderate');
          prompt = `Analyze the Shadbala (planetary strength) for ${userName} (${lagnaName} Ascendant). ${planet} has a ${strLevel} strength of ${score}%. ${dasaContext} Act as an expert Parashari Astrologer. Write a highly personalized 3-4 sentence prediction explaining how this specific strength level of ${planet} physically and psychologically manifests in their life right now. ${personalCtx}`;
      } else if (type === 'sav_house') {
          prompt = `Analyze the Ashtakavarga strength for ${userName}. Their ${house} House (${rashi}) has a Sarvashtakavarga (SAV) score of ${promptData.savScore} (28 is the average baseline). ${dasaContext} Act as an expert Parashari Astrologer. Write a highly personalized 3-4 sentence prediction explaining how this specific mathematical point total impacts their overall success, ease of results, and struggles in the matters of the ${house} house. ${personalCtx}`;
      }
// --- 🔮 PRASHNA AI OVERRIDE ---
    if (viewMode === 'prashna' && prashnaDetails?.question) {
        prompt = `CRITICAL INSTRUCTION: You are analyzing a PRASHNA (Horary) chart for the current transit moment, NOT a natal birth chart. 
THE CLIENT'S EXACT QUESTION IS: "${prashnaDetails.question}"

RULES FOR THIS READING:
1. Do NOT give a general life prediction or personality reading. 
2. Analyze this specific clicked element strictly in the context of the client's question. 
3. Based on Prashna Shastra rules, identify if this clicked house/planet relates to the 'Karya Bhava' (the house governing the query). Consider the Lagna Lord (the querent) and the Moon's application.
4. Conclude with a focused, direct perspective on their question: "${prashnaDetails.question}".\n\n` + prompt;
    }
    // ------------------------------
      if (prompt) {
         const aiResponse = await AstroEngine.callGemini(prompt, userData.geminiKey, userData.formData.astroLevel, userData.formData.language);
         setPopupInfo(prev => prev ? ({ ...prev, aiText: aiResponse.text || aiResponse.error, isLoadingAI: false, error: aiResponse.error ? aiResponse.error : null }) : null);
      }
    } else {
      setPopupInfo(prev => prev ? ({ ...prev, isLoadingAI: false }) : null);
    }
  };

  const handleConjunctionAnalysis = async () => {
    if (!popupInfo || !popupInfo.conjunctionData) return;
    
    const { planets, type, rashi, house } = popupInfo.conjunctionData;
    const currentAspects = popupInfo.aspectData || [];
    const currentExchange = popupInfo.exchangeData;

    setPopupInfo(prev => prev ? ({ 
       ...prev, isLoadingAI: true, aiText: null, conjunctionData: null, 
       title: `${planets.join(' + ')}`, 
       subtitle: `Conjunction in ${rashi}` 
    }) : null);
    
    const userName = userData.formData.name || 'This person';
    const dasaContext = currentDasa.mahadasha ? `Current Dasha: ${currentDasa.mahadasha} MD, ${currentDasa.antardasha} AD.` : '';
    const personalCtx = buildContextString(userData.formData);
    const sbStr = (type !== 'transit') ? getShadbalaCtxStr(planets) : '';
    
    let pacContext = '';
    if (currentAspects.length > 0) pacContext += ` This conjunction receives Drishti (Aspect) from ${currentAspects.join(' and ')}.`;
    if (currentExchange) pacContext += ` It also forms a Parivartana Yoga (Exchange) with ${currentExchange}.`;
    if (pacContext) pacContext += ` Explicitly analyze how these external influences (aspects/exchanges) modify the conjunction.`;
    
    const chartLabels = { 'd9': 'Navamsha (D9)', 'd10': 'Dashamsha (D10)', 'd6': 'Shashthamsha (D6)', 'd20': 'Vimshamsha (D20)', 'transit': 'Transit', 'natal': 'Natal' };
    const chartTypeName = chartLabels[type] || 'Natal';
    
    const prompt = `Analyze the ${chartTypeName} conjunction (Stellium/Yuti) of ${planets.join(', ')} in ${rashi} (House ${house}) for ${userName}.${sbStr}${pacContext} ${dasaContext} Write a 3-4 sentence personalized Vedic astrology prediction explaining how these combined planetary energies interact and manifest in their life right now. Keep it deeply insightful.${personalCtx}`;

    const aiResponse = await AstroEngine.callGemini(prompt, userData.geminiKey, userData.formData.astroLevel, userData.formData.language);
    setPopupInfo(prev => prev ? ({ ...prev, aiText: aiResponse.text || aiResponse.error, isLoadingAI: false, error: aiResponse.error ? aiResponse.error : null }) : null);
  };

  const handleAskAI = async (predefinedTopic = null) => {
    const question = typeof predefinedTopic === 'string' ? predefinedTopic : qaInput;
    if (!question) return;
    setQaLoading(true); setQaResult(null);
    const lagnaName = safeStr(AstroEngine.SIDEREAL_RASIS[isNaN(lagnaIndex) ? 0 : lagnaIndex], ' ');
    const natalStr = natalPlanets.map(p => `${p.planet}${p.isRetro ? '(R)' : ''} in ${safeStr(AstroEngine.SIDEREAL_RASIS[p.rasiIndex], ' ')}`).join(', ');
    const transitStr = transits.map(p => `${p.planet}${p.isRetro ? '(R)' : ''} in ${safeStr(AstroEngine.SIDEREAL_RASIS[p.rasiIndex], '')}`).join(', ');

    let savContext = "";
    if (ashtakavargaData && ashtakavargaData.sav) {
        savContext = ` SAV Scores (Houses 1-12 starting from Ascendant): ${ashtakavargaData.sav.join(', ')}.`;
    }

    const prompt = `Client Name: ${userData.formData.name || 'User'}. Ascendant: ${lagnaName}. Dasha: ${currentDasa.mahadasha} MD, ${currentDasa.antardasha} AD. Natal: ${natalStr}. Transit: ${transitStr}.${savContext} Question: ${question}`;
    const response = await AstroEngine.callGemini(prompt, userData.geminiKey, userData.formData.astroLevel, userData.formData.language);
    setQaResult(response.error ? { type: 'error', text: response.error } : { type: 'success', text: response.text, topic: question });
    setQaLoading(false); if (typeof predefinedTopic !== 'string') setQaInput('');
  };

  const handleGenerateMantra = async () => {
    setMantraLoading(true); setMantraResult(null);
    const lagnaName = safeStr(AstroEngine.SIDEREAL_RASIS[isNaN(lagnaIndex) ? 0 : lagnaIndex], ' ');
    const prompt = `Client Name: ${userData.formData.name || 'User'}. Ascendant: ${lagnaName}. Current Dasha: ${currentDasa.mahadasha}. Generate a highly personalized daily prediction, a specific Vedic remedy (Upaya), and practical precautions for them today based on these energies. Format as a short, uplifting 3-4 sentence message.${buildContextString(userData.formData)}`;
    const response = await AstroEngine.callGemini(prompt, userData.geminiKey, userData.formData.astroLevel, userData.formData.language);
    setMantraResult(response.error ? { type: 'error', text: response.error } : { type: 'success', text: response.text });
    setMantraLoading(false);
  };

  const handleDreamDecode = async () => {
    if (!dreamInput) return;
    setDreamLoading(true); setDreamResult(null);
    const lagnaName = safeStr(AstroEngine.SIDEREAL_RASIS[isNaN(lagnaIndex) ? 0 : lagnaIndex], ' ');
    const transitStr = transits.map(p => `${p.planet} in ${safeStr(AstroEngine.SIDEREAL_RASIS[p.rasiIndex], ' ')}`).join(', ');
    const prompt = `Client Name: ${userData.formData.name || 'User'}. Ascendant: ${lagnaName}. Transits: ${transitStr}. Client had this dream: "${dreamInput}". Act as an expert Vedic astrologer. Decode this dream spiritually and astrologically. Keep it to 3 to 4 insightful sentences.${buildContextString(userData.formData)}`;
    const response = await AstroEngine.callGemini(prompt, userData.geminiKey, userData.formData.astroLevel, userData.formData.language);
    setDreamResult(response.error ? { type: 'error', text: response.error } : { type: 'success', text: response.text });
    setDreamLoading(false); setDreamInput('');
  };

  const handleLuckyElements = async () => {
    setLuckyLoading(true); setLuckyResult(null);
    const lagnaName = safeStr(AstroEngine.SIDEREAL_RASIS[isNaN(lagnaIndex) ? 0 : lagnaIndex], ' ');
    const prompt = `Based strictly on Vedic Astrology principles, suggest 2 lucky colors, 1 lucky gemstone, and an auspicious direction for ${userData.formData.name || 'User'} right now based on their Lagna (${lagnaName}) and Dasa (${currentDasa.mahadasha}). Keep it brief and formatted as a bulleted list.${buildContextString(userData.formData)}`;
    const response = await AstroEngine.callGemini(prompt, userData.geminiKey, userData.formData.astroLevel, userData.formData.language);
    setLuckyResult(response.error ? { type: 'error', text: response.error } : { type: 'success', text: response.text });
    setLuckyLoading(false);
  };

  // Safe Hooks Execution
  const d9Planets = useMemo(() => natalPlanets.map(p => ({ ...p, rasiIndex: AstroEngine.getD9RasiIndex(p.fullDegree) })), [natalPlanets]);
  const d10Planets = useMemo(() => natalPlanets.map(p => ({ ...p, rasiIndex: AstroEngine.getD10RasiIndex(p.fullDegree) })), [natalPlanets]);
  const d6Planets = useMemo(() => natalPlanets.map(p => ({ ...p, rasiIndex: AstroEngine.getD6RasiIndex(p.fullDegree) })), [natalPlanets]);
  const d20Planets = useMemo(() => natalPlanets.map(p => ({ ...p, rasiIndex: AstroEngine.getD20RasiIndex(p.fullDegree) })), [natalPlanets]);

  const d9LagnaIndex = useMemo(() => AstroEngine.getD9RasiIndex(lagnaDegree), [lagnaDegree]);
  const d10LagnaIndex = useMemo(() => AstroEngine.getD10RasiIndex(lagnaDegree), [lagnaDegree]);
  const d6LagnaIndex = useMemo(() => AstroEngine.getD6RasiIndex(lagnaDegree), [lagnaDegree]);
  const d20LagnaIndex = useMemo(() => AstroEngine.getD20RasiIndex(lagnaDegree), [lagnaDegree]);

  const isExpert = userData?.formData?.astroLevel === 'expert';
  const isSouthIndian = userData?.formData?.chartStyle === 'South Indian';

  const userGender = userData?.formData?.gender || 'Male';
  const detectedYogas = useMemo(() => {
    if (isNaN(lagnaIndex) || natalPlanets.length === 0) return [];
    const navamsaPlacements = {};
    d9Planets.forEach(p => {
      if (p) {
        navamsaPlacements[p.planet || p.name] = p.rasiIndex;
      }
    });
    const classicalYogas = AstroEngine.calculateYogas(natalPlanets, lagnaIndex, lagnaDegree, {
      gender: userGender,
      isDay,
      navamsaLagnaIndex: d9LagnaIndex,
      navamsaPlacements
    }) || [];

    const spiritualYogas = AstroEngine.calculateSpiritualYogas ? (AstroEngine.calculateSpiritualYogas(natalPlanets, lagnaIndex, lagnaDegree) || []) : [];

    const mappedSpiritual = spiritualYogas.map(y => ({
      ...y,
      category: 'SPIRITUAL_YOGA',
      type: y.type || 'Spiritual',
      color: y.color || 'text-purple-800',
      bg: y.bg || 'bg-purple-50/50',
      border: y.border || 'border-purple-200'
    }));

    return [...classicalYogas, ...mappedSpiritual];
  }, [natalPlanets, lagnaIndex, lagnaDegree, userGender, isDay, d9Planets, d9LagnaIndex]);
  const ashtakavargaData = useMemo(() => (!isNaN(lagnaIndex) && natalPlanets.length > 0) ? AstroEngine.calculateAshtakavarga(natalPlanets, lagnaIndex) : null, [natalPlanets, lagnaIndex]);

  const classifiedYogas = useMemo(() => {
    const groups = {
      raja: { title: "Raja Yogas (Power & Status)", yogas: [], bg: "bg-amber-50/50", border: "border-amber-200", text: "text-amber-800", icon: "Star" },
      dhana: { title: "Dhana Yogas (Wealth & Prosperity)", yogas: [], bg: "bg-emerald-50/50", border: "border-emerald-200", text: "text-emerald-800", icon: "BarChart2" },
      spiritual: { title: "Spiritual & Sannyasa Yogas", yogas: [], bg: "bg-purple-50/50", border: "border-purple-200", text: "text-purple-800", icon: "Sparkles" },
      dosha: { title: "Doshas & Challenges", yogas: [], bg: "bg-red-50/50", border: "border-red-200", text: "text-red-800", icon: "ShieldAlert" },
      nabhasa: { title: "Nabhasa Yogas", yogas: [], bg: "bg-indigo-50/50", border: "border-indigo-200", text: "text-indigo-800", icon: "Compass" },
      other: { title: "Physical & Lifestyle Yogas", yogas: [], bg: "bg-slate-50/50", border: "border-slate-200", text: "text-slate-800", icon: "Sun" }
    };

    detectedYogas.forEach(yoga => {
      const cat = yoga.category;
      const type = yoga.type;
      if (cat === 'SPIRITUAL_YOGA' || type === 'Spiritual' || cat === 'SPIRITUAL') {
        groups.spiritual.yogas.push(yoga);
      } else if (cat === 'RAJA_YOGA') {
        groups.raja.yogas.push(yoga);
      } else if (cat === 'DHANA_YOGA') {
        groups.dhana.yogas.push(yoga);
      } else if (cat === 'ARISHTA_YOGA') {
        groups.dosha.yogas.push(yoga);
      } else if (cat === 'NABHASA_YOGA') {
        groups.nabhasa.yogas.push(yoga);
      } else {
        groups.other.yogas.push(yoga);
      }
    });

    return Object.values(groups).filter(g => g.yogas.length > 0);
  }, [detectedYogas]);

  // Render the standalone BirthForm when user lacks data OR user explicitly opened Profiles
  // Render the standalone BirthForm when user lacks data
  if ((!userData || !userData.formData) && !isGuestMode) {
    return (
      <div className="min-h-screen bg-slate-200 font-sans p-4 flex items-center justify-center">
        {profileManagerComponent}
        <BirthForm 
          onDeleteProfile={handleDeleteProfile} 
          onGoogleLogin={handleGoogleLogin} 
          onSaveProfile={handleSaveProfile} 
          onStartApp={(data) => { 
            if (data?.formData) { 
              setUserData(data); 
            } 
            setActiveModule('watch'); 
          }} 
          savedProfiles={sortedProfiles} 
          isLoggedIn={!!auth?.currentUser} 
        />
      </div>
    );
  }

  // Safe variable assignment after auth
  const sunTransit = transits?.find(p => p.planet === 'Sun');
  const moonTransit = transits?.find(p => p.planet === 'Moon');
  const panchang = (sunTransit && moonTransit) ? AstroEngine.getPanchang(sunTransit.fullDegree, moonTransit.fullDegree, time) : null;
  const functionalNature = !isNaN(lagnaIndex) ? AstroEngine.FUNCTIONAL_ROLES[lagnaIndex] : null;

  const bhavaChalitPlanets = (() => {
    if (!Array.isArray(natalPlanets) || !Number.isFinite(lagnaDegree)) {
      return { vedic: [], kp: [] };
    }

    const firstVedicHouseStart = normalizeChartLongitude(lagnaDegree - 15);
    const vedic = natalPlanets.map(planet => {
      const longitude = Number(planet.fullDegree ?? planet.longitude ?? planet.l);
      if (!Number.isFinite(longitude)) return { ...planet, bhavaHouse: null };
      const offset = normalizeChartLongitude(longitude - firstVedicHouseStart);
      return { ...planet, bhavaHouse: Math.floor(offset / 30) + 1 };
    });

    const birthData = userData?.formData || {};
    const dateParts = String(birthData.dob || '').split(/[-/]/).map(Number);
    const date = dateParts.length === 3
      ? (String(birthData.dob).split(/[-/]/)[0].length === 4
        ? new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]))
        : new Date(Date.UTC(dateParts[2], dateParts[1] - 1, dateParts[0])))
      : null;
    const latitude = Number(birthData.lat);

    if (!date || Number.isNaN(date.getTime()) || !Number.isFinite(latitude) || Math.abs(latitude) > 90) {
      return { vedic, kp: [] };
    }

    const julianDay = date.getTime() / 86400000 + 2440587.5;
    const centuries = (julianDay - 2451545.0) / 36525.0;
    const obliquity = 23.439291 - 0.0130042 * centuries;
    const kpCusps = calculatePlacidusCusps(lagnaDegree, latitude, obliquity);
    const kp = natalPlanets.map(planet => {
      const longitude = Number(planet.fullDegree ?? planet.longitude ?? planet.l);
      return { ...planet, bhavaHouse: getHouseFromCusps(longitude, kpCusps) };
    });

    return { vedic, kp };
  })();

  const getChartConfig = useCallback((chartKey) => {
    if (chartKey === 'natal') {
      return {
        planets: natalPlanets,
        lagnaIndex: effectiveLagnaIndex,
        lagnaDegree: lagnaDegree,
        chartType: 'natal',
        viewMode: 'natal',
        avData: ashtakavargaData,
        title: 'Natal (D1)',
        badge: 'D1',
        subtitle: 'Rashi / Birth Chart'
      };
    }
    if (chartKey === 'transit') {
      return {
        planets: transits || [],
        lagnaIndex: effectiveLagnaIndex,
        lagnaDegree: lagnaDegree,
        chartType: 'transit',
        viewMode: 'transit',
        avData: null,
        title: 'Current Transit',
        badge: 'Transit',
        subtitle: 'Realtime Gochar'
      };
    }
    if (chartKey === 'moon') {
      const moonP = Array.isArray(natalPlanets) ? natalPlanets.find(p => p && p.planet === 'Moon') : null;
      const moonLagna = moonP ? moonP.rasiIndex : effectiveLagnaIndex;
      const moonDeg = moonP ? (moonP.fullDegree ?? (moonP.rasiIndex * 30 + (moonP.rasiDegrees || 15))) : lagnaDegree;
      return {
        planets: natalPlanets,
        lagnaIndex: moonLagna,
        lagnaDegree: moonDeg,
        chartType: 'moon',
        viewMode: 'moon',
        avData: ashtakavargaData,
        title: 'Moon Chart (Chandra)',
        badge: 'Chandra',
        subtitle: 'Moon as Lagna'
      };
    }
    if (chartKey === 'bhav_vedic' || chartKey === 'bhav_kp') {
      const meta = CHART_METADATA[chartKey];
      return {
        planets: chartKey === 'bhav_vedic' ? bhavaChalitPlanets.vedic : bhavaChalitPlanets.kp,
        lagnaIndex,
        lagnaDegree,
        chartType: chartKey,
        viewMode: chartKey,
        avData: null,
        title: meta.title,
        badge: meta.short,
        subtitle: meta.desc
      };
    }
    if (chartKey === 'sav') {
      return {
        planets: natalPlanets,
        lagnaIndex: effectiveLagnaIndex,
        lagnaDegree: lagnaDegree,
        chartType: 'sav',
        viewMode: 'sav',
        avData: ashtakavargaData,
        title: 'Sarvashtakavarga',
        badge: 'SAV',
        subtitle: 'Ashtakavarga Bindus'
      };
    }
    if (chartKey === 'prashna') {
      return {
        planets: prashnaChartData?.planets || [],
        lagnaIndex: prashnaChartData?.lagnaIndex ?? 0,
        lagnaDegree: prashnaChartData?.lagnaDegree ?? 0,
        chartType: 'prashna',
        viewMode: 'prashna',
        avData: null,
        title: prashnaChartData ? `Prashna (${prashnaChartData.city || 'Horary'})` : 'Prashna Chart',
        badge: 'Prashna',
        subtitle: prashnaChartData ? 'Horary Kundali' : 'Query not generated'
      };
    }

    const divFn = AstroEngine[
      chartKey === 'd1' ? 'getD1RasiIndex' :
      chartKey === 'd2' ? 'getD2RasiIndex' :
      chartKey === 'd3' ? 'getD3RasiIndex' :
      chartKey === 'd4' ? 'getD4RasiIndex' :
      chartKey === 'd6' ? 'getD6RasiIndex' :
      chartKey === 'd7' ? 'getD7RasiIndex' :
      chartKey === 'd9' ? 'getD9RasiIndex' :
      chartKey === 'd10' ? 'getD10RasiIndex' :
      chartKey === 'd11' ? 'getD11RasiIndex' :
      chartKey === 'd12' ? 'getD12RasiIndex' :
      chartKey === 'd16' ? 'getD16RasiIndex' :
      chartKey === 'd20' ? 'getD20RasiIndex' :
      chartKey === 'd24' ? 'getD24RasiIndex' :
      chartKey === 'd27' ? 'getD27RasiIndex' :
      chartKey === 'd30' ? 'getD30RasiIndex' :
      chartKey === 'd60' ? 'getD60RasiIndex' : 'getD9RasiIndex'
    ];

    if (divFn) {
      const divPlanets = Array.isArray(natalPlanets) ? natalPlanets.map(p => {
        const fullDeg = p.fullDegree !== undefined && p.fullDegree !== null 
          ? p.fullDegree 
          : (p.rasiIndex * 30 + (p.rasiDegrees || 15));
        return {
          ...p,
          rasiIndex: divFn(fullDeg)
        };
      }) : [];

      const baseLagnaDeg = typeof lagnaDegree === 'number' && !isNaN(lagnaDegree)
        ? lagnaDegree
        : (effectiveLagnaIndex !== null ? effectiveLagnaIndex * 30 + 15 : 0);
      const divLagna = divFn(baseLagnaDeg);

      const meta = CHART_METADATA[chartKey];
      return {
        planets: divPlanets,
        lagnaIndex: divLagna,
        lagnaDegree: null,
        chartType: chartKey,
        viewMode: chartKey,
        avData: null,
        title: meta?.title || chartKey.toUpperCase(),
        badge: meta?.short || chartKey.toUpperCase(),
        subtitle: meta?.desc || 'Divisional Chart'
      };
    }

    return {
      planets: natalPlanets,
      lagnaIndex: effectiveLagnaIndex,
      lagnaDegree: lagnaDegree,
      chartType: 'natal',
      viewMode: 'natal',
      avData: ashtakavargaData,
      title: 'Natal (D1)',
      badge: 'D1',
      subtitle: 'Rashi / Birth Chart'
    };
  }, [natalPlanets, transits, effectiveLagnaIndex, lagnaIndex, lagnaDegree, ashtakavargaData, prashnaChartData, bhavaChalitPlanets]);

  const renderActiveModuleContent = () => {
    switch (activeModule) {
      case 'profiles':
        return (
          <div className="flex-1 overflow-y-auto p-4 relative">
            <button
              type="button"
              onClick={() => setActiveModule('natal')}
              className="absolute top-4 right-4 z-10 flex items-center gap-1 rounded-full border border-slate-300 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-100 hover:text-red-600"
            >
              <X size={14} /> Close
            </button>
            <div className="mx-auto max-w-6xl pt-12">
              {showFirstRunSetup ? (
                <section className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 shadow-sm" aria-labelledby="first-run-setup-title">
                  <div className="mb-4">
                    <h2 id="first-run-setup-title" className="text-xl font-bold text-amber-950">Welcome! Complete your first-time setup</h2>
                    <p className="mt-1 text-sm text-amber-900">These optional connections enable personal cloud profile storage, AI-assisted predictions, and more precise calculations.</p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {[
                      {
                        title: 'Sign in with Google',
                        description: 'Connect your Google account to sync your profiles to your personal Firebase cloud storage.',
                        icon: Cloud,
                        complete: Boolean(user || auth.currentUser),
                        status: user?.displayName || auth.currentUser?.displayName || 'Not connected',
                        action: handleGoogleLogin,
                        actionLabel: 'Sign in with Google',
                      },
                      {
                        title: 'Google Gemini API key',
                        description: 'Add a free or paid Google API key to enable assisted AI predictions.',
                        icon: Sparkles,
                        complete: Boolean(localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key')),
                        status: localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key')
                          ? 'Saved in this browser'
                          : 'Not configured',
                        action: () => setActiveModule('settings'),
                        actionLabel: 'Add Google API key',
                      },
                      {
                        title: 'AstrologyAPI credentials',
                        description: 'Add your AstrologyAPI User ID and API key for more precise calculation data.',
                        icon: Key,
                        complete: Boolean(
                          (localStorage.getItem('astrology_api_key') || localStorage.getItem('API_KEY'))
                          && (localStorage.getItem('astrology_user_id') || localStorage.getItem('USER_ID'))
                        ),
                        status: (localStorage.getItem('astrology_api_key') || localStorage.getItem('API_KEY'))
                          && (localStorage.getItem('astrology_user_id') || localStorage.getItem('USER_ID'))
                          ? 'Saved in this browser'
                          : 'Not configured',
                        action: () => setActiveModule('settings'),
                        actionLabel: 'Add AstrologyAPI credentials',
                      },
                    ].map((step) => {
                      const Icon = step.icon;
                      return (
                        <div key={step.title} className="flex flex-col rounded-xl border border-amber-200 bg-white p-4">
                          <div className="flex items-center gap-2 text-amber-900">
                            <Icon size={18} />
                            <h3 className="font-bold">{step.title}</h3>
                          </div>
                          <p className="mt-2 flex-1 text-sm text-slate-600">{step.description}</p>
                          <p className={`mt-3 text-xs font-semibold ${step.complete ? 'text-emerald-700' : 'text-slate-500'}`}>
                            {step.complete ? `Connected: ${step.status}` : step.status}
                          </p>
                          <button
                            type="button"
                            onClick={step.action}
                            disabled={step.complete}
                            className="mt-3 rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:cursor-default disabled:bg-emerald-700"
                          >
                            {step.complete ? 'Complete' : step.actionLabel}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleHideFirstRunSetup}
                      className="text-sm font-semibold text-amber-900 underline hover:text-amber-700"
                    >
                      Hide setup guide
                    </button>
                  </div>
                </section>
              ) : (
                <div className="mb-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowFirstRunSetup(true)}
                    className="text-sm font-semibold text-amber-900 underline hover:text-amber-700"
                  >
                    Show first-time setup guide
                  </button>
                </div>
              )}
              <div className="flex justify-center">
                <BirthForm 
                  onDeleteProfile={handleDeleteProfile} 
                  onGoogleLogin={handleGoogleLogin} 
                  onSaveProfile={handleSaveProfile} 
                  onStartApp={(data) => { 
                    if (data?.formData) { 
                      setUserData(data); 
                    } 
                    setActiveModule('watch'); 
                  }} 
                  savedProfiles={sortedProfiles} 
                  isLoggedIn={!!auth?.currentUser} 
                />
              </div>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center">
            <SettingsModule />
          </div>
        );
      case 'watch':
        return (
          <AstroWatchView
            profile={userData?.formData}
            savedProfiles={sortedProfiles}
            currentProfileName={userData?.formData?.name}
            onBack={() => setActiveModule('natal')}
            onSelectProfile={(profileData) => {
              if (typeof profileData === 'string') {
                handleTopBarProfileSwitch(profileData);
              } else if (profileData && typeof profileData === 'object') {
                const norm = normalizeProfile(profileData);
                setUserData(prev => ({ ...prev, formData: norm }));
                safeStorage.set('astroFormData', norm);
              }
            }}
            onOpenQuickEdit={handleOpenQuickEdit}
            onOpenProfileManager={() => setActiveModule('profiles')}
            geminiKey={userData?.geminiKey}
            astroLevel={userData?.formData?.astroLevel}
            language={userData?.formData?.language}
          />
        );
      case 'match':
        return (
          <div className="flex-1 bg-slate-200 font-sans p-4 flex items-center justify-center overflow-y-auto">
            <AstroMatchView
              savedProfiles={sortedProfiles}
              onBack={() => setActiveModule('natal')}
              onLoadCloudProfiles={loadCloudProfiles}
              cloudStatus={cloudStatus}
              cloudLoading={cloudLoading}
              isCloudSignedIn={!!auth.currentUser}
              geminiKey={userData?.geminiKey || safeStorage.get('geminiApiKey') || localStorage.getItem('geminiApiKey') || ''}
              astroLevel={userData?.formData?.astroLevel}
              language={userData?.formData?.language}
            />
          </div>
        );
      case 'jaimini':
        return (
          <JaiminiView
            profile={userData?.formData}
            savedProfiles={sortedProfiles}
            onBack={() => setActiveModule('natal')}
            currentProfileName={userData?.formData?.name}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
          />
        );
      case 'medical':
        return (
          <MedicalAstroView
            savedProfiles={sortedProfiles}
            currentProfileName={userData?.formData?.name}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
            profile={userData?.formData}
            onSaveProfile={handleSaveProfile}
            geminiKey={userData?.geminiKey}
            astroLevel={userData?.formData?.astroLevel}
            language={userData?.formData?.language}
            onBack={() => setActiveModule('natal')}
            onNavigateToHomeopathy={() => setActiveModule('astrohomeopathy')}
          />
        );
      case 'astrohomeopathy':
        return (
          <AstroHomeopathyView
            savedProfiles={sortedProfiles}
            currentProfileName={userData?.formData?.name}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
            profile={userData?.formData}
            onSaveProfile={handleSaveProfile}
            geminiKey={userData?.geminiKey}
            astroLevel={userData?.formData?.astroLevel}
            language={userData?.formData?.language}
            onBack={() => setActiveModule('natal')}
          />
        );
      case 'astrovastu':
        return (
          <AstroVastuView
            savedProfiles={sortedProfiles}
            currentProfileName={userData?.formData?.name}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
            profile={userData?.formData}
            onOpenQuickEdit={handleOpenQuickEdit}
            onSaveProfile={handleSaveProfile}
            geminiKey={userData?.geminiKey}
            astroLevel={userData?.formData?.astroLevel}
            language={userData?.formData?.language}
            onBack={() => setActiveModule('natal')}
            onOpenHelp={() => setShowAstroVastuHelp(true)}
          />
        );
      case 'lalkitab':
        return (
          <LalKitabView
            profile={userData?.formData}
            savedProfiles={sortedProfiles}
            currentProfileName={userData?.formData?.name}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
            onBack={() => setActiveModule('natal')}
          />
        );
      case 'btr':
        return (
          <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center">
            <BirthTimeRectification
              birthProfile={userData?.formData}
              onSymbolClick={handleSymbolClick}
              onUpdateProfileEvents={handleUpdateProfileEvents}
              onBack={() => setActiveModule('natal')}
            />
          </div>
        );
      case 'kp':
        return (
          <KPAstrology
            profile={userData?.formData}
            savedProfiles={sortedProfiles}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
            geminiKey={userData?.geminiKey}
            astroLevel={userData?.formData?.astroLevel}
            language={userData?.formData?.language}
            onBack={() => setActiveModule('natal')}
          />
        );
      case 'varshfal':
        return (
          <VarshfalView
            profile={userData?.formData}
            geminiKey={userData?.geminiKey}
            onBack={() => setActiveModule('natal')}
          />
        );
      case 'mundane':
        return (
          <MundaneAstroView
            profile={userData?.formData}
            savedProfiles={sortedProfiles}
            onSelectProfile={(profileData) => {
              setUserData({ ...userData, formData: profileData });
              safeStorage.set('astroFormData', profileData);
            }}
            geminiKey={userData?.geminiKey}
            onBack={() => setActiveModule('natal')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#ececd6] text-slate-800 font-sans flex flex-col md:flex-row">
      {profileManagerComponent}

      {/* QUICK NATIVE EDIT MODAL */}
      {isQuickEditOpen && quickEditForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4" onClick={() => setIsQuickEditOpen(false)}>
          <div 
            className="bg-[#fdfde8] border-2 border-amber-600 rounded-2xl p-5 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setIsQuickEditOpen(false)}
              className="absolute top-3 right-3 text-slate-400 hover:text-red-500 p-1 rounded-full hover:bg-amber-100 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-4 border-b border-amber-200 pb-3">
              <User className="text-amber-600 shrink-0" size={22} />
              <div>
                <h3 className="font-bold font-serif text-lg text-slate-900 leading-none">Edit Native Details</h3>
                <p className="text-[10px] text-slate-500 font-semibold mt-1">Update profile details across all modules</p>
              </div>
            </div>

            <form onSubmit={handleSaveQuickEdit} className="space-y-4 text-xs">
              {/* NAME */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Native Name</label>
                <input
                  type="text"
                  value={quickEditForm.name || ''}
                  onChange={e => setQuickEditForm({ ...quickEditForm, name: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500 font-semibold text-slate-800"
                  required
                />
              </div>

              {/* DOB & TIME GRID */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={quickEditForm.dob || ''}
                    onChange={e => setQuickEditForm({ ...quickEditForm, dob: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500 font-semibold text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Time of Birth (24h)</label>
                  <input
                    type="time"
                    value={quickEditForm.time || '12:00'}
                    onChange={e => setQuickEditForm({ ...quickEditForm, time: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500 font-semibold text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* PLACE OF BIRTH */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Place of Birth (City)</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Birth City"
                    value={quickEditForm.city || ''}
                    onChange={e => setQuickEditForm({ ...quickEditForm, city: e.target.value })}
                    className="flex-1 p-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500 font-semibold text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleSearchQuickLocation(quickEditForm.city, 'birth')}
                    disabled={quickEditSearching}
                    className="bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 px-3 py-1.5 rounded-lg font-bold transition-colors shrink-0"
                  >
                    {quickEditSearching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                  </button>
                </div>
              </div>

              {/* CURRENT LOCATION */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase">Current Location (City)</label>
                  <label className="flex items-center gap-1 cursor-pointer text-[10px] text-amber-800 font-semibold">
                    <input
                      type="checkbox"
                      checked={quickEditForm.currentCity === quickEditForm.city || !quickEditForm.currentCity}
                      onChange={e => {
                        if (e.target.checked) {
                          setQuickEditForm({
                            ...quickEditForm,
                            currentCity: quickEditForm.city,
                            currentLat: quickEditForm.lat,
                            currentLon: quickEditForm.lon,
                            currentTzone: quickEditForm.tzone
                          });
                        } else {
                          setQuickEditForm({ ...quickEditForm, currentCity: '' });
                        }
                      }}
                      className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                    />
                    Same as Birth
                  </label>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Current City"
                    value={quickEditForm.currentCity || ''}
                    onChange={e => setQuickEditForm({ ...quickEditForm, currentCity: e.target.value })}
                    className="flex-1 p-2 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500 font-semibold text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleSearchQuickLocation(quickEditForm.currentCity, 'current')}
                    disabled={quickEditSearching}
                    className="bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-900 px-3 py-1.5 rounded-lg font-bold transition-colors shrink-0"
                  >
                    {quickEditSearching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                  </button>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex gap-2 pt-2 border-t border-amber-200">
                <button
                  type="button"
                  onClick={() => setIsQuickEditOpen(false)}
                  className="flex-1 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition-colors shadow"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-50 text-slate-800 border-r border-slate-200 shrink-0 min-h-screen relative z-40">
        {/* BRAND HEADER */}
        <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <LogoSVG className="w-7 h-7" />
            <div>
              <h1 className="text-sm font-black tracking-wide text-amber-500 font-serif leading-none">VedicAstro</h1>
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-0.5 inline-block">Celestial Portal</span>
            </div>
          </div>
          <span className="text-[9px] font-black bg-slate-800 text-amber-400 px-1.5 py-0.5 rounded shadow-sm">v1.4.0</span>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleAppNavigation(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${
                  isActive 
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/10' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-slate-950' : 'text-slate-400'} />
                <div>
                  <div className="text-xs leading-none">{item.label}</div>
                  <div className={`text-[8px] mt-0.5 font-medium leading-none ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MOBILE HEADER BAR */}
      <div className="md:hidden flex items-center justify-between bg-slate-50 text-slate-900 p-2.5 sticky top-0 z-50 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 hover:bg-slate-200 rounded text-slate-600"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-1.5">
            <LogoSVG className="w-5 h-5" />
            <span className="text-xs font-bold text-amber-400 font-serif">VedicAstro</span>
          </div>
        </div>
        <div className="text-[9px] bg-slate-800 px-2 py-0.5 rounded font-medium text-slate-400 capitalize">
          {navigationItems.find(item => item.id === activeModule)?.label || 'Vedic Astrology'}
        </div>
      </div>

      {/* MOBILE DRAWER OVERLAY */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
          <aside className="relative flex flex-col w-64 bg-slate-50 text-slate-900 border-r border-slate-200 h-full z-50 animate-in slide-in-from-left duration-200">
            <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <LogoSVG className="w-5 h-5" />
                <span className="text-xs font-bold text-amber-500 font-serif">VedicAstro</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={16} />
              </button>
            </div>

            <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
              {navigationItems.map(item => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleAppNavigation(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all ${
                      isActive 
                        ? 'bg-amber-500 text-slate-950 font-bold' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    <Icon size={14} className={isActive ? 'text-slate-950' : 'text-slate-650'} />
                    <div className="text-xs">{item.label}</div>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* RIGHT-HAND CONTAINER VIEWPORT */}
      <div className="flex-grow min-h-0 flex flex-col relative bg-[#ececd6] w-full">
        {activeModule !== 'natal' && activeModule !== 'prashna' ? (
          renderActiveModuleContent()
        ) : (
          <>
            {/* NAVIGATION BAR */}
            <div className="p-2.5 sm:p-3 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-slate-300 sticky top-0 z-50 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                 <span className="text-[9px] font-black bg-slate-800 text-white px-1.5 py-0.5 rounded">v1.4.0</span>
                 <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                   {isGuestMode ? "Guest Mode" : "Natal Profile"}
                 </span>
              </div>
              {!isGuestMode && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <User size={12} className="text-amber-600" /> Profile:
                  </span>
                  <div className="w-48 sm:w-60">
                    <SearchableDropdown
                      options={sortedProfiles}
                      value={userData?.formData?.id || generateProfileId(userData?.formData)}
                      onChange={handleTopBarProfileSwitch}
                      placeholder="Select Profile..."
                      buttonClassName="w-full bg-white border border-slate-300 hover:border-amber-500 text-slate-800 py-1 px-2.5 rounded-lg text-xs font-semibold shadow-sm flex items-center justify-between truncate"
                      groupByCategory={true}
                    />
                  </div>
                  {userData?.formData && (
                    <button
                      onClick={handleOpenQuickEdit}
                      className="p-1 hover:bg-amber-100 text-slate-600 hover:text-amber-700 rounded transition-colors"
                      title="Edit Native Details"
                    >
                      <Edit3 size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* WRAP YOUR OLD CONTENT HERE */}
            <div className="flex-grow min-h-0 relative">
              {/* GLOBAL MODAL */}
              {popupInfo ? (
                <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setPopupInfo(null)}>
                  <div 
                    className="bg-[#fdfde8] border-2 border-amber-600 rounded-xl p-6 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto" 
                    onClick={e => e.stopPropagation()}
                    style={{ transform: `translate(${dragPosition.x}px, ${dragPosition.y}px)` }}
                  >
                    <button onClick={() => setPopupInfo(null)} className="absolute top-3 right-3 text-slate-400 hover:text-red-500"><X size={20} /></button>
                    <div className="flex items-center gap-3 mb-4 border-b border-amber-200 pb-3 cursor-move select-none" onMouseDown={handleMouseDown}>
                      <Star className="text-amber-500 shrink-0" size={28} />
                      <div>
                        <h3 className="font-bold font-serif text-xl text-green-900 leading-none mb-1">{String(popupInfo.title)}</h3>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{String(popupInfo.subtitle)}</p>
                      </div>
                    </div>
        
                    <div className="mb-4 bg-white p-4 rounded-lg shadow-inner border border-amber-100 min-h-[80px]">
                      {((popupInfo.aspectData && popupInfo.aspectData.length > 0) || popupInfo.exchangeData) && !popupInfo.isLoadingAI ? (
                         <div className="mb-3 flex flex-col gap-1.5 border-b border-amber-100 pb-3">
                            {popupInfo.exchangeData ? <div className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-1 rounded font-bold"><Zap size={12} className="inline mr-1"/> Parivartana Yoga with {String(popupInfo.exchangeData)}</div> : null}
                            {popupInfo.aspectData?.length > 0 ? <div className="text-[10px] bg-blue-50 text-blue-800 px-2 py-1 rounded font-bold"><Search size={12} className="inline mr-1"/> Drishti from: {String(popupInfo.aspectData.join(', '))}</div> : null}
                         </div>
                      ) : null}
        
                      {popupInfo.isLoadingAI ? (
                        <div className="flex flex-col items-center gap-2 text-amber-600 py-4"><Loader2 className="w-6 h-6 animate-spin" /><span className="text-xs font-bold font-serif">Consulting AI...</span></div>
                      ) : (
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-amber-600">
                              <Cpu size={12} /> AI Prediction
                            </div>
                            {popupInfo.aiText && (
                              <AiReadingToolbar
                                text={popupInfo.aiText}
                                title={`${popupInfo.title || 'Chart Reading'}${popupInfo.subtitle ? ` - ${popupInfo.subtitle}` : ''}`}
                                profile={userData?.formData}
                                type={prashnaDetails?.question ? 'prashna' : 'general'}
                                dasaContext={currentDasa?.mahadasha ? `${currentDasa.mahadasha} MD, ${currentDasa.antardasha} AD` : ''}
                                compact={true}
                              />
                            )}
                          </div>
                          <p className="text-sm text-slate-800 font-serif leading-relaxed italic border-l-2 border-amber-300 pl-3 max-h-96 overflow-y-auto pr-4">{String(popupInfo.aiText || popupInfo.text)}</p>
                          
                          {popupInfo.conjunctionData && popupInfo.conjunctionData.planets && popupInfo.conjunctionData.planets.length > 1 ? (
                            <button onClick={handleConjunctionAnalysis} className="mt-4 w-full bg-amber-50 border border-amber-200 text-amber-800 py-2.5 px-4 rounded-lg hover:bg-amber-100 transition-colors shadow-sm font-bold text-xs">
                                <Sparkles size={16} className="inline mr-1 text-amber-600" /> Analyze Conjunction
                            </button>
                          ) : null}
                        </div>
                      )}
                    </div>
                    {/* CLASSICAL VEDIC LORE FALLBACK */}
                    <div>
                       <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1">Classical Significance</div>
                       <p className="text-sm text-slate-600 font-serif leading-relaxed whitespace-pre-wrap">{String(popupInfo.text)}</p>
                    </div>
                  </div>
                </div>
              ) : null}
        
              {/* TOP ORANGE BANNER WITH APP TITLE */}
              <div className="absolute top-0 left-0 w-full bg-gradient-to-r from-amber-600 to-amber-500 text-white py-1.5 px-4 text-[11px] font-bold z-35 shadow-md flex justify-between items-center">
                <div className="flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2 pointer-events-none">
                  <LogoSVG className="w-4 h-4" /> 
                  <span>VedicAstroAll 1.0.0 (AI Live)</span>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <span className="uppercase tracking-widest text-[9px] opacity-80 bg-black/10 px-2 py-1 rounded">
                    {isGuestMode ? "Guest Mode" : "Profile Mode"}
                  </span>
                </div>
              </div>

                      {/* WIDESCREEN MAIN CONTAINER */}
                      <div className="w-full max-w-[1500px] mx-auto px-4 pt-6 md:pt-10 flex flex-col items-center">
                        
                        {/* TOP BAR */}
                        {!isGuestMode && (
                        <div className="w-full bg-[#fdfde8] p-2 text-xs border border-slate-300 flex justify-between items-center shadow-sm z-10 font-serif font-bold text-green-900 rounded-lg mb-6 shrink-0 flex-wrap gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Cloud size={16} className="text-blue-500" />
                            <SearchableDropdown
                              options={sortedProfiles}
                              value={userData?.formData?.id || generateProfileId(userData?.formData)}
                              onChange={handleTopBarProfileSwitch}
                              placeholder="Select Profile"
                              buttonClassName="max-w-[120px] md:max-w-none"
                              groupByCategory={true}
                            />
                            <button onClick={() => setActiveModule('settings')} className="p-1.5 hover:bg-green-100 rounded text-green-800 border border-transparent hover:border-green-300 shadow-sm flex items-center justify-center shrink-0" title="API Settings"><Settings size={14} /></button>
                            <PreciseCalculationToggle />
                          </div>
                          <span className="hidden lg:inline text-right opacity-80 truncate pl-4">{String(userData.formData.dob)} {String(userData.formData.time)} | Birth: {String(userData.formData.city)}</span>
                        </div>
                        )}
                        {/* ADVANCED 4-COLUMN RESPONSIVE GRID SYSTEM */}
                        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 xl:grid-cols-4 gap-6 items-stretch">
                            
                            {/* 1. MULTI-CHART 4-GRID SYSTEM (2 UP, 2 DOWN) */}
                            <div className="col-span-1 md:col-span-2 lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:row-span-2 xl:col-span-2 xl:col-start-1 xl:row-start-1 xl:row-span-2 flex flex-col gap-3.5 h-full min-h-0">
                                {/* TOP CONTROLS & PRESET BAR */}
                                <div className="w-full bg-white px-3.5 py-2.5 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full shrink-0">
                                            <LayoutGrid size={13} className="text-amber-700" />
                                            <span>4-Chart Grid (2 × 2)</span>
                                        </div>

                                        {/* Quick Combo Presets */}
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Presets:</span>
                                            <select
                                                onChange={(e) => {
                                                    if (e.target.value) {
                                                        const preset = CHART_PRESETS.find(p => p.label === e.target.value);
                                                        if (preset) applyPresetCombo(preset.value);
                                                    }
                                                }}
                                                value={CHART_PRESETS.find(p => JSON.stringify(p.value) === JSON.stringify(fourCharts))?.label || ''}
                                                className="text-[11px] font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg px-2 py-1 outline-none cursor-pointer transition-colors max-w-[190px] sm:max-w-[220px] truncate"
                                            >
                                                <option value="">-- Quick Combo Presets --</option>
                                                {CHART_PRESETS.map((p, idx) => (
                                                    <option key={idx} value={p.label}>{p.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* View Mode Toggle: 2x2 Grid vs Single Focus */}
                                    <div className="flex items-center gap-1.5">
                                        <div className="flex bg-slate-100 p-0.5 rounded-full border border-slate-200 text-[10px] font-bold">
                                            <button
                                                type="button"
                                                onClick={() => setLayoutMode('grid')}
                                                className={`px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 cursor-pointer ${layoutMode === 'grid' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}`}
                                            >
                                                <LayoutGrid size={11} /> 2×2 Grid
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveSingleChart(fourCharts[0] || 'natal');
                                                    setLayoutMode('single');
                                                }}
                                                className={`px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 cursor-pointer ${layoutMode === 'single' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}`}
                                            >
                                                <Maximize2 size={11} /> Single
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* ROTATED LAGNA NOTIFICATION */}
                                {rotatedLagnaIndex !== null && (
                                    <div className="w-full flex items-center justify-between bg-amber-50 border border-amber-300 text-amber-900 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-2xs transition-all shrink-0">
                                        <div className="flex items-center gap-2 truncate">
                                            <span className="text-amber-600 font-extrabold text-sm">🔄</span>
                                            <span>Rotated Lagna: <b className="text-amber-800 font-extrabold">{safeStr(AstroEngine.SIDEREAL_RASIS[rotatedLagnaIndex])}</b> <span className="text-[10px] text-amber-700 font-medium font-mono">({getLagnaLabel(rotatedLagnaIndex)})</span></span>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => setRotatedLagnaIndex(null)}
                                            className="bg-amber-800 hover:bg-amber-900 text-white px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-colors shrink-0 shadow-2xs cursor-pointer"
                                        >
                                            ↺ Reset
                                        </button>
                                    </div>
                                )}

                                {/* CHART DISPLAY: 2x2 GRID (DEFAULT) OR SINGLE FOCUS */}
                                {layoutMode === 'grid' ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1 content-start">
                                        {[
                                            { slot: 0, label: "Top Left" },
                                            { slot: 1, label: "Top Right" },
                                            { slot: 2, label: "Bottom Left" },
                                            { slot: 3, label: "Bottom Right" }
                                        ].map(({ slot, label }) => {
                                            const chartKey = fourCharts[slot] || (slot === 0 ? 'natal' : slot === 1 ? 'transit' : slot === 2 ? 'd9' : 'd10');
                                            const cfg = getChartConfig(chartKey);
                                            const isPrashna = chartKey === 'prashna';
                                            const showPrashnaForm = isPrashna && (!prashnaChartData || showPrashnaFormInSlot === slot);

                                            return (
                                                <div key={`chart-slot-${slot}`} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-between min-h-0 relative hover:border-amber-300 transition-colors">
                                                    {/* Slot Header with Dropdown */}
                                                    <div className="w-full flex items-center justify-between gap-1.5 mb-2 pb-2 border-b border-slate-100">
                                                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                                            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0 font-mono">
                                                                {label}
                                                            </span>
                                                            <select
                                                                value={chartKey}
                                                                onChange={(e) => handleChartSlotChange(slot, e.target.value)}
                                                                className="text-[11px] md:text-xs font-bold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-300 focus:border-amber-500 rounded-lg px-2 py-1 outline-none cursor-pointer transition-colors shadow-2xs font-sans max-w-[170px] sm:max-w-[210px] truncate"
                                                            >
                                                                <optgroup label="🌟 Primary Charts">
                                                                    <option value="natal">Natal (D1) • Birth Chart</option>
                                                                    <option value="transit">Transit (Gochar) • Realtime</option>
                                                                    <option value="moon">Moon Chart • Chandra Kundali</option>
                                                                    <option value="sav">SAV • Sarvashtakavarga</option>
                                                                    <option value="prashna">Prashna • Horary Query</option>
                                                                </optgroup>
                                                                <optgroup label="🏠 Bhava Chalit">
                                                                    <option value="bhav_vedic">Vedic Bhava Chalit • 15° Paddhati</option>
                                                                    <option value="bhav_kp">KP Cuspal Bhava Chalit • Placidus</option>
                                                                </optgroup>
                                                                <optgroup label="🎯 Core Divisional Charts">
                                                                    <option value="d9">D9 (Navamsha) • Spouse & Destiny</option>
                                                                    <option value="d10">D10 (Dashamsha) • Career & Fame</option>
                                                                    <option value="d7">D7 (Saptamsha) • Children & Progeny</option>
                                                                    <option value="d6">D6 (Shashthamsha) • Health & Debts</option>
                                                                </optgroup>
                                                                <optgroup label="📜 Shodashvarga & Higher">
                                                                    <option value="d2">D2 (Hora) • Wealth & Assets</option>
                                                                    <option value="d3">D3 (Drekkana) • Siblings & Vitality</option>
                                                                    <option value="d4">D4 (Chaturthamsha) • Home & Fortune</option>
                                                                    <option value="d11">D11 (Rudramsha) • Gains & Recovery</option>
                                                                    <option value="d12">D12 (Dwadashamsha) • Parents & Lineage</option>
                                                                    <option value="d16">D16 (Shodashamsha) • Vehicles & Comfort</option>
                                                                    <option value="d20">D20 (Vimshamsha) • Devotion & Worship</option>
                                                                    <option value="d24">D24 (Chaturvimshamsha) • Intellect</option>
                                                                    <option value="d27">D27 (Saptavimshamsha) • Core Strengths</option>
                                                                    <option value="d30">D30 (Trimshamsha) • Arishta & Evils</option>
                                                                    <option value="d60">D60 (Shashtiamsha) • Past Life Karma</option>
                                                                </optgroup>
                                                            </select>
                                                        </div>

                                                        <div className="flex items-center gap-1 shrink-0">
                                                            {isPrashna && prashnaChartData && (
                                                                <button
                                                                    type="button"
                                                                    onClick={getOverallPrashnaReading}
                                                                    className="text-[9px] bg-purple-100 hover:bg-purple-200 border border-purple-300 px-2 py-0.5 rounded-full text-purple-800 font-bold transition-all flex items-center gap-1 cursor-pointer"
                                                                    title="Get Overall Prashna AI Reading"
                                                                >
                                                                    <span>✨</span> AI
                                                                </button>
                                                            )}
                                                            {isPrashna && prashnaChartData && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setShowPrashnaFormInSlot(showPrashnaFormInSlot === slot ? null : slot)}
                                                                    className="text-[9px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold cursor-pointer"
                                                                    title="Ask a new question"
                                                                >
                                                                    Query
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveSingleChart(chartKey);
                                                                    setLayoutMode('single');
                                                                }}
                                                                className="p-1 text-slate-400 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors cursor-pointer"
                                                                title="Focus this chart in full view"
                                                                aria-label="Focus chart"
                                                            >
                                                                <Maximize2 size={13} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Slot Body: Prashna Form OR Actual Chart */}
                                                    <div className="flex-1 flex flex-col items-center justify-center w-full min-h-0">
                                                        {showPrashnaForm ? (
                                                            <div className="w-full max-w-sm mx-auto flex flex-col gap-2.5 py-2 text-left">
                                                                <h4 className="font-bold text-xs text-emerald-800 text-center border-b pb-1">Ask a Prashna</h4>
                                                                <div>
                                                                    <label className="block text-[9px] font-bold text-slate-500 mb-0.5 uppercase">Question</label>
                                                                    <select
                                                                        className="w-full p-1.5 mb-1.5 border border-emerald-300 rounded text-xs focus:border-emerald-500 outline-none bg-emerald-50 text-emerald-900 font-semibold cursor-pointer"
                                                                        onChange={(e) => {
                                                                            if (e.target.value) setPrashnaDetails({ ...prashnaDetails, question: e.target.value });
                                                                        }}
                                                                    >
                                                                        <option value="">-- Select Common FAQ --</option>
                                                                        <optgroup label="Career & Job">
                                                                            <option value="Will I receive a job offer from the company I interviewed with last week?">Will I receive a job offer?</option>
                                                                            <option value="Will I be promoted in the next 3 months?">Will I be promoted soon?</option>
                                                                            <option value="Should I start my own business at this time?">Should I start business now?</option>
                                                                        </optgroup>
                                                                        <optgroup label="Relationships">
                                                                            <option value="Will my current relationship lead to marriage?">Will relationship lead to marriage?</option>
                                                                            <option value="Will I get married within the next 6-12 months?">Will I marry in 6-12 months?</option>
                                                                        </optgroup>
                                                                        <optgroup label="Finance & Property">
                                                                            <option value="Will my pending business loan be approved within 30 days?">Will loan/deal close favorably?</option>
                                                                            <option value="Should I invest in the stock market this week?">Should I invest this week?</option>
                                                                        </optgroup>
                                                                        <optgroup label="Health & Travel">
                                                                            <option value="Will I recover from this illness within a specific timeframe?">Will I recover from illness soon?</option>
                                                                            <option value="Will my visa application be approved?">Will visa be approved?</option>
                                                                        </optgroup>
                                                                    </select>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="...or type custom question"
                                                                        className="w-full p-1.5 border border-slate-300 rounded text-xs focus:border-emerald-500 outline-none"
                                                                        value={prashnaDetails.question}
                                                                        onChange={(e) => setPrashnaDetails({ ...prashnaDetails, question: e.target.value })}
                                                                    />
                                                                </div>

                                                                <div className="flex gap-1.5 items-end">
                                                                    <div className="flex-1">
                                                                        <label className="block text-[9px] font-bold text-slate-500 mb-0.5 uppercase">Date</label>
                                                                        <input
                                                                            type="date"
                                                                            className="w-full p-1 border border-slate-300 rounded text-xs focus:border-emerald-500 outline-none"
                                                                            value={prashnaDetails.date}
                                                                            onChange={(e) => setPrashnaDetails({ ...prashnaDetails, date: e.target.value })}
                                                                        />
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <label className="block text-[9px] font-bold text-slate-500 mb-0.5 uppercase">Time</label>
                                                                        <input
                                                                            type="time"
                                                                            className="w-full p-1 border border-slate-300 rounded text-xs focus:border-emerald-500 outline-none"
                                                                            value={prashnaDetails.time}
                                                                            onChange={(e) => setPrashnaDetails({ ...prashnaDetails, time: e.target.value })}
                                                                        />
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const now = new Date();
                                                                            const offset = now.getTimezoneOffset();
                                                                            now.setMinutes(now.getMinutes() - offset);
                                                                            const localISOTime = now.toISOString().slice(0, 16);
                                                                            setPrashnaDetails({
                                                                                ...prashnaDetails,
                                                                                date: localISOTime.split('T')[0],
                                                                                time: localISOTime.split('T')[1]
                                                                            });
                                                                        }}
                                                                        className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold py-1 px-2 rounded text-xs transition-colors shrink-0 cursor-pointer"
                                                                    >
                                                                        Now
                                                                    </button>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    className="w-full mt-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg text-xs shadow transition-colors flex justify-center items-center gap-1.5 cursor-pointer"
                                                                    onClick={() => {
                                                                        generatePrashnaChart();
                                                                        setShowPrashnaFormInSlot(null);
                                                                    }}
                                                                >
                                                                    <span>Generate Prashna Chart</span> <span>✨</span>
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center justify-center w-full">
                                                                {isSouthIndian ? (
                                                                    <SouthIndianChart
                                                                        planets={cfg.planets}
                                                                        lagnaIndex={cfg.lagnaIndex}
                                                                        lagnaDegree={cfg.lagnaDegree}
                                                                        onSymbolClick={handleSymbolClick}
                                                                        chartType={cfg.chartType}
                                                                        viewMode={cfg.viewMode}
                                                                        avData={cfg.avData}
                                                                        onHouseContextMenu={handleHouseContextMenu}
                                                                        onPlanetContextMenu={handlePlanetContextMenu}
                                                                        customSize="w-[240px] h-[240px] sm:w-[260px] sm:h-[260px] md:w-[275px] md:h-[275px] xl:w-[290px] xl:h-[290px] 2xl:w-[325px] 2xl:h-[325px]"
                                                                        customTitle={cfg.badge}
                                                                    />
                                                                ) : (
                                                                    <NorthIndianChart
                                                                        planets={cfg.planets}
                                                                        lagnaIndex={cfg.lagnaIndex}
                                                                        lagnaDegree={cfg.lagnaDegree}
                                                                        onSymbolClick={handleSymbolClick}
                                                                        chartType={cfg.chartType}
                                                                        viewMode={cfg.viewMode}
                                                                        avData={cfg.avData}
                                                                        onHouseContextMenu={handleHouseContextMenu}
                                                                        onPlanetContextMenu={handlePlanetContextMenu}
                                                                        customSize="w-[240px] h-[240px] sm:w-[260px] sm:h-[260px] md:w-[275px] md:h-[275px] xl:w-[290px] xl:h-[290px] 2xl:w-[325px] 2xl:h-[325px]"
                                                                        customTitle={cfg.badge}
                                                                    />
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center gap-3 flex-1 min-h-[450px]">
                                        <div className="w-full flex items-center justify-between border-b pb-3">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-slate-500 uppercase">Viewing Chart:</span>
                                                <select
                                                    value={activeSingleChart}
                                                    onChange={(e) => setActiveSingleChart(e.target.value)}
                                                    className="text-xs font-bold text-slate-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer transition-colors shadow-2xs font-sans"
                                                >
                                                    <optgroup label="🌟 Primary Charts">
                                                        <option value="natal">Natal (D1) • Birth Chart</option>
                                                        <option value="transit">Transit (Gochar) • Realtime</option>
                                                        <option value="moon">Moon Chart • Chandra Kundali</option>
                                                        <option value="sav">SAV • Sarvashtakavarga</option>
                                                        <option value="prashna">Prashna • Horary Query</option>
                                                    </optgroup>
                                                    <optgroup label="🏠 Bhava Chalit">
                                                        <option value="bhav_vedic">Vedic Bhava Chalit • 15° Paddhati</option>
                                                        <option value="bhav_kp">KP Cuspal Bhava Chalit • Placidus</option>
                                                    </optgroup>
                                                    <optgroup label="🎯 Core Divisional Charts">
                                                        <option value="d9">D9 (Navamsha) • Spouse & Destiny</option>
                                                        <option value="d10">D10 (Dashamsha) • Career & Fame</option>
                                                        <option value="d7">D7 (Saptamsha) • Children & Progeny</option>
                                                        <option value="d6">D6 (Shashthamsha) • Health & Debts</option>
                                                    </optgroup>
                                                    <optgroup label="📜 Shodashvarga & Higher">
                                                        <option value="d2">D2 (Hora) • Wealth & Assets</option>
                                                        <option value="d3">D3 (Drekkana) • Siblings & Vitality</option>
                                                        <option value="d4">D4 (Chaturthamsha) • Home & Fortune</option>
                                                        <option value="d11">D11 (Rudramsha) • Gains & Recovery</option>
                                                        <option value="d12">D12 (Dwadashamsha) • Parents & Lineage</option>
                                                        <option value="d16">D16 (Shodashamsha) • Vehicles & Comfort</option>
                                                        <option value="d20">D20 (Vimshamsha) • Devotion & Worship</option>
                                                        <option value="d24">D24 (Chaturvimshamsha) • Intellect</option>
                                                        <option value="d27">D27 (Saptavimshamsha) • Core Strengths</option>
                                                        <option value="d30">D30 (Trimshamsha) • Arishta & Evils</option>
                                                        <option value="d60">D60 (Shashtiamsha) • Past Life Karma</option>
                                                    </optgroup>
                                                </select>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setLayoutMode('grid')}
                                                className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
                                            >
                                                <LayoutGrid size={13} /> Back to 4-Chart Grid
                                            </button>
                                        </div>

                                        <div className="py-2 flex items-center justify-center flex-1">
                                            {(() => {
                                                const singleCfg = getChartConfig(activeSingleChart);
                                                return isSouthIndian ? (
                                                    <SouthIndianChart
                                                        planets={singleCfg.planets}
                                                        lagnaIndex={singleCfg.lagnaIndex}
                                                        lagnaDegree={singleCfg.lagnaDegree}
                                                        onSymbolClick={handleSymbolClick}
                                                        chartType={singleCfg.chartType}
                                                        viewMode={singleCfg.viewMode}
                                                        avData={singleCfg.avData}
                                                        onHouseContextMenu={handleHouseContextMenu}
                                                        onPlanetContextMenu={handlePlanetContextMenu}
                                                        customSize="w-[310px] h-[310px] sm:w-[350px] sm:h-[350px] md:w-[390px] md:h-[390px] xl:w-[420px] xl:h-[420px]"
                                                        customTitle={singleCfg.badge}
                                                    />
                                                ) : (
                                                    <NorthIndianChart
                                                        planets={singleCfg.planets}
                                                        lagnaIndex={singleCfg.lagnaIndex}
                                                        lagnaDegree={singleCfg.lagnaDegree}
                                                        onSymbolClick={handleSymbolClick}
                                                        chartType={singleCfg.chartType}
                                                        viewMode={singleCfg.viewMode}
                                                        avData={singleCfg.avData}
                                                        onHouseContextMenu={handleHouseContextMenu}
                                                        onPlanetContextMenu={handlePlanetContextMenu}
                                                        customSize="w-[310px] h-[310px] sm:w-[350px] sm:h-[350px] md:w-[390px] md:h-[390px] xl:w-[420px] xl:h-[420px]"
                                                        customTitle={singleCfg.badge}
                                                    />
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}
                            </div>
                
                            {!isGuestMode && (
                <>
                            {/* 2. MID-TOP: Panchang & Functional Nature / Shadbala */}
                            {(panchang || natalPanchang || functionalNature || shadbalaScores) ? (
                            <div className="flex flex-col gap-4 col-span-1 md:col-span-2 lg:col-span-2 lg:col-start-5 lg:row-start-1 xl:col-span-1 xl:col-start-3 xl:row-start-1 h-full">
                                
                                {/* PANCHANG READOUT */}
                                {panchang || natalPanchang ? (
                                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 shadow-sm shrink-0 h-[220px] flex flex-col">
                                    <div className="text-xs uppercase tracking-widest text-amber-800 font-bold mb-3 flex items-center justify-between border-b border-amber-200 pb-2">
                                    <span className="flex items-center gap-1.5"><Star size={14} className="text-amber-600"/> Panchang</span>
                                    <div className="flex bg-amber-200/50 rounded-full p-0.5">
                                        <button type="button" onClick={() => setPanchangView('natal')} className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${panchangView === 'natal' ? 'bg-amber-500 text-white shadow-sm' : 'text-amber-800 hover:bg-amber-300'}`}>Natal</button>
                                        <button type="button" onClick={() => setPanchangView('transit')} className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${panchangView === 'transit' ? 'bg-amber-500 text-white shadow-sm' : 'text-amber-800 hover:bg-amber-300'}`}>Transit</button>
                                    </div>
                                    </div>
                                    {(() => {
                                    const act = panchangView === 'transit' ? panchang : natalPanchang;
                                    if (!act) return null;
                                    return (
                                        <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[11px] text-slate-800 font-serif cursor-pointer hover:bg-amber-100 p-2 -mx-2 rounded transition-colors" onClick={() => handleSymbolClick({ title: `${panchangView === 'natal' ? 'Natal' : 'Transit'} Panchang`, subtitle: `The 5 Limbs`, text: `Vara: ${act.vara}\nTithi: ${act.tithi}\nMonth: ${act.month}\nYear: ${act.year}\nNakshatra: ${act.nakshatra}\nYoga: ${act.yoga}\nKarana: ${act.karana}`, promptData: { type: 'panchang', panchangType: panchangView, data: act } })}>
                                        <div><span className="text-amber-600 font-sans font-bold block text-[9px] uppercase">Vara (Day)</span> {String(act.vara)}</div>
                                        <div><span className="text-amber-600 font-sans font-bold block text-[9px] uppercase">Tithi (Phase)</span> {String(act.tithi)}</div>
                                        <div><span className="text-amber-600 font-sans font-bold block text-[9px] uppercase">Lunar Month</span> {String(act.month)}</div>
                                        <div><span className="text-amber-600 font-sans font-bold block text-[9px] uppercase">Samvat Year</span> {String(act.year)}</div>
                                        <div className="col-span-2"><span className="text-amber-600 font-sans font-bold block text-[9px] uppercase">Nakshatra</span> {String(act.nakshatra)}</div>
                                        </div>
                                    );
                                    })()}
                                </div>
                                ) : null}
                
                                {/* FUNCTIONAL NATURE & SHADBALA TOGGLE */}
                                {functionalNature || shadbalaScores ? (
                                <div className="bg-white border-2 border-slate-300 rounded-2xl overflow-hidden shadow-sm w-full flex-1 flex flex-col min-h-0">
                                    <div className="bg-slate-100 text-slate-700 px-4 py-3 text-xs font-bold uppercase flex items-center justify-between border-b border-slate-200 shrink-0">
                                        <span className="flex items-center gap-2"><ShieldAlert size={14} className="text-slate-500"/> Dignity & Strength</span>
                                        <div className="flex bg-slate-200 rounded-full p-0.5">
                                            <button type="button" onClick={() => setFunctionalTab('roles')} className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${functionalTab === 'roles' ? 'bg-slate-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-300'}`}>Roles</button>
                                            <button type="button" onClick={() => setFunctionalTab('shadbala')} className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${functionalTab === 'shadbala' ? 'bg-slate-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-300'}`}>Shadbala</button>
                                        </div>
                                    </div>
                                    
                                    {functionalTab === 'roles' && functionalNature ? (
                                    <div className="p-4 bg-white grid grid-cols-1 gap-4 flex-1 content-start overflow-y-auto">
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Benefics</div>
                                            <div className="flex flex-wrap gap-2">{functionalNature.ben.length === 0 ? <span className="text-[11px] text-slate-400 italic">None</span> : functionalNature.ben.map(p => (<span key={`ben-${p}`} onClick={() => handleSymbolClick({ title: `${p} as Benefic`, subtitle: `Functional Role`, text: `${p} acts as a positive force for this Ascendant.`, promptData: { type: 'functional', planet: p, role: 'Benefic' }})} className="text-[11px] font-bold px-2 py-1 rounded bg-emerald-50 border border-emerald-200 cursor-pointer hover:bg-emerald-100 hover:shadow-sm transition-all">{String(p)}</span>))}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Malefics</div>
                                            <div className="flex flex-wrap gap-2">{functionalNature.mal.length === 0 ? <span className="text-[11px] text-slate-400 italic">None</span> : functionalNature.mal.map(p => (<span key={`mal-${p}`} onClick={() => handleSymbolClick({ title: `${p} as Malefic`, subtitle: `Functional Role`, text: `${p} acts as a challenging force for this Ascendant.`, promptData: { type: 'functional', planet: p, role: 'Malefic' }})} className="text-[11px] font-bold px-2 py-1 rounded bg-red-50 border border-red-200 cursor-pointer hover:bg-red-100 hover:shadow-sm transition-all">{String(p)}</span>))}</div>
                                        </div>
                                        {functionalNature.mixed?.length > 0 && (
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Mixed</div>
                                            <div className="flex flex-wrap gap-2">{functionalNature.mixed.map(p => (<span key={`mixed-${p}`} onClick={() => handleSymbolClick({ title: `${p} with Mixed Functional Role`, subtitle: `Functional Role`, text: `${p} has mixed functional lordship for this Ascendant.`, promptData: { type: 'functional', planet: p, role: 'Mixed' }})} className="text-[11px] font-bold px-2 py-1 rounded bg-amber-50 border border-amber-200 cursor-pointer hover:bg-amber-100 hover:shadow-sm transition-all">{String(p)}</span>))}</div>
                                        </div>
                                        )}
                                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 mt-auto shrink-0">
                                            <div>
                                                <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Maraka</div>
                                                <div className="flex flex-wrap gap-1.5">{functionalNature.mar.length === 0 ? <span className="text-[11px] text-slate-400 italic">None</span> : functionalNature.mar.map(p => (<span key={`mar-${p}`} onClick={() => handleSymbolClick({ title: `${p} as Maraka`, subtitle: `Functional Role`, text: `${p} acts as a death-inflicting or transforming force.`, promptData: { type: 'functional', planet: p, role: 'Maraka' }})} className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 border border-purple-200 cursor-pointer hover:bg-purple-100 hover:shadow-sm transition-all">{String(p)}</span>))}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Badhaka</div>
                                                <div className="flex flex-wrap gap-1.5">{functionalNature.bad.length === 0 ? <span className="text-[11px] text-slate-400 italic">None</span> : functionalNature.bad.map(p => (<span key={`bad-${p}`} onClick={() => handleSymbolClick({ title: `${p} as Badhaka`, subtitle: `Functional Role`, text: `${p} acts as an obstructing or delaying force.`, promptData: { type: 'functional', planet: p, role: 'Badhaka' }})} className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-50 border border-orange-200 cursor-pointer hover:bg-orange-100 hover:shadow-sm transition-all">{String(p)}</span>))}</div>
                                            </div>
                                        </div>
                                        <div className="mt-2 text-[9px] text-slate-400 font-bold flex items-center gap-1 shrink-0"><Cpu size={11}/> AI analysis available on click</div>
                                    </div>
                                    ) : null}
                
                                    {functionalTab === 'shadbala' && shadbalaScores ? (
                                    <div className="p-4 bg-white flex flex-col gap-2.5 flex-1 overflow-y-auto min-h-0">
                                        {AstroEngine.GRAHAS.filter(g => g !== 'Rahu' && g !== 'Ketu').map(p => {
                                            const score = shadbalaScores?.[p];
                                            if (!score) return null;
                                            return (
                                                <div key={p} onClick={() => handleSymbolClick({ title: `${p} Shadbala`, subtitle: `Planetary Strength`, text: `${p} has a mathematical Shadbala strength of ${score.percentage}%.`, promptData: { type: 'shadbala', planet: p, score: score.percentage }})} className="cursor-pointer hover:bg-slate-50 p-1.5 -mx-1.5 rounded transition-colors group">
                                                    <div className="flex justify-between items-center mb-1.5 text-[10px] font-bold">
                                                        <span className={AstroEngine.PLANET_TEXT_COLORS[p]}>{p}</span>
                                                        <span className="text-slate-500 group-hover:text-amber-600 transition-colors">{score.percentage}%</span>
                                                    </div>
                                                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200">
                                                        <div className="bg-slate-400 h-1.5 rounded-full" style={{ width: `${Math.min(score.percentage, 100)}%` }}></div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                        <div className="mt-auto pt-3 text-[9px] text-slate-400 font-bold flex items-center gap-1 shrink-0"><Cpu size={11}/> AI analysis available on click</div>
                                    </div>
                                    ) : null}
                
                                </div>
                                ) : null}
                            </div>
                            ) : null}
                
                            {/* 3. DASA TABLE & TIME CONTROL */}
                            <div className="col-span-1 md:col-span-1 lg:col-span-3 lg:col-start-1 lg:row-start-3 xl:col-span-1 xl:col-start-4 xl:row-start-1 flex flex-col gap-4 h-full">
                              
                              {/* DASA BOX (Restricted height to align with Panchang, scrollable inner content) */}
                              <div className="bg-white border-2 border-green-800 rounded-2xl overflow-hidden shadow-sm w-full h-[220px] flex flex-col">
                                <div className="bg-green-800 text-white px-4 py-3 text-xs font-bold uppercase flex items-center gap-2 shrink-0"><Sparkles size={14}/> Vimshottari Dasa</div>
                                
                                <div className="bg-slate-50 flex-1 overflow-y-auto p-3 custom-scrollbar">
                                  {upcomingDasas.filter(dasa => {
                                    // If no Date of Death exists, show all. Otherwise, hide dasas that start after DOD.
                                    if (!userData?.formData?.dod) return true;
                                    return new Date(dasa.dateStr) <= new Date(userData.formData.dod);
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
                  
                              {/* TIME CONTROL BOX */}
                              <div className="bg-[#fdfbf6] border border-amber-200 rounded-2xl shadow-sm p-4 shrink-0 transition-all">
                                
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
                  
                                <div className="flex flex-col gap-3">
                                  {/* CUSTOM RADIO */}
                                  <label className="flex items-center gap-3 text-sm font-bold text-slate-800 cursor-pointer">
                                    <input 
                                      type="radio" 
                                      name="timeMode" 
                                      checked={!isRealtime} 
                                      onChange={() => setIsRealtime(false)}
                                      className="w-4 h-4 cursor-pointer accent-slate-800" 
                                    />
                                    <span className={!isRealtime ? "text-slate-900" : "text-slate-600 font-medium"}>Custom</span>
                                  </label>
                                  
                                  {/* REALTIME RADIO */}
                                  <label className="flex items-center gap-3 text-sm font-bold text-slate-800 cursor-pointer">
                                    <input 
                                      type="radio" 
                                      name="timeMode" 
                                      checked={isRealtime} 
                                      onChange={() => {
                                        setIsRealtime(true);
                                        setTime(new Date()); 
                                      }}
                                      className="w-4 h-4 cursor-pointer accent-green-600" 
                                    />
                                    <div className="flex items-center gap-2">
                                      {isRealtime && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.6)]"></span>}
                                      <span className={isRealtime ? "text-slate-900" : "text-slate-600 font-medium"}>Realtime</span>
                                    </div>
                                  </label>
                  
                                  {/* EXPANDING TIME BUTTONS & EXACT CALENDAR PICKER */}
                                  {!isRealtime && (
                                    <div className="mt-2 pt-3 border-t border-slate-200/60 animate-in slide-in-from-top-2 fade-in duration-200">
                                      
                                      {/* NEW: EXACT DATE/TIME INPUT */}
                                      <div className="mb-2">
                                        <input 
                                          type="datetime-local" 
                                          value={new Date(time.getTime() - time.getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                                          onChange={(e) => {
                                            if (e.target.value) setTime(new Date(e.target.value));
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
                                  
                              {/* 4. DETECTED YOGAS (RIGHT SIDE COLUMN) */}
                              {detectedYogas.length > 0 ? (
                              <div className="col-span-1 md:col-span-2 lg:col-span-3 lg:col-start-4 lg:row-start-3 xl:col-span-1 xl:col-start-4 xl:row-start-2 h-full">
                                  <div className="bg-white border-2 border-indigo-200 rounded-2xl overflow-hidden shadow-sm w-full flex flex-col h-full min-h-0">
                                      <div className="bg-indigo-100 text-indigo-800 px-4 py-3 text-xs font-bold uppercase flex items-center justify-between border-b border-indigo-200 shrink-0">
                                          <span className="flex items-center gap-2"><Sparkles size={14}/> Classical Yogas</span>
                                          <span className="bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full text-[10px]">{detectedYogas.length} Found</span>
                                      </div>
                                      <div className="p-4 bg-white flex flex-col gap-3 flex-1 overflow-y-auto min-h-0 custom-scrollbar">
                                          {classifiedYogas.map((group, gIdx) => {
                                              // Map icon string to component
                                              let IconComponent = Sparkles;
                                              if (group.icon === 'Star') IconComponent = Star;
                                              if (group.icon === 'BarChart2') IconComponent = BarChart2;
                                              if (group.icon === 'ShieldAlert') IconComponent = ShieldAlert;
                                              if (group.icon === 'Compass') IconComponent = Compass;

                                              return (
                                                  <details key={gIdx} className={`border ${group.border} rounded-xl overflow-hidden shadow-sm group`} open={false}>
                                                      <summary className={`list-none cursor-pointer p-3 text-xs font-bold flex items-center justify-between ${group.bg} ${group.text} hover:opacity-90 transition-opacity outline-none`}>
                                                          <span className="flex items-center gap-2">
                                                              <IconComponent size={14} />
                                                              {group.title}
                                                          </span>
                                                          <span className="flex items-center gap-2">
                                                              <span className="bg-white/60 px-2 py-0.5 rounded-full text-[10px]">{group.yogas.length}</span>
                                                              <span className="text-[10px] transition-transform duration-200 group-open:rotate-90">▶</span>
                                                          </span>
                                                      </summary>
                                                      <div className="p-3 bg-white space-y-2.5 border-t border-slate-100">
                                                          {group.yogas.map((yoga, idx) => (
                                                              <div 
                                                                  key={idx} 
                                                                  onClick={() => handleSymbolClick({ 
                                                                      title: yoga.name, 
                                                                      subtitle: `Yoga Found`, 
                                                                      text: yoga.desc, 
                                                                      promptData: { type: 'yoga', yogaType: yoga.type, involvedPlanets: yoga.involved } 
                                                                  })} 
                                                                  className={`p-2.5 rounded-lg border ${yoga.bg} ${yoga.border} cursor-pointer hover:shadow-md transition-shadow`}
                                                              >
                                                                  <div className="flex justify-between items-center mb-1">
                                                                      <h4 className={`font-bold font-serif text-xs ${yoga.color}`}>{yoga.name}</h4>
                                                                      <span className={`text-[8px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-white border ${yoga.border} ${yoga.color}`}>{yoga.type}</span>
                                                                  </div>
                                                                  {(() => {
                                                                      const descParts = yoga.desc.split('\n\n⚖️ **Raman Strength Calibration**:');
                                                                      const mainDesc = descParts[0];
                                                                      const ramanCal = descParts[1];
                                                                      return (
                                                                          <>
                                                                              <p className="text-[11px] text-slate-600 leading-normal">{mainDesc}</p>
                                                                              {ramanCal && (
                                                                                  <details 
                                                                                      className="mt-2 border border-amber-200 rounded-lg bg-amber-50/30 overflow-hidden"
                                                                                      onClick={e => e.stopPropagation()}
                                                                                  >
                                                                                      <summary className="cursor-pointer p-1.5 px-2 bg-amber-100/40 hover:bg-amber-100/70 font-bold text-amber-900 flex items-center justify-between outline-none select-none text-[10.5px]">
                                                                                          <span className="flex items-center gap-1.5">⚖️ Raman Strength Calibration</span>
                                                                                          <span className="text-[8.5px] text-amber-700/80 font-normal">Click to expand</span>
                                                                                      </summary>
                                                                                      <div className="p-2.5 bg-white border-t border-amber-100">
                                                                                          {renderRamanLines(ramanCal)}
                                                                                      </div>
                                                                                  </details>
                                                                              )}
                                                                          </>
                                                                      );
                                                                  })()}
                                                                  <div className="mt-1.5 text-[8px] text-indigo-400 font-bold flex items-center gap-1"><Cpu size={10}/> AI analysis available on click</div>
                                                              </div>
                                                          ))}
                                                      </div>
                                                  </details>
                                              );
                                          })}
                                      </div>
                                  </div>
                              </div>
                              ) : null}
                  
                              {/* 5. AI PANEL & EXTRA TOOLS */}
                              <div className="col-span-1 md:col-span-2 lg:col-span-2 lg:col-start-5 lg:row-start-2 xl:col-span-1 xl:col-start-3 xl:row-start-2 h-full">
                                <div className="bg-white border-2 border-amber-300 rounded-2xl shadow-sm p-5 w-full flex flex-col h-full min-h-0">
                                    <div className="text-sm font-bold mb-4 text-amber-800 font-serif uppercase flex items-center gap-2 shrink-0"><MessageCircle size={16} /> Ask Parashari AI</div>
                                    <div className="flex gap-2 items-start mb-4 shrink-0">
                                        <textarea 
                                            rows={3}
                                            placeholder="Ask a question about your chart..." 
                                            className="flex-1 p-3 border border-slate-300 rounded-xl text-sm outline-none shadow-inner resize-y"
                                           value={qaInput}
                                           onChange={(e) => setQaInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleAskAI();
                                                }
                                            }}
                                        />
                                        <button 
                                            onClick={() => handleAskAI()} 
                                            disabled={qaLoading} 
                                            className="bg-amber-600 text-white p-3 rounded-xl shadow-sm hover:bg-amber-700 transition-colors mt-1"
                                        >
                                            <Search size={20} />
                                        </button>
                                    </div>
                                    {userData?.formData && (
                                        <div className="mb-3 shrink-0">
                                            <AiReadingToolbar
                                                text=""
                                                title="Ask Parashari AI History"
                                                profile={userData.formData}
                                                type="insight"
                                                compact={true}
                                            />
                                        </div>
                                    )}
                                    {qaLoading ? <div className="p-4 text-center text-amber-600 text-xs font-bold uppercase flex flex-col items-center gap-2 shrink-0"><Loader2 size={24} className="animate-spin"/> Consulting stars...</div> : null}
                                    {qaResult?.type === 'success' ? (
                                        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-4 rounded shadow-inner overflow-y-auto space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">AI Response</span>
                                                <button
                                                    onClick={() => setQaResult(null)}
                                                    className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                                                    title="Close AI response"
                                                    aria-label="Close AI response"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                            <p className="text-sm text-slate-800 font-serif italic whitespace-pre-wrap">{String(qaResult.text)}</p>
                                            <AiReadingToolbar
                                                text={String(qaResult.text)}
                                                title={`Ask AI: ${qaResult.topic || 'Jyotish Query'}`}
                                                profile={userData?.formData}
                                                type="insight"
                                                dasaContext={currentDasa?.mahadasha ? `${currentDasa.mahadasha} MD, ${currentDasa.antardasha} AD` : ''}
                                                compact={true}
                                            />
                                        </div>
                                    ) : null}
                                    
                                    {/* SUGGESTED FAQS DRAWER */}
                                    <div className="border border-amber-100 rounded-xl p-3 bg-amber-50/20 mb-4 overflow-y-auto max-h-[220px] shrink-0">
                                        <button 
                                            onClick={() => setFaqOpen(!faqOpen)}
                                            className="w-full text-left text-xs font-bold text-amber-800 flex justify-between items-center outline-none cursor-pointer"
                                        >
                                            <span className="flex items-center gap-1.5"><span>❓</span> Suggested Questions / FAQs</span>
                                            <span className="text-[10px]">{faqOpen ? '▲' : '▼'}</span>
                                        </button>
                                        
                                        {faqOpen && (
                                            <div className="mt-3 space-y-2">
                                                {ASTRO_FAQS.map((cat, cIdx) => {
                                                    const isCatExpanded = expandedFaqCat === cIdx;
                                                    return (
                                                        <div key={cIdx} className="border border-amber-100/50 rounded-lg overflow-hidden bg-white">
                                                            <button
                                                                onClick={() => setExpandedFaqCat(isCatExpanded ? null : cIdx)}
                                                                className="w-full text-left px-3 py-2 text-[11px] font-bold text-slate-700 bg-slate-50 hover:bg-amber-50 flex justify-between items-center outline-none cursor-pointer animate-fade-in"
                                                            >
                                                                <span className="flex items-center gap-1.5 text-left">
                                                                    <span>{cat.icon}</span> {cat.category}
                                                                </span>
                                                                <span className="text-[9px] text-slate-400">{isCatExpanded ? '▼' : '▶'}</span>
                                                            </button>
                                                            {isCatExpanded && (
                                                                <div className="p-2.5 bg-white space-y-2.5">
                                                                    {cat.subcategories.map((sub, sIdx) => (
                                                                        <div key={sIdx} className="space-y-1">
                                                                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tight border-b border-slate-100 pb-0.5">{sub.name}</div>
                                                                            <ul className="space-y-1.5 pl-1">
                                                                                {sub.questions.map((q, qIdx) => (
                                                                                    <li key={qIdx} className="text-left">
                                                                                        <button 
                                                                                            onClick={() => setQaInput(q)}
                                                                                            className="w-full text-left text-[11px] text-amber-700 hover:text-amber-950 font-medium hover:underline bg-transparent border-0 p-0 cursor-pointer transition-colors leading-tight"
                                                                                        >
                                                                                            • {q}
                                                                                        </button>
                                                                                    </li>
                                                                                ))}
                                                                            </ul>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* The mt-auto dynamically pushes these tools to the absolute bottom if stretched */}
                                    <div className="mt-auto border-t border-slate-200 pt-5 space-y-3 shrink-0">
                                        <button onClick={handleGenerateMantra} disabled={mantraLoading} className="w-full bg-purple-50 text-purple-800 border border-purple-200 py-3 rounded-xl hover:bg-purple-100 font-bold shadow-sm flex items-center justify-center gap-2 text-xs transition-colors">
                                        {mantraLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Daily Prediction & Upaya
                                        </button>
                                        {mantraResult?.type === 'success' && (
                                            <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded shadow-inner space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Daily Prediction</span>
                                                    <button
                                                        onClick={() => setMantraResult(null)}
                                                        className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                                                        title="Close daily prediction"
                                                        aria-label="Close daily prediction"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                                <p className="text-sm text-slate-800 font-serif italic whitespace-pre-wrap">{String(mantraResult.text)}</p>
                                                <AiReadingToolbar
                                                    text={String(mantraResult.text)}
                                                    title="Daily Prediction & Vedic Upaya"
                                                    profile={userData?.formData}
                                                    type="insight"
                                                    dasaContext={currentDasa?.mahadasha ? `${currentDasa.mahadasha} MD` : ''}
                                                    compact={true}
                                                />
                                            </div>
                                        )}
                                        
                                        <div className="flex gap-2">
                                        <input type="text" placeholder="Describe a dream to decode..." className="flex-1 p-3 border border-slate-300 rounded-xl text-xs outline-none shadow-inner" value={dreamInput} onChange={e => setDreamInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleDreamDecode()} />
                                        <button onClick={handleDreamDecode} disabled={dreamLoading} className="bg-purple-600 text-white p-3 rounded-xl shadow-sm hover:bg-purple-700 transition-colors shrink-0">{dreamLoading ? <Loader2 size={16} className="animate-spin"/> : <Moon size={16}/>}</button>
                                        </div>
                                        {dreamResult?.type === 'success' && (
                                            <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded shadow-inner space-y-2">
                                                <p className="text-sm text-slate-800 font-serif italic whitespace-pre-wrap">{String(dreamResult.text)}</p>
                                                <AiReadingToolbar
                                                    text={String(dreamResult.text)}
                                                    title="Vedic Dream Decode"
                                                    profile={userData?.formData}
                                                    type="insight"
                                                    compact={true}
                                                />
                                            </div>
                                        )}
                
                                        <button onClick={handleLuckyElements} disabled={luckyLoading} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 p-3 rounded-xl shadow-sm text-xs font-bold flex items-center justify-center gap-2 transition-colors">
                                        {luckyLoading ? <Loader2 size={16} className="animate-spin"/> : <Star size={16} className="text-amber-500"/>} Find Lucky Elements
                                        </button>
                                        {luckyResult?.type === 'success' && (
                                            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mt-3 rounded shadow-inner space-y-2">
                                                <p className="text-sm text-slate-800 font-serif italic whitespace-pre-wrap">{String(luckyResult.text)}</p>
                                                <AiReadingToolbar
                                                    text={String(luckyResult.text)}
                                                    title="Lucky Elements & Gemstone"
                                                    profile={userData?.formData}
                                                    type="insight"
                                                    dasaContext={currentDasa?.mahadasha ? `${currentDasa.mahadasha} MD` : ''}
                                                    compact={true}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                </>
    )}
                        </div>
                      </div>
                    </div>
        </>
      )}
      {/* FLOATING LAGNA ROTATION CONTEXT MENU */}
      {chartContextMenu.visible && (
        <div 
          className="fixed z-50 bg-white border border-amber-300 rounded-xl shadow-2xl p-1.5 w-64 text-xs font-sans text-slate-800 animate-in fade-in zoom-in-95 duration-100"
          style={{ 
            top: Math.min(chartContextMenu.y, window.innerHeight - 200), 
            left: Math.min(chartContextMenu.x, window.innerWidth - 270) 
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-2 border-b border-amber-100 bg-amber-50/80 rounded-t-lg font-bold text-amber-900 flex items-center justify-between">
            <span className="truncate">{chartContextMenu.planet ? `🪐 ${chartContextMenu.planet.planet}` : `🏠 House ${chartContextMenu.house}`}</span>
            <span className="text-[10px] bg-amber-200/80 text-amber-900 px-1.5 py-0.5 rounded font-mono shrink-0 ml-1">{safeStr(AstroEngine.SIDEREAL_RASIS[chartContextMenu.rasiIndex])}</span>
          </div>

          <div className="py-1 space-y-0.5">
            {chartContextMenu.planet && (
              <button
                onClick={() => {
                  setRotatedLagnaIndex(chartContextMenu.rasiIndex);
                  setChartContextMenu(prev => ({ ...prev, visible: false }));
                }}
                className="w-full text-left px-3 py-2 hover:bg-amber-100/70 rounded-lg font-semibold flex items-center gap-2 text-slate-700 hover:text-amber-950 transition-colors"
              >
                <span className="text-amber-600 text-sm">🪐</span>
                <div>
                  <span className="block font-bold">Set {chartContextMenu.planet.planet} as Lagna</span>
                  <span className="text-[10px] text-amber-700 font-medium block">({getVedicLagnaName(chartContextMenu.planet.planet)} • {safeStr(AstroEngine.SIDEREAL_RASIS[chartContextMenu.rasiIndex])})</span>
                </div>
              </button>
            )}

            <button
              onClick={() => {
                setRotatedLagnaIndex(chartContextMenu.rasiIndex);
                setChartContextMenu(prev => ({ ...prev, visible: false }));
              }}
              className="w-full text-left px-3 py-2 hover:bg-amber-100/70 rounded-lg font-semibold flex items-center gap-2 text-slate-700 hover:text-amber-950 transition-colors"
            >
              <span className="text-amber-600 text-sm">🏠</span>
              <div>
                <span className="block font-bold">Set House {chartContextMenu.house} as Lagna</span>
                <span className="text-[10px] text-amber-700 font-medium block">({safeStr(AstroEngine.SIDEREAL_RASIS[chartContextMenu.rasiIndex])})</span>
              </div>
            </button>

            {rotatedLagnaIndex !== null && (
              <button
                onClick={() => {
                  setRotatedLagnaIndex(null);
                  setChartContextMenu(prev => ({ ...prev, visible: false }));
                }}
                className="w-full text-left px-3 py-2 hover:bg-rose-50 rounded-lg font-semibold flex items-center gap-2 text-rose-700 hover:text-rose-900 transition-colors border-t border-slate-100 mt-1"
              >
                <span className="text-sm">↺</span>
                <span>Reset to Natal Lagna ({safeStr(AstroEngine.SIDEREAL_RASIS[lagnaIndex])})</span>
              </button>
            )}
          </div>
        </div>
      )}
      {activeModule === 'astrovastu' && (
        <AstroVastuHelpModal
          isOpen={showAstroVastuHelp}
          onClose={() => setShowAstroVastuHelp(false)}
        />
      )}

      <div className="fixed inset-x-0 bottom-0 z-[90] flex h-10 items-center justify-between border-t border-slate-300 bg-slate-50/95 px-3 text-xs text-slate-600 shadow-[0_-2px_8px_rgba(15,23,42,0.08)] backdrop-blur">
        <span className="hidden sm:block truncate">
          {navigationItems.find(item => item.id === activeModule)?.label || 'Vedic Astrology'}
        </span>
        <button
          type="button"
          onClick={openAppSearch}
          title="Search modules and functions (Ctrl+K)"
          className="ml-auto flex items-center gap-2 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 shadow-sm transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <Search size={14} />
          <span>Search modules &amp; functions</span>
          <kbd className="hidden rounded border border-slate-200 bg-slate-100 px-1 text-[10px] font-medium text-slate-500 sm:inline">Ctrl K</kbd>
        </button>
      </div>

      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/50 px-4 pt-[12vh] backdrop-blur-sm"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setIsSearchOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-search-title"
            className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4">
              <Search size={18} className="shrink-0 text-amber-600" />
              <input
                autoFocus
                type="search"
                value={searchQuery}
                onChange={event => {
                  setSearchQuery(event.target.value);
                  setSearchActiveIndex(0);
                }}
                onKeyDown={event => {
                  if (event.key === 'Escape') {
                    setIsSearchOpen(false);
                  } else if (event.key === 'ArrowDown' && searchResults.length > 0) {
                    event.preventDefault();
                    setSearchActiveIndex(index => (index + 1) % searchResults.length);
                  } else if (event.key === 'ArrowUp' && searchResults.length > 0) {
                    event.preventDefault();
                    setSearchActiveIndex(index => (index - 1 + searchResults.length) % searchResults.length);
                  } else if (event.key === 'Enter' && searchResults[searchActiveIndex]) {
                    handleSearchResultSelect(searchResults[searchActiveIndex]);
                  }
                }}
                placeholder="Search modules, charts, and functions..."
                aria-label="Search modules, charts, and functions"
                aria-controls="app-search-results"
                aria-activedescendant={searchResults[searchActiveIndex] ? `app-search-result-${searchActiveIndex}` : undefined}
                className="h-14 min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>
            <h2 id="app-search-title" className="sr-only">Search modules and functions</h2>
            <div id="app-search-results" role="listbox" aria-label="Search results" className="max-h-[55vh] overflow-y-auto p-2">
              {searchResults.length > 0 ? searchResults.map((result, index) => {
                const Icon = result.icon;
                return (
                  <button
                    key={`${result.category}-${result.id}`}
                    id={`app-search-result-${index}`}
                    type="button"
                    role="option"
                    aria-selected={searchActiveIndex === index}
                    onMouseEnter={() => setSearchActiveIndex(index)}
                    onClick={() => handleSearchResultSelect(result)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      searchActiveIndex === index ? 'bg-amber-50 text-amber-950' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-amber-700 shadow-sm ring-1 ring-slate-200">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{result.label}</span>
                      <span className="block truncate text-xs text-slate-500">{result.description}</span>
                    </span>
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-slate-400">{result.category}</span>
                  </button>
                );
              }) : (
                <p className="px-3 py-8 text-center text-sm text-slate-500">No matching modules or functions found.</p>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[10px] text-slate-500">
              <span>Use ↑ ↓ to navigate and Enter to open</span>
              <span>Esc to close</span>
            </div>
          </section>
        </div>
      )}
    </div>
    </div>
  );
} 
