import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Pill, Activity, Shield, Sparkles, AlertCircle, CheckCircle, 
  RefreshCw, Copy, Check, ChevronRight, Zap, Flame, HeartPulse, 
  HelpCircle, Info, Stethoscope, Droplets, Wind, Compass, Loader2, ArrowLeft,
  Calendar, MapPin, User, ChevronDown, CheckCircle2, Edit3, Save, BookmarkCheck, Clock
} from 'lucide-react';
import { getPositionsForProfile, AstroEngine } from '../utils/ephemerisEngine';
import SearchableDropdown from './SearchableDropdown';
import AiReadingToolbar from './AiReadingToolbar';
import { 
  SCHUESSLER_CELL_SALTS,
  ACUTE_QUESTIONNAIRE,
  CHRONIC_QUESTIONNAIRE,
  DETAILED_ACUTE_QUESTIONNAIRE,
  DETAILED_CHRONIC_QUESTIONNAIRE,
  analyzeAstroHomeopathyProfile,
  calculateLocalRepertory,
  formatConstitutionalSummary,
  generateAstroHomeopathyPrompt,
  fetchAstroHomeopathyAI
} from '../utils/AstroHomeopathyEngine';

const DETAILED_CHRONIC_IDS = ['chronic_sleep_dreams', 'chronic_fears', 'chronic_suppressions'];

function sanitizeConstitutionalData(answers = {}, customSymptoms = {}, additionalNotes = '', historyDepth = 'quick') {
  const cleanAnswers = {};
  Object.entries(answers || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      cleanAnswers[k] = String(v).trim();
    }
  });

  const cleanCustomSymptoms = {};
  Object.entries(customSymptoms || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      cleanCustomSymptoms[k] = String(v).trim();
    }
  });

  const cleanNotes = String(additionalNotes || '').trim();
  const hasAnyContent =
    Object.keys(cleanAnswers).length > 0 ||
    Object.keys(cleanCustomSymptoms).length > 0 ||
    cleanNotes.length > 0;

  if (!hasAnyContent) return null;

  const hasDetailedEntries = DETAILED_CHRONIC_IDS.some(
    id => Boolean(cleanAnswers[id] || cleanCustomSymptoms[id])
  );

  return {
    answers: cleanAnswers,
    customSymptoms: cleanCustomSymptoms,
    additionalNotes: cleanNotes,
    historyDepth: historyDepth === 'detailed' || hasDetailedEntries ? 'detailed' : 'quick'
  };
}

function getConstitutionalSignature(data) {
  if (!data) return '';
  return JSON.stringify({
    answers: data.answers || {},
    customSymptoms: data.customSymptoms || {},
    additionalNotes: data.additionalNotes || ''
  });
}

export default function AstroHomeopathyView({
  profile,
  savedProfiles = [],
  currentProfileName,
  onSelectProfile,
  onSaveProfile,
  geminiKey,
  astroLevel = 'expert',
  language = 'English',
  onBack
}) {
  const activeProfile = profile;

  // Selected illness mode: 'acute' | 'chronic'
  const [illnessMode, setIllnessMode] = useState('acute');
  const [historyDepth, setHistoryDepth] = useState('quick');

  // Questionnaire answers: { [questionId]: optionId }
  const [acuteAnswers, setAcuteAnswers] = useState({});
  const [chronicAnswers, setChronicAnswers] = useState({});

  // Manual / custom entered symptoms per question: { [questionId]: string }
  const [acuteCustomSymptoms, setAcuteCustomSymptoms] = useState({});
  const [chronicCustomSymptoms, setChronicCustomSymptoms] = useState({});

  // Additional free-form clinical symptoms & patient notes
  const [acuteAdditionalNotes, setAcuteAdditionalNotes] = useState('');
  const [chronicAdditionalNotes, setChronicAdditionalNotes] = useState('');

  // AI Generation state
  const [aiConsultation, setAiConsultation] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [copied, setCopied] = useState(false);

  // Constitutional persistence & acute baseline reuse state
  const [constitutionalSaveStatus, setConstitutionalSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [constitutionalUpdatedAt, setConstitutionalUpdatedAt] = useState(null);
  const [savedConstitutionalSig, setSavedConstitutionalSig] = useState('');
  const [includeConstitutionalInAcute, setIncludeConstitutionalInAcute] = useState(true);

  const profileKey = activeProfile
    ? (activeProfile.id || `${activeProfile.name || ''}_${activeProfile.dob || ''}`.trim())
    : '';

  const activeProfileRef = useRef(activeProfile);
  const lastProfileKeyRef = useRef(null);
  const lastHydratedSigRef = useRef('');
  const saveTimeoutRef = useRef(null);
  const pendingSaveRef = useRef(null);

  useEffect(() => {
    activeProfileRef.current = activeProfile;
  }, [activeProfile]);

  const readStoredConstitutional = (prof, pKey) => {
    if (prof?.homeopathyConstitutional === null) return null;
    if (prof?.homeopathyConstitutional && typeof prof.homeopathyConstitutional === 'object') {
      return prof.homeopathyConstitutional;
    }
    if (pKey) {
      try {
        const raw = localStorage.getItem(`astro_homeopathy_constitutional_${pKey}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch {
        // ignore localStorage read errors
      }
    }
    return null;
  };

  // Hydrate saved lifetime constitutional features on profile load/switch & reset acute session on switch
  useEffect(() => {
    if (!profileKey) return;
    const stored = readStoredConstitutional(activeProfile, profileKey);
    const incomingSig = getConstitutionalSignature(stored);

    if (profileKey !== lastProfileKeyRef.current) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
      if (pendingSaveRef.current) {
        const flushPending = pendingSaveRef.current;
        pendingSaveRef.current = null;
        flushPending();
      }
      lastProfileKeyRef.current = profileKey;
      lastHydratedSigRef.current = incomingSig;

      // Reset acute session when switching natives
      setAcuteAnswers({});
      setAcuteCustomSymptoms({});
      setAcuteAdditionalNotes('');
      setAiConsultation('');
      setAiError('');

      // Load saved lifetime constitutional features for this native
      setChronicAnswers(stored?.answers || {});
      setChronicCustomSymptoms(stored?.customSymptoms || {});
      setChronicAdditionalNotes(stored?.additionalNotes || '');
      setConstitutionalUpdatedAt(stored?.updatedAt || null);
      setSavedConstitutionalSig(incomingSig);
      setConstitutionalSaveStatus(stored && incomingSig ? 'saved' : 'idle');

      if (stored?.historyDepth === 'detailed') {
        setHistoryDepth('detailed');
      } else if (stored?.historyDepth === 'quick') {
        setHistoryDepth('quick');
      }
    } else if (!pendingSaveRef.current && incomingSig !== lastHydratedSigRef.current) {
      // Hydrate external cloud sync updates if user hasn't made conflicting local edits
      lastHydratedSigRef.current = incomingSig;
      setChronicAnswers(stored?.answers || {});
      setChronicCustomSymptoms(stored?.customSymptoms || {});
      setChronicAdditionalNotes(stored?.additionalNotes || '');
      setConstitutionalUpdatedAt(stored?.updatedAt || null);
      setSavedConstitutionalSig(incomingSig);
      setConstitutionalSaveStatus(stored && incomingSig ? 'saved' : 'idle');
    }
  }, [profileKey, activeProfile]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
      if (pendingSaveRef.current) {
        const flushPending = pendingSaveRef.current;
        pendingSaveRef.current = null;
        flushPending();
      }
    };
  }, []);

  // Re-calculate when profile or API toggle changes
  const [calcTrigger, setCalcTrigger] = useState(0);
  useEffect(() => {
    const handleUpdate = () => setCalcTrigger(prev => prev + 1);
    window.addEventListener('planetary_positions_updated', handleUpdate);
    window.addEventListener('api_toggle_changed', handleUpdate);
    return () => {
      window.removeEventListener('planetary_positions_updated', handleUpdate);
      window.removeEventListener('api_toggle_changed', handleUpdate);
    };
  }, []);

  // 1. Calculate positions for active profile
  const coreAstro = useMemo(() => {
    if (!activeProfile) return null;
    return getPositionsForProfile(activeProfile);
  }, [activeProfile, calcTrigger]);

  // Active Mahadasha from profile or Moon calculation
  const activeDasa = useMemo(() => {
    if (!coreAstro || !coreAstro.planets) return null;
    const moon = coreAstro.planets.find(p => p.planet === 'Moon');
    if (moon && activeProfile?.dob) {
      try {
        const dasas = AstroEngine.getVimshottariDasa(moon.fullDegree, activeProfile.dob);
        return dasas?.current || { mahadasha: 'Mars', antardasha: 'Jupiter' };
      } catch (e) {
        return { mahadasha: 'Mars', antardasha: 'Jupiter' };
      }
    }
    return null;
  }, [coreAstro, activeProfile?.dob]);

  // 2. Perform Astro-Homeopathy Profile Analysis
  const astroAnalysis = useMemo(() => {
    if (!coreAstro || !coreAstro.planets) return null;
    return analyzeAstroHomeopathyProfile(coreAstro.planets, coreAstro.lagnaIndex, activeDasa);
  }, [coreAstro, activeDasa]);

  // 3. Local Repertorization Matches (Real-time dynamic calculation)
  const currentAnswers = illnessMode === 'acute' ? acuteAnswers : chronicAnswers;
  const currentCustomSymptoms = illnessMode === 'acute' ? acuteCustomSymptoms : chronicCustomSymptoms;
  const currentAdditionalNotes = illnessMode === 'acute' ? acuteAdditionalNotes : chronicAdditionalNotes;

  const currentQuestionSet = illnessMode === 'acute'
    ? (historyDepth === 'detailed' ? DETAILED_ACUTE_QUESTIONNAIRE : ACUTE_QUESTIONNAIRE)
    : (historyDepth === 'detailed' ? DETAILED_CHRONIC_QUESTIONNAIRE : CHRONIC_QUESTIONNAIRE);

  const localRepertory = useMemo(() => {
    return calculateLocalRepertory(
      illnessMode, 
      currentAnswers, 
      astroAnalysis, 
      historyDepth, 
      currentCustomSymptoms, 
      currentAdditionalNotes
    );
  }, [illnessMode, currentAnswers, astroAnalysis, historyDepth, currentCustomSymptoms, currentAdditionalNotes]);

  const answeredCount = useMemo(() => {
    return currentQuestionSet.filter(question => {
      const hasOption = !!currentAnswers[question.id];
      const hasCustom = !!(currentCustomSymptoms[question.id] && currentCustomSymptoms[question.id].trim());
      return hasOption || hasCustom;
    }).length;
  }, [currentAnswers, currentCustomSymptoms, currentQuestionSet]);

  const totalQuestions = currentQuestionSet.length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  // Current normalized constitutional payload (derived from chronic state)
  const currentConstitutionalData = useMemo(() => {
    return sanitizeConstitutionalData(
      chronicAnswers,
      chronicCustomSymptoms,
      chronicAdditionalNotes,
      historyDepth
    );
  }, [chronicAnswers, chronicCustomSymptoms, chronicAdditionalNotes, historyDepth]);

  const savedConstitutionalSummary = useMemo(() => {
    return formatConstitutionalSummary(currentConstitutionalData);
  }, [currentConstitutionalData]);

  const hasUnsavedConstitutionalChanges = useMemo(() => {
    const currentSig = getConstitutionalSignature(currentConstitutionalData);
    return currentSig !== savedConstitutionalSig;
  }, [currentConstitutionalData, savedConstitutionalSig]);

  // Persist constitutional features to localStorage + profile (local & Firebase cloud)
  const persistConstitutionalProfile = async (
    nextAnswers,
    nextCustom,
    nextNotes,
    nextDepth,
    { immediate = false } = {}
  ) => {
    if (!profileKey) return;
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    pendingSaveRef.current = null;

    const targetProfile = activeProfileRef.current;
    const targetProfileKey = profileKey;
    const sanitized = sanitizeConstitutionalData(nextAnswers, nextCustom, nextNotes, nextDepth);
    const payload = sanitized
      ? { ...sanitized, updatedAt: new Date().toISOString() }
      : null;

    // 1. Instant localStorage mirror for this profile
    try {
      const storageKey = `astro_homeopathy_constitutional_${targetProfileKey}`;
      if (payload) {
        localStorage.setItem(storageKey, JSON.stringify(payload));
      } else {
        localStorage.removeItem(storageKey);
      }
    } catch (e) {
      console.error('AstroHomeopathy: localStorage save error:', e);
    }

    const executeProfileSave = async () => {
      pendingSaveRef.current = null;
      if (!targetProfile) return;
      const isStillSameProfile = lastProfileKeyRef.current === targetProfileKey;
      const savedSig = getConstitutionalSignature(payload);
      if (isStillSameProfile) {
        lastHydratedSigRef.current = savedSig;
      }

      if (typeof onSaveProfile === 'function') {
        if (isStillSameProfile) setConstitutionalSaveStatus('saving');
        try {
          await onSaveProfile({
            ...targetProfile,
            homeopathyConstitutional: payload
          });
          if (lastProfileKeyRef.current === targetProfileKey) {
            setConstitutionalUpdatedAt(payload?.updatedAt || null);
            setSavedConstitutionalSig(savedSig);
            setConstitutionalSaveStatus(payload ? 'saved' : 'idle');
          }
        } catch (err) {
          console.error('AstroHomeopathy: failed to save constitutional profile:', err);
          if (lastProfileKeyRef.current === targetProfileKey) {
            setConstitutionalSaveStatus('error');
          }
        }
      } else if (isStillSameProfile) {
        setConstitutionalUpdatedAt(payload?.updatedAt || null);
        setSavedConstitutionalSig(savedSig);
        setConstitutionalSaveStatus(payload ? 'saved' : 'idle');
      }
    };

    if (immediate) {
      await executeProfileSave();
    } else {
      setConstitutionalSaveStatus('saving');
      pendingSaveRef.current = executeProfileSave;
      saveTimeoutRef.current = setTimeout(() => {
        saveTimeoutRef.current = null;
        executeProfileSave();
      }, 700);
    }
  };

  // Handle option select with toggle support
  const handleSelectOption = (questionId, optionId) => {
    if (illnessMode === 'acute') {
      setAcuteAnswers(prev => {
        const next = { ...prev };
        if (next[questionId] === optionId) {
          delete next[questionId];
        } else {
          next[questionId] = optionId;
        }
        return next;
      });
    } else {
      const next = { ...chronicAnswers };
      if (next[questionId] === optionId) {
        delete next[questionId];
      } else {
        next[questionId] = optionId;
      }
      setChronicAnswers(next);
      persistConstitutionalProfile(next, chronicCustomSymptoms, chronicAdditionalNotes, historyDepth);
    }
  };

  // Handle manual/custom symptom entry per question
  const handleCustomSymptomChange = (questionId, value) => {
    if (illnessMode === 'acute') {
      setAcuteCustomSymptoms(prev => ({ ...prev, [questionId]: value }));
    } else {
      const next = { ...chronicCustomSymptoms, [questionId]: value };
      setChronicCustomSymptoms(next);
      persistConstitutionalProfile(chronicAnswers, next, chronicAdditionalNotes, historyDepth);
    }
  };

  // Handle overarching additional notes
  const handleAdditionalNotesChange = (value) => {
    if (illnessMode === 'acute') {
      setAcuteAdditionalNotes(value);
    } else {
      setChronicAdditionalNotes(value);
      persistConstitutionalProfile(chronicAnswers, chronicCustomSymptoms, value, historyDepth);
    }
  };

  // Explicit manual save button handler
  const handleManualSaveConstitutional = async () => {
    await persistConstitutionalProfile(
      chronicAnswers,
      chronicCustomSymptoms,
      chronicAdditionalNotes,
      historyDepth,
      { immediate: true }
    );
  };

  // Reset questionnaire
  const handleResetQuestionnaire = async () => {
    if (illnessMode === 'acute') {
      setAcuteAnswers({});
      setAcuteCustomSymptoms({});
      setAcuteAdditionalNotes('');
    } else {
      if (currentConstitutionalData) {
        const confirmed = window.confirm(
          'Clear saved lifetime constitutional features for this profile? This will remove them from future consultations.'
        );
        if (!confirmed) return;
      }
      setChronicAnswers({});
      setChronicCustomSymptoms({});
      setChronicAdditionalNotes('');
      await persistConstitutionalProfile({}, {}, '', historyDepth, { immediate: true });
    }
    setAiConsultation('');
    setAiError('');
  };

  // Trigger AI Consultation
  const handleGenerateAI = async () => {
    const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey) {
      setAiError("Gemini API Key is required to synthesize the AI Homeopathic Simillimum. Please add your key in the Settings panel.");
      return;
    }

    setIsAiLoading(true);
    setAiError('');
    setAiConsultation('');

    try {
      const constitutionalForPrompt =
        illnessMode === 'acute' && includeConstitutionalInAcute ? currentConstitutionalData : null;
      const prompt = generateAstroHomeopathyPrompt(
        illnessMode, 
        currentAnswers, 
        astroAnalysis, 
        activeProfile?.name || "Patient", 
        historyDepth,
        currentCustomSymptoms,
        currentAdditionalNotes,
        constitutionalForPrompt
      );
      const result = await fetchAstroHomeopathyAI(prompt, activeKey, language);

      if (result.error) {
        setAiError(result.error);
      } else {
        setAiConsultation(result.text || '');
      }
    } catch (err) {
      setAiError(err.message || "An error occurred while generating the consultation.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Copy to clipboard
  const handleCopy = () => {
    if (!aiConsultation) return;
    navigator.clipboard.writeText(aiConsultation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!activeProfile || !astroAnalysis) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-900 bg-slate-50 rounded-3xl p-6 border border-slate-200">
        <Loader2 className="animate-spin text-amber-500 mb-2" size={32} />
        <span className="font-serif font-bold text-sm">Evaluating biological & homeopathic chart signatures...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-3 md:p-6 bg-gradient-to-b from-[#f8f9fa] to-[#ececd6] text-slate-900">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ================================================================== */}
        {/* 🌟 TOP HEADER & PROFILE NAVIGATION BAR */}
        {/* ================================================================== */}
        <div className="bg-white/90 backdrop-blur-md border border-amber-200/80 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
              <Pill size={26} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold font-serif text-slate-900 leading-none">
                  Astro-Homeopathy & Repertory Studio
                </h1>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Simillimum AI
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Classical Homeopathy • Schuessler's 12 Cell Salts • Parashari Medical Astrological Diagnosis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            {/* Profile Selector */}
            {savedProfiles && savedProfiles.length > 0 && onSelectProfile && (
              <div className="w-48 sm:w-56">
                <SearchableDropdown
                  options={savedProfiles}
                  value={activeProfile.id}
                  onChange={(id) => {
                    const found = savedProfiles.find(p => p.id === id);
                    if (found) onSelectProfile(found);
                  }}
                  placeholder="Select Native..."
                  buttonClassName="w-full bg-slate-50 border border-slate-300 text-slate-800 py-1.5 px-2.5 rounded-xl text-xs font-semibold shadow-sm flex items-center justify-between truncate hover:border-amber-400"
                  groupByCategory={true}
                />
              </div>
            )}

            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200 shrink-0"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
          </div>
        </div>

        {/* ================================================================== */}
        {/* ⚠️ CLINICAL & HOLISTIC DISCLAIMER */}
        {/* ================================================================== */}
        <div className="bg-amber-50/90 border border-amber-300 rounded-xl px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-900 leading-relaxed shadow-sm">
          <AlertCircle size={17} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold text-amber-950">Astro-Homeopathic Guidance Notice:</strong> This module harmonizes Classical Homeopathic repertorization (Samuel Hahnemann's Organon) with Parashari Jyotish disease indicators. It is an adjunctive holistic intelligence tool. In case of acute medical emergencies, chest pain, acute breathlessness, or traumatic bleeding, immediately seek emergency clinical medical facilities.
          </div>
        </div>

        {/* ================================================================== */}
        {/* 🔬 STEP 1: ASTROLOGICAL ILLNESS DIVISION DASHBOARD */}
        {/* ================================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-md">
                Phase 1: Astrological Diagnostics
              </span>
              <h2 className="text-sm font-bold text-slate-800">
                Biological Division: Acute (6th House) vs Chronic (8th & 12th Houses)
              </h2>
            </div>
            <div className="text-[11px] font-semibold text-slate-500">
              Lagna: <strong className="text-slate-800">{astroAnalysis.lagnaRasi}</strong> ({astroAnalysis.lagnaLord}) • Moon: <strong className="text-slate-800">{astroAnalysis.moonRasi}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Acute Illness Meter */}
            <div className="bg-white p-4 rounded-2xl border border-red-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-100/60 rounded-full blur-2xl pointer-events-none"></div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-red-700 uppercase tracking-wide flex items-center gap-1.5">
                    <Flame size={14} className="text-red-500" /> Acute Disease (6th House)
                  </span>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                    {astroAnalysis.acuteScore}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 mb-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full transition-all duration-700" 
                    style={{ width: `${astroAnalysis.acuteScore}%` }}
                  ></div>
                </div>
                <div className="text-[11px] space-y-1 text-slate-600">
                  <div><strong>6th Sign:</strong> {astroAnalysis.house6SignName} (Lord: {astroAnalysis.lordOf6th})</div>
                  <div><strong>Planets in 6th:</strong> {astroAnalysis.planetsIn6th.length > 0 ? astroAnalysis.planetsIn6th.join(', ') : 'None (Stable)'}</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                {astroAnalysis.acuteFactors[0] || 'Standard inflammatory resistance balance'}
              </div>
            </div>

            {/* Card 2: Chronic & Latent Illness Meter */}
            <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-100/60 rounded-full blur-2xl pointer-events-none"></div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wide flex items-center gap-1.5">
                    <Shield size={14} className="text-indigo-500" /> Chronic Karma (8th & 12th)
                  </span>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                    {astroAnalysis.chronicScore}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 mb-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-400 to-indigo-600 h-2 rounded-full transition-all duration-700" 
                    style={{ width: `${astroAnalysis.chronicScore}%` }}
                  ></div>
                </div>
                <div className="text-[11px] space-y-1 text-slate-600">
                  <div><strong>8th Sign:</strong> {astroAnalysis.house8SignName} (Lord: {astroAnalysis.lordOf8th})</div>
                  <div><strong>12th Sign:</strong> {astroAnalysis.house12SignName} (Lord: {astroAnalysis.lordOf12th})</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                {astroAnalysis.chronicFactors[0] || 'Constitutional terrain requires periodic clearing'}
              </div>
            </div>

            {/* Card 3: Miasmatic Predisposition */}
            <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Activity size={14} className="text-amber-600" /> Miasmatic Roots
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 uppercase">
                    {astroAnalysis.dominantMiasm}
                  </span>
                </div>
                <div className="space-y-1.5 text-[10.5px]">
                  <div>
                    <div className="flex justify-between text-slate-600">
                      <span>Psora (Functional/Itch):</span>
                      <strong>{astroAnalysis.miasms.psora}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-1.5" style={{ width: `${astroAnalysis.miasms.psora}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600">
                      <span>Sycosis (Overgrowth/Catarrh):</span>
                      <strong>{astroAnalysis.miasms.sycosis}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-1.5" style={{ width: `${astroAnalysis.miasms.sycosis}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600">
                      <span>Syphilis (Destructive):</span>
                      <strong>{astroAnalysis.miasms.syphilis}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-1.5" style={{ width: `${astroAnalysis.miasms.syphilis}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600">
                      <span>Tubercular (Chest/Changes):</span>
                      <strong>{astroAnalysis.miasms.tubercular}%</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-sky-500 h-1.5" style={{ width: `${astroAnalysis.miasms.tubercular}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: Schuessler 12 Cell Salts */}
            <div className="bg-white p-4 rounded-2xl border border-teal-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-teal-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Droplets size={14} className="text-teal-600" /> Schuessler Cell Salt
                  </span>
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-teal-100 text-teal-900">
                    6X Potency
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  {astroAnalysis.primarySalt.salt}
                </div>
                <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">
                  {astroAnalysis.primarySalt.system}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-teal-700 font-medium">
                Secondary Salt (Moon): {astroAnalysis.secondarySalt.salt.split('(')[0]}
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* 🔀 STEP 2: CHOOSE CONSULTATION MODE (ACUTE VS CHRONIC) */}
        {/* ================================================================== */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700 bg-teal-100 px-2.5 py-0.5 rounded-md">
              Phase 2: Consultation Pathway
            </span>
            <h2 className="text-sm font-bold text-slate-800">
              Select Current Target of Consultation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mode A: Acute Illness */}
            <button
              onClick={() => {
                setIllnessMode('acute');
                setAiConsultation('');
                setAiError('');
              }}
              className={`p-5 rounded-2xl text-left transition-all border-2 flex items-start gap-4 ${
                illnessMode === 'acute'
                  ? 'bg-gradient-to-br from-red-50 via-white to-orange-50 border-red-500 shadow-md shadow-red-500/10'
                  : 'bg-white border-slate-200 hover:border-red-300 hover:bg-slate-50/60'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                illnessMode === 'acute' ? 'bg-red-500 text-white shadow-md' : 'bg-red-100 text-red-600'
              }`}>
                <Flame size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold font-serif text-base text-slate-900">
                    Acute Illness Consultation (तीव्र रोग)
                  </h3>
                  {illnessMode === 'acute' && (
                    <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                      <CheckCircle2 size={16} /> Active Path
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  For sudden-onset complaints: rapid fevers, throat/colds, acute stomach colic, sharp headaches, injuries, sprains, or sudden panic. Focuses on the 6th House and rapid simillimums (Aconite, Belladonna, Ferrum Phos, Bryonia, Arnica, Nux Vomica).
                </p>
                <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-red-800 bg-red-100/70 px-2.5 py-1 rounded-lg w-fit">
                  <span>Fast-Acting Dynamic Relief</span> • <span>{historyDepth === 'detailed' ? 9 : 6} Targeted Rubrics</span>
                </div>
              </div>
            </button>

            {/* Mode B: Chronic & Constitutional */}
            <button
              onClick={() => {
                setIllnessMode('chronic');
                setAiConsultation('');
                setAiError('');
              }}
              className={`p-5 rounded-2xl text-left transition-all border-2 flex items-start gap-4 ${
                illnessMode === 'chronic'
                  ? 'bg-gradient-to-br from-indigo-50 via-white to-blue-50 border-indigo-500 shadow-md shadow-indigo-500/10'
                  : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                illnessMode === 'chronic' ? 'bg-indigo-600 text-white shadow-md' : 'bg-indigo-100 text-indigo-600'
              }`}>
                <HeartPulse size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold font-serif text-base text-slate-900">
                    Chronic & Constitutional Consultation (दीर्घ रोग)
                  </h3>
                  {illnessMode === 'chronic' && (
                    <span className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                      <CheckCircle2 size={16} /> Active Path
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  For recurring conditions: IBS/acidity, chronic allergies, joint arthritis, eczema, thyroid, migraines, or mental fatigue. Explores thermal reactivity, food cravings, mental disposition, and deep miasmatic clearing (Calc Carb, Lycopodium, Nat Mur, Pulsatilla, Sepia, Silicea, Sulphur).
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-indigo-900 bg-indigo-100/70 px-2.5 py-1 rounded-lg w-fit">
                    <span>Deep Constitutional Grounding</span> • <span>{historyDepth === 'detailed' ? 9 : 6} Repertory Rubrics</span>
                  </div>
                  {savedConstitutionalSummary.length > 0 && (
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-300/70 px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <BookmarkCheck size={13} className="text-emerald-700" />
                      Saved Lifetime Profile ({savedConstitutionalSummary.length})
                    </span>
                  )}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* ================================================================== */}
        {/* 📝 STEP 3: REPERTORY QUESTIONNAIRE */}
        {/* ================================================================== */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                  Phase 3: Repertory Rubrics
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  {illnessMode === 'acute' ? 'Acute Case Taking Questions' : 'Chronic & Constitutional Questionnaire'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Answer the rubrics below to align your clinical totality with astrological signatures.
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex p-1 bg-slate-100 rounded-lg" role="group" aria-label="Case history detail">
                <button
                  type="button"
                  onClick={() => {
                    setHistoryDepth('quick');
                    setAiConsultation('');
                    setAiError('');
                    if (illnessMode === 'chronic' && currentConstitutionalData) {
                      persistConstitutionalProfile(chronicAnswers, chronicCustomSymptoms, chronicAdditionalNotes, 'quick');
                    }
                  }}
                  aria-pressed={historyDepth === 'quick'}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    historyDepth === 'quick' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Quick Scan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHistoryDepth('detailed');
                    setAiConsultation('');
                    setAiError('');
                    if (illnessMode === 'chronic' && currentConstitutionalData) {
                      persistConstitutionalProfile(chronicAnswers, chronicCustomSymptoms, chronicAdditionalNotes, 'detailed');
                    }
                  }}
                  aria-pressed={historyDepth === 'detailed'}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    historyDepth === 'detailed' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Detailed Case
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-800">
                    {answeredCount} of {totalQuestions} Answered ({progressPercent}%)
                  </div>
                  <div className="w-32 bg-slate-100 h-2 rounded-full mt-1 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                </div>

                {(answeredCount > 0 || Boolean(currentAdditionalNotes.trim())) && (
                  <button
                    onClick={handleResetQuestionnaire}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title={illnessMode === 'chronic' ? 'Clear Saved Constitutional Features' : 'Reset Questionnaire'}
                  >
                    <RefreshCw size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Lifetime Constitutional Persistence Banner (Chronic Mode) */}
          {illnessMode === 'chronic' && (
            <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0 mt-0.5">
                  <BookmarkCheck size={16} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-indigo-950">
                      Lifetime Constitutional Profile ({activeProfile.name})
                    </span>
                    {constitutionalSaveStatus === 'saving' && (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Loader2 size={10} className="animate-spin" /> Saving to Profile...
                      </span>
                    )}
                    {constitutionalSaveStatus === 'saved' && !hasUnsavedConstitutionalChanges && (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle size={10} /> Saved & Synced
                        {constitutionalUpdatedAt ? ` • ${new Date(constitutionalUpdatedAt).toLocaleDateString()}` : ''}
                      </span>
                    )}
                    {constitutionalSaveStatus === 'error' && (
                      <span className="text-[10px] font-bold text-red-800 bg-red-100 px-2 py-0.5 rounded-full">
                        Saved Locally (Cloud Sync Pending)
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-indigo-800/80 mt-0.5 leading-snug">
                    Constitutional traits rarely change with age. Any answers or notes you enter here are automatically saved to <strong>{activeProfile.name}</strong>'s profile for future Chronic &amp; Acute consultations.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleManualSaveConstitutional}
                disabled={constitutionalSaveStatus === 'saving' || !currentConstitutionalData}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all border ${
                  currentConstitutionalData && constitutionalSaveStatus !== 'saving'
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700 shadow-sm cursor-pointer'
                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                }`}
              >
                {constitutionalSaveStatus === 'saving' ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                <span>{hasUnsavedConstitutionalChanges ? 'Save Constitutional Profile' : 'Saved to Profile'}</span>
              </button>
            </div>
          )}

          {/* Saved Constitutional Baseline Summary (Acute Mode) */}
          {illnessMode === 'acute' && savedConstitutionalSummary.length > 0 && (
            <div className="bg-gradient-to-r from-indigo-50/80 via-slate-50 to-teal-50/70 border border-indigo-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookmarkCheck size={16} className="text-indigo-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-900">
                    Saved Lifetime Constitutional Baseline ({savedConstitutionalSummary.length} trait{savedConstitutionalSummary.length !== 1 ? 's' : ''})
                  </span>
                  {constitutionalUpdatedAt && (
                    <span className="text-[10px] text-slate-500 hidden md:inline-flex items-center gap-1">
                      <Clock size={10} /> Saved {new Date(constitutionalUpdatedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-900 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeConstitutionalInAcute}
                      onChange={(e) => setIncludeConstitutionalInAcute(e.target.checked)}
                      className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Include in Acute AI Consultation</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIllnessMode('chronic');
                      setAiConsultation('');
                      setAiError('');
                    }}
                    className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer shrink-0"
                  >
                    Edit Constitution
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {savedConstitutionalSummary.map(item => (
                  <span
                    key={item.id}
                    className="text-[10.5px] bg-white border border-indigo-200/80 text-slate-700 px-2.5 py-1 rounded-lg shadow-2xs"
                    title={item.customText || item.optionSub || ''}
                  >
                    <strong className="text-indigo-900">{item.title.replace(/^\d+\.\s*/, '')}:</strong>{' '}
                    {item.optionLabel ? item.optionLabel.split('(')[0].trim() : ''}
                    {item.optionLabel && item.customText ? ' • ' : ''}
                    {item.customText ? `"${item.customText.length > 45 ? `${item.customText.slice(0, 45)}...` : item.customText}"` : ''}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Questions Grid */}
          <div className="space-y-6">
            {currentQuestionSet.map((q, idx) => {
              const selectedOptionId = currentAnswers[q.id];
              const hasCustomSymptom = !!(currentCustomSymptoms[q.id] && currentCustomSymptoms[q.id].trim());

              return (
                <div key={q.id} className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {q.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {q.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {selectedOptionId && !hasCustomSymptom && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check size={12} /> Option Selected
                        </span>
                      )}
                      {!selectedOptionId && hasCustomSymptom && (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Edit3 size={11} /> Manual Symptom
                        </span>
                      )}
                      {selectedOptionId && hasCustomSymptom && (
                        <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 size={11} /> Option + Manual Nuance
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {q.options.map(opt => {
                      const isSelected = selectedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleSelectOption(q.id, opt.id)}
                          className={`p-3 rounded-xl text-left transition-all border text-xs flex flex-col justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-amber-50 border-amber-500 text-amber-950 font-semibold shadow-sm ring-1 ring-amber-500/30'
                              : 'bg-white border-slate-200 hover:border-amber-300 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div>
                            <div className="font-bold flex items-center justify-between">
                              <span>{opt.label}</span>
                              {isSelected && <CheckCircle size={14} className="text-amber-600 shrink-0" />}
                            </div>
                            <p className={`text-[11px] mt-1 font-normal leading-relaxed ${isSelected ? 'text-amber-900' : 'text-slate-500'}`}>
                              {opt.sub}
                            </p>
                          </div>
                          {opt.remedies && (
                            <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center gap-1 text-[9.5px] text-slate-400 font-mono">
                              <span className="font-semibold text-slate-500">Key Rubrics:</span> {opt.remedies.slice(0, 3).join(', ')}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Blank field for entering exact manual symptom */}
                  <div className="pt-2.5 border-t border-slate-200/80">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                        <span>Exact symptom / custom nuance for {q.title.split('.')[0] || 'this rubric'}:</span>
                        <span className="text-[10px] font-normal text-slate-500 italic hidden sm:inline">
                          (Enter manually if not in options above or to specify exact details)
                        </span>
                      </label>
                      {hasCustomSymptom && (
                        <span className="text-[9.5px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded flex items-center gap-1 self-start sm:self-auto">
                          <Edit3 size={10} /> Manual Entry Saved
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={currentCustomSymptoms[q.id] || ''}
                        onChange={(e) => handleCustomSymptomChange(q.id, e.target.value)}
                        placeholder={`e.g. Type exact symptom, location, sensation, or modality for ${q.title.toLowerCase()}...`}
                        className="w-full bg-white border border-slate-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all shadow-2xs pr-8"
                      />
                      {currentCustomSymptoms[q.id] && (
                        <button
                          type="button"
                          onClick={() => handleCustomSymptomChange(q.id, '')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs px-1 cursor-pointer"
                          title="Clear field"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Overarching Blank Field for Detailed or Specific Symptoms */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-amber-50/80 border border-amber-300/80 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                  <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                    Additional Free-Form Symptom & Clinical History Field
                  </h4>
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300/60">
                    {illnessMode === 'acute' ? 'Acute Specifics' : 'Chronic & Constitutional Specifics'}
                  </span>
                </div>
                {currentAdditionalNotes && (
                  <button
                    type="button"
                    onClick={() => handleAdditionalNotesChange('')}
                    className="text-[11px] text-amber-800 hover:text-red-600 font-bold cursor-pointer"
                  >
                    Clear Notes
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Enter any other specific symptoms, unusual modalities, lab investigations, previous medications taken, or peculiar constitutional traits not covered by the above questions:
              </p>
              <textarea
                rows={3}
                value={currentAdditionalNotes}
                onChange={(e) => handleAdditionalNotesChange(e.target.value)}
                placeholder="e.g. Exact timeline of onset, previous medications taken, peculiar cravings or fears, specific organ sensations, family medical history..."
                className="w-full bg-white border border-amber-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-500/30 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all shadow-2xs resize-y"
              />
            </div>
          </div>

          {/* Real-time Local Repertory Preview Bar */}
          {localRepertory.length > 0 && (
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0 font-serif font-bold">
                  Rx
                </div>
                <div>
                  <div className="font-bold text-emerald-950">
                    Live Mathematical Repertorization Preview
                  </div>
                  <div className="text-[10px] text-emerald-700">
                    Cross-referenced with {astroAnalysis.lagnaRasi} Ascendant & {illnessMode === 'acute' ? '6th House Lord' : 'Constitutional Terrain'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {localRepertory.map((item, idx) => (
                  <span 
                    key={item.remedy}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border flex items-center gap-1.5 shadow-sm ${
                      idx === 0 
                        ? 'bg-emerald-600 text-white border-emerald-700 font-black' 
                        : 'bg-white text-emerald-900 border-emerald-300'
                    }`}
                  >
                    <span>{item.remedy}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${idx === 0 ? 'bg-emerald-800 text-emerald-100' : 'bg-emerald-100 text-emerald-800'}`}>
                      {item.score} pts
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Action Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
            <div className="text-xs text-slate-500">
              {answeredCount === totalQuestions ? (
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle size={15} /> All {totalQuestions} rubrics complete. Ready to synthesize AI simillimum!
                </span>
              ) : answeredCount > 0 || currentAdditionalNotes.trim() ? (
                <span className="text-slate-700 font-medium">
                  <strong>{answeredCount}</strong> rubric{answeredCount !== 1 ? 's' : ''} answered {currentAdditionalNotes.trim() ? '+ custom notes active' : ''}. Ready to synthesize prescription!
                </span>
              ) : (
                <span>Answer or type exact symptoms in at least 1 rubric to generate your AI Homeopathic prescription.</span>
              )}
            </div>

            <button
              onClick={handleGenerateAI}
              disabled={isAiLoading || (answeredCount < 1 && !currentAdditionalNotes.trim())}
              className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-md ${
                (answeredCount >= 1 || currentAdditionalNotes.trim()) && !isAiLoading
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white shadow-emerald-600/20 active:scale-[0.98] cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
              }`}
            >
              {isAiLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Synthesizing Astrological Simillimum with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} className="text-amber-300" />
                  <span>Generate AI Homeopathic Simillimum & Prescription</span>
                  <ChevronRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* ================================================================== */}
        {/* 🤖 STEP 4: AI CONSULTATION OUTPUT PANEL */}
        {/* ================================================================== */}
        {aiError && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-red-900 text-xs flex items-start gap-3 shadow-sm">
            <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">AI Generation Error:</strong> {aiError}
            </div>
          </div>
        )}

        {aiConsultation && (
          <div className="bg-white rounded-2xl border-2 border-emerald-500/80 shadow-lg overflow-hidden animate-in fade-in duration-300">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shrink-0">
                  <Stethoscope size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg leading-tight">
                    AI Homeopathic Consultation & Remedy Synthesis
                  </h3>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    Prepared for <strong className="text-white">{activeProfile.name}</strong> • {illnessMode === 'acute' ? 'Acute Case Analysis' : 'Constitutional Case Analysis'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <AiReadingToolbar
                  text={aiConsultation}
                  title={`Homeopathic Consultation (${illnessMode === 'acute' ? 'Acute Case' : 'Constitutional Case'})`}
                  profile={activeProfile}
                  type="homeopathy"
                  metadata={{
                    illnessMode,
                    historyDepth,
                    cellSalt: astroAnalysis?.primarySalt?.salt,
                    dominantMiasm: astroAnalysis?.dominantMiasm,
                    customSymptoms: currentCustomSymptoms,
                    additionalNotes: currentAdditionalNotes,
                    constitutionalBaselineIncluded:
                      illnessMode === 'chronic' ||
                      (illnessMode === 'acute' && includeConstitutionalInAcute && savedConstitutionalSummary.length > 0)
                  }}
                  onRestore={(savedItem) => setAiConsultation(savedItem.text)}
                  compact={true}
                />
              </div>
            </div>

            {/* Quick Cards Grid */}
            <div className="bg-emerald-50/60 border-b border-emerald-100 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Consultation Class</span>
                <div className="font-bold text-emerald-950 mt-0.5">
                  {illnessMode === 'acute' ? 'Acute Episode (Teevra Roga)' : 'Chronic / Constitutional'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  House: {illnessMode === 'acute' ? '6th House of Acute Disease' : 'Ascendant & 8th House'}
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Schuessler Cell Salt</span>
                <div className="font-bold text-teal-900 mt-0.5 truncate" title={astroAnalysis.primarySalt.salt}>
                  {astroAnalysis.primarySalt.salt.split('(')[0]} 6X
                </div>
                <div className="text-[10px] text-teal-700 mt-0.5">
                  Ascendant Ruler: {astroAnalysis.lagnaRasi} ({astroAnalysis.lagnaLord})
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Dominant Miasm</span>
                <div className="font-bold text-slate-900 mt-0.5 uppercase">
                  {astroAnalysis.dominantMiasm} ({astroAnalysis.miasms[astroAnalysis.dominantMiasm]}%)
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Constitutional Archetype: {astroAnalysis.primaryArchetype.planet}
                </div>
              </div>
            </div>

            {/* Markdown Body */}
            <div className="p-5 sm:p-6 text-slate-800 text-xs sm:text-sm leading-relaxed space-y-4 prose prose-slate max-w-none">
              <div className="whitespace-pre-wrap font-sans text-slate-800 leading-relaxed space-y-2">
                {aiConsultation}
              </div>
            </div>

            {/* Bottom Caution Footnote */}
            <div className="bg-slate-50 border-t border-slate-200 p-4 text-[10.5px] text-slate-500 leading-relaxed flex items-start gap-2">
              <Info size={15} className="text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong>Homeopathic Dispensing Reminder:</strong> In classical homeopathy, remedies should be taken in a clean mouth at least 15-20 minutes away from food, coffee, mint, camphor, or strong aromatics. Pellets should be dissolved under the tongue without touching them with bare fingers. If symptoms steadily resolve, decrease frequency of repetition.
              </span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
