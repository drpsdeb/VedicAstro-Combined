// ============================================================================
// 🔮 VEDICASTRO AI READING & INTERPRETATION SERVICE
// ============================================================================
// Provides clipboard formatting, local persistence, and Firebase Firestore
// synchronization for all AI consultations, Varshfal forecasts, Medical Astro,
// Homeopathic simillimum, Western readings, and KP interpretations.
// ============================================================================

import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, setDoc, deleteDoc, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import firebaseApp from '../components/firebase.js';

export const generateProfileId = (profile = {}) => {
  if (profile?.id) return String(profile.id);
  const name = String(profile?.name || '').trim().toLowerCase().replace(/\s+/g, '_');
  const dob = String(profile?.dob || '').trim();
  return encodeURIComponent(`${name || 'profile'}_${dob || 'native'}`);
};

const readStoredAiReadings = (storageKey, fallbackGlobal = false) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      return fallbackGlobal ? JSON.parse(localStorage.getItem('astro_ai_readings_all') || '[]') : [];
    }
    const parsed = JSON.parse(raw) || [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return fallbackGlobal ? JSON.parse(localStorage.getItem('astro_ai_readings_all') || '[]') : [];
  }
};

/**
 * Format an astrological reading into a professional, shareable note for clipboard/WhatsApp/email.
 */
export const formatReadingForClipboard = ({
  title = 'AI Consultation Reading',
  text = '',
  profile = null,
  dasaContext = '',
  gocharContext = '',
  metadata = {}
}) => {
  const profileName = profile?.name || 'Native';
  const birthInfo = profile?.dob ? ` (DOB: ${profile.dob}${profile.time ? ` at ${profile.time}` : ''})` : '';
  const nowStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const header = [
    '══════════════════════════════════════════════════',
    `✨ VedicAstro AI Consultation Report: ${title}`,
    '══════════════════════════════════════════════════',
    `👤 Client: ${profileName}${birthInfo}`,
    `🗓️ Generated: ${nowStr}`,
    dasaContext ? `⏳ Active Dasha: ${dasaContext}` : null,
    gocharContext ? `🪐 Transit/Timing: ${gocharContext}` : null,
    metadata?.category ? `🏷️ Category: ${metadata.category}` : null,
    '──────────────────────────────────────────────────',
    ''
  ].filter(line => line !== null).join('\n');

  const footer = [
    '',
    '──────────────────────────────────────────────────',
    'Generated with VedicAstro Intelligence Suite'
  ].join('\n');

  return `${header}${text.trim()}\n${footer}`;
};

/**
 * Copy formatted interpretation to system clipboard.
 */
export const copyReadingToClipboard = async ({
  title = 'AI Interpretation',
  text = '',
  profile = null,
  dasaContext = '',
  gocharContext = '',
  metadata = {}
}) => {
  if (!text) return false;
  const formatted = formatReadingForClipboard({ title, text, profile, dasaContext, gocharContext, metadata });
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(formatted);
      return true;
    } else {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    }
  } catch (err) {
    console.error('Failed to copy reading:', err);
    return false;
  }
};

/**
 * Save an AI interpretation to LocalStorage and Firebase Firestore.
 */
export const saveAiReading = async ({
  profile = null,
  type = 'general', // 'varshfal' | 'western' | 'medical' | 'homeopathy' | 'match' | 'mundane' | 'muhurtha' | 'kp' | 'prashna' | 'insight'
  title = 'AI Interpretation',
  text = '',
  dasaContext = '',
  gocharContext = '',
  metadata = {},
  appId = 'vedic-astro-live'
}) => {
  if (!text || !text.trim()) {
    return { success: false, error: 'Cannot save an empty reading.' };
  }

  const profileId = generateProfileId(profile);
  const readingId = `reading_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const reading = {
    id: readingId,
    profileId,
    profileName: profile?.name || 'Native',
    type,
    title,
    text: text.trim(),
    dasaContext: dasaContext || '',
    gocharContext: gocharContext || '',
    metadata: metadata || {},
    createdAt: new Date().toISOString(),
    timestamp: Date.now()
  };

  // 1. SAVE TO LOCALSTORAGE (Guarantees instant offline access & works in guest mode)
  try {
    const storageKey = `astro_ai_readings_${profileId}`;
    const raw = localStorage.getItem(storageKey);
    let current = [];
    if (raw) {
      try {
        current = JSON.parse(raw) || [];
      } catch (e) {
        current = [];
      }
    }
    // Prepend and limit to 100 readings
    const updated = [reading, ...current.filter(r => r.id !== reading.id)].slice(0, 100);
    localStorage.setItem(storageKey, JSON.stringify(updated));

    // Also store globally for cross-profile reading history
    const globalKey = 'astro_ai_readings_all';
    const globalRaw = localStorage.getItem(globalKey);
    let globalCurrent = [];
    if (globalRaw) {
      try { globalCurrent = JSON.parse(globalRaw) || []; } catch (e) {}
    }
    localStorage.setItem(globalKey, JSON.stringify([reading, ...globalCurrent.filter(r => r.id !== reading.id)].slice(0, 200)));

    window.dispatchEvent(new CustomEvent('astro_ai_reading_saved', { detail: { profileId, reading } }));
  } catch (err) {
    console.warn('LocalStorage save failed:', err);
  }

  // 2. SAVE TO FIREBASE FIRESTORE (Cloud Sync)
  if (firebaseApp) {
    try {
      const auth = getAuth(firebaseApp);
      let user = auth.currentUser;
      if (!user) {
        // Sign in anonymously if not logged in
        const userCred = await signInAnonymously(auth);
        user = userCred?.user;
      }

      if (user && user.uid) {
        const db = getFirestore(firebaseApp);
        // Save under profile's subcollection
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', profileId, 'ai_readings', reading.id);
        await setDoc(docRef, reading);

        console.log(`☁️ AI Reading saved to Firebase for profile: ${profileId}`);
      }
    } catch (firebaseErr) {
      console.error('Firebase save error (cached locally):', firebaseErr);
      // We don't fail because it's already saved locally
    }
  }

  return { success: true, reading };
};

/**
 * Retrieve saved readings for a specific profile from LocalStorage (and Firestore).
 */
export const getSavedAiReadings = async ({
  profileId = null,
  type = null,
  appId = 'vedic-astro-live'
}) => {
  let localReadings = [];

  if (!profileId) {
    localReadings = readStoredAiReadings('astro_ai_readings_all', false);
    return type ? localReadings.filter(r => r.type === type) : localReadings;
  }

  localReadings = readStoredAiReadings(`astro_ai_readings_${profileId}`);

  if (localReadings.length === 0) {
    const globalReadings = readStoredAiReadings('astro_ai_readings_all', false);
    const profileSpecific = globalReadings.filter(r => r.profileId === profileId);
    if (profileSpecific.length > 0) {
      localReadings = profileSpecific;
      localStorage.setItem(`astro_ai_readings_${profileId}`, JSON.stringify(profileSpecific));
    }
  }

  // Attempt to fetch from Firestore if online
  if (firebaseApp && navigator.onLine) {
    try {
      const auth = getAuth(firebaseApp);
      const user = auth.currentUser;
      if (user && user.uid) {
        const db = getFirestore(firebaseApp);
        const colRef = collection(db, 'artifacts', appId, 'users', user.uid, 'profiles', profileId, 'ai_readings');
        const q = query(colRef, orderBy('timestamp', 'desc'), limit(50));
        const snapshot = await getDocs(q);
        const cloudReadings = [];
        snapshot.forEach(docSnap => cloudReadings.push({ id: docSnap.id, ...docSnap.data() }));

        if (cloudReadings.length > 0) {
          // Merge deduplicated
          const map = new Map();
          [...cloudReadings, ...localReadings].forEach(item => {
            if (!map.has(item.id)) map.set(item.id, item);
          });
          const merged = Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          localStorage.setItem(`astro_ai_readings_${profileId}`, JSON.stringify(merged));
          localReadings = merged;
        }
      }
    } catch (err) {
      console.warn('Firestore fetch failed, returning local readings:', err);
    }
  }

  if (type) {
    return localReadings.filter(r => r.type === type);
  }
  return localReadings;
};

/**
 * Delete a saved reading from LocalStorage and Firebase.
 */
export const deleteSavedAiReading = async ({
  profileId = null,
  readingId = null,
  appId = 'vedic-astro-live'
}) => {
  if (!profileId || !readingId) return false;

  // 1. Remove from LocalStorage
  try {
    const storageKey = `astro_ai_readings_${profileId}`;
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const current = JSON.parse(raw) || [];
      const updated = current.filter(r => r.id !== readingId);
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }

    const globalKey = 'astro_ai_readings_all';
    const globalRaw = localStorage.getItem(globalKey);
    if (globalRaw) {
      const globalCurrent = JSON.parse(globalRaw) || [];
      localStorage.setItem(globalKey, JSON.stringify(globalCurrent.filter(r => r.id !== readingId)));
    }

    window.dispatchEvent(new CustomEvent('astro_ai_reading_deleted', { detail: { profileId, readingId } }));
  } catch (e) {
    console.error('LocalStorage delete error:', e);
  }

  // 2. Remove from Firestore
  if (firebaseApp) {
    try {
      const auth = getAuth(firebaseApp);
      const user = auth.currentUser;
      if (user && user.uid) {
        const db = getFirestore(firebaseApp);
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', profileId, 'ai_readings', readingId);
        await deleteDoc(docRef);
      }
    } catch (err) {
      console.error('Firestore delete error:', err);
    }
  }

  return true;
};
