import React, { useState, useMemo } from 'react';
import { 
  Heart, Activity, Shield, Sparkles, ChevronLeft, ChevronRight, 
  Cpu, Loader2, AlertCircle, AlertTriangle, CheckCircle, Leaf, BookOpen, X, Zap, Wind, Stethoscope, Pill
} from 'lucide-react';
import { 
  calculateMedicalAstro, BODY_PARTS_MAPPING, generateWellnessAIPrompt, calculateHealthTriggers,
  ZODIAC_BODY_MAPPING, PLANET_BODY_MAPPING, calculateAilmentAlignment 
} from '../utils/MedicalAstro';
import { getPositionsForProfile, AstroEngine } from '../utils/ephemerisEngine';
import { LongevityEngine } from '../utils/LongevityEngine';
import PrakritiQuizModal from './PrakritiQuizModal';
import VitalityQuizModal from './VitalityQuizModal';
import PhysicalAilmentModal from './PhysicalAilmentModal';
import AiReadingToolbar from './AiReadingToolbar';

export default function MedicalAstroView({ 
  profile, 
  geminiKey, 
  astroLevel, 
  language, 
  onBack,
  onSaveProfile,
  onNavigateToHomeopathy
}) {
  const [preciseToggle, setPreciseToggle] = useState(() => localStorage.getItem('use_precise_api') === 'true');
  const [calcTrigger, setCalcTrigger] = useState(0);
  React.useEffect(() => {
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

  const activeProfile = profile;

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedBodyPart, setSelectedBodyPart] = useState(1);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [currentDashaLord, setCurrentDashaLord] = useState('Jupiter');
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [clinicalDosha, setClinicalDosha] = useState(() => profile?.clinicalDosha || null);
  const [isVitalityQuizOpen, setIsVitalityQuizOpen] = useState(false);
  const [clinicalVitality, setClinicalVitality] = useState(() => profile?.clinicalVitality || null);

  const [bodyMapMode, setBodyMapMode] = useState('rashis'); // 'houses' | 'rashis' | 'nakshatras' | 'planets'
  const [isAilmentModalOpen, setIsAilmentModalOpen] = useState(false);
  const [realPhysicalAilments, setRealPhysicalAilments] = useState(() => profile?.realPhysicalAilments || null);

  React.useEffect(() => {
    if (profile && profile.clinicalDosha) {
      setClinicalDosha(profile.clinicalDosha);
    } else {
      setClinicalDosha(null);
    }

    if (profile && profile.clinicalVitality) {
      setClinicalVitality(profile.clinicalVitality);
    } else {
      setClinicalVitality(null);
    }

    if (profile && profile.realPhysicalAilments) {
      setRealPhysicalAilments(profile.realPhysicalAilments);
    } else {
      setRealPhysicalAilments(null);
    }
  }, [profile?.id, profile?.name, profile?.dob, profile?.clinicalDosha, profile?.clinicalVitality, profile?.realPhysicalAilments]);

  const handleAilmentSubmit = async (result) => {
    setRealPhysicalAilments(result);
    setIsAilmentModalOpen(false);

    if (profile) {
      const updatedProfile = {
        ...profile,
        realPhysicalAilments: result
      };
      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(updatedProfile);
      }
    }
  };

  const handleResetAilments = async () => {
    setRealPhysicalAilments(null);

    if (profile) {
      const updatedProfile = {
        ...profile,
        realPhysicalAilments: null
      };
      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(updatedProfile);
      }
    }
  };

  const handleVitalitySubmit = async (result) => {
    setClinicalVitality(result);
    setIsVitalityQuizOpen(false);

    if (profile) {
      const updatedProfile = {
        ...profile,
        clinicalVitality: result
      };
      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(updatedProfile);
      }
    }
  };

  const handleResetVitality = async () => {
    setClinicalVitality(null);

    if (profile) {
      const updatedProfile = {
        ...profile,
        clinicalVitality: null
      };
      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(updatedProfile);
      }
    }
  };

  const handleQuizSubmit = async (result) => {
    setClinicalDosha(result);
    setIsQuizOpen(false);

    if (profile) {
      const updatedProfile = {
        ...profile,
        clinicalDosha: result
      };
      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(updatedProfile);
      }
    }
  };

  const handleResetClinical = async () => {
    setClinicalDosha(null);

    if (profile) {
      const updatedProfile = {
        ...profile,
        clinicalDosha: null
      };
      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(updatedProfile);
      }
    }
  };

  const transitPlacements = useMemo(() => {
    return { Saturn: 10 }; // Mock transit: Saturn in Aquarius (10)
  }, []);

  // 1. Calculate positions for selected profile
  const coreAstro = useMemo(() => {
     if (!activeProfile) return null;
     return getPositionsForProfile(activeProfile);
  }, [activeProfile, preciseToggle, calcTrigger]);

  // 2. Perform Medical calculations
  const medicalData = useMemo(() => {
    if (!coreAstro || !activeProfile) return null;
    return calculateMedicalAstro(coreAstro.planets, coreAstro.lagnaIndex, coreAstro.lagnaDegree);
  }, [coreAstro, activeProfile]);

  const ailmentAlignment = useMemo(() => {
    if (!medicalData?.vulnerabilities) return null;
    return calculateAilmentAlignment(medicalData.vulnerabilities, realPhysicalAilments);
  }, [medicalData?.vulnerabilities, realPhysicalAilments]);

  // 3. Perform Longevity calculations
  const longevityResult = useMemo(() => {
    if (!coreAstro || !coreAstro.planets) return null;
    const functionalRoles = AstroEngine.FUNCTIONAL_ROLES[coreAstro.lagnaIndex] || AstroEngine.FUNCTIONAL_ROLES[0];
    const chartObj = LongevityEngine.constructChart(coreAstro.planets, coreAstro.lagnaIndex);
    return LongevityEngine.evaluateLongevity(chartObj, functionalRoles);
  }, [coreAstro]);

  if (!activeProfile || !medicalData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-900 bg-slate-50 rounded-3xl p-6 border border-slate-200">
        <Loader2 className="animate-spin text-amber-500 mb-2" size={32} />
        <span className="font-serif font-bold text-sm">Analyzing biological chart signatures...</span>
      </div>
    );
  }

  // Stepper titles
  const steps = [
    { id: 1, name: "Constitution (Deha Bala)", desc: "Physical strength & immunity" },
    { id: 2, name: "Tri-Doshas (Prakriti)", desc: "Biological energy balance" },
    { id: 3, name: "Body Map Vulnerabilities", desc: "Interactive organ analysis" },
    { id: 4, name: "Disease Risk (Bhava Roga)", desc: "Vedic illness alerts" },
    { id: 5, name: "Ayurvedic Remedies (Upayas)", desc: "Wellness guidelines" }
  ];

  // Helper for step colors
  const getVulnerabilityColor = (score) => {
    if (score > 65) return { fill: 'rgba(239, 68, 68, 0.45)', stroke: '#ef4444', text: 'text-red-600' };
    if (score > 40) return { fill: 'rgba(245, 158, 11, 0.4)', stroke: '#f59e0b', text: 'text-amber-600' };
    return { fill: 'rgba(16, 185, 129, 0.3)', stroke: '#10b981', text: 'text-emerald-600' };
  };

  // Ask AI Wellness recommendation
  const handleAskAI = async (factor) => {
    const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey) {
      setAiError("Please configure your Gemini API Key in the settings or profile first.");
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiText('');

    try {
      let customFactorText = "";
      if (factor?.type === 'dosha') {
        if (clinicalDosha) {
          customFactorText = `Ayur-Dosha Balance (Clinical Reality Assessment): Vata: ${clinicalDosha.vata}%, Pitta: ${clinicalDosha.pitta}%, Kapha: ${clinicalDosha.kapha}%. Dominant Clinical: ${clinicalDosha.dominant}. (Astrological Blueprint was Vata: ${medicalData?.dosha?.vata || 0}%, Pitta: ${medicalData?.dosha?.pitta || 0}%, Kapha: ${medicalData?.dosha?.kapha || 0}%).`;
        } else {
          customFactorText = `Ayur-Dosha Balance (Astrological Blueprint): Vata: ${medicalData?.dosha?.vata || 0}%, Pitta: ${medicalData?.dosha?.pitta || 0}%, Kapha: ${medicalData?.dosha?.kapha || 0}%. Dominant: ${medicalData?.remedy?.type || 'Vata'}.`;
        }
      } else if (factor?.type === 'organ') {
        customFactorText = `Afflicted Organ Region: ${factor.organ || 'Selected Organ'} (representing ${factor.part || 'body region'}). Vulnerability Rating: ${factor.score || 0}%. Status: ${factor.status || 'Active'}.`;
      } else if (factor?.type === 'alignment') {
        const confirmedList = Object.values(ailmentAlignment?.houseVerdicts || {})
          .filter(v => v.status === 'Confirmed')
          .map(v => `${v.organName} (House ${v.house}): ${v.symptoms.join(', ')}`)
          .join('; ');
        const latentList = Object.values(ailmentAlignment?.houseVerdicts || {})
          .filter(v => v.status === 'Latent')
          .map(v => `${v.organName} (House ${v.house})`)
          .join('; ');

        customFactorText = `Astrological Vulnerability vs Real Physical Illness Alignment Analysis:
        - Overall Alignment Rating: ${ailmentAlignment?.alignmentPercentage}%.
        - Confirmed Active Ailments (Chart Vuln + Physical Symptoms): ${confirmedList || 'None'}.
        - Latent Astrological Risks (High Chart Vuln, No Symptoms Yet): ${latentList || 'None'}.
        - Total Logged Physical Symptoms: ${ailmentAlignment?.summaryStats?.totalLoggedSymptoms || 0}.`;
      } else if (factor?.type === 'alert') {
        customFactorText = `Specific Vedic Medical Alert: "${factor.title || 'Alert'}". Status Level: ${factor.level || 'Moderate'}. Details: ${factor.desc || ''}`;
      } else {
        customFactorText = `General Vitality (Deha Bala): Rating ${medicalData?.vitalityScore || 50}%. Type: ${medicalData?.constitutionType || 'Normal'}.`;
      }

      const clientName = activeProfile?.name || profile?.name || 'User';
      const lagnaName = AstroEngine.SIDEREAL_RASIS[medicalData?.lagnaIndex || coreAstro?.lagnaIndex || 0] || 'Aries';

      const prompt = `Client Name: ${clientName}. Ascendant: ${lagnaName}.
Analyze the following Medical Astrology detail in their chart:
- ${customFactorText}

Act as an expert, warm, and highly practical Vedic Astrologer & Ayurvedic Advisor. Provide a 3-4 sentence personalized wellness guidance report. Focus purely on:
1. Standard Ayurvedic guidelines (diet, herbs, sleep) matching their constitution to stabilize this energy block.
2. Safe preventative Upayas (mindset shifts, breathing exercises, light remedies).
Strictly state that this is for wellness support and avoid prescribing medical treatments or predicting critical diagnoses.`;

      const response = await AstroEngine.callGemini(prompt, activeKey, astroLevel, language);
      if (response.error) {
        setAiError(response.error);
      } else {
        setAiText(response.text || 'No response from AI.');
      }
    } catch (err) {
      setAiError(err.message || 'Failed to connect to AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateWellnessGuide = async () => {
    const activeKey = geminiKey || localStorage.getItem('geminiApiKey') || localStorage.getItem('gemini_api_key') || localStorage.getItem('API_KEY') || '';
    if (!activeKey) {
      setAiError("Please configure your Gemini API Key in the settings or profile first.");
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiText('');

    const effectiveDosha = clinicalDosha
      ? {
          vata: clinicalDosha.vata,
          pitta: clinicalDosha.pitta,
          kapha: clinicalDosha.kapha,
          dominant: clinicalDosha.dominant
        }
      : {
          vata: medicalData.dosha.vata,
          pitta: medicalData.dosha.pitta,
          kapha: medicalData.dosha.kapha,
          dominant: medicalData.dosha.dominant
        };

    const healthState = {
      dehaBala: clinicalVitality ? clinicalVitality.overallScore : medicalData.vitalityScore,
      doshas: effectiveDosha,
      activeVulnerabilities: Object.entries(medicalData.vulnerabilities)
        .filter(([_, v]) => v.score > 65)
        .map(([_, v]) => v.organ),
      lagnaSign: AstroEngine.SIDEREAL_RASIS[coreAstro.lagnaIndex || 0] || 'Aries',
      isClinical: !!clinicalDosha,
      clinicalVitality
    };

    const prompt = generateWellnessAIPrompt(healthState);

    try {
      const response = await AstroEngine.callGemini(prompt, activeKey, astroLevel, language);
      if (response.error) {
        setAiError(response.error);
      } else {
        setAiText(response.text || 'No response from AI.');
      }
    } catch (err) {
      setAiError(err.message || 'Failed to connect to AI.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-5 bg-[#f7f3e9] text-slate-900 rounded-3xl border border-slate-200 shadow-lg animate-in fade-in duration-300">
      
      {/* Disclaimer Notice */}
      <div className="bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl mb-5 flex items-start gap-2.5 text-[10.5px] leading-relaxed text-amber-800">
        <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong className="text-amber-900">Vedic Wellness Disclaimer:</strong> Medical Astrology (Roga Shastra) calculates energetic tendencies and constitutional vulnerabilities based on birth data. It is for spiritual and preventative lifestyle support and is not a medical diagnosis. Always consult a certified medical professional for physical illnesses.
        </div>
      </div>

      <div className="w-full min-w-0">
          
          {/* Stepper Navigation header */}
          <div className="flex flex-col xl:flex-row items-center justify-between border-b border-amber-900/20 pb-4 mb-6 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 shrink-0">
                <Heart size={20} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-serif text-amber-900 leading-none mb-1">
                  Roga Shastra (Medical Astrology Studio)
                </h2>
                <p className="text-[10px] text-amber-800 font-sans font-medium">
                  Diagnostic steps for {activeProfile.name} • Birth: {activeProfile.dob} ({activeProfile.time || '12:00'})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              
              {/* Astro-Homeopathy Cross-Link */}
              {onNavigateToHomeopathy && (
                <button
                  type="button"
                  onClick={onNavigateToHomeopathy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white shadow-sm transition-all"
                  title="Open Astro-Homeopathy & Constitutional Simillimum"
                >
                  <Pill size={14} />
                  <span>Astro-Homeopathy</span>
                </button>
              )}

              {/* Stepper Dots */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-full border border-slate-200 text-xs">
                {steps.map(step => (
                  <button
                    key={step.id}
                    onClick={() => {
                      setCurrentStep(step.id);
                      setAiText('');
                      setAiError('');
                    }}
                    className={`w-7 h-7 rounded-full font-bold flex items-center justify-center transition-all ${
                      currentStep === step.id 
                        ? 'bg-amber-500 text-white shadow' 
                        : 'text-slate-500 hover:bg-amber-100 hover:text-amber-700'
                    }`}
                  >
                    {step.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

      {/* Main stepper content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[460px] items-start">
        
        {/* Left main area (Diagnostic steps) */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm min-h-[460px] flex flex-col justify-between">
              <span className="text-[10px] font-bold font-sans uppercase tracking-wider text-amber-700">
                Step {currentStep} of 5: {steps[currentStep-1].name}
              </span>
              <h3 className="text-md font-extrabold text-amber-900 font-serif leading-none mt-1">
                {steps[currentStep-1].desc}
              </h3>

            {/* STEP 1: DEHA BALA (VITALITY) */}
            {currentStep === 1 && (
              <div className="space-y-6 mt-4">

                {/* Header & Vitality Quiz Callout */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/10 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-amber-900 font-serif">
                        Deha Bala & Subtle Vitality Energies (ओजस, तेजस, प्राण)
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Compare astrological Lagna Lord strength with actual physical Ojas, Tejas & Prana.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsVitalityQuizOpen(true)}
                      className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
                    >
                      <Sparkles size={14} className="text-amber-200 animate-pulse" />
                      {clinicalVitality ? `Retake Vitality Test (${clinicalVitality.overallScore}%)` : "Take Clinical Vitality (Ojas/Tejas/Prana) Test"}
                    </button>
                  </div>

                  {/* Comparative Cards Grid */}
                  <div className={`grid grid-cols-1 ${clinicalVitality ? 'md:grid-cols-2' : ''} gap-4`}>

                    {/* Astrological Deha Bala Blueprint */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-extrabold text-amber-900 font-serif flex items-center gap-1">
                          <Shield size={14} className="text-amber-600" />
                          Astrological Deha Bala
                        </span>
                        <span className="text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Planetary Calculation
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="42" stroke="rgba(245, 158, 11, 0.15)" strokeWidth="7" fill="transparent" />
                            <circle 
                              cx="50" cy="50" r="42" 
                              stroke="#f59e0b" strokeWidth="7" fill="transparent" 
                              strokeDasharray={2 * Math.PI * 42}
                              strokeDashoffset={2 * Math.PI * 42 * (1 - medicalData.vitalityScore / 100)}
                              strokeLinecap="round"
                              className="transition-all duration-1000"
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-lg font-black font-mono text-amber-600">{medicalData.vitalityScore}%</span>
                            <span className="text-[7px] uppercase tracking-wider text-amber-800 font-extrabold">Astro Bala</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-amber-900 font-bold italic mb-1">
                            "{medicalData.constitutionType}"
                          </p>
                          <p className="text-[10.5px] text-slate-600 leading-snug">
                            Ascendant Lord (<strong className="text-amber-800">{medicalData.lagnaLordName}</strong>) in House {((coreAstro.planets.find(p=>p.planet===medicalData.lagnaLordName)?.rasiIndex - coreAstro.lagnaIndex + 12) % 12) + 1}.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Clinical Vitality Reality (Ojas, Tejas, Prana) - if available */}
                    {clinicalVitality && (
                      <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-200 shadow-sm space-y-3 animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                          <span className="text-xs font-extrabold text-emerald-900 font-serif flex items-center gap-1">
                            <CheckCircle size={14} className="text-emerald-600" />
                            Clinical Vitality (Subtle Energies)
                          </span>
                          <span className="text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {clinicalVitality.overallScore}% Overall
                          </span>
                        </div>

                        {/* Ojas Bar */}
                        <div>
                          <div className="flex justify-between text-[11px] font-bold mb-1">
                            <span className="text-amber-800 flex items-center gap-1"><Shield size={11} /> Ojas (Immunity & Stamina)</span>
                            <span className="font-mono text-amber-700">{clinicalVitality.ojasScore}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${clinicalVitality.ojasScore}%` }}></div>
                          </div>
                        </div>

                        {/* Tejas Bar */}
                        <div>
                          <div className="flex justify-between text-[11px] font-bold mb-1">
                            <span className="text-red-800 flex items-center gap-1"><Zap size={11} /> Tejas (Agni & Focus)</span>
                            <span className="font-mono text-red-700">{clinicalVitality.tejasScore}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${clinicalVitality.tejasScore}%` }}></div>
                          </div>
                        </div>

                        {/* Prana Bar */}
                        <div>
                          <div className="flex justify-between text-[11px] font-bold mb-1">
                            <span className="text-sky-800 flex items-center gap-1"><Wind size={11} /> Prana (Breath & Mind)</span>
                            <span className="font-mono text-sky-700">{clinicalVitality.pranaScore}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div className="bg-sky-500 h-full rounded-full transition-all duration-500" style={{ width: `${clinicalVitality.pranaScore}%` }}></div>
                          </div>
                        </div>

                        <div className="text-[10px] text-emerald-900 pt-1 font-medium flex items-center justify-between border-t border-emerald-200/60">
                          <span>Clinical Status:</span>
                          <strong className="text-emerald-800">{clinicalVitality.constitutionType}</strong>
                        </div>
                      </div>
                    )}

                  </div>

                  {!clinicalVitality && (
                    <div className="bg-amber-50/80 border border-amber-200/70 p-3 rounded-xl text-[11px] leading-relaxed text-amber-900 flex items-start gap-2">
                      <Sparkles size={15} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Calibrate Immunity & Subtle Energies:</strong> Click <span className="font-bold text-amber-800">"Take Clinical Vitality (Ojas/Tejas/Prana) Test"</span> to evaluate your active Ojas (immunity), Tejas (metabolic fire), and Prana (breath/life force) and customize your AI recommendations.
                      </div>
                    </div>
                  )}

                  {clinicalVitality && (
                    <div className="flex items-center justify-between text-[10.5px] text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                      <div className="flex items-center gap-1.5 font-bold">
                        <CheckCircle size={14} className="text-emerald-600 shrink-0" />
                        AI Wellness Prompt is now prioritizing your <span className="underline">{clinicalVitality.overallScore}% Clinical Vitality</span> (Ojas/Tejas/Prana).
                      </div>
                      <button
                        type="button"
                        onClick={handleResetVitality}
                        className="text-[10px] text-slate-500 hover:text-red-600 font-medium underline transition ml-2 shrink-0"
                      >
                        Reset to Astrological Only
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                    <div className="font-bold text-slate-800 mb-1 border-b border-slate-100 pb-0.5">Lagna Strength Details:</div>
                    <ul className="space-y-1 text-slate-600">
                      <li>• Ascendant Sign: <strong className="text-amber-800">{AstroEngine.SIDEREAL_RASIS[coreAstro.lagnaIndex]}</strong></li>
                      <li>• Ascendant Lord: <strong className="text-amber-800">{medicalData.lagnaLordName}</strong></li>
                      <li>• Lord Placement: House {((coreAstro.planets.find(p=>p.planet===medicalData.lagnaLordName)?.rasiIndex - coreAstro.lagnaIndex + 12) % 12) + 1}</li>
                    </ul>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                    <div className="font-bold text-slate-800 mb-1 border-b border-slate-100 pb-0.5">Physical Shield Analysis:</div>
                    <ul className="space-y-1 text-slate-600">
                      <li>• Benefics in 1st House: {medicalData.vulnerabilities[1].beneficCount}</li>
                      <li>• Malefics in 1st House: {medicalData.vulnerabilities[1].maleficCount}</li>
                      <li>
                        • Lord Combustion Status: {medicalData.isLagnaLordCombust 
                          ? <span className="text-red-600 font-bold">Combust (-12% Deha Bala)</span> 
                          : <span className="text-emerald-700 font-bold">Normal (Shielded)</span>}
                      </li>
                    </ul>
                  </div>
                  {longevityResult && (
                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm animate-in fade-in duration-300">
                      <div className="font-bold text-slate-800 mb-1 border-b border-slate-100 pb-0.5">Longevity & Vitality Analysis:</div>
                      <ul className="space-y-1.5 text-slate-600">
                        <li>
                          <span className="font-medium text-slate-500">Ayur Factors:</span>
                          <div className="text-[10.5px] leading-snug font-bold text-emerald-700 mt-0.5">
                            {longevityResult.ayurYogas.length > 0 ? longevityResult.ayurYogas.map(y => y.split(':')[0]).join(', ') : 'None'}
                          </div>
                        </li>
                        <li>
                          <span className="font-medium text-slate-500">Challenges:</span>
                          <div className="text-[10.5px] leading-snug font-bold text-red-600 mt-0.5">
                            {longevityResult.arishtaYogas.length > 0 ? longevityResult.arishtaYogas.map(y => y.split(':')[0]).join(', ') : 'None'}
                          </div>
                        </li>
                        <li className="pt-0.5">
                          <span className="font-medium text-slate-500">Maraka / Badhaka:</span>
                          <div className="text-[10.5px] font-bold text-slate-800 mt-0.5">
                            M: {longevityResult.marakas.primary.join(', ') || 'None'} • B: {longevityResult.marakas.badhakas.join(', ') || 'None'}
                          </div>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Score Breakdown Drawer */}
                {medicalData.vitalityFactors && medicalData.vitalityFactors.length > 0 && (
                  <details className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 shadow-sm">
                    <summary className="font-bold cursor-pointer flex items-center justify-between outline-none select-none">
                      <span className="flex items-center gap-1.5 font-serif text-amber-950">
                        <Activity size={14} className="text-amber-600" />
                        Mathematical Deha Bala Score Calculation ({medicalData.vitalityScore}%)
                      </span>
                      <span className="text-[10px] text-amber-700 underline font-sans font-medium">Click to inspect breakdown</span>
                    </summary>
                    <div className="mt-2.5 space-y-1.5 border-t border-amber-200/60 pt-2">
                      {medicalData.vitalityFactors.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between font-mono text-[11px] bg-white/80 px-3 py-1 rounded border border-amber-100">
                          <span className="font-sans text-slate-700">{item.factor}</span>
                          <span className={`font-bold ${item.type === 'positive' ? 'text-emerald-600' : item.type === 'negative' ? 'text-red-600' : 'text-slate-600'}`}>
                            {item.points}
                          </span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between font-bold border-t border-amber-200 pt-1.5 text-amber-950 font-serif">
                        <span>Final Calculated Deha Bala:</span>
                        <span className="font-mono text-amber-700 text-xs font-black">{medicalData.vitalityScore}%</span>
                      </div>
                    </div>
                  </details>
                )}
              </div>
            )}

            {/* STEP 2: DOSHA PRACTICE */}
            {currentStep === 2 && (
              <div className="space-y-6 mt-4">
                
                {/* Header & Quiz Trigger Callout */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/10 pb-3 mb-4">
                    <div>
                      <h4 className="text-sm font-bold text-amber-900 font-serif">
                        Tri-Dosha Element Percentage (त्रि-दोष संतुलन)
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Compare cosmic planetary matrix with physical reality assessment.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsQuizOpen(true)}
                      className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
                    >
                      <Sparkles size={14} className="text-amber-200 animate-pulse" />
                      {clinicalDosha ? `Retake 30-Point Test (${clinicalDosha.totalAnswered || 0}/30)` : "Take 30-Point Clinical Prakriti Test"}
                    </button>
                  </div>

                  {/* Comparative Cards Container */}
                  <div className={`grid grid-cols-1 ${clinicalDosha ? 'md:grid-cols-2' : ''} gap-4`}>
                    
                    {/* Astrological Blueprint */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-extrabold text-amber-900 font-serif flex items-center gap-1">
                          <Activity size={14} className="text-amber-600" />
                          Astrological Blueprint
                        </span>
                        <span className="text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Planetary Calculation
                        </span>
                      </div>

                      {/* Vata Bar */}
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-sky-700">Vata (वात) - Air/Wind</span>
                          <span className="text-sky-700 font-mono">{medicalData.dosha.vata}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-sky-500 h-full rounded-full transition-all duration-500" style={{ width: `${medicalData.dosha.vata}%` }}></div>
                        </div>
                      </div>
                      
                      {/* Pitta Bar */}
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-red-700">Pitta (पित्त) - Fire/Bile</span>
                          <span className="text-red-700 font-mono">{medicalData.dosha.pitta}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${medicalData.dosha.pitta}%` }}></div>
                        </div>
                      </div>
                      
                      {/* Kapha Bar */}
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-emerald-700">Kapha (कफ) - Water/Mucus</span>
                          <span className="text-emerald-700 font-mono">{medicalData.dosha.kapha}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${medicalData.dosha.kapha}%` }}></div>
                        </div>
                      </div>

                      <div className="text-[10.5px] text-slate-500 pt-1 font-medium italic border-t border-slate-100 flex items-center justify-between">
                        <span>Dominant Signature:</span>
                        <strong className="text-amber-800 capitalize font-bold">{medicalData.dosha.dominant}</strong>
                      </div>
                    </div>

                    {/* Clinical Reality (Prakriti) - if available */}
                    {clinicalDosha && (
                      <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-200 shadow-sm space-y-3 animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                          <span className="text-xs font-extrabold text-emerald-900 font-serif flex items-center gap-1">
                            <CheckCircle size={14} className="text-emerald-600" />
                            Clinical Reality (Prakriti)
                          </span>
                          <span className="text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {clinicalDosha.totalAnswered ? `${clinicalDosha.totalAnswered}/30 Indicators Assessed` : 'User Quiz Result'}
                          </span>
                        </div>

                        {/* Vata Bar */}
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-sky-700">Vata (वात)</span>
                            <span className="text-sky-700 font-mono">{clinicalDosha.vata}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-sky-500 h-full rounded-full transition-all duration-500" style={{ width: `${clinicalDosha.vata}%` }}></div>
                          </div>
                        </div>
                        
                        {/* Pitta Bar */}
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-red-700">Pitta (पित्त)</span>
                            <span className="text-red-700 font-mono">{clinicalDosha.pitta}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${clinicalDosha.pitta}%` }}></div>
                          </div>
                        </div>
                        
                        {/* Kapha Bar */}
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-emerald-700">Kapha (कफ)</span>
                            <span className="text-emerald-700 font-mono">{clinicalDosha.kapha}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${clinicalDosha.kapha}%` }}></div>
                          </div>
                        </div>

                        <div className="text-[10.5px] text-emerald-900 pt-1 font-medium flex items-center justify-between border-t border-emerald-200/60">
                          <span>Dominant Reality:</span>
                          <strong className="text-emerald-800 capitalize font-bold">{clinicalDosha.dominant}</strong>
                        </div>
                      </div>
                    )}

                  </div>

                  {!clinicalDosha && (
                    <div className="mt-3 bg-amber-50/80 border border-amber-200/70 p-3 rounded-xl text-[11px] leading-relaxed text-amber-900 flex items-start gap-2">
                      <Sparkles size={15} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Calibrate with Physical Reality:</strong> The chart above represents your birth planetary blueprint. Click <span className="font-bold text-amber-800">"Take Clinical Dosha Test for Accuracy"</span> to answer 5 quick physical indicators and align your AI Wellness recommendations with your actual body condition.
                      </div>
                    </div>
                  )}

                  {clinicalDosha && (
                    <div className="mt-3 flex items-center justify-between text-[10.5px] text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                      <div className="flex items-center gap-1.5 font-bold">
                        <CheckCircle size={14} className="text-emerald-600 shrink-0" />
                        AI Wellness Prompt is now prioritizing your <span className="capitalize underline">{clinicalDosha.dominant}</span> Clinical Reality.
                      </div>
                      <button
                        type="button"
                        onClick={handleResetClinical}
                        className="text-[10px] text-slate-500 hover:text-red-600 font-medium underline transition ml-2 shrink-0"
                      >
                        Reset to Astrological Only
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-xs">
                  <h4 className="font-extrabold text-amber-900 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Leaf size={14} className="text-emerald-600" />
                      Dominant Energy Basis: {clinicalDosha ? `${clinicalDosha.dominant.toUpperCase()} (Clinical Reality)` : medicalData.remedy.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAskAI({ type: 'dosha' })}
                      className="text-[10px] bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded flex items-center gap-1 font-bold uppercase transition"
                    >
                      <Sparkles size={11} /> Ask AI
                    </button>
                  </h4>
                  <p className="leading-relaxed text-slate-700">
                    {clinicalDosha ? (
                      <>
                        Your clinical assessment confirms a dominant <strong className="text-emerald-800 capitalize">{clinicalDosha.dominant}</strong> physical temperament. While your birth chart reflects planetary inclinations, your questionnaire answers capture your immediate physical state. The AI Wellness Guide will prioritize stabilizing this active <strong className="capitalize">{clinicalDosha.dominant}</strong> expression.
                      </>
                    ) : (
                      <>
                        Your chart has a dominant <strong className="text-amber-800 capitalize">{medicalData.dosha.dominant}</strong> element signature. In Ayurveda, this dictates your biological temperament (Prakriti). An excess or aggravation of this Dosha leads to specific physical imbalances. Staying close to your pacifying diet and routine helps maintain cellular equilibrium and supports natural self-healing.
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* STEP 3: INTERACTIVE BODY MAP & PHYSICAL AILMENTS */}
            {currentStep === 3 && (
              <div className="space-y-5 mt-4">

                {/* Top Control Bar (View Mode Toggles & Symptom Reporting Button) */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/10 pb-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-amber-950 font-serif flex items-center gap-2">
                        Signs, Nakshatras & Planets: Body Parts Correlation
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Zodiac sign & Nakshatra correlations to parts of the body. From top-down through Kaal Purusha.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAilmentModalOpen(true)}
                      className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
                    >
                      <Stethoscope size={14} className="text-red-200 animate-pulse" />
                      {realPhysicalAilments ? `Reported Symptoms (${realPhysicalAilments.totalSymptomsLogged || 0})` : "📋 Report Real Physical Symptoms / Ailments"}
                    </button>
                  </div>

                  {/* Mode Selector Tabs */}
                  <div className="flex items-center gap-2 text-xs font-bold font-serif overflow-x-auto pb-1 scrollbar-none">
                    <span className="text-[10.5px] uppercase tracking-wider text-slate-400 font-mono shrink-0 mr-1">View Mode:</span>
                    {[
                      { id: 'rashis', label: '♈ Rashis (Zodiac Signs)' },
                      { id: 'houses', label: '🏠 Houses (1st - 12th)' },
                      { id: 'nakshatras', label: '🌟 Nakshatras (27 Mansions)' },
                      { id: 'planets', label: '🪐 Planets (Navagraha)' }
                    ].map(mode => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setBodyMapMode(mode.id)}
                        className={`px-3 py-1.5 rounded-xl border transition-all shrink-0 ${
                          bodyMapMode === mode.id
                            ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Starzology-Style Anatomical Body Map Diagram */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="text-center border-b border-slate-100 pb-3">
                    <h3 className="text-xl font-extrabold text-slate-900 font-serif tracking-tight">
                      {bodyMapMode === 'rashis' && "Signs: Body Parts"}
                      {bodyMapMode === 'houses' && "Houses: Body Parts (Kaal Purusha)"}
                      {bodyMapMode === 'nakshatras' && "Nakshatras: Body Parts"}
                      {bodyMapMode === 'planets' && "Planets: Body Karakatwas"}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium italic mt-0.5">
                      Correlations to parts of the body from the top down through the system.
                    </p>
                  </div>

                  {/* Starzology Central Figure Layout (6 Left Callouts, Figure, 6 Right Callouts) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    
                    {/* Left 6 Callout Cards (H1 Aries, H3 Gemini, H5 Leo, H7 Libra, H9 Sagittarius, H11 Aquarius) */}
                    <div className="lg:col-span-4 space-y-3.5">
                      {[
                        { h: 1, leftSign: "Aries", parts: ZODIAC_BODY_MAPPING[1].parts, nak: "Ashwini - Krittika", planet: "Mars" },
                        { h: 3, leftSign: "Gemini", parts: ZODIAC_BODY_MAPPING[3].parts, nak: "Mrigashira - Punarvasu", planet: "Mercury" },
                        { h: 5, leftSign: "Leo", parts: ZODIAC_BODY_MAPPING[5].parts, nak: "Magha - U.Phalguni", planet: "Sun" },
                        { h: 7, leftSign: "Libra", parts: ZODIAC_BODY_MAPPING[7].parts, nak: "Chitra - Vishakha", planet: "Venus" },
                        { h: 9, leftSign: "Sagittarius", parts: ZODIAC_BODY_MAPPING[9].parts, nak: "Mula - U.Ashadha", planet: "Jupiter" },
                        { h: 11, leftSign: "Aquarius", parts: ZODIAC_BODY_MAPPING[11].parts, nak: "Dhanishta - P.Bhadrapada", planet: "Saturn" }
                      ].map(item => {
                        const vuln = medicalData.vulnerabilities[item.h];
                        const isSelected = selectedBodyPart === item.h;
                        const loggedSymptom = realPhysicalAilments?.ailments?.[item.h];
                        const hasLogged = loggedSymptom && loggedSymptom.symptoms.length > 0;

                        return (
                          <div
                            key={item.h}
                            onClick={() => setSelectedBodyPart(item.h)}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer select-none group relative ${
                              isSelected 
                                ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-400/50 shadow-md font-bold scale-[1.02]' 
                                : hasLogged
                                ? 'bg-red-50/50 border-red-200 text-slate-800 hover:border-red-300'
                                : 'bg-slate-50/70 hover:bg-amber-50/40 border-slate-200 text-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1 border-b border-black/10 pb-1">
                              <span className="font-serif font-black text-sm">
                                {bodyMapMode === 'rashis' && item.leftSign}
                                {bodyMapMode === 'houses' && `House ${item.h}`}
                                {bodyMapMode === 'nakshatras' && item.leftSign}
                                {bodyMapMode === 'planets' && item.planet}
                              </span>
                              <div className="flex items-center gap-1">
                                {hasLogged && (
                                  <span className="px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase bg-red-600 text-white shadow-xs">
                                    Physical Ailment Active
                                  </span>
                                )}
                                <span className={`text-[9px] font-black font-mono px-1.5 py-0.5 rounded ${
                                  vuln.score > 65 ? 'bg-red-500 text-white' : vuln.score > 40 ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
                                }`}>
                                  {vuln.score}%
                                </span>
                              </div>
                            </div>

                            <p className={`text-[11px] leading-tight ${isSelected ? 'text-amber-100 font-medium' : 'text-slate-600 font-medium'}`}>
                              {bodyMapMode === 'nakshatras' ? `Nakshatras: ${item.nak}` : item.parts}
                            </p>

                            {hasLogged && (
                              <div className="mt-1.5 text-[9.5px] font-bold text-red-700 bg-red-100/80 px-2 py-0.5 rounded-lg border border-red-200 truncate">
                                🩺 Logged: {loggedSymptom.symptoms.join(', ')}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Central Anatomical Human Figure (Starzology Style SVG) */}
                    <div className="lg:col-span-4 flex flex-col items-center justify-center p-2 relative">
                      <svg width="220" height="460" viewBox="0 0 220 460" className="select-none filter drop-shadow-md">
                        
                        {/* Anatomical Body Silhouette */}
                        <path 
                          d="M 110 20 
                             C 95 20, 90 32, 90 48 
                             C 90 60, 98 68, 100 75 
                             C 85 80, 60 92, 42 115 
                             L 46 200 
                             L 60 200 
                             L 66 250 
                             L 66 340 
                             L 62 430 
                             L 86 430 
                             L 96 320 
                             L 110 270 
                             L 124 320 
                             L 134 430 
                             L 158 430 
                             L 154 340 
                             L 154 250 
                             L 160 200 
                             L 174 200 
                             L 178 115 
                             C 160 92, 135 80, 120 75 
                             C 122 68, 130 60, 130 48 
                             C 130 32, 125 20, 110 20 Z" 
                          fill="#fef3c7" 
                          stroke="#78350f" 
                          strokeWidth="2.5" 
                        />

                        {/* Head & Hair Contour */}
                        <circle cx="110" cy="45" r="20" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
                        <path d="M 94 40 C 94 25, 126 25, 126 40 C 126 50, 132 58, 132 58 L 88 58 Z" fill="#d97706" opacity="0.3" />

                        {/* Left Callout Pointer Arrows */}
                        <line x1="10" y1="45" x2="88" y2="45" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="10" y1="110" x2="70" y2="110" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="10" y1="175" x2="85" y2="175" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="10" y1="230" x2="88" y2="230" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="10" y1="300" x2="82" y2="300" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="10" y1="380" x2="78" y2="380" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />

                        {/* Right Callout Pointer Arrows */}
                        <line x1="210" y1="75" x2="132" y2="75" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="210" y1="140" x2="136" y2="140" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="210" y1="200" x2="134" y2="200" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="210" y1="255" x2="132" y2="255" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="210" y1="340" x2="138" y2="340" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />
                        <line x1="210" y1="420" x2="134" y2="420" stroke="#92400e" strokeWidth="1.5" markerEnd="url(#arrow)" />

                        {/* Pointer Arrowhead Definitions */}
                        <defs>
                          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#78350f" />
                          </marker>
                        </defs>
                      </svg>
                      <span className="text-[9px] font-bold text-amber-900 font-serif italic mt-1">Starzology Kaal Purusha Matrix</span>
                    </div>

                    {/* Right 6 Callout Cards (H2 Taurus, H4 Cancer, H6 Virgo, H8 Scorpio, H10 Capricorn, H12 Pisces) */}
                    <div className="lg:col-span-4 space-y-3.5">
                      {[
                        { h: 2, rightSign: "Taurus", parts: ZODIAC_BODY_MAPPING[2].parts, nak: "Krittika - Mrigashira", planet: "Venus" },
                        { h: 4, rightSign: "Cancer", parts: ZODIAC_BODY_MAPPING[4].parts, nak: "Punarvasu - Ashlesha", planet: "Moon" },
                        { h: 6, rightSign: "Virgo", parts: ZODIAC_BODY_MAPPING[6].parts, nak: "U.Phalguni - Chitra", planet: "Mercury" },
                        { h: 8, rightSign: "Scorpio", parts: ZODIAC_BODY_MAPPING[8].parts, nak: "Vishakha - Jyeshta", planet: "Mars" },
                        { h: 10, rightSign: "Capricorn", parts: ZODIAC_BODY_MAPPING[10].parts, nak: "U.Ashadha - Dhanishta", planet: "Saturn" },
                        { h: 12, rightSign: "Pisces", parts: ZODIAC_BODY_MAPPING[12].parts, nak: "P.Bhadrapada - Revati", planet: "Jupiter" }
                      ].map(item => {
                        const vuln = medicalData.vulnerabilities[item.h];
                        const isSelected = selectedBodyPart === item.h;
                        const loggedSymptom = realPhysicalAilments?.ailments?.[item.h];
                        const hasLogged = loggedSymptom && loggedSymptom.symptoms.length > 0;

                        return (
                          <div
                            key={item.h}
                            onClick={() => setSelectedBodyPart(item.h)}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer select-none group relative ${
                              isSelected 
                                ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-400/50 shadow-md font-bold scale-[1.02]' 
                                : hasLogged
                                ? 'bg-red-50/50 border-red-200 text-slate-800 hover:border-red-300'
                                : 'bg-slate-50/70 hover:bg-amber-50/40 border-slate-200 text-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1 border-b border-black/10 pb-1">
                              <span className="font-serif font-black text-sm">
                                {bodyMapMode === 'rashis' && item.rightSign}
                                {bodyMapMode === 'houses' && `House ${item.h}`}
                                {bodyMapMode === 'nakshatras' && item.rightSign}
                                {bodyMapMode === 'planets' && item.planet}
                              </span>
                              <div className="flex items-center gap-1">
                                {hasLogged && (
                                  <span className="px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase bg-red-600 text-white shadow-xs">
                                    Physical Ailment Active
                                  </span>
                                )}
                                <span className={`text-[9px] font-black font-mono px-1.5 py-0.5 rounded ${
                                  vuln.score > 65 ? 'bg-red-500 text-white' : vuln.score > 40 ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
                                }`}>
                                  {vuln.score}%
                                </span>
                              </div>
                            </div>

                            <p className={`text-[11px] leading-tight ${isSelected ? 'text-amber-100 font-medium' : 'text-slate-600 font-medium'}`}>
                              {bodyMapMode === 'nakshatras' ? `Nakshatras: ${item.nak}` : item.parts}
                            </p>

                            {hasLogged && (
                              <div className="mt-1.5 text-[9.5px] font-bold text-red-700 bg-red-100/80 px-2 py-0.5 rounded-lg border border-red-200 truncate">
                                🩺 Logged: {loggedSymptom.symptoms.join(', ')}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                  </div>
                </div>

                {/* Comparative Judgment Matrix Card (Astrological Vulnerability vs Real Physical Illness) */}
                {ailmentAlignment && realPhysicalAilments && (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 animate-in fade-in duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/10 pb-3">
                      <div>
                        <h4 className="text-sm font-extrabold text-amber-950 font-serif flex items-center gap-2">
                          <Stethoscope size={16} className="text-red-600 shrink-0" />
                          Comparative Judgment: Astrological Vulnerability vs. Real Physical Ailments
                        </h4>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Cross-referencing your birth chart vulnerabilities with your logged physical symptoms.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-700">Alignment Rating:</span>
                        <span className="px-3 py-1 bg-amber-600 text-white text-xs font-mono font-black rounded-xl shadow-xs">
                          {ailmentAlignment.alignmentPercentage}%
                        </span>
                        <button
                          type="button"
                          onClick={handleResetAilments}
                          className="text-[10px] text-slate-500 hover:text-red-600 font-medium underline transition ml-2 shrink-0"
                        >
                          Reset Symptoms
                        </button>
                      </div>
                    </div>

                    {/* Stats Summary Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="bg-red-50 border border-red-200 p-3 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-red-800">Confirmed Alignment</span>
                        <div className="text-lg font-black text-red-700 font-mono mt-0.5">
                          {ailmentAlignment.summaryStats.confirmedCount} Organs
                        </div>
                        <p className="text-[10px] text-red-800 leading-tight mt-1">High chart vulnerability + Active physical symptoms.</p>
                      </div>

                      <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-amber-800">Latent Risk</span>
                        <div className="text-lg font-black text-amber-700 font-mono mt-0.5">
                          {ailmentAlignment.summaryStats.latentCount} Organs
                        </div>
                        <p className="text-[10px] text-amber-800 leading-tight mt-1">Chart predicts vulnerability, no active symptoms yet.</p>
                      </div>

                      <div className="bg-sky-50 border border-sky-200 p-3 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-sky-800">Transitory Stress</span>
                        <div className="text-lg font-black text-sky-700 font-mono mt-0.5">
                          {ailmentAlignment.summaryStats.transitoryCount} Organs
                        </div>
                        <p className="text-[10px] text-sky-800 leading-tight mt-1">Active physical symptoms despite low natal chart score.</p>
                      </div>

                      <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-emerald-800">Optimal Balance</span>
                        <div className="text-lg font-black text-emerald-700 font-mono mt-0.5">
                          {ailmentAlignment.summaryStats.optimalCount} Organs
                        </div>
                        <p className="text-[10px] text-emerald-800 leading-tight mt-1">Clear chart status & no reported symptoms.</p>
                      </div>
                    </div>

                    {/* AI Judgement Trigger Button */}
                    <button
                      type="button"
                      onClick={() => handleAskAI({ type: 'alignment' })}
                      className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <Sparkles size={14} className="text-amber-200" />
                      Ask AI to Analyze Astrological Vulnerability vs Real Physical Illness
                    </button>
                  </div>
                )}

                {/* Selected Organ Detailed Box */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-amber-900/10 pb-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-amber-900 font-serif flex items-center gap-2">
                        House {selectedBodyPart} Body System Details ({ZODIAC_BODY_MAPPING[selectedBodyPart].sign})
                      </h4>
                      <span className="text-base font-black text-slate-900">
                        {medicalData.vulnerabilities[selectedBodyPart].organ}
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                      medicalData.vulnerabilities[selectedBodyPart].score > 65 
                        ? 'bg-red-50 text-red-700 border border-red-200' 
                        : medicalData.vulnerabilities[selectedBodyPart].score > 40 
                        ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      Vulnerability: {medicalData.vulnerabilities[selectedBodyPart].score}%
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-slate-900 font-bold">Anatomical parts & tissues:</strong> {medicalData.vulnerabilities[selectedBodyPart].part}
                  </p>
                  
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-700">
                    {medicalData.vulnerabilities[selectedBodyPart].desc}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs text-slate-700 font-medium bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <div>• Malefics in House: <strong className="text-amber-900">{medicalData.vulnerabilities[selectedBodyPart].hasMalefics ? 'Yes (Elevated)' : 'No (Clear)'}</strong></div>
                    <div>• Benefics in House: <strong className="text-amber-900">{medicalData.vulnerabilities[selectedBodyPart].beneficCount}</strong></div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAskAI({ type: 'organ', ...medicalData.vulnerabilities[selectedBodyPart] })}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <Sparkles size={14} className="text-amber-200" />
                    AI Analysis for {medicalData.vulnerabilities[selectedBodyPart].organ}
                  </button>
                </div>

              </div>
            )}

            {/* STEP 4: DISEASE RISK DASHBOARD */}
            {currentStep === 4 && (
              <div className="space-y-3.5 mt-4">
                <div className="text-[11px] font-bold text-amber-800 uppercase tracking-widest border-b border-amber-900/10 pb-1 mb-2">
                  Classic Vedic Health Stress Points (रोग लक्षण)
                </div>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-900/20">
                  {medicalData.alerts.map((alert, idx) => (
                    <div 
                      key={idx}
                      onClick={() => handleAskAI({ type: 'alert', ...alert })}
                      className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl cursor-pointer transition-all flex items-start justify-between gap-3 shadow-sm"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                            alert.level === 'High' ? 'bg-red-50 text-red-600 border border-red-100' : alert.level === 'Moderate' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {alert.level} Risk
                          </span>
                          <strong className="text-slate-900 text-xs font-serif">{alert.title}</strong>
                        </div>
                        <p className="text-[11px] text-slate-700 leading-relaxed italic pr-2">
                          "{alert.desc}"
                        </p>
                      </div>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAskAI({ type: 'alert', ...alert });
                        }}
                        className="text-[9.5px] bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded shrink-0 flex items-center gap-1 font-bold uppercase transition"
                      >
                        <Cpu size={10} /> AI
                      </button>
                    </div>
                  ))}
                </div>

                {/* CURRENT TIMELINE ALERTS */}
                <div className="flex items-center justify-between gap-4 border-b border-amber-900/10 pb-1.5 mb-2 mt-4">
                  <div className="text-[11px] font-bold text-amber-800 uppercase tracking-widest">
                    Current Timeline Alerts (गोचर एवं दशा)
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-amber-800">
                    <span className="text-[10px] text-amber-700 font-sans font-bold">Dasha Lord:</span>
                    <select 
                      value={currentDashaLord}
                      onChange={(e) => setCurrentDashaLord(e.target.value)}
                      className="bg-white text-slate-900 border border-slate-300 rounded px-1.5 py-0.5 outline-none font-bold text-[10px] shadow-sm"
                    >
                      {['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].map(lord => (
                        <option key={lord} value={lord}>{lord}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  {calculateHealthTriggers(coreAstro.lagnaIndex, currentDashaLord, transitPlacements).map((trigger, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3 border rounded-xl flex flex-col gap-1 transition-all ${trigger.color.replace('bg-red-950/30', 'bg-red-50').replace('text-red-300', 'text-red-700').replace('border-red-900/30', 'border-red-200').replace('bg-amber-950/20', 'bg-amber-50').replace('text-amber-200', 'text-amber-800').replace('border-amber-900/20', 'border-amber-200')}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider">{trigger.type}</span>
                        <span className="text-[9px] font-bold uppercase">{trigger.severity} Severity</span>
                      </div>
                      <p className="text-[11px] leading-relaxed font-medium">{trigger.message}</p>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* STEP 5: AYURVEDIC REMEDIES */}
            {currentStep === 5 && (
              <div className="space-y-4 mt-4">
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs space-y-3 shadow-sm">
                  <div className="font-bold text-emerald-900 font-serif text-sm border-b border-emerald-200 pb-1 flex items-center gap-1">
                    <span>🌿</span> {medicalData.remedy.type}
                  </div>
                  
                  <div className="space-y-2">
                    <p className="leading-relaxed text-slate-700">
                      <strong className="text-emerald-800">Diet Guidelines:</strong> {medicalData.remedy.diet}
                    </p>
                    <p className="leading-relaxed text-slate-700">
                      <strong className="text-emerald-800">Lifestyle routine:</strong> {medicalData.remedy.lifestyle}
                    </p>
                    <p className="leading-relaxed text-slate-700">
                      <strong className="text-emerald-800">Pacifying Herbs:</strong> {medicalData.remedy.herbs}
                    </p>
                    <p className="leading-relaxed text-slate-700">
                      <strong className="text-emerald-800">Remedial Yoga:</strong> {medicalData.remedy.yoga}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => handleAskAI({ type: 'remedy', ...medicalData.remedy })}
                    className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow mt-2 transition-colors"
                  >
                    <Sparkles size={11} />
                    Consult AI Guide for Ayurvedic Upayas
                  </button>
                </div>
              </div>
            )}

            {/* Bottom stepper controls */}
            <div className="mt-6 pt-4 border-t border-amber-900/10 flex items-center justify-between shrink-0">
              <button
                onClick={() => {
                  if (currentStep > 1) {
                    setCurrentStep(currentStep - 1);
                    setAiText('');
                    setAiError('');
                  }
                }}
                disabled={currentStep === 1}
                className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:opacity-100 text-slate-800 rounded-xl flex items-center gap-1 font-bold text-xs transition shadow-sm"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              
              <span className="text-[10px] text-amber-700 font-mono font-bold">
                Step {currentStep} of 5
              </span>
              
              <button
                onClick={() => {
                  if (currentStep < 5) {
                    setCurrentStep(currentStep + 1);
                    setAiText('');
                    setAiError('');
                  }
                }}
                disabled={currentStep === 5}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:opacity-100 text-white rounded-xl flex items-center gap-1 font-bold text-xs transition shadow-sm"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>

          </div>

        </div>

        {/* Right side: AI guidance console */}
        <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm min-h-[460px] flex flex-col justify-between">
          
          <div>
            <div className="flex items-center justify-between gap-1.5 border-b border-amber-900/10 pb-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Cpu className="text-amber-600 shrink-0" size={18} />
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-900">
                    Astro AI Wellness Guide
                  </h4>
                  <p className="text-[9px] text-slate-500 font-medium">Real-time Ayurvedic & preventative insight</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGenerateWellnessGuide}
                disabled={aiLoading}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shadow transition"
              >
                <Sparkles size={10} />
                AI Analysis
              </button>
            </div>
            
            {aiLoading && (
              <div className="flex flex-col items-center justify-center gap-2 text-amber-600 py-20 animate-pulse">
                <Loader2 className="animate-spin text-amber-500" size={24} />
                <span className="text-[10.5px] font-bold font-serif uppercase tracking-widest">Consulting Dhanvantari...</span>
              </div>
            )}
            
            {aiError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle size={15} className="shrink-0 mt-0.5 text-red-500" />
                <span>Error analyzing details: {aiError}</span>
              </div>
            )}
            
            {aiText && (
              <div className="space-y-3 animate-in fade-in duration-300">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl shadow-inner text-slate-800 font-serif leading-relaxed text-[11px] max-h-[340px] overflow-y-auto scrollbar-thin">
                  "{aiText}"
                </div>
                <AiReadingToolbar
                  text={aiText}
                  title="Medical Astrological Wellness Guidance"
                  profile={profile}
                  type="medical"
                  metadata={{
                    vitalityScore: medicalData?.vitalityScore,
                    dominantDosha: medicalData?.dosha?.dominant
                  }}
                  onRestore={(savedItem) => setAiText(savedItem.text)}
                  className="pt-1"
                />
                <div className="text-[8.5px] text-slate-500 leading-tight border-t border-slate-100 pt-2 italic">
                  Note: Astrological guidelines complement physical care. Consult a physician for all chronic diagnoses.
                </div>
              </div>
            )}
            
            {!aiLoading && !aiText && !aiError && (
              <div className="flex flex-col items-center justify-center text-center py-20 px-4 text-amber-700/60 gap-3">
                <BookOpen size={30} className="opacity-40 text-amber-600" />
                <p className="text-xs italic leading-normal font-medium text-slate-500">
                  Click the "AI Analysis" buttons inside any diagnostic step to generate tailored planetary wellness advice.
                </p>
                <AiReadingToolbar
                  text=""
                  profile={profile}
                  type="medical"
                  onRestore={(savedItem) => setAiText(savedItem.text)}
                />
              </div>
            )}
          </div>
          
          {/* Diagnostic score recap */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[10.5px] space-y-1 mt-4 shadow-sm">
            <div className="flex justify-between border-b border-slate-200 pb-1 mb-1">
              <strong className="text-amber-900 font-serif">Diagnostic Summary:</strong>
            </div>
            <div className="flex justify-between text-slate-600 font-medium">
              <span>Constitution Strength:</span>
              <span className="font-mono text-amber-700 font-bold">
                {clinicalVitality ? `${clinicalVitality.overallScore}% (Clinical)` : `${medicalData.vitalityScore}% (Astro)`}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 font-medium">
              <span>Dominant Dosha:</span>
              <span className="text-amber-700 capitalize font-bold">
                {clinicalDosha ? `${clinicalDosha.dominant} (Clinical)` : `${medicalData.dosha.dominant} (Astro)`}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 font-medium">
              <span>Severe Vulnerabilities:</span>
              <span className="font-mono text-amber-700 font-bold">
                {Object.values(medicalData.vulnerabilities).filter(v => v.score > 65).length} organs
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Clinical Dosha Prakriti Quiz Modal */}
      <PrakritiQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onSubmit={handleQuizSubmit}
        initialAnswers={clinicalDosha?.answers}
      />

      {/* Clinical Vitality (Ojas/Tejas/Prana) Quiz Modal */}
      <VitalityQuizModal
        isOpen={isVitalityQuizOpen}
        onClose={() => setIsVitalityQuizOpen(false)}
        onSubmit={handleVitalitySubmit}
        initialAnswers={clinicalVitality?.answers}
      />

      {/* Real Physical Ailments & Symptoms Modal */}
      <PhysicalAilmentModal
        isOpen={isAilmentModalOpen}
        onClose={() => setIsAilmentModalOpen(false)}
        onSubmit={handleAilmentSubmit}
        initialAilments={realPhysicalAilments?.ailments}
      />
    </div>
  );
}