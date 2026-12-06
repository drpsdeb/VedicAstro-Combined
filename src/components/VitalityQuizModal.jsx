import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle, Shield, Zap, Wind, RefreshCw } from 'lucide-react';

export const VITALITY_QUESTIONS = [
  // --------------------------------------------------------------------------
  // OJAS (Vitality, Immunity, & Endurance)
  // --------------------------------------------------------------------------
  {
    id: 1,
    energy: "Ojas",
    energyLabel: "Ojas (Vitality & Immunity)",
    title: "Morning Vitality & Refreshment",
    question: "How do you feel when waking up in the morning?",
    options: [
      { pts: 10, level: "High Ojas", label: "Refreshed & Vibrant", sub: "Wake up feeling refreshed, vibrant, consistent physical energy, ready for the day" },
      { pts: 5, level: "Moderate Ojas", label: "Moderate Morning Energy", sub: "Needs some time/coffee to wake up, moderate energy baseline" },
      { pts: 0, level: "Low Ojas", label: "Heavy & Exhausted", sub: "Chronic fatigue, wake up heavy, unmotivated, or exhausted" }
    ]
  },
  {
    id: 2,
    energy: "Ojas",
    energyLabel: "Ojas (Vitality & Immunity)",
    title: "Immune System Resistance",
    question: "How resilient is your physical immune system?",
    options: [
      { pts: 10, level: "High Ojas", label: "Strong & Resilient", sub: "Rarely fall sick, quick recovery from seasonal shifts" },
      { pts: 5, level: "Moderate Ojas", label: "Occasional Vulnerability", sub: "Occasional seasonal cold or flu once/twice a year" },
      { pts: 0, level: "Low Ojas", label: "Frequent Infections", sub: "Frequent infections, slow recovery, delicate immune defense" }
    ]
  },
  {
    id: 3,
    energy: "Ojas",
    energyLabel: "Ojas (Vitality & Immunity)",
    title: "Endurance & Skin Radiance",
    question: "How would you rate your physical stamina and skin glow?",
    options: [
      { pts: 10, level: "High Ojas", label: "High Stamina & Healthy Glow", sub: "Consistent physical endurance throughout day, healthy radiant skin" },
      { pts: 5, level: "Moderate Ojas", label: "Moderate Stamina", sub: "Average endurance, occasional dry patches or skin dullness" },
      { pts: 0, level: "Low Ojas", label: "Fatigue & Dry Skin", sub: "Rapid physical fatigue, dry/cracking skin, general feeling of heaviness" }
    ]
  },

  // --------------------------------------------------------------------------
  // TEJAS (Metabolic Fire & Clarity)
  // --------------------------------------------------------------------------
  {
    id: 4,
    energy: "Tejas",
    energyLabel: "Tejas (Metabolic Fire & Clarity)",
    title: "Digestive Fire (Agni)",
    question: "How effectively does your stomach digest meals?",
    options: [
      { pts: 10, level: "High Tejas", label: "Strong & Clean Digestion", sub: "Good digestion, smooth absorption, no gas or uncomfortable bloating" },
      { pts: 5, level: "Moderate Tejas", label: "Occasional Indigestion", sub: "Occasional mild gas, acidity, or sluggishness after heavy meals" },
      { pts: 0, level: "Low Tejas", label: "Poor Digestion & Bloating", sub: "Frequent gas, uncomfortable bloating, acid reflux, or food heaviness" }
    ]
  },
  {
    id: 5,
    energy: "Tejas",
    energyLabel: "Tejas (Metabolic Fire & Clarity)",
    title: "Mental Sharpness & Memory",
    question: "How clear is your mental focus and memory recall?",
    options: [
      { pts: 10, level: "High Tejas", label: "Sharp Memory & Bright Focus", sub: "Bright complexion, sharp memory, quick processing of new information" },
      { pts: 5, level: "Moderate Tejas", label: "Average Focus", sub: "Moderate mental clarity, occasional forgetfulness under stress" },
      { pts: 0, level: "Low Tejas", label: "Cloudy Thinking & Fog", sub: "Dull or cloudy thinking, brain fog, difficulty retaining details" }
    ]
  },
  {
    id: 6,
    energy: "Tejas",
    energyLabel: "Tejas (Metabolic Fire & Clarity)",
    title: "Emotional Processing",
    question: "How well do you process and digest emotional stress?",
    options: [
      { pts: 10, level: "High Tejas", label: "Processes Stress Effectively", sub: "Calm emotional processing, easily lets go of tension and negative experiences" },
      { pts: 5, level: "Moderate Tejas", label: "Slower Resolution", sub: "Dwells on stressful experiences for a day or two before resolving" },
      { pts: 0, level: "Low Tejas", label: "Emotional Indigestion", sub: "Inability to digest thoughts/experiences, holding onto emotional resentment/anxiety" }
    ]
  },

  // --------------------------------------------------------------------------
  // PRANA (Life Force & Mental Calmness)
  // --------------------------------------------------------------------------
  {
    id: 7,
    energy: "Prana",
    energyLabel: "Prana (Life Force & Breath)",
    title: "Respiratory Energy & Breath",
    question: "How does your breathing feel throughout the day?",
    options: [
      { pts: 10, level: "High Prana", label: "Deep & Enthusiastic Breath", sub: "Full, deep breath, unobstructed airway, abundant life force" },
      { pts: 5, level: "Moderate Prana", label: "Normal Breath", sub: "Normal breath rhythm, slight tightness only during heavy exertion" },
      { pts: 0, level: "Low Prana", label: "Shallow or Short Breath", sub: "Shallow breathing, frequent shortness of breath or chest tightness" }
    ]
  },
  {
    id: 8,
    energy: "Prana",
    energyLabel: "Prana (Life Force & Breath)",
    title: "Nervous System & Mind Calmness",
    question: "How calm and steady is your mental and nervous energy?",
    options: [
      { pts: 10, level: "High Prana", label: "Steady & Calm Energy", sub: "Calm mental energy, high creativity, resilient nerves, relaxed composure" },
      { pts: 5, level: "Moderate Prana", label: "Occasional Restlessness", sub: "Occasional mental tension or restlessness during busy weeks" },
      { pts: 0, level: "Low Prana", label: "Anxiety & Nervous Trembling", sub: "Anxiety, nervousness, trembling/shakiness, easily overwhelmed mind" }
    ]
  },
  {
    id: 9,
    energy: "Prana",
    energyLabel: "Prana (Life Force & Breath)",
    title: "General Disposition & Alertness",
    question: "What best characterizes your daily outlook and disposition?",
    options: [
      { pts: 10, level: "High Prana", label: "Positive & Alert Disposition", sub: "Enthusiastic, alert, positive, naturally optimistic outlook" },
      { pts: 5, level: "Moderate Prana", label: "Balanced & Neutral", sub: "Stable mood, neutral daily disposition" },
      { pts: 0, level: "Low Prana", label: "Scattered & Overwhelmed", sub: "Low enthusiasm, scattered thoughts, easily fatigued or withdrawn" }
    ]
  }
];

export default function VitalityQuizModal({ isOpen, onClose, onSubmit, initialAnswers = {} }) {
  const [answers, setAnswers] = useState(initialAnswers);

  useEffect(() => {
    if (isOpen) {
      setAnswers(initialAnswers || {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectOption = (questionId, pts) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: pts
    }));
  };

  const answeredCount = Object.keys(answers).length;
  const isComplete = answeredCount === VITALITY_QUESTIONS.length; // 9

  const handleSubmit = (e) => {
    e.preventDefault();
    if (answeredCount < 3) return; // Require at least 3 answered

    // Group points
    let ojasPts = 0;
    let tejasPts = 0;
    let pranaPts = 0;

    VITALITY_QUESTIONS.forEach(q => {
      const pts = answers[q.id] ?? 5; // Default 5 if unanswered
      if (q.energy === 'Ojas') ojasPts += pts;
      if (q.energy === 'Tejas') tejasPts += pts;
      if (q.energy === 'Prana') pranaPts += pts;
    });

    const ojasScore = Math.round((ojasPts / 30) * 100);
    const tejasScore = Math.round((tejasPts / 30) * 100);
    const pranaScore = Math.round((pranaPts / 30) * 100);
    const overallScore = Math.round((ojasScore + tejasScore + pranaScore) / 3);

    let constitutionType = "Good clinical vitality & balanced subtle energies";
    if (overallScore >= 80) constitutionType = "High Ojas, Tejas & Prana — Vibrant immunity & clarity";
    else if (overallScore >= 60) constitutionType = "Moderate clinical vitality — Normal resistance";
    else if (overallScore >= 45) constitutionType = "Delicate subtle energy — Requires Ojas building & rest";
    else constitutionType = "Depleted Ojas & Prana — Prone to chronic fatigue & seasonal stress";

    const result = {
      overallScore,
      ojasScore,
      tejasScore,
      pranaScore,
      constitutionType,
      answers,
      answeredCount,
      timestamp: new Date().toISOString()
    };

    onSubmit(result);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-slate-900 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-amber-900/10 bg-[#fdfbf7] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 shrink-0">
              <Shield size={22} />
            </div>
            <div>
              <h3 className="text-base font-extrabold font-serif text-amber-950 flex items-center gap-2">
                Clinical Vitality Assessment (Ojas, Tejas & Prana)
              </h3>
              <p className="text-xs text-amber-800/80 font-medium">
                Assess physical immunity (Ojas), metabolic fire (Tejas), and life force (Prana).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition shrink-0"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Question Content (Scrollable) */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 bg-white scrollbar-thin scrollbar-thumb-amber-900/20">
          
          {/* Progress Tracker */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="flex items-center gap-1.5 font-serif text-slate-800">
              <Shield size={14} className="text-amber-600" />
              Subtle Energy Diagnostic Progress
            </span>
            <span className="font-mono text-amber-700">{answeredCount} of {VITALITY_QUESTIONS.length} Answered</span>
          </div>

          {VITALITY_QUESTIONS.map((q) => {
            const selectedPts = answers[q.id];
            const iconMap = {
              Ojas: <Shield size={13} className="text-amber-600" />,
              Tejas: <Zap size={13} className="text-red-500" />,
              Prana: <Wind size={13} className="text-sky-500" />
            };

            return (
              <div key={q.id} className="space-y-2.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    {iconMap[q.energy]}
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-900">
                      {q.energyLabel}
                    </span>
                  </div>
                  {selectedPts !== undefined && (
                    <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle size={12} /> Selected
                    </span>
                  )}
                </div>
                
                <div>
                  <span className="text-xs font-bold text-slate-900 font-serif">Q{q.id}. {q.title}</span>
                  <p className="text-xs text-slate-600 mt-0.5">{q.question}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {q.options.map((opt, idx) => {
                    const isSelected = selectedPts === opt.pts;
                    const levelBgMap = {
                      "High Ojas": isSelected ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/30' : 'border-slate-200 hover:border-amber-300 hover:bg-amber-50/40',
                      "High Tejas": isSelected ? 'border-red-500 bg-red-50 text-red-950 ring-2 ring-red-400/30' : 'border-slate-200 hover:border-red-300 hover:bg-red-50/40',
                      "High Prana": isSelected ? 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-400/30' : 'border-slate-200 hover:border-sky-300 hover:bg-sky-50/40',
                      "Moderate Ojas": isSelected ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/30' : 'border-slate-200 hover:border-amber-300 hover:bg-amber-50/40',
                      "Moderate Tejas": isSelected ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/30' : 'border-slate-200 hover:border-amber-300 hover:bg-amber-50/40',
                      "Moderate Prana": isSelected ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/30' : 'border-slate-200 hover:border-amber-300 hover:bg-amber-50/40',
                      "Low Ojas": isSelected ? 'border-slate-500 bg-slate-100 text-slate-950 ring-2 ring-slate-400/30' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-100/60',
                      "Low Tejas": isSelected ? 'border-slate-500 bg-slate-100 text-slate-950 ring-2 ring-slate-400/30' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-100/60',
                      "Low Prana": isSelected ? 'border-slate-500 bg-slate-100 text-slate-950 ring-2 ring-slate-400/30' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-100/60',
                    };

                    const defaultStyle = isSelected 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-400/30' 
                      : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40';

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, opt.pts)}
                        className={`p-3 rounded-2xl border text-left transition-all duration-150 flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${levelBgMap[opt.level] || defaultStyle}`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-900 leading-tight">{opt.label}</span>
                            <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                              opt.pts === 10 ? 'bg-emerald-600 text-white' : opt.pts === 5 ? 'bg-amber-500 text-white' : 'bg-slate-500 text-white'
                            }`}>
                              {opt.pts === 10 ? 'High' : opt.pts === 5 ? 'Med' : 'Low'}
                            </span>
                          </div>
                          <p className="text-[10.5px] leading-snug text-slate-600">
                            {opt.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-[#fdfbf7] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition px-2 py-1"
          >
            <RefreshCw size={12} /> Clear Choices
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={answeredCount < 3}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 disabled:hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition shadow-md flex items-center gap-1.5"
            >
              <Sparkles size={14} /> Submit Vitality Assessment ({answeredCount}/9)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
