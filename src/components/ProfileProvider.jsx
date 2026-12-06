import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, query, onSnapshot } from 'firebase/firestore';

// 1. Create a context to hold the synchronized data
const ProfileContext = createContext({
  profiles: [],
  user: null,
  loading: true,
  firebaseApp: null,
});

// 2. Create a custom hook for easy consumption in child components
export const useProfiles = () => useContext(ProfileContext);

// 3. Create the Provider component to encapsulate all synchronization logic
export const ProfileProvider = ({ children, firebaseApp, appId = 'vedic-astro-live' }) => {
  const [user, setUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Effect to safely track the current authenticated user
  useEffect(() => {
    if (!firebaseApp) {
      console.warn("ProfileProvider: Firebase app instance not provided.");
      setLoading(false);
      return;
    }
    const auth = getAuth(firebaseApp);
    const unsubscribeFromAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    // Cleanup auth listener on unmount
    return () => unsubscribeFromAuth();
  }, [firebaseApp]);

  // Effect for profile synchronization, which depends on the user state
  useEffect(() => {
    // If there's no user or firebaseApp, clear profiles and stop
    if (!user || !firebaseApp) {
      setProfiles([]);
      return; // Ensures no listener is attached when logged out
    }

    console.log("🌌 Firebase Sync Activated: Attaching real-time profile listeners...");
    const db = getFirestore(firebaseApp);
    const profilesCollection = collection(db, 'artifacts', appId, 'users', user.uid, 'profiles');
    const q = query(profilesCollection);

    const unsubscribeFromProfiles = onSnapshot(q, (querySnapshot) => {
      const fetchedProfiles = [];
      querySnapshot.forEach((doc) => {
        fetchedProfiles.push({ id: doc.id, ...doc.data() });
      });
      setProfiles(fetchedProfiles);
      console.log(`✅ Cloud synced ${fetchedProfiles.length} profiles successfully!`);
    }, (error) => {
      console.error("❌ Firestore Sync Error:", error);
    });

    // This cleanup function is essential for preventing leaks and duplicate listeners
    return () => unsubscribeFromProfiles();
  }, [user?.uid, firebaseApp, appId]); // This dependency array is stable and breaks the loop

  const value = { profiles, user, loading, firebaseApp };

  return (
    <ProfileContext.Provider value={value}>
      {!loading && children}
    </ProfileContext.Provider>
  );
};