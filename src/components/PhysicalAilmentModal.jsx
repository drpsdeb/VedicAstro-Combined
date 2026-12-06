import React, { useState, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Activity, Stethoscope, RefreshCw, Sparkles, Shield, Plus, Tag } from 'lucide-react';

export const AILMENT_BODY_ZONES = [
  {
    house: 1,
    sign: "Aries (मेष)",
    zone: "Head, Brain, Eyes & Face",
    symptoms: [
      "Migraines / Chronic Headaches",
      "Eye Strain / Vision Issues",
      "Facial Neuralgia / Sinus Pressure",
      "Dizziness / Vertigo / Lightheadedness",
      "Scalp / Head Tension"
    ]
  },
  {
    house: 2,
    sign: "Taurus (वृषभ)",
    zone: "Throat, Neck, Vocal Cords & Thyroid",
    symptoms: [
      "Thyroid Imbalance (Hypo / Hyper)",
      "Chronic Sore Throat / Pharyngitis",
      "Stiff Neck / Cervical Strain",
      "Vocal Cord Fatigue / Hoarseness",
      "Tonsillitis / Swollen Glands"
    ]
  },
  {
    house: 3,
    sign: "Gemini (मिथुन)",
    zone: "Hands, Arms, Shoulders & Lungs",
    symptoms: [
      "Frozen Shoulder / Shoulder Pain",
      "Asthma / Bronchial Tightness",
      "Hand Numbness / Carpal Tunnel",
      "Nervous Tremors in Hands",
      "Frequent Respiratory Infections"
    ]
  },
  {
    house: 4,
    sign: "Cancer (कर्क)",
    zone: "Chest, Breasts, Heart & Diaphragm",
    symptoms: [
      "Heart Palpitations / Chest Tightness",
      "Breast Tenderness / Fibroids",
      "Acid Reflux in Chest",
      "Diaphragm Tightness / Shallow Breath",
      "Fluid Retention in Upper Body"
    ]
  },
  {
    house: 5,
    sign: "Leo (सिंह)",
    zone: "Stomach, Upper Abdomen & Liver",
    symptoms: [
      "Hyperacidity / Heartburn / Ulcers",
      "Sluggish Liver / Fatty Liver",
      "Gallbladder Discomfort / Gallstones",
      "Upper Stomach Spasms after meals",
      "Pancreatic Enzymes Imbalance"
    ]
  },
  {
    house: 6,
    sign: "Virgo (कन्या)",
    zone: "Intestines, Digestive Tract & Colon",
    symptoms: [
      "IBS (Irritable Bowel Syndrome)",
      "Chronic Bloating & Abdominal Gas",
      "Constipation / Sluggish Elimination",
      "Food Intolerances & Allergies",
      "Malabsorption / Leaky Gut"
    ]
  },
  {
    house: 7,
    sign: "Libra (तुला)",
    zone: "Kidneys, Lower Back & Lumbar Region",
    symptoms: [
      "Lower Back Pain / Lumbar Stiffness",
      "Kidney Stones / Renal Gravel",
      "Frequent Urinary Tract Infections",
      "Water Retention & Puffy Lumbar",
      "Adrenal Exhaustion / Fatigue"
    ]
  },
  {
    house: 8,
    sign: "Scorpio (वृश्चिक)",
    zone: "Reproductive System & Excretory Organs",
    symptoms: [
      "Menstrual Cramps / PCOS / Irregularity",
      "Prostate Enlargement / Discomfort",
      "Hemorrhoids / Piles / Fissures",
      "Hormonal Imbalance / Low Libido",
      "Pelvic Congestion & Chronic Pain"
    ]
  },
  {
    house: 9,
    sign: "Sagittarius (धनु)",
    zone: "Thighs, Hips, Femur & Sciatic Nerve",
    symptoms: [
      "Sciatica / Radiating Leg Nerve Pain",
      "Hip Joint Osteoarthritis / Stiffness",
      "Thigh Muscle Cramps / Spasms",
      "Femur / Hip Bursitis",
      "Arterial Circulation in Lower Limbs"
    ]
  },
  {
    house: 10,
    sign: "Capricorn (मकर)",
    zone: "Knees, Bones, Joints & Skeletal System",
    symptoms: [
      "Knee Joint Arthritis / Popping / Pain",
      "Bone Density Loss / Osteopenia",
      "Chronic Tendonitis / Ligament Stiffness",
      "Cartilage Wear & Tear",
      "General Skeletal Joint Aches"
    ]
  },
  {
    house: 11,
    sign: "Aquarius (कुंभ)",
    zone: "Calves, Ankles, Shins & Circulation",
    symptoms: [
      "Varicose Veins / Venous Insufficiency",
      "Leg Swelling / Lower Edema",
      "Frequent Ankle Sprains / Weakness",
      "Shin Splints / Calf Cramps",
      "Poor Peripheral Blood Circulation"
    ]
  },
  {
    house: 12,
    sign: "Pisces (मीन)",
    zone: "Feet, Soles, Lymphatics & Epidermis",
    symptoms: [
      "Plantar Fasciitis / Heel Pain",
      "Lymphatic Swelling / Sluggish Lymph",
      "Cold Feet / Numb Soles",
      "Epidermal / Fungal Foot Rashes",
      "Chronic Sleep Disturbances / Insomnia"
    ]
  }
];

export default function PhysicalAilmentModal({ isOpen, onClose, onSubmit, initialAilments = {} }) {
  const [ailments, setAilments] = useState(initialAilments);
  const [customInputs, setCustomInputs] = useState({});

  useEffect(() => {
    if (isOpen) {
      setAilments(initialAilments || {});
      setCustomInputs({});
    }
  }, [isOpen, initialAilments]);

  if (!isOpen) return null;

  const toggleSymptom = (houseNum, symptomName) => {
    setAilments(prev => {
      const zoneData = prev[houseNum] || { symptoms: [], severity: 'Moderate' };
      const exists = zoneData.symptoms.includes(symptomName);
      const updatedSymptoms = exists
        ? zoneData.symptoms.filter(s => s !== symptomName)
        : [...zoneData.symptoms, symptomName];

      if (updatedSymptoms.length === 0) {
        const next = { ...prev };
        delete next[houseNum];
        return next;
      }

      return {
        ...prev,
        [houseNum]: {
          ...zoneData,
          symptoms: updatedSymptoms
        }
      };
    });
  };

  const handleAddCustom = (houseNum) => {
    const text = (customInputs[houseNum] || '').trim();
    if (!text) return;

    setAilments(prev => {
      const zoneData = prev[houseNum] || { symptoms: [], severity: 'Moderate' };
      if (!zoneData.symptoms.includes(text)) {
        return {
          ...prev,
          [houseNum]: {
            ...zoneData,
            symptoms: [...zoneData.symptoms, text]
          }
        };
      }
      return prev;
    });

    setCustomInputs(prev => ({ ...prev, [houseNum]: '' }));
  };

  const setSeverity = (houseNum, severity) => {
    setAilments(prev => {
      const zoneData = prev[houseNum] || { symptoms: [], severity: 'Moderate' };
      return {
        ...prev,
        [houseNum]: {
          ...zoneData,
          severity
        }
      };
    });
  };

  const reportedZoneCount = Object.keys(ailments).length;
  const totalSymptomsLogged = Object.values(ailments).reduce((acc, curr) => acc + (curr.symptoms?.length || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = {
      ailments,
      reportedZoneCount,
      totalSymptomsLogged,
      timestamp: new Date().toISOString()
    };
    onSubmit(result);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-slate-900 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-amber-900/10 bg-[#fdfbf7] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-600 shrink-0">
              <Stethoscope size={22} />
            </div>
            <div>
              <h3 className="text-base font-extrabold font-serif text-amber-950 flex items-center gap-2">
                Report Real Physical Symptoms & Ailments
              </h3>
              <p className="text-xs text-amber-800/80 font-medium">
                Log your active physical symptoms across the 12 body regions to evaluate chart alignment.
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
        <div className="p-5 overflow-y-auto space-y-5 flex-1 bg-white scrollbar-thin scrollbar-thumb-amber-900/20">
          
          {/* Progress Tracker */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <span className="flex items-center gap-1.5 font-serif text-slate-800">
              <Activity size={15} className="text-red-500" />
              Physical Symptom Log Summary
            </span>
            <span className="font-mono text-amber-700">
              {reportedZoneCount} Body Zones ({totalSymptomsLogged} Symptoms Logged)
            </span>
          </div>

          {/* 12 Zones Grid */}
          <div className="space-y-4">
            {AILMENT_BODY_ZONES.map((z) => {
              const zoneData = ailments[z.house];
              const selectedSymptoms = zoneData?.symptoms || [];
              const severity = zoneData?.severity || 'Moderate';
              const hasSelected = selectedSymptoms.length > 0;

              return (
                <div 
                  key={z.house} 
                  className={`p-4 rounded-2xl border transition-all duration-200 ${
                    hasSelected 
                      ? 'bg-amber-50/40 border-amber-300 shadow-sm ring-1 ring-amber-400/30' 
                      : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/70 pb-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-700 text-white font-mono text-xs font-black flex items-center justify-center shrink-0">
                        H{z.house}
                      </span>
                      <div>
                        <strong className="text-xs font-bold text-slate-900 font-serif">{z.zone}</strong>
                        <span className="text-[10px] text-amber-800 font-medium ml-2">({z.sign})</span>
                      </div>
                    </div>

                    {hasSelected && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Severity:</span>
                        {['Mild', 'Moderate', 'Severe'].map((sev) => (
                          <button
                            key={sev}
                            type="button"
                            onClick={() => setSeverity(z.house, sev)}
                            className={`px-2 py-0.5 rounded text-[9.5px] font-bold transition ${
                              severity === sev 
                                ? (sev === 'Severe' ? 'bg-red-600 text-white' : sev === 'Moderate' ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white')
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {sev}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {z.symptoms.map((symptom, idx) => {
                      const isChecked = selectedSymptoms.includes(symptom);

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleSymptom(z.house, symptom)}
                          className={`p-2 rounded-xl text-left border text-[11px] font-medium transition flex items-center justify-between ${
                            isChecked 
                              ? 'bg-amber-600 text-white border-amber-700 font-bold shadow-xs' 
                              : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50/40'
                          }`}
                        >
                          <span className="pr-2">{symptom}</span>
                          {isChecked && <CheckCircle size={14} className="shrink-0 text-amber-200" />}
                        </button>
                      );
                    })}

                    {/* Custom symptoms logged for this house */}
                    {selectedSymptoms.filter(s => !z.symptoms.includes(s)).map((customSymp, idx) => (
                      <div
                        key={`custom-${idx}`}
                        className="p-2 rounded-xl border text-[11px] font-bold bg-red-600 text-white border-red-700 flex items-center justify-between shadow-xs"
                      >
                        <span className="pr-2 flex items-center gap-1">
                          <Tag size={12} className="text-red-200 shrink-0" />
                          {customSymp}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSymptom(z.house, customSymp)}
                          className="w-4 h-4 rounded-full bg-red-700 hover:bg-red-800 text-white flex items-center justify-center transition shrink-0"
                          title="Remove custom symptom"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Custom Symptom Input Bar */}
                  <div className="mt-2.5 flex items-center gap-2 pt-2 border-t border-slate-200/60">
                    <input
                      type="text"
                      placeholder={`Add custom symptom / diagnosed disease for ${z.zone.split('&')[0]}...`}
                      value={customInputs[z.house] || ''}
                      onChange={(e) => setCustomInputs(prev => ({ ...prev, [z.house]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustom(z.house);
                        }
                      }}
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-300 focus:border-amber-500 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCustom(z.house)}
                      className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold text-xs flex items-center gap-1 transition shadow-xs shrink-0"
                    >
                      <Plus size={13} /> Add Custom
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-[#fdfbf7] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => setAilments({})}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition px-2 py-1"
          >
            <RefreshCw size={12} /> Clear All Symptoms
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
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition shadow-md flex items-center gap-1.5"
            >
              <Sparkles size={14} /> Save Physical Symptoms ({totalSymptomsLogged} Symptoms)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
