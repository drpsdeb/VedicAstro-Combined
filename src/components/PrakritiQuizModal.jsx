import React, { useState, useEffect, useMemo } from 'react';
import { X, Sparkles, CheckCircle, Leaf, Activity, RefreshCw, Filter, Search } from 'lucide-react';

export const QUIZ_CATEGORIES = {
  all: "All Characteristics (30)",
  physical: "Physical Traits (8)",
  physiology: "Physiology & Metabolism (11)",
  mind: "Mind & Behavior (11)"
};

export const QUIZ_QUESTIONS = [
  // --------------------------------------------------------------------------
  // PHYSICAL TRAITS (1-8)
  // --------------------------------------------------------------------------
  {
    id: 1,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Body Frame",
    question: "How would you describe your natural physical body structure?",
    options: [
      { id: 'V', label: "Thin and Lean", dosha: "Vata", sub: "Bones and veins appear prominent, light frame" },
      { id: 'P', label: "Medium", dosha: "Pitta", sub: "Balanced muscle and fat distribution, athletic build" },
      { id: 'K', label: "Well Built", dosha: "Kapha", sub: "Strong and stable physique, solid heavy structure" }
    ]
  },
  {
    id: 2,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Type of Hair",
    question: "What best describes your hair texture and condition?",
    options: [
      { id: 'V', label: "Dry with Split Ends", dosha: "Vata", sub: "Coarse, brittle, rough texture" },
      { id: 'P', label: "Normal / Thin", dosha: "Pitta", sub: "Fine texture, prone to early hair fall or thinning" },
      { id: 'K', label: "Greasy & Heavy", dosha: "Kapha", sub: "Thick, lustrous, wavy, abundant hair" }
    ]
  },
  {
    id: 3,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Colour of Hair",
    question: "What is your natural hair color and aging pattern?",
    options: [
      { id: 'V', label: "Pale Brown & Brittle", dosha: "Vata", sub: "Dull or uneven color tone" },
      { id: 'P', label: "Reddish / Light Brown", dosha: "Pitta", sub: "Prone to greying early in life" },
      { id: 'K', label: "Jet Black", dosha: "Kapha", sub: "Color remains rich and stable for long time" }
    ]
  },
  {
    id: 4,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Skin Texture",
    question: "How does your skin feel and respond to weather?",
    options: [
      { id: 'V', label: "Dry & Rough", dosha: "Vata", sub: "Prone to cracking, dehydration, feels cool to touch" },
      { id: 'P', label: "Soft & Warm", dosha: "Pitta", sub: "More sweating, acne prone, reacts quickly to heat & sun" },
      { id: 'K', label: "Moist & Greasy", dosha: "Kapha", sub: "Naturally oily, smooth, thick, good elasticity" }
    ]
  },
  {
    id: 5,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Complexion",
    question: "What is your natural skin tone and appearance?",
    options: [
      { id: 'V', label: "Dark / Blackish", dosha: "Vata", sub: "Skin may look dull or unevenly toned" },
      { id: 'P', label: "Pinkish / Red / Coppery", dosha: "Pitta", sub: "Warm undertones, flushes easily, freckles" },
      { id: 'K', label: "Fair to Whitish / Glowing", dosha: "Kapha", sub: "Even-toned, clear, bright and attractive" }
    ]
  },
  {
    id: 6,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Body Weight",
    question: "How does your weight behave over time?",
    options: [
      { id: 'V', label: "Low / Underweight", dosha: "Vata", sub: "Difficult to put on weight" },
      { id: 'P', label: "Medium", dosha: "Pitta", sub: "Can easily lose or gain weight based on effort" },
      { id: 'K', label: "Overweight / Heavy", dosha: "Kapha", sub: "Gains weight easily, difficult to lose weight" }
    ]
  },
  {
    id: 7,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Nails",
    question: "How would you describe the strength and color of your nails?",
    options: [
      { id: 'V', label: "Blackish / Small / Brittle", dosha: "Vata", sub: "Breaks easily, rough edges" },
      { id: 'P', label: "Reddish & Small", dosha: "Pitta", sub: "Pliable, warm pinkish hue" },
      { id: 'K', label: "Pinkish, Big & Smooth", dosha: "Kapha", sub: "Strong, symmetrical, polished look" }
    ]
  },
  {
    id: 8,
    categoryKey: "physical",
    categoryLabel: "Physical Traits",
    title: "Size and Color of Teeth",
    question: "What characterizes your dental structure?",
    options: [
      { id: 'V', label: "Irregular / Blackish", dosha: "Vata", sub: "Very big or very small, crooked or spaced" },
      { id: 'P', label: "Medium Sized / Yellowish", dosha: "Pitta", sub: "Soft gums, sensitive to heat" },
      { id: 'K', label: "Large & Shining White", dosha: "Kapha", sub: "Strong, well-aligned, healthy gums" }
    ]
  },

  // --------------------------------------------------------------------------
  // PHYSIOLOGY & METABOLISM (9, 13-14, 17-20, 22-23, 28-29)
  // --------------------------------------------------------------------------
  {
    id: 9,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Pace of Performing Work",
    question: "At what speed do you execute daily physical tasks?",
    options: [
      { id: 'V', label: "Fast / Always in Hurry", dosha: "Vata", sub: "Restless movement, restless energy" },
      { id: 'P', label: "Medium & Energetic", dosha: "Pitta", sub: "Goal-directed, efficient, purposeful" },
      { id: 'K', label: "Slow & Steady", dosha: "Kapha", sub: "Methodical, unhurried, graceful pace" }
    ]
  },
  {
    id: 13,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Sleep Pattern",
    question: "What is your typical night's sleep quality?",
    options: [
      { id: 'V', label: "Interrupted & Less", dosha: "Vata", sub: "Light sleep, active dreaming, tendency for insomnia" },
      { id: 'P', label: "Moderate & Sound", dosha: "Pitta", sub: "Efficient rest, wakes up alert" },
      { id: 'K', label: "Sleepy & Deep", dosha: "Kapha", sub: "Heavy prolonged sleep, hard to wake up in mornings" }
    ]
  },
  {
    id: 14,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Intolerance to Weather Conditions",
    question: "Which weather condition bothers you the most?",
    options: [
      { id: 'V', label: "Aversion to Cold", dosha: "Vata", sub: "Dislikes cold, drafty, wind weather" },
      { id: 'P', label: "Aversion to Heat", dosha: "Pitta", sub: "Dislikes hot weather and direct sun" },
      { id: 'K', label: "Aversion to Damp / Cold", dosha: "Kapha", sub: "Dislikes moist, rainy, and cool humid weather" }
    ]
  },
  {
    id: 17,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Eating Habit",
    question: "How do you chew and consume your meals?",
    options: [
      { id: 'V', label: "Eats Quickly", dosha: "Vata", sub: "Swallows without chewing properly, eats on the go" },
      { id: 'P', label: "Moderate Speed", dosha: "Pitta", sub: "Enjoys meal times, eats efficiently" },
      { id: 'K', label: "Chews Food Properly", dosha: "Kapha", sub: "Eats slowly, savors flavors, relaxed posture" }
    ]
  },
  {
    id: 18,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Hunger & Appetite",
    question: "How does your appetite behave day-to-day?",
    options: [
      { id: 'V', label: "Irregular Pattern", dosha: "Vata", sub: "Hungry at odd times, forgets meals, fluctuates" },
      { id: 'P', label: "Strong & Sharp", dosha: "Pitta", sub: "Cannot tolerate skipping meals, gets hangry/irritable" },
      { id: 'K', label: "Mild / Slow Hunger", dosha: "Kapha", sub: "Can easily skip meals, steady controlled appetite" }
    ]
  },
  {
    id: 19,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Body Temperature",
    question: "What is your baseline body temperature feel?",
    options: [
      { id: 'V', label: "Cold Hands & Feet", dosha: "Vata", sub: "Overall body temperature feels lower than normal" },
      { id: 'P', label: "Warm Face & Forehead", dosha: "Pitta", sub: "Body temperature tends to be higher than normal" },
      { id: 'K', label: "Normal / Cool Extremities", dosha: "Kapha", sub: "Balanced core temperature, slightly cool hands" }
    ]
  },
  {
    id: 20,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Joints & Skeleton",
    question: "How do your joints feel during movement?",
    options: [
      { id: 'V', label: "Dry & Cracking Joints", dosha: "Vata", sub: "Clicking sounds on movement, prone to stiffness & pain" },
      { id: 'P', label: "Flexible & Strong", dosha: "Pitta", sub: "Moderate lubrication, prone to inflammation with overuse" },
      { id: 'K', label: "Large & Lubricated", dosha: "Kapha", sub: "Stable joints, bears heavy weight easily, low wear & tear" }
    ]
  },
  {
    id: 22,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Body Energy & Stamina",
    question: "How does your physical stamina hold up across the day?",
    options: [
      { id: 'V', label: "Low in Evening", dosha: "Vata", sub: "Quick bursts of energy, fatigues after little work" },
      { id: 'P', label: "Moderate Stamina", dosha: "Pitta", sub: "Gets tired after medium focused work" },
      { id: 'K', label: "Excellent Endurance", dosha: "Kapha", sub: "High energy throughout the day, not easily fatigued" }
    ]
  },
  {
    id: 23,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Eyeball Movement",
    question: "How do your eyes naturally behave during focus?",
    options: [
      { id: 'V', label: "Unsteady / Fast Moving", dosha: "Vata", sub: "Darts around quickly, dry eyes" },
      { id: 'P', label: "Moving Slowly", dosha: "Pitta", sub: "Sharp gaze, sensitive to light" },
      { id: 'K', label: "Steady & Calm", dosha: "Kapha", sub: "Large, attractive, clear whites of eyes" }
    ]
  },
  {
    id: 28,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Bowel Movements",
    question: "What is your typical digestion elimination character?",
    options: [
      { id: 'V', label: "Dry / Hard / Scanty", dosha: "Vata", sub: "Prone to constipation or gas" },
      { id: 'P', label: "Soft / Loose Stools", dosha: "Pitta", sub: "Yellowish, frequent, burning sensation" },
      { id: 'K', label: "Heavy & Sticky", dosha: "Kapha", sub: "Thick, slow elimination, regular" }
    ]
  },
  {
    id: 29,
    categoryKey: "physiology",
    categoryLabel: "Physiology & Metabolism",
    title: "Walking Pace",
    question: "What is your natural walking speed?",
    options: [
      { id: 'V', label: "Quick & Fast", dosha: "Vata", sub: "Long rapid steps, hurried gait" },
      { id: 'P', label: "Average & Purposeful", dosha: "Pitta", sub: "Steady, confident stride" },
      { id: 'K', label: "Slow & Short Steps", dosha: "Kapha", sub: "Graceful, relaxed, measured walking" }
    ]
  },

  // --------------------------------------------------------------------------
  // MIND & BEHAVIOR (10-12, 15-16, 21, 24-27, 30)
  // --------------------------------------------------------------------------
  {
    id: 10,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Mental Activity",
    question: "How would you describe your mental pace?",
    options: [
      { id: 'V', label: "Quick & Restless", dosha: "Vata", sub: "Racing thoughts, highly creative, easily distracted" },
      { id: 'P', label: "Smart & Aggressive", dosha: "Pitta", sub: "Sharp intellect, analytical, goal-oriented" },
      { id: 'K', label: "Calm & Stable", dosha: "Kapha", sub: "Tranquil mind, patient, thoughtful planner" }
    ]
  },
  {
    id: 11,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Memory Type",
    question: "How does your memory recall function?",
    options: [
      { id: 'V', label: "Short-Term Memory Bad", dosha: "Vata", sub: "Remembers recent items poorly, forgets names" },
      { id: 'P', label: "Good Overall Memory", dosha: "Pitta", sub: "Sharp recall of facts, figures, and details" },
      { id: 'K', label: "Long-Term is Best", dosha: "Kapha", sub: "Takes time to learn, but never forgets once stored" }
    ]
  },
  {
    id: 12,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Grasping Power",
    question: "How quickly do you absorb new information?",
    options: [
      { id: 'V', label: "Grasps Quickly, Forgets Fast", dosha: "Vata", sub: "Understands instantly, but forgets rapidly" },
      { id: 'P', label: "Grasps Quickly & Completely", dosha: "Pitta", sub: "Thorough comprehension, retains systematically" },
      { id: 'K', label: "Grasps Slowly, Retains Long", dosha: "Kapha", sub: "Needs repetition initially, then retains indefinitely" }
    ]
  },
  {
    id: 15,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Reactions Under Adverse Situation",
    question: "How do you instinctively react to sudden stress or conflict?",
    options: [
      { id: 'V', label: "Anxiety & Worry", dosha: "Vata", sub: "Fearful, nervous agitation, overthinking" },
      { id: 'P', label: "Anger & Aggression", dosha: "Pitta", sub: "Irritable, critical, confrontational tone" },
      { id: 'K', label: "Calm & Reclusive", dosha: "Kapha", sub: "Withdraws silently, stays passive, depressive slump" }
    ]
  },
  {
    id: 16,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Mood Stability",
    question: "How frequently do your moods shift?",
    options: [
      { id: 'V', label: "Changes Very Quickly", dosha: "Vata", sub: "Frequent mood swings, excitement to anxiety fast" },
      { id: 'P', label: "Changes Slowly / Focused", dosha: "Pitta", sub: "Intense focus, prone to annoyance if disturbed" },
      { id: 'K', label: "Stable & Composed", dosha: "Kapha", sub: "Rarely disturbed, emotionally balanced and steady" }
    ]
  },
  {
    id: 21,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "General Temperament",
    question: "What core personality traits describe you best?",
    options: [
      { id: 'V', label: "Timid & Nervous", dosha: "Vata", sub: "Insecure at times, easily worried, sensitive" },
      { id: 'P', label: "Bold & Confident", dosha: "Pitta", sub: "Strong sense of ego, natural leader, competitive" },
      { id: 'K', label: "Calm & Forgiving", dosha: "Kapha", sub: "Patient, compassionate, loyal, emotionally steady" }
    ]
  },
  {
    id: 24,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Quality of Voice",
    question: "What is your natural speaking voice quality?",
    options: [
      { id: 'V', label: "Dry / Rough / Hoarse", dosha: "Vata", sub: "Speech may break or lack clarity, tone changes" },
      { id: 'P', label: "Sharp & Commanding", dosha: "Pitta", sub: "Clear pronunciation, authoritative or intense tone" },
      { id: 'K', label: "Soft & Pleasant", dosha: "Kapha", sub: "Deep, soothing, steady and well-modulated voice" }
    ]
  },
  {
    id: 25,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Dream Themes",
    question: "What recurring themes appear in your dreams?",
    options: [
      { id: 'V', label: "Sky / Wind / Flying", dosha: "Vata", sub: "Flying objects, running, confusion, falling" },
      { id: 'P', label: "Fire / Light / Action", dosha: "Pitta", sub: "Bright colors, violence, competition, vivid drama" },
      { id: 'K', label: "Water / Gardens / Lakes", dosha: "Kapha", sub: "Placid scenes, nature, romantic, calm dreams" }
    ]
  },
  {
    id: 26,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Social Relations",
    question: "How do you connect with friends and social circles?",
    options: [
      { id: 'V', label: "Prefers Small Groups", dosha: "Vata", sub: "Makes few friends, relationships may be short-lived" },
      { id: 'P', label: "Purposeful Socializing", dosha: "Pitta", sub: "Good number of friends, can be dominant in groups" },
      { id: 'K', label: "Deep Long-Lasting Bonds", dosha: "Kapha", sub: "Loves to socialize, loyal, caring & dependable friend" }
    ]
  },
  {
    id: 27,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Wealth & Spending",
    question: "What is your approach to money and savings?",
    options: [
      { id: 'V', label: "Spends Impulsively", dosha: "Vata", sub: "Little long-term savings plan, finances fluctuate" },
      { id: 'P', label: "Spends on Quality", dosha: "Pitta", sub: "Saves steadily, spends on high-value/luxury items" },
      { id: 'K', label: "Strong Savings Habit", dosha: "Kapha", sub: "Careful, conservative spender, builds wealth steadily" }
    ]
  },
  {
    id: 30,
    categoryKey: "mind",
    categoryLabel: "Mind & Behavior",
    title: "Communication Style",
    question: "How do you express your ideas verbally?",
    options: [
      { id: 'V', label: "Talks Fast & Jumps Topics", dosha: "Vata", sub: "Expressive but inconsistent, may stray off topic" },
      { id: 'P', label: "Logical & Persuasive", dosha: "Pitta", sub: "Strong debating skills, confident & assertive" },
      { id: 'K', label: "Speaks Less, with Authority", dosha: "Kapha", sub: "Firm, calm, well-thought words, speaks when needed" }
    ]
  }
];

export default function PrakritiQuizModal({ isOpen, onClose, onSubmit, initialAnswers = {} }) {
  const [answers, setAnswers] = useState(initialAnswers);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAnswers(initialAnswers || {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectOption = (questionId, optionKey) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionKey
    }));
  };

  const filteredQuestions = QUIZ_QUESTIONS.filter(q => {
    const matchesCategory = activeCategory === 'all' || q.categoryKey === activeCategory;
    const matchesSearch = !searchTerm || 
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      q.question.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = QUIZ_QUESTIONS.length; // 30
  const isMinRequiredMet = answeredCount >= 5;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isMinRequiredMet) return;

    let vCount = 0;
    let pCount = 0;
    let kCount = 0;

    Object.values(answers).forEach(val => {
      if (val === 'V') vCount++;
      if (val === 'P') pCount++;
      if (val === 'K') kCount++;
    });

    const totalAnswered = answeredCount;
    const vataPct = Math.round((vCount / totalAnswered) * 100);
    const pittaPct = Math.round((pCount / totalAnswered) * 100);
    const kaphaPct = Math.round((kCount / totalAnswered) * 100);

    const scores = [
      { name: 'vata', pct: vataPct, count: vCount, label: 'वात' },
      { name: 'pitta', pct: pittaPct, count: pCount, label: 'पित्त' },
      { name: 'kapha', pct: kaphaPct, count: kCount, label: 'कफ' }
    ].sort((a, b) => b.pct - a.pct);

    let dominant = '';
    if (scores[0].pct === scores[1].pct) {
      dominant = `${scores[0].name}-${scores[1].name}`;
    } else {
      dominant = scores[0].name;
    }

    const result = {
      vata: vataPct,
      pitta: pittaPct,
      kapha: kaphaPct,
      dominant,
      answers,
      counts: { V: vCount, P: pCount, K: kCount },
      totalAnswered,
      totalQuestions
    };

    onSubmit(result);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-slate-900 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-amber-900/10 bg-[#fdfbf7] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 shrink-0">
              <Leaf size={22} />
            </div>
            <div>
              <h3 className="text-base font-extrabold font-serif text-amber-950 flex items-center gap-2">
                Classical Prakriti Assessment (30 Characteristics)
              </h3>
              <p className="text-xs text-amber-800/80 font-medium">
                Answer physical, physiological, and mental traits to calibrate your exact biological energy.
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

        {/* Category Filters & Progress Bar */}
        <div className="px-5 pt-4 pb-3 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
              {Object.entries(QUIZ_CATEGORIES).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveCategory(key)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                    activeCategory === key
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-amber-100/60 hover:text-amber-900 border border-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Assessment Counter */}
            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg ${
                isMinRequiredMet 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {answeredCount} / {totalQuestions} Answered
              </span>
            </div>
          </div>

          {/* Search bar inside quiz */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search characteristics (e.g. Skin, Sleep, Mood, Memory)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-slate-800"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Question Content (Scrollable) */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 bg-white scrollbar-thin scrollbar-thumb-amber-900/20">
          
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No characteristics matched your search "{searchTerm}".
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const selectedOpt = answers[q.id];
              return (
                <div key={q.id} className="space-y-2.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                        #{q.id} {q.categoryLabel}
                      </span>
                      <span className="text-xs font-bold text-slate-900 font-serif">
                        {q.title}
                      </span>
                    </div>
                    {selectedOpt && (
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle size={12} /> Selected
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-medium text-slate-700">
                    {q.question}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {q.options.map((opt) => {
                      const isSelected = selectedOpt === opt.id;
                      const doshaColorMap = {
                        Vata: isSelected ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-sm ring-2 ring-sky-400/30' : 'border-slate-200 hover:border-sky-300 hover:bg-sky-50/50',
                        Pitta: isSelected ? 'border-red-500 bg-red-50 text-red-950 shadow-sm ring-2 ring-red-400/30' : 'border-slate-200 hover:border-red-300 hover:bg-red-50/50',
                        Kapha: isSelected ? 'border-emerald-500 bg-emerald-50 text-emerald-950 shadow-sm ring-2 ring-emerald-400/30' : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                      };

                      const tagBgMap = {
                        Vata: isSelected ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-800',
                        Pitta: isSelected ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800',
                        Kapha: isSelected ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'
                      };

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(q.id, opt.id)}
                          className={`p-3 rounded-2xl border text-left transition-all duration-150 flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${doshaColorMap[opt.dosha]}`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-xs font-bold text-slate-900 leading-tight">{opt.label}</span>
                              <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${tagBgMap[opt.dosha]}`}>
                                {opt.dosha}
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
            })
          )}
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
              disabled={!isMinRequiredMet}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 disabled:hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition shadow-md flex items-center gap-1.5"
            >
              <Sparkles size={14} /> Submit ({answeredCount}/30)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
