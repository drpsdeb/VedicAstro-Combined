// ============================================================================
// 🏛️ ASTRO-VASTU COMPREHENSIVE CALCULATION & RULE ENGINE
// ============================================================================
// Integrates:
// 1. Classical 16 Vastu Zones (MahaVastu & 5 Elements / Pancha Tattvas)
// 2. 32 Auspicious & Inauspicious Entrances (Padavinyas)
// 3. Vedic Digbala & Planetary Karakatwa Objects
// 4. KP Cuspal Degree Mapping (Placidus Cusps 1-12 & Sub-Lord Hits)
// 5. Lal Kitab Makaan Kundli & Architectural Significations
// 6. Zero-Demolition Remedial Studio (Metal Strips, Color Therapy, Relocation)
// ============================================================================

import { RASHI_LORDS } from './ephemerisEngine.js';
import { getKPDivisions } from './kpEngine.js';

// Normalize degrees to [0, 360)
export const normDeg = (deg) => ((Number(deg) % 360) + 360) % 360;

// ============================================================================
// 1. THE 16 VASTU ZONES WITH 5 TATTVA & ASTROLOGICAL ATTRIBUTES
// ============================================================================
// Each zone spans exactly 22.5° (360° / 16).
// Center angles start at North (0° / 360°).
export const VASTU_ZONES_16 = [
  {
    id: 'N',
    name: 'North',
    sanskrit: 'Uttara (Kubera)',
    center: 0,
    start: 348.75,
    end: 11.25,
    element: 'Water',
    elementColor: '#3b82f6', // Blue
    vedicLord: 'Mercury',
    deity: 'Kubera (Lord of Wealth) & Soma',
    governs: 'New Opportunities, Money Flow, Career Growth, Customer Inflow',
    bodyPart: 'Kidneys, Chest, General Fluid Circulation',
    idealRooms: ['Main Entrance (N3/N4)', 'Living Room', 'Home Office', 'Safe facing North', 'Water Fountain'],
    prohibitedRooms: ['Kitchen (Fire destroys Water)', 'Toilet', 'Dustbin', 'Heavy Storage', 'Red/Pink colors'],
    remedyTape: 'Stainless Steel (Water energy cut/balancer)',
    remedyColor: 'Off-white, Light Blue, Green',
    elementalBalance: 'Water is nourished by Space (West) and nourishes Air/Wood (East). Water is destroyed by Earth (SW) and destroys Fire (SE).'
  },
  {
    id: 'NNE',
    name: 'North-North-East',
    sanskrit: 'Shiva-Dhanvantari',
    center: 22.5,
    start: 11.25,
    end: 33.75,
    element: 'Water',
    elementColor: '#60a5fa', // Light Blue
    vedicLord: 'Jupiter & Moon',
    deity: 'Lord Dhanvantari (Celestial Physician) & Apah',
    governs: 'Health, Immunity, Healing, Vitality, Recovery from Illness',
    bodyPart: 'Immune System, Lungs, Blood Purification',
    idealRooms: ['Medicine Cabinet', 'Healing/Therapy Room', 'Guest Room', 'Drinking Water', 'Light Greenery'],
    prohibitedRooms: ['Toilet', 'Kitchen stove', 'Heavy Scrap', 'Overhead Water Tank', 'Red/Orange decor'],
    remedyTape: 'Stainless Steel',
    remedyColor: 'Light Blue, Mint Green, White',
    elementalBalance: 'Water zone. Fire here causes chronic autoimmune and inflammatory ailments.'
  },
  {
    id: 'NE',
    name: 'North-East',
    sanskrit: 'Ishanya (Shiva Corner)',
    center: 45,
    start: 33.75,
    end: 56.25,
    element: 'Water / Ether',
    elementColor: '#0284c7', // Sky Blue / Cyan
    vedicLord: 'Jupiter',
    deity: 'Lord Shiva / Ishanya / Rudra',
    governs: 'Wisdom, Mental Clarity, Vision, Spiritual Connection, Peace of Mind',
    bodyPart: 'Brain, Head, Mental Health, Pituitary Gland',
    idealRooms: ['Mandir / Meditation Room', 'Spiritual Study', 'Underground Water Tank', 'Open Balcony'],
    prohibitedRooms: ['Toilet (Major Dosha)', 'Kitchen', 'Master Bedroom', 'Shoe Rack', 'Heavy Weights'],
    remedyTape: 'Stainless Steel or Copper pyramid grid',
    remedyColor: 'Pristine White, Sky Blue, Light Yellow',
    elementalBalance: 'Sacred vortex. Any clutter or waste here clouds the native’s intelligence and life purpose.'
  },
  {
    id: 'ENE',
    name: 'East-North-East',
    sanskrit: 'Parjanya / Jayanta',
    center: 67.5,
    start: 56.25,
    end: 78.75,
    element: 'Air / Wood',
    elementColor: '#34d399', // Mint / Light Green
    vedicLord: 'Sun & Jupiter',
    deity: 'Parjanya (Bringer of Rains) & Jayanta',
    governs: 'Fun, Recreation, Joy, Refreshment, Stress Relief, Creative Energy',
    bodyPart: 'Liver, Nervous Relaxation, Eyes',
    idealRooms: ['Family Lounge', 'Reading Nook', 'Children Play Area', 'Indoor Plants', 'Music Room'],
    prohibitedRooms: ['Toilet', 'Heavy Storage', 'Dark Closed Store', 'Damp Sewage'],
    remedyTape: 'Green color tape or Brass',
    remedyColor: 'Light Green, Pastel Wood tones, Cream',
    elementalBalance: 'Air element. Requires light and movement to maintain joy in the household.'
  },
  {
    id: 'E',
    name: 'East',
    sanskrit: 'Purva (Indra)',
    center: 90,
    start: 78.75,
    end: 101.25,
    element: 'Air / Wood',
    elementColor: '#10b981', // Emerald Green
    vedicLord: 'Sun',
    deity: 'Lord Indra (King of Gods) & Surya',
    governs: 'Social Connectivity, Government Associations, Public Recognition, Leadership',
    bodyPart: 'Heart, Spine, Eyes, Vital Life Force (Prana)',
    idealRooms: ['Main Door (E3/E4)', 'Living Room', 'Study Desk', 'Open Terraces / Large Windows'],
    prohibitedRooms: ['Toilet', 'Kitchen stove', 'Heavy Scrap almirahs', 'Dark Blocked Walls'],
    remedyTape: 'Copper (Sun) or Green synthetic strip',
    remedyColor: 'Forest Green, Light Yellow, Sunlit White',
    elementalBalance: 'Air/Wood zone. Governs external networking. Severe toilet dosha here brings social isolation.'
  },
  {
    id: 'ESE',
    name: 'East-South-East',
    sanskrit: 'Bhrisha / Satya',
    center: 112.5,
    start: 101.25,
    end: 123.75,
    element: 'Air / Wood',
    elementColor: '#059669', // Deep Sage Green
    vedicLord: 'Mercury & Venus',
    deity: 'Bhrisha (Gravity / Thought) & Savita',
    governs: 'Deep Analytical Thinking, Churning of Ideas, Negotiation, Anxiety Control',
    bodyPart: 'Digestive Enzymes, Nervous Sensitivity, Gallbladder',
    idealRooms: ['Washing Machine', 'Mixer/Grinder area', 'Consultation/Debate Table', 'Toilet (Acceptable)'],
    prohibitedRooms: ['Master Bed (Causes Non-stop Anxiety & Overthinking)', 'Mandir', 'Safe Locker'],
    remedyTape: 'Stainless Steel or Green tape',
    remedyColor: 'Beige, Off-white, Light Green',
    elementalBalance: 'Zone of churning (Manthan). Bed here causes sleep deprivation and constant marital debates.'
  },
  {
    id: 'SE',
    name: 'South-East',
    sanskrit: 'Agneya (Agni)',
    center: 135,
    start: 123.75,
    end: 146.25,
    element: 'Fire',
    elementColor: '#ef4444', // Fiery Red
    vedicLord: 'Venus',
    deity: 'Lord Agni (God of Sacred Fire)',
    governs: 'Cash Liquidity, Financial Security, Passion, Zeal, Smooth Marriages',
    bodyPart: 'Reproductive Organs, Pelvis, Uterus, Blood Warmth',
    idealRooms: ['Kitchen Gas Stove (Best)', 'Electrical DB Box', 'Inverter / Generator', 'Fireplace'],
    prohibitedRooms: ['Water Tank / Borewell', 'Blue/Black colors', 'Mirror facing SE', 'Underground Sump'],
    remedyTape: 'Copper strip (Fire energizer) or Red bulb',
    remedyColor: 'Warm Orange, Crimson, Cream, Light Pink',
    elementalBalance: 'Pure Fire zone. Water here (sump or blue tiles) immediately freezes cash flow and blocks payments.'
  },
  {
    id: 'SSE',
    name: 'South-South-East',
    sanskrit: 'Pushan / Gandharva',
    center: 157.5,
    start: 146.25,
    end: 168.75,
    element: 'Fire',
    elementColor: '#f87171', // Coral Red
    vedicLord: 'Mars & Venus',
    deity: 'Pushan (Nourisher of Travelers) & Gandharva',
    governs: 'Power, Willpower, Physical Strength, Confidence, Determination',
    bodyPart: 'Muscular System, Stamina, Bone Marrow',
    idealRooms: ['Gym / Workout Station', 'Executive Office Desk', 'Dining Area', 'Kitchen Store'],
    prohibitedRooms: ['Toilet', 'Underground drainage', 'Blue water features', 'Clutter of broken glass'],
    remedyTape: 'Copper or Red color tape',
    remedyColor: 'Light Orange, Peach, Soft Coral, Sand',
    elementalBalance: 'Fire zone. A defect here saps physical courage and creates timidness in business decisions.'
  },
  {
    id: 'S',
    name: 'South',
    sanskrit: 'Dakshin (Yama)',
    center: 180,
    start: 168.75,
    end: 191.25,
    element: 'Fire / Earth',
    elementColor: '#b91c1c', // Deep Crimson
    vedicLord: 'Mars',
    deity: 'Lord Yama (God of Dharma & Rest) & Gruhakshat',
    governs: 'Fame, Name, Reputation, Deep Restful Sleep, Brand Recognition',
    bodyPart: 'Bone Density, Blood Pressure, Spleen',
    idealRooms: ['Master Bedroom', 'Brand Display / Awards Trophy Wall', 'Heavy Wardrobes'],
    prohibitedRooms: ['Underground Borewell', 'Main Cut in boundary', 'Blue water fountains', 'Toilet (S1/S2)'],
    remedyTape: 'Copper or Brass strip',
    remedyColor: 'Terracotta, Warm Maroon, Sand Yellow',
    elementalBalance: 'Southern quadrant gives stability and deep REM sleep when weighted and elevated.'
  },
  {
    id: 'SSW',
    name: 'South-South-West',
    sanskrit: 'Gandharva / Mriga',
    center: 202.5,
    start: 191.25,
    end: 213.75,
    element: 'Earth',
    elementColor: '#d97706', // Amber / Ochre
    vedicLord: 'Mars & Rahu',
    deity: 'Mriga & Bhringraj',
    governs: 'Disposal of Waste, Expulsion of Toxins, Release of Unwanted Baggage',
    bodyPart: 'Excretory System, Colon, Lower Intestines',
    idealRooms: ['Toilet (Best Zone)', 'Dustbin', 'Septic Tank', 'Scrap Storage Room'],
    prohibitedRooms: ['Master Bedroom (Weakens Vitality & Causes Impotence)', 'Safe Locker', 'Study Table', 'Mandir'],
    remedyTape: 'Brass strip (Earth grounding)',
    remedyColor: 'Mud Brown, Dull Yellow, Earthy Ochre',
    elementalBalance: 'Zone of Visarjan (Disposal). Keeping valuables or beds here leads to total financial drainage.'
  },
  {
    id: 'SW',
    name: 'South-West',
    sanskrit: 'Nairruti (Pitru Sthana)',
    center: 225,
    start: 213.75,
    end: 236.25,
    element: 'Earth',
    elementColor: '#f59e0b', // Golden Earth Yellow
    vedicLord: 'Rahu',
    deity: 'Nairruti & Pitrus (Ancestors)',
    governs: 'Relationships, Stability, Skill Mastery, Marital Longevity, Ancestral Blessings',
    bodyPart: 'Reproductive System, Thighs, Feet, Grounding Energy',
    idealRooms: ['Master Bedroom (Ideal for Head of Family)', 'Toolbox / Skill Instruments', 'Heavy Almirah', 'Family Photo Wall'],
    prohibitedRooms: ['Toilet (Destroys Family Stability)', 'Underground Tank', 'Cut/Extension in Plot', 'Kitchen'],
    remedyTape: 'Brass strip (3mm-4mm embedded) or Yellow paint',
    remedyColor: 'Golden Yellow, Sand, Beige, Cream',
    elementalBalance: 'Heaviest zone. Needs the highest elevation and solid construction without any cuts or water bodies.'
  },
  {
    id: 'WSW',
    name: 'West-South-West',
    sanskrit: 'Sugriva / Dauwarika',
    center: 247.5,
    start: 236.25,
    end: 258.75,
    element: 'Space / Metal',
    elementColor: '#94a3b8', // Silver Slate
    vedicLord: 'Rahu & Saturn',
    deity: 'Sugriva (Swan / Discernment) & Dauwarika',
    governs: 'Education, Academic Retention, Savings, Knowledge, Practice, Skills',
    bodyPart: 'Nervous System, Memory Nodes, Knees',
    idealRooms: ['Study Room / Study Desk', 'Bookshelf / Textbooks', 'Bank Savings Passbooks', 'Cash Drawer'],
    prohibitedRooms: ['Toilet', 'Kitchen stove', 'Green plants (Green destroys Space)', 'Dustbin'],
    remedyTape: 'Brass or Stainless Steel tape',
    remedyColor: 'White, Silver Grey, Cream, Soft Yellow',
    elementalBalance: 'Zone of Vidyabhyasa (Study). Studying here enhances retention and turns education into savings.'
  },
  {
    id: 'W',
    name: 'West',
    sanskrit: 'Paschim (Varuna)',
    center: 270,
    start: 258.75,
    end: 281.25,
    element: 'Space / Metal',
    elementColor: '#64748b', // Slate Steel Grey
    vedicLord: 'Saturn',
    deity: 'Lord Varuna (God of Ocean & Cosmic Law) & Pushpadanta',
    governs: 'Profits, Financial Gains, Manifestation of Desires, Business Outcomes',
    bodyPart: 'Stomach, Digestion, Feet, Circulatory Purity',
    idealRooms: ['Dining Room', 'Main Safe Locker (Facing East/North)', 'Business Strategy Desk', 'Senior Bedroom'],
    prohibitedRooms: ['Toilet in W3/W4', 'Green plants', 'Red kitchen burner', 'Open balcony with water leaks'],
    remedyTape: 'Iron or Stainless Steel strip (Metal)',
    remedyColor: 'Bright White, Light Grey, Metallic Accents',
    elementalBalance: 'Space/Metal zone. If this zone is balanced, business efforts directly convert into profit.'
  },
  {
    id: 'WNW',
    name: 'West-North-West',
    sanskrit: 'Roga / Shosha',
    center: 292.5,
    start: 281.25,
    end: 303.75,
    element: 'Space / Metal',
    elementColor: '#475569', // Dark Slate
    vedicLord: 'Saturn & Moon',
    deity: 'Roga & Shosha (Dryness & Detox)',
    governs: 'Emotional Detoxification, Release of Past Trauma, Depression Control',
    bodyPart: 'Lungs, Thyroid, Emotional Release, Tears',
    idealRooms: ['Washing Machine', 'Laundry Area', 'Quiet Reading Corner', 'Toilet (Acceptable)'],
    prohibitedRooms: ['Master Bedroom (Induces Chronic Melancholy & Hopelessness)', 'Mandir', 'Executive Desk'],
    remedyTape: 'Stainless Steel strip or Round mirror',
    remedyColor: 'White, Light Grey, Pale Blue',
    elementalBalance: 'Zone of Rudan (Crying & Release). Sleeping here traps the native in past regrets and grief.'
  },
  {
    id: 'NW',
    name: 'North-West',
    sanskrit: 'Vayavya (Vayu)',
    center: 315,
    start: 303.75,
    end: 326.25,
    element: 'Air / Space',
    elementColor: '#0ea5e9', // Sky Cyan / Steel
    vedicLord: 'Moon',
    deity: 'Lord Vayu (Wind God) & Marut',
    governs: 'Support Systems, Banking Partners, Helpful Friends, Govt Subsidies, Relocation',
    bodyPart: 'Shoulders, Arms, Nervous Breath, Mental Flow',
    idealRooms: ['Guest Bedroom', 'Finished Goods Warehouse', 'Garage / Vehicle Parking', 'Pet Area', 'Bank Loan Documents'],
    prohibitedRooms: ['Master Bedroom of Owner', 'Heavy Concrete Pillar', 'Red Hot Furnace', 'Clutter'],
    remedyTape: 'Aluminium or Brass strip',
    remedyColor: 'Pearl White, Cream, Silver, Light Grey',
    elementalBalance: 'Air/Space zone of perpetual movement. Finished goods kept here sell out quickly.'
  },
  {
    id: 'NNW',
    name: 'North-North-West',
    sanskrit: 'Naga / Mukhya',
    center: 337.5,
    start: 326.25,
    end: 348.75,
    element: 'Water',
    elementColor: '#38bdf8', // Light Azure
    vedicLord: 'Moon & Venus',
    deity: 'Naga (Sensory Fulfillment) & Asura',
    governs: 'Sex, Sensual Charm, Attraction, Spousal Intimacy, Marital Harmony',
    bodyPart: 'Reproductive Fluid, Skin Radiance, Sensory Organs',
    idealRooms: ['Newlywed Bedroom', 'Dressing Room / Fragrances', 'Wardrobe', 'Art & Sculpture Display'],
    prohibitedRooms: ['Toilet', 'Dustbin', 'Washing Machine', 'Elderly Parents Bed', 'Red Fire Stove'],
    remedyTape: 'Stainless Steel strip or Blue bulb',
    remedyColor: 'Pastel Blue, Cream, White, Light Pink',
    elementalBalance: 'Water zone of attraction. A toilet here cools down romantic passion and invites third-party intrusion.'
  }
];

// ============================================================================
// 2. THE 32 ENTRANCES (PADAVINYAS) & ZERO-DEMOLITION CURES
// ============================================================================
// 8 Directions × 4 Padas each = 32 Entrances (11.25° span each).
export const VASTU_ENTRANCES_32 = [
  // NORTH (N1 to N8: 348.75° to 78.75°)
  { id: 'N1', name: 'Roga', start: 348.75, end: 0, quality: 'Negative', effect: 'Frequent illness, enemies, fear of theft', remedy: 'Fix Blue color tape or Stainless Steel strip at threshold' },
  { id: 'N2', name: 'Naga', start: 0, end: 11.25, quality: 'Negative', effect: 'Enmity from relatives, jealousy, legal issues', remedy: 'Install Stainless Steel strip + Brass swastika' },
  { id: 'N3', name: 'Mukhya', start: 11.25, end: 22.5, quality: 'Highly Auspicious', effect: 'Abundance of wealth, flourishing business, sudden riches', remedy: 'Keep threshold clean and illuminated; light brass lamp' },
  { id: 'N4', name: 'Bhallat', start: 22.5, end: 33.75, quality: 'Highly Auspicious', effect: 'Massive inheritances, prosperity, high social prestige', remedy: 'Best entrance. Enhance with silver threshold nail or green plant' },
  { id: 'N5', name: 'Soma (Kuber)', start: 33.75, end: 45, quality: 'Auspicious', effect: 'Spiritual incline, steady business profits', remedy: 'Keep entrance uncluttered and bright' },
  { id: 'N6', name: 'Bhujang', start: 45, end: 56.25, quality: 'Moderate', effect: 'Stubborn behavior in youngsters, misunderstandings', remedy: 'Brass strip across the door bottom' },
  { id: 'N7', name: 'Aditi', start: 56.25, end: 67.5, quality: 'Negative', effect: 'Stagnant career for women of the house, restlessness', remedy: 'Stainless steel wire or blue paint under sill' },
  { id: 'N8', name: 'Diti', start: 67.5, end: 78.75, quality: 'Negative', effect: 'High expenditure, delayed outcomes, legal challenges', remedy: 'Fix 3mm stainless steel strip on floor' },

  // EAST (E1 to E8: 78.75° to 168.75°)
  { id: 'E1', name: 'Shikhin', start: 78.75, end: 90, quality: 'Negative', effect: 'Risk of fire, financial instability, unexpected expenses', remedy: 'Green paint border or copper strip barrier' },
  { id: 'E2', name: 'Parjanya', start: 90, end: 101.25, quality: 'Negative', effect: 'Superfluous spending, girl child health worries', remedy: 'Install green synthetic strip' },
  { id: 'E3', name: 'Jayanta', start: 101.25, end: 112.5, quality: 'Highly Auspicious', effect: 'Government favor, victory in ventures, social prestige', remedy: 'Auspicious; hang a brass sun above entrance' },
  { id: 'E4', name: 'Indra', start: 112.5, end: 123.75, quality: 'Highly Auspicious', effect: 'Patronage from powerful authorities, great wealth', remedy: 'Keep well-lit; place copper sun symbol' },
  { id: 'E5', name: 'Surya', start: 123.75, end: 135, quality: 'Moderate', effect: 'Extreme anger, short-tempered decisions', remedy: 'Balance with copper strip' },
  { id: 'E6', name: 'Satya', start: 135, end: 146.25, quality: 'Negative', effect: 'Broken promises, marital infidelity, loss of trust', remedy: 'Red boundary tape or copper rod' },
  { id: 'E7', name: 'Bhrisha', start: 146.25, end: 157.5, quality: 'Negative', effect: 'Excessive anger, fire mishaps, aggressive disputes', remedy: 'Copper strip on threshold floor' },
  { id: 'E8', name: 'Akasha', start: 157.5, end: 168.75, quality: 'Negative', effect: 'Financial frauds, theft, sudden setback', remedy: 'Install copper strip + red threshold line' },

  // SOUTH (S1 to S8: 168.75° to 258.75°)
  { id: 'S1', name: 'Anil', start: 168.75, end: 180, quality: 'Negative', effect: 'Child health troubles, friction with son', remedy: 'Fix Brass strip or Yellow line' },
  { id: 'S2', name: 'Pushan', start: 180, end: 191.25, quality: 'Negative', effect: 'Subjugation to employees, servitude, lack of respect', remedy: 'Brass strip at threshold' },
  { id: 'S3', name: 'Vitatha', start: 191.25, end: 202.5, quality: 'Auspicious', effect: 'Immense smartness, prosperity through unconventional means', remedy: 'Very good for business; keep brass items near door' },
  { id: 'S4', name: 'Gruhakshat', start: 202.5, end: 213.75, quality: 'Highly Auspicious', effect: 'Massive wealth, fame, prosperity for male progeny', remedy: 'Keep polished brass threshold and warm lights' },
  { id: 'S5', name: 'Yama', start: 213.75, end: 225, quality: 'Negative', effect: 'Mounting debts, chronic legal harassment, despair', remedy: 'Embed 4mm brass strip firmly across door bottom' },
  { id: 'S6', name: 'Gandharva', start: 225, end: 236.25, quality: 'Negative', effect: 'Pauperism, loss of savings, family humiliation', remedy: 'Brass strip with lead wire underneath' },
  { id: 'S7', name: 'Bhringraj', start: 236.25, end: 247.5, quality: 'Negative', effect: 'Disappointment, unfulfilled hopes, physical lethargy', remedy: 'Brass strip + yellow boundary' },
  { id: 'S8', name: 'Mriga', start: 247.5, end: 258.75, quality: 'Negative', effect: 'Alienation from family, weakness of mind', remedy: 'Brass strip + lead pyramid' },

  // WEST (W1 to W8: 258.75° to 348.75°)
  { id: 'W1', name: 'Pitra', start: 258.75, end: 270, quality: 'Negative', effect: 'Poverty, short lifespan of assets, ancestral curses', remedy: 'Install stainless steel / white marble threshold' },
  { id: 'W2', name: 'Dauwarik', start: 270, end: 281.25, quality: 'Negative', effect: 'Relationship instability, career unreliability', remedy: 'Fix Stainless steel strip' },
  { id: 'W3', name: 'Sugriva', start: 281.25, end: 292.5, quality: 'Highly Auspicious', effect: 'Rapid financial growth, education mastery, flourishing trade', remedy: 'Superb entrance; maintain white marble/granite sill' },
  { id: 'W4', name: 'Pushpadanta', start: 292.5, end: 303.75, quality: 'Highly Auspicious', effect: 'Blessings of goddess Lakshmi, fame, vehicle comfort', remedy: 'Adorn with silver threshold wire or white lamp' },
  { id: 'W5', name: 'Varuna', start: 303.75, end: 315, quality: 'Moderate', effect: 'Over-ambition leading to speculative gambling loss', remedy: 'Stainless steel strip' },
  { id: 'W6', name: 'Asura', start: 315, end: 326.25, quality: 'Negative', effect: 'Government fines, depression, economic stagnation', remedy: 'White vinyl or stainless steel strip' },
  { id: 'W7', name: 'Shosha', start: 326.25, end: 337.5, quality: 'Negative', effect: 'Drug addiction, drug expenses, chronic physical wasting', remedy: 'Stainless steel strip across doorway' },
  { id: 'W8', name: 'Roga', start: 337.5, end: 348.75, quality: 'Negative', effect: 'Suicidal thoughts, criminal trouble, business ruin', remedy: 'Seal with 4mm stainless steel strip immediately' }
];

// ============================================================================
// 3. PLANETARY VASTU KARAKATWAS & HOUSEHOLD ARTICLES
// ============================================================================
export const PLANETARY_VASTU_ARTICLES = {
  Sun: {
    planet: 'Sun',
    element: 'Fire',
    naturalDirection: 'East',
    digbalaZone: 'S (10th House)',
    articles: [
      'Main entrance door', 'Copper utensils & pots', 'Large east-facing windows', 
      'Royal symbols & certificates', 'Father’s personal items', 'Medicine box', 'Wooden grandfather clocks'
    ],
    clashZones: ['SW', 'WNW', 'N'],
    goodZones: ['E', 'NE', 'S'],
    clashSign: 'Placing heavy junk or toilets in the Sun’s East zone causes heart/eye troubles and government penalties.'
  },
  Moon: {
    planet: 'Moon',
    element: 'Water',
    naturalDirection: 'North-West',
    digbalaZone: 'N (4th House)',
    articles: [
      'Drinking water purifier / RO', 'Silverware & silver ornaments', 'Large wall mirrors',
      'Underground water tank', 'Milk storage & dairy', 'Mother’s room', 'Curved fluid decorative pieces'
    ],
    clashZones: ['SE', 'S', 'SSW'],
    goodZones: ['NW', 'N', 'NE'],
    clashSign: 'Water placed in South/SE (Fire) causes cash loss, female reproductive issues, and marital fights.'
  },
  Mars: {
    planet: 'Mars',
    element: 'Fire',
    naturalDirection: 'South',
    digbalaZone: 'S (10th House)',
    articles: [
      'Kitchen gas burner / stove', 'Microwave & air fryer', 'Electrical distribution board / MCB',
      'Inverter batteries', 'Gym dumbbells / weights', 'Red decorative artifacts', 'Kitchen knives & sharp tools'
    ],
    clashZones: ['N', 'NE', 'NW'],
    goodZones: ['SE', 'SSE', 'S'],
    clashSign: 'Fire / stove in North (Water) creates severe career blocks, kidney troubles, and sudden business halts.'
  },
  Mercury: {
    planet: 'Mercury',
    element: 'Air / Earth',
    naturalDirection: 'North',
    digbalaZone: 'E / NE (1st House)',
    articles: [
      'Indoor potted plants (Money plant, Bamboo)', 'Library & bookshelves', 'Study desk & stationary',
      'Wi-Fi router & telecom switches', 'Accounts ledger / tax files', 'Green curtains & wallpapers'
    ],
    clashZones: ['SW', 'S', 'SE'],
    goodZones: ['N', 'ENE', 'E'],
    clashSign: 'Green plants in SW (Earth) or SE (Fire) disturb stability and cause severe anxiety.'
  },
  Jupiter: {
    planet: 'Jupiter',
    element: 'Ether / Space',
    naturalDirection: 'North-East',
    digbalaZone: 'E / NE (1st House)',
    articles: [
      'Mandir / Puja altar', 'Idols of deities & holy scriptures', 'Pure Ghee & turmeric storage',
      'Gold ornaments & family jewels', 'Spiritual paintings / Om / Swastika', 'Philosophical books'
    ],
    clashZones: ['SSW', 'S', 'WNW'],
    goodZones: ['NE', 'NNE', 'ENE'],
    clashSign: 'Mandir in bedroom or SW/SSW invites marital discord, lack of divine grace, and memory fog.'
  },
  Venus: {
    planet: 'Venus',
    element: 'Water / Fire',
    naturalDirection: 'South-East',
    digbalaZone: 'N (4th House)',
    articles: [
      'Master bedroom luxury bedding', 'Dressing table & cosmetic mirror', 'Costly perfumes & deodorants',
      'Silk tapestries & luxury wardrobe', 'Musical instruments & Hi-Fi sound systems', 'Flower vases'
    ],
    clashZones: ['N', 'NE', 'WNW'],
    goodZones: ['SE', 'NNW', 'E'],
    clashSign: 'Broken cosmetic mirrors or toilet in SE creates marital distress, skin ailments, and diabetes.'
  },
  Saturn: {
    planet: 'Saturn',
    element: 'Air / Space',
    naturalDirection: 'West',
    digbalaZone: 'W (7th House)',
    articles: [
      'Heavy iron safe & machinery', 'Shoe rack & outdoor footwear', 'Toolbox with wrenches/screws',
      'Vacuum cleaner & mop buckets', 'Dark junk room / storage racks', 'Servant room / utility store'
    ],
    clashZones: ['NE', 'E', 'NNE'],
    goodZones: ['W', 'WSW', 'SSW'],
    clashSign: 'Shoe rack or heavy iron scrap in NE (Ishanya) completely ruins spiritual connection and invites chronic brain fog.'
  },
  Rahu: {
    planet: 'Rahu',
    element: 'Air / Smoke',
    naturalDirection: 'South-West',
    digbalaZone: 'SW',
    articles: [
      'Overhead water tank (on terrace)', 'Wi-Fi repeaters & satellite dish', 'Electronic scrap & dead batteries',
      'Toilet seat & drainage pipes', 'Septic tank', 'CCTV DVR box & hidden wiring'
    ],
    clashZones: ['NE', 'E', 'N'],
    goodZones: ['SW', 'SSW', 'WNW'],
    clashSign: 'Toilet or junk in NE or East brings unexpected sudden scandals, phantom fears, and litigation.'
  },
  Ketu: {
    planet: 'Ketu',
    element: 'Fire / Ether',
    naturalDirection: 'North-East',
    digbalaZone: 'NE / Center',
    articles: [
      'Roof flag / copper trishul', 'Open skylight / roof vent', 'Pet dog kennel / cat bed',
      'Meditation mat (Kusha grass)', 'Sewing machines & needle kits', 'Door threshold sill'
    ],
    clashZones: ['SW', 'S'],
    goodZones: ['NE', 'E', 'NW'],
    clashSign: 'Blocked door sill or damaged terrace flag invites joint pains, urinary disorders, and spiritual lethargy.'
  }
};

// ============================================================================
// 4. LAL KITAB MAKAAAN KUNDLI (STRUCTURAL ANATOMY OF A BUILDING)
// ============================================================================
export const LAL_KITAB_HOUSE_ANATOMY = {
  1: {
    house: 1,
    structuralPart: 'Main facade, front veranda, forehead of the home, entrance foyer',
    rulingSign: 'Aries (Mars)',
    impact: 'General health, character, vitality of the native and head of family',
    doshaIndicator: 'Cracked front walls, darkness at the entrance, or trash near main gate signifies afflicted 1st House.'
  },
  2: {
    house: 2,
    structuralPart: 'NW corner of the main hall, home mandir/puja alcove, dining area',
    rulingSign: 'Taurus (Venus)',
    impact: 'Accumulated wealth, speech harmony, family unity, kitchen groceries',
    doshaIndicator: 'Placing footwear or dirty bins near the dining table damages 2nd house wealth retention.'
  },
  3: {
    house: 3,
    structuralPart: 'Southern corridor, staircase, brother’s room, gym/tools area',
    rulingSign: 'Gemini (Mercury)',
    impact: 'Courage, initiative, younger siblings, hands and respiratory health',
    doshaIndicator: 'A broken staircase or creaking southern door triggers enmity with siblings and legal battles.'
  },
  4: {
    house: 4,
    structuralPart: 'North side water tap, underground well/sump, mother’s bedroom, bathroom',
    rulingSign: 'Cancer (Moon)',
    impact: 'Peace of mind, mother’s health, real estate equity, emotional calmness',
    doshaIndicator: 'A dry, abandoned well or leaking underground tank in North destroys mental sanity.'
  },
  5: {
    house: 5,
    structuralPart: 'East side study room, children’s bedroom, spiritual altar',
    rulingSign: 'Leo (Sun)',
    impact: 'Progeny, intellect, education of kids, speculative investments',
    doshaIndicator: 'Toilet or dark storeroom in the East ruins children’s education and intellect.'
  },
  6: {
    house: 6,
    structuralPart: 'North drainage outlet, underground sewer exit, pet animal shelter',
    rulingSign: 'Virgo (Mercury)',
    impact: 'Debts, maternal uncles, diseases, court litigation, service staff',
    doshaIndicator: 'Blocked sewage outflow on North side invites relentless court cases and chronic debts.'
  },
  7: {
    house: 7,
    structuralPart: 'South-West master bedroom, marital bed, entrance threshold sill',
    rulingSign: 'Libra (Venus)',
    impact: 'Spousal harmony, marriage longevity, business partnerships',
    doshaIndicator: 'Broken door threshold or mirror reflecting the bed induces extramarital strain and divorce.'
  },
  8: {
    house: 8,
    structuralPart: 'Southern furnace, dark storage, underground basement, rear back-door',
    rulingSign: 'Scorpio (Mars)',
    impact: 'Longevity, sudden catastrophes, hidden scandals, chronic terminal illness',
    doshaIndicator: 'Dampness, foul odors, or cobwebs in southern basement awakens Rahu-Mars 8th house curse.'
  },
  9: {
    house: 9,
    structuralPart: 'Central open courtyard (Brahmasthan), roof terrace, temple sacred bell',
    rulingSign: 'Sagittarius (Jupiter)',
    impact: 'Fortune, luck (Bhagya), father’s longevity, divine grace, dharma',
    doshaIndicator: 'Puncturing the Brahmasthan with a pillar or heavy septic tank destroys father’s luck.'
  },
  10: {
    house: 10,
    structuralPart: 'West side home office, heavy iron almirah, main load-bearing pillar',
    rulingSign: 'Capricorn (Saturn)',
    impact: 'Career, profession, social authority, relationship with father/boss',
    doshaIndicator: 'Building a home mandir on heavy stone in West directly harms profession (Lal Kitab Jupiter-Saturn clash).'
  },
  11: {
    house: 11,
    structuralPart: 'North balcony, cash locker safe, financial gains corner',
    rulingSign: 'Aquarius (Saturn)',
    impact: 'Fulfillment of desires, regular cash inflow, elder siblings, network',
    doshaIndicator: 'Dustbin or dirty laundry kept in the North balcony chokes regular income.'
  },
  12: {
    house: 12,
    structuralPart: 'South-East open terrace, bedroom of expenses, drainage pipe of roof',
    rulingSign: 'Pisces (Jupiter)',
    impact: 'Bed pleasures, foreign travel, hospital bills, unseen expenses',
    doshaIndicator: 'Water accumulation on South-East roof terrace creates sudden massive medical bills.'
  }
};

// ============================================================================
// 5. HELPER COMPUTATION FUNCTIONS
// ============================================================================

/**
 * Determines which of the 16 Vastu Zones a given compass angle falls into.
 * Factors in plot rotation / magnetic declination (northOffset in degrees).
 *
 * @param {number} degrees - Compass degree (0° = True North)
 * @param {number} northOffset - Plot orientation offset (-45° to +45°)
 * @returns {object} The matched zone object from VASTU_ZONES_16
 */
export function getZoneForDegree(degrees, northOffset = 0) {
  const adjustedDeg = normDeg(degrees - northOffset);

  for (const zone of VASTU_ZONES_16) {
    if (zone.start > zone.end) {
      // Zone crosses 0° (North: 348.75° to 11.25°)
      if (adjustedDeg >= zone.start || adjustedDeg < zone.end) {
        return zone;
      }
    } else {
      if (adjustedDeg >= zone.start && adjustedDeg < zone.end) {
        return zone;
      }
    }
  }

  // Fallback to North
  return VASTU_ZONES_16[0];
}

/**
 * Determines which of the 32 Entrances a given compass angle falls into.
 *
 * @param {number} degrees - Compass degree (0° = True North)
 * @param {number} northOffset - Plot orientation offset (-45° to +45°)
 * @returns {object} The matched entrance object from VASTU_ENTRANCES_32
 */
export function getEntranceForDegree(degrees, northOffset = 0) {
  const adjustedDeg = normDeg(degrees - northOffset);

  for (const entrance of VASTU_ENTRANCES_32) {
    if (entrance.start > entrance.end) {
      if (adjustedDeg >= entrance.start || adjustedDeg < entrance.end) {
        return entrance;
      }
    } else {
      if (adjustedDeg >= entrance.start && adjustedDeg < entrance.end) {
        return entrance;
      }
    }
  }

  return VASTU_ENTRANCES_32[0];
}

/**
 * Maps the native's natal planets (D1) to the 16 Vastu Zones based on zodiac longitudes.
 * Also checks harmony between planet element and zone element.
 *
 * @param {object} planets - { Sun: { degree, signIndex }, Moon: ... }
 * @param {number} northOffset - Plot tilt offset
 * @returns {Array<object>} Mapped planetary vastu entities
 */
export function mapPlanetsTo16Zones(planets, northOffset = 0) {
  if (!planets) return [];

  const results = [];
  const entries = Array.isArray(planets)
    ? planets.map(p => [p.name || p.planet, p])
    : Object.entries(planets);

  entries.forEach(([rawName, pData]) => {
    if (!pData || !rawName) return;

    const planetName = String(rawName).trim();
    // Calculate total absolute zodiac longitude (0° to 360°)
    let absLon = null;
    if (pData.fullDegree !== undefined) {
      absLon = Number(pData.fullDegree);
    } else if (pData.longitude !== undefined) {
      absLon = Number(pData.longitude);
    } else if (pData.signIndex !== undefined && pData.degree !== undefined) {
      absLon = (pData.signIndex * 30) + Number(pData.degree);
    } else if (pData.rasiIndex !== undefined && pData.rasiDegrees !== undefined) {
      absLon = (pData.rasiIndex * 30) + Number(pData.rasiDegrees);
    }

    if (absLon === null || isNaN(absLon)) return;
    absLon = normDeg(absLon);

    const zone = getZoneForDegree(absLon, northOffset);
    const articleInfo = PLANETARY_VASTU_ARTICLES[planetName] || null;

    // Check elemental affinity
    let isClash = false;
    let clashReason = null;

    if (articleInfo && articleInfo.clashZones.includes(zone.id)) {
      isClash = true;
      clashReason = `Element clash: ${planetName} (${articleInfo.element}) sits in ${zone.name} (${zone.element}).`;
    }

    results.push({
      planet: planetName,
      longitude: absLon,
      degreeInSign: pData.degree ?? pData.rasiDegrees ?? (absLon % 30),
      signIndex: pData.signIndex ?? pData.rasiIndex ?? Math.floor(absLon / 30),
      zoneId: zone.id,
      zoneName: zone.name,
      zoneElement: zone.element,
      isRetro: !!(pData.isRetro || pData.isRetrograde),
      isClash,
      clashReason,
      articles: articleInfo ? articleInfo.articles : []
    });
  });

  return results;
}

/**
 * Maps the 12 KP Placidus Cusps to the 16 Vastu Zones.
 * Cross-references with KP Sub-Lords to find sensitive triggers.
 *
 * @param {Array<number|null>} cusps - 1-indexed Placidus cusps from kpEngine.js
 * @param {number} northOffset - Plot tilt offset
 * @returns {Array<object>} Cusps mapped to 16 zones
 */
export function mapKpCuspsTo16Zones(cusps, northOffset = 0) {
  if (!Array.isArray(cusps) || cusps.length < 13) return [];

  const results = [];

  for (let h = 1; h <= 12; h++) {
    const cuspLon = cusps[h];
    if (cuspLon === null || cuspLon === undefined) continue;

    const normLon = normDeg(cuspLon);
    const zone = getZoneForDegree(normLon, northOffset);
    const kpDiv = getKPDivisions(normLon);

    const isDusthana = [6, 8, 12].includes(h);
    const isBenefic = [1, 2, 5, 9, 10, 11].includes(h);

    results.push({
      houseNum: h,
      longitude: normLon,
      zoneId: zone.id,
      zoneName: zone.name,
      signLord: kpDiv.signLord,
      starLord: kpDiv.starLord,
      subLord: kpDiv.subLord,
      isDusthana,
      isBenefic,
      significance: getKpHouseSignificance(h)
    });
  }

  return results;
}

function getKpHouseSignificance(houseNum) {
  switch (houseNum) {
    case 1: return 'Vitality, Persona, Health & Mind';
    case 2: return 'Accumulated Wealth, Liquid Cash & Family Assets';
    case 3: return 'Courage, Short Travel, Communication & Agreements';
    case 4: return 'Property, Real Estate, Domestic Peace & Vehicles';
    case 5: return 'Creativity, Progeny, Investments & Romance';
    case 6: return 'Debts, Diseases, Legal Disputes & Competition';
    case 7: return 'Spouse, Marital Cordiality & Public Partnerships';
    case 8: return 'Obstacles, Sudden Shocks, Accidents & Inheritance';
    case 9: return 'Higher Learning, Fortune, Divine Favor & Father';
    case 10: return 'Career, Professional Status, Authority & Brand';
    case 11: return 'Gains, Profits, Wish Manifestation & Friends';
    case 12: return 'Expenditures, Foreign Lands, Hospitalization & Sleep';
    default: return '';
  }
}

// ============================================================================
// 6. DOSHA DETECTION ENGINE (VEDIC + KP + LAL KITAB + 16 ZONES)
// ============================================================================

/**
 * Analyzes the native's chart and room layout to detect Astro-Vastu Doshas.
 *
 * @param {object} params
 * @param {object} params.planets - D1 planetary coordinates
 * @param {Array} params.cusps - 12 KP Placidus cusps
 * @param {number} params.lagnaIndex - Lagna sign index (0-11)
 * @param {object} params.activeDasa - Current Vimshottari Mahadasha/Antardasha { lord, antardasha }
 * @param {object} params.userLayout - Optional user room placements { kitchenZone: 'NE', toiletZone: 'SW', ... }
 * @param {number} params.northOffset - Plot tilt (-45 to 45 deg)
 * @returns {object} Comprehensive diagnosis, detected doshas, and score
 */
export function analyzeAstroVastuDoshas({
  planets = {},
  cusps = [],
  lagnaIndex = 0,
  activeDasa = null,
  userLayout = {},
  northOffset = 0
}) {
  const detectedDoshas = [];
  const positiveAlignments = [];

  const mappedPlanets = mapPlanetsTo16Zones(planets, northOffset);
  const mappedCusps = mapKpCuspsTo16Zones(cusps, northOffset);

  // Group planets and cusps by zoneId for swift lookup
  const zonePlanetMap = {};
  const zoneCuspMap = {};

  VASTU_ZONES_16.forEach(z => {
    zonePlanetMap[z.id] = [];
    zoneCuspMap[z.id] = [];
  });

  mappedPlanets.forEach(p => {
    if (zonePlanetMap[p.zoneId]) zonePlanetMap[p.zoneId].push(p);
  });

  mappedCusps.forEach(c => {
    if (zoneCuspMap[c.zoneId]) zoneCuspMap[c.zoneId].push(c);
  });

  // -------------------------------------------------------------
  // 1. KP DUSTHANA CUSP HAZARDS (Houses 6, 8, 12)
  // -------------------------------------------------------------
  mappedCusps.forEach(cusp => {
    if (cusp.isDusthana) {
      const zone = VASTU_ZONES_16.find(z => z.id === cusp.zoneId);
      if (!zone) return;

      // Dusthana in sacred or high-vitality zones (NE, N, E, SE)
      if (['NE', 'N', 'E', 'SE'].includes(zone.id)) {
        detectedDoshas.push({
          type: 'KP_DUSTHANA_ZONE_AFFLICTION',
          severity: 'HIGH',
          zoneId: zone.id,
          zoneName: zone.name,
          title: `House ${cusp.houseNum} (${cusp.isDusthana ? 'Dusthana' : ''}) Cusp in ${zone.name}`,
          description: `The Placidus ${cusp.houseNum}th cusp sits in the ${zone.name} zone (${zone.sanskrit}). Sub-Lord: ${cusp.subLord}. Any clutter, toilet, or heavy anti-element in this zone directly triggers ${cusp.significance.toLowerCase()}.`,
          remedy: `Keep this zone immaculate, lightly colored (${zone.remedyColor}), and install a ${zone.remedyTape} at the room perimeter.`
        });
      }
    } else if ([2, 10, 11].includes(cusp.houseNum)) {
      // Wealth & Career cusps
      const zone = VASTU_ZONES_16.find(z => z.id === cusp.zoneId);
      if (zone) {
        positiveAlignments.push({
          zoneId: zone.id,
          zoneName: zone.name,
          title: `Prosperity Cusp ${cusp.houseNum} located in ${zone.name}`,
          description: `House ${cusp.houseNum} (${cusp.significance}) anchors in ${zone.name}. Energizing this zone accelerates income and career growth.`
        });
      }
    }
  });

  // -------------------------------------------------------------
  // 2. PLANETARY ELEMENTAL CLASHES IN ZONES
  // -------------------------------------------------------------
  mappedPlanets.forEach(p => {
    if (p.isClash) {
      detectedDoshas.push({
        type: 'PLANETARY_ZONE_CLASH',
        severity: p.planet === 'Mars' || p.planet === 'Rahu' ? 'CRITICAL' : 'MEDIUM',
        zoneId: p.zoneId,
        zoneName: p.zoneName,
        planet: p.planet,
        title: `Planetary Clash: ${p.planet} in ${p.zoneName}`,
        description: p.clashReason + ` Natal ${p.planet} at ${p.longitude.toFixed(1)}° clashes with ${p.zoneName}'s natural deity.`,
        remedy: `Avoid keeping ${p.planet}'s physical articles (${p.articles.slice(0, 3).join(', ')}) in ${p.zoneName}. Use color therapy to neutralize.`
      });
    }
  });

  // -------------------------------------------------------------
  // 3. ACTIVE DASA-BHUKTI AMPLIFICATION
  // -------------------------------------------------------------
  if (activeDasa && activeDasa.lord) {
    const mdLord = activeDasa.lord;
    const adLord = activeDasa.antardasha;

    // Find where the Dasa lord sits
    const mdPlanet = mappedPlanets.find(p => p.planet.toLowerCase() === mdLord.toLowerCase());
    if (mdPlanet) {
      const zone = VASTU_ZONES_16.find(z => z.id === mdPlanet.zoneId);
      detectedDoshas.push({
        type: 'ACTIVE_DASA_TRIGGER',
        severity: 'MEDIUM',
        zoneId: mdPlanet.zoneId,
        zoneName: mdPlanet.zoneName,
        title: `Active Mahadasha: ${mdLord} in ${mdPlanet.zoneName}`,
        description: `You are currently undergoing ${mdLord} Mahadasha (${adLord ? adLord + ' Antardasha' : ''}). The ${mdPlanet.zoneName} zone is energetically super-activated. Any defect or clutter in this direction impacts you immediately.`,
        remedy: `Perform spatial purification in ${mdPlanet.zoneName}. Ensure no dustbins, dark junk, or broken machinery reside here.`
      });
    }
  }

  // -------------------------------------------------------------
  // 4. USER ROOM LAYOUT EVALUATION (IF PROVIDED)
  // -------------------------------------------------------------
  if (userLayout && typeof userLayout === 'object') {
    // Check Kitchen
    if (userLayout.kitchenZone) {
      const kZone = userLayout.kitchenZone.toUpperCase();
      if (['N', 'NE', 'NNE'].includes(kZone)) {
        detectedDoshas.push({
          type: 'LAYOUT_CRITICAL_DOSHA',
          severity: 'CRITICAL',
          zoneId: kZone,
          zoneName: kZone,
          title: `Kitchen Fire in Water Zone (${kZone})`,
          description: `Kitchen in ${kZone} pits Fire directly against Water. This creates severe health issues, cash stagnation, and family arguments.`,
          remedy: `Place a green baroda marble slab under the gas burner. Do NOT demolish. Install a copper/brass strip barrier.`
        });
      } else if (kZone === 'SW') {
        detectedDoshas.push({
          type: 'LAYOUT_CRITICAL_DOSHA',
          severity: 'HIGH',
          zoneId: 'SW',
          zoneName: 'South-West',
          title: 'Kitchen in South-West (Stability Pitru Zone)',
          description: 'Fire in South-West burns relationships, destroys marital harmony, and reduces savings.',
          remedy: 'Place yellow jaisalmer stone under the gas stove and install a brass boundary strip.'
        });
      }
    }

    // Check Toilet
    if (userLayout.toiletZone) {
      const tZone = userLayout.toiletZone.toUpperCase();
      if (['NE', 'N', 'E'].includes(tZone)) {
        detectedDoshas.push({
          type: 'LAYOUT_CRITICAL_DOSHA',
          severity: 'CRITICAL',
          zoneId: tZone,
          zoneName: tZone,
          title: `Toilet in Sacred ${tZone} Zone`,
          description: `Toilet in ${tZone} drains divine grace, causes neurological/cardiovascular disorders, and blocks financial opportunities.`,
          remedy: `Encircle the WC commode on 3 sides with a 3mm Stainless Steel strip or Blue tape. Keep a bowl of sea salt inside.`
        });
      } else if (tZone === 'SW') {
        detectedDoshas.push({
          type: 'LAYOUT_CRITICAL_DOSHA',
          severity: 'CRITICAL',
          zoneId: 'SW',
          zoneName: 'South-West',
          title: 'Toilet in South-West (Relationship Zone)',
          description: 'Toilet in SW constantly flushes away family bonds, skill retention, and financial stability.',
          remedy: 'Encircle the WC commode with a Brass strip or Yellow vinyl tape. Place a Lead pyramid nearby.'
        });
      } else if (['SSW', 'WNW'].includes(tZone)) {
        positiveAlignments.push({
          zoneId: tZone,
          zoneName: tZone,
          title: `Toilet Auspiciously Placed in ${tZone}`,
          description: `${tZone} is the natural zone of Visarjan (Disposal & Detox). Toilet here helps flush out emotional baggage and toxic waste.`
        });
      }
    }

    // Check Mandir
    if (userLayout.mandirZone) {
      const mZone = userLayout.mandirZone.toUpperCase();
      if (['SSW', 'WNW', 'S'].includes(mZone)) {
        detectedDoshas.push({
          type: 'LAYOUT_DOSHA',
          severity: 'HIGH',
          zoneId: mZone,
          zoneName: mZone,
          title: `Mandir / Altar in Disposal Zone (${mZone})`,
          description: `Placing holy idols in ${mZone} neutralizes spiritual merit and causes chronic lethargy and mental confusion.`,
          remedy: `Relocate the mandir to North-East (Ishanya), East, or North. If impossible, place a brass Om and elevate on wooden plinth.`
        });
      } else if (['NE', 'NNE', 'E'].includes(mZone)) {
        positiveAlignments.push({
          zoneId: mZone,
          zoneName: mZone,
          title: `Mandir Perfectly Positioned in ${mZone}`,
          description: `Temple in ${mZone} generates powerful sattvic vibrations, bestowing peace of mind, divine clarity, and good luck.`
        });
      }
    }

    // Check Master Bedroom
    if (userLayout.masterBedZone) {
      const bZone = userLayout.masterBedZone.toUpperCase();
      if (['SSW', 'WNW', 'SE'].includes(bZone)) {
        detectedDoshas.push({
          type: 'LAYOUT_DOSHA',
          severity: 'HIGH',
          zoneId: bZone,
          zoneName: bZone,
          title: `Master Bed in ${bZone}`,
          description: bZone === 'SSW' ? 'Sleeping in SSW causes constant fatigue and health deterioration.' :
                       bZone === 'WNW' ? 'Sleeping in WNW triggers persistent depressive moods, crying, and trauma.' :
                       'Sleeping in SE creates aggressive tempers, hormonal imbalance, and heated marital fights.',
          remedy: `Shift the bed to South or South-West. If immovable, use pastel earth-tone bedsheets and ground the bedposts with brass cups.`
        });
      }
    }

    // Check Main Entrance
    let entrance = null;
    if (userLayout.entranceDegree !== undefined) {
      entrance = getEntranceForDegree(userLayout.entranceDegree, northOffset);
    } else if (userLayout.entranceZone || userLayout.entranceId) {
      const entId = userLayout.entranceZone || userLayout.entranceId;
      entrance = VASTU_ENTRANCES_32.find(e => e.id === entId) || null;
    }

    if (entrance) {
      if (entrance.quality === 'Negative') {
        detectedDoshas.push({
          type: 'ENTRANCE_DOSHA',
          severity: 'HIGH',
          zoneId: entrance.id,
          zoneName: entrance.name,
          title: `Negative Main Entrance: ${entrance.id} (${entrance.name})`,
          description: `The main doorway falls in ${entrance.id} (${entrance.start}° - ${entrance.end}°). Effect: ${entrance.effect}.`,
          remedy: entrance.remedy
        });
      } else {
        positiveAlignments.push({
          zoneId: entrance.id,
          zoneName: entrance.name,
          title: `Auspicious Main Entrance: ${entrance.id} (${entrance.name})`,
          description: `Your entrance sits in the blessed ${entrance.name} pada. Effect: ${entrance.effect}.`
        });
      }
    }
  }

  // -------------------------------------------------------------
  // 5. CALCULATE ASTRO-VASTU HARMONY SCORE (0-100%)
  // -------------------------------------------------------------
  let score = 100;
  detectedDoshas.forEach(d => {
    if (d.severity === 'CRITICAL') score -= 18;
    else if (d.severity === 'HIGH') score -= 12;
    else if (d.severity === 'MEDIUM') score -= 6;
    else score -= 3;
  });

  // Boost for positive alignments
  score += Math.min(15, positiveAlignments.length * 4);
  score = Math.max(10, Math.min(100, Math.round(score)));

  return {
    score,
    status: score >= 80 ? 'Harmonious' : score >= 60 ? 'Moderate Imbalance' : 'Afflicted (Remedies Needed)',
    detectedDoshas,
    positiveAlignments,
    mappedPlanets,
    mappedCusps,
    northOffset
  };
}

// ============================================================================
// 7. ZERO-DEMOLITION REMEDIAL STUDIO
// ============================================================================

/**
 * Generates structured, actionable non-demolition remedies for detected doshas.
 *
 * @param {Array} doshas - Array of detected dosha objects from analyzeAstroVastuDoshas
 * @param {Array} planets - Mapped planets
 * @param {object} activeDasa - Current Dasa info
 * @returns {Array<object>} Concrete remedies organized by category
 */
export function generateZeroDemolitionRemedies(doshas = [], planets = [], activeDasa = null) {
  const remedies = [];

  doshas.forEach((dosha, idx) => {
    const zone = VASTU_ZONES_16.find(z => z.id === dosha.zoneId);

    // Metal Strip Therapy
    if (zone) {
      remedies.push({
        id: `strip-${idx}`,
        targetZone: zone.name,
        category: 'Elemental Metal Strip (Threshold Blocking)',
        title: `${zone.remedyTape} Installation for ${zone.name}`,
        instructions: `Affix a 3mm-4mm wide strip of ${zone.remedyTape} along the skirting or floor joints of the afflicted area. This cuts the anti-element energy without demolition.`,
        colorCode: zone.elementColor
      });

      // Color Therapy
      remedies.push({
        id: `color-${idx}`,
        targetZone: zone.name,
        category: 'Color & Lighting Balancing',
        title: `Color Harmony for ${zone.name}`,
        instructions: `Repaint the focal wall or introduce curtains/mats in ${zone.remedyColor}. Avoid red in North/NE and avoid blue/black in South/SE.`,
        colorCode: zone.elementColor
      });
    }

    // Direct Dosha Specific Upaya
    if (dosha.remedy) {
      remedies.push({
        id: `upaya-${idx}`,
        targetZone: dosha.zoneName || dosha.zoneId,
        category: 'Specific Vedic/KP Upaya',
        title: dosha.title,
        instructions: dosha.remedy,
        colorCode: '#eab308'
      });
    }
  });

  // Active Dasa Specific Balancing
  if (activeDasa && activeDasa.lord) {
    const pInfo = PLANETARY_VASTU_ARTICLES[activeDasa.lord];
    if (pInfo) {
      remedies.push({
        id: 'dasa-remedy',
        targetZone: pInfo.naturalDirection,
        category: 'Active Mahadasha Energizer',
        title: `Harmonize ${activeDasa.lord} in ${pInfo.naturalDirection}`,
        instructions: `Because you are currently running ${activeDasa.lord} Mahadasha, keep ${pInfo.naturalDirection} clean and activate it with ${pInfo.articles[0]} or ${pInfo.articles[1]}. Avoid placing clutter in this direction.`,
        colorCode: '#8b5cf6'
      });
    }
  }

  return remedies;
}

// ============================================================================
// 8. GEMINI AI PROMPT GENERATOR FOR ASTRO-VASTU AUDIT
// ============================================================================

/**
 * Builds a prompt for the Gemini AI reading service.
 *
 * @param {object} profile - Native's profile { name, dob, time, lat, lon }
 * @param {object} vastuAnalysis - Analysis result from analyzeAstroVastuDoshas
 * @param {object} userLayout - Current user room layout
 * @param {string} language - User preferred language
 * @returns {string} AI prompt
 */
export function generateAstroVastuPrompt(profile, vastuAnalysis, userLayout = {}, language = 'English') {
  const name = profile?.name || 'Native';
  const score = vastuAnalysis?.score ?? 70;
  const doshas = vastuAnalysis?.detectedDoshas || [];
  const alignments = vastuAnalysis?.positiveAlignments || [];
  const cusps = vastuAnalysis?.mappedCusps || [];

  const doshaSummary = doshas.map(d => `- [${d.severity}] ${d.title}: ${d.description} (Remedy: ${d.remedy})`).join('\n');
  const alignmentSummary = alignments.map(a => `- ${a.title}: ${a.description}`).join('\n');
  const dusthanaCusps = cusps.filter(c => c.isDusthana).map(c => `House ${c.houseNum} in ${c.zoneName} (Sub-Lord: ${c.subLord})`).join(', ');

  return `
You are a master Vedic Astro-Vastu and KP Astrology Consultant.
Generate an in-depth, compassionate, and practical Astro-Vastu Consultation Report for "${name}".

### Native's Spatial-Astrological Parameters:
- Overall Astro-Vastu Harmony Score: ${score}/100
- KP Dusthana Cusps (6, 8, 12): ${dusthanaCusps || 'Balanced'}
- User Reported Layout:
  * Kitchen: ${userLayout.kitchenZone || 'Not specified'}
  * Toilet: ${userLayout.toiletZone || 'Not specified'}
  * Mandir/Temple: ${userLayout.mandirZone || 'Not specified'}
  * Master Bedroom: ${userLayout.masterBedZone || 'Not specified'}
  * Main Door Compass Bearing: ${userLayout.entranceDegree !== undefined ? userLayout.entranceDegree + '°' : 'Not specified'}

### Detected Afflictions / Spatial Doshas:
${doshaSummary || 'No severe structural doshas detected.'}

### Positive Harmonious Zones:
${alignmentSummary || 'Balanced foundational layout.'}

### Instructions for the Report:
1. **Executive Spatial Diagnosis**: Explain how the native's horoscope and KP cusps reflect in their living environment.
2. **Room-by-Room Astro-Vastu Audit**: Provide clear guidance for Kitchen, Master Bedroom, Mandir, Toilet, and Work Desk.
3. **Zero-Demolition Remedial Roadmap**: Explain non-demolition cures using metal strips (Copper, Brass, Stainless Steel), elemental color therapy, and object relocations.
4. **Active Planetary Period (Dasa) Advice**: How the native can protect their career and health during the current planetary cycle.
5. Provide the output in clean Markdown with clear headings and bullet points. Tone should be reassuring, professional, and practical. Language: ${language}.
`.trim();
}
