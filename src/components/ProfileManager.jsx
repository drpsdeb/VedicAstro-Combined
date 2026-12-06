// ============================================================================
// 👤 FIREBASE CLOUD REAL-TIME PROFILE SYNC MANAGER
// ============================================================================

import React, { useEffect, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import stableStringify from 'json-stable-stringify-without-jsonify';

export default function ProfileManager({ appId = 'vedic-astro-live', auth, db, onUserChanged, onProfilesSynced, onSyncError }) {
  // Use a ref to store the JSON string of the last synced profiles.
  // This avoids re-renders within this component and allows for a deep-equality check.
  const lastSyncedProfilesJSON = useRef(null);

  // Use refs to hold the latest callbacks without re-triggering the main effect.
  // This is a standard pattern to deal with unstable function props.
  const onUserChangedRef = useRef(onUserChanged);
  const onProfilesSyncedRef = useRef(onProfilesSynced);
  const onSyncErrorRef = useRef(onSyncError);

  // Keep the refs updated with the latest props on every render.
  useEffect(() => {
    onUserChangedRef.current = onUserChanged;
    onProfilesSyncedRef.current = onProfilesSynced;
    onSyncErrorRef.current = onSyncError;
  });

  useEffect(() => {
    if (!auth) {
      console.warn('ProfileManager: Firebase auth instance was not provided. Cloud sync is disabled.');
      return;
    }

    let unsubscribeSnapshot = () => {}; // Initialize as a no-op function
    
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (onUserChangedRef.current) {
        onUserChangedRef.current(currentUser);
      }

      // Clean up previous profile listener whenever the user changes.
      unsubscribeSnapshot();

      if (!currentUser || !db || !appId) {
        // If user logs out or db is not available, clear the profiles if they exist.
        if (lastSyncedProfilesJSON.current !== '[]') {
          lastSyncedProfilesJSON.current = '[]';
          if (onProfilesSyncedRef.current) onProfilesSyncedRef.current([]);
        }
        return;
      }

      const profilesRef = collection(db, 'artifacts', appId, 'users', currentUser.uid, 'profiles');
      console.log(`🌌 Firebase Sync Activated: Attaching real-time profile listeners for UID: ${currentUser.uid}`);

      unsubscribeSnapshot = onSnapshot(profilesRef,
        (snapshot) => {
          const loadedProfiles = [];
          snapshot.forEach((doc) => {
            loadedProfiles.push({ id: doc.id, ...doc.data() });
          });
          
          // *** STATE MUTABILITY GUARD / DEEP-EQUALITY CHECK ***
          // Sort to ensure consistent order before stringifying for a reliable comparison.
          loadedProfiles.sort((a, b) => a.id.localeCompare(b.id));
          const newProfilesJSON = stableStringify(loadedProfiles);

          // Only call the parent's onProfilesSynced if the data has actually changed.
          if (lastSyncedProfilesJSON.current === newProfilesJSON) {
            return; // Data is identical, do nothing to prevent the loop.
          }

          lastSyncedProfilesJSON.current = newProfilesJSON;
          if (onProfilesSyncedRef.current) {
            console.log(`✅ Cloud synced ${loadedProfiles.length} family profiles successfully!`);
            onProfilesSyncedRef.current(loadedProfiles);
          }
        },
        (error) => {
          console.error("❌ Firestore Sync Error:", error);
          if (onSyncErrorRef.current) onSyncErrorRef.current(error);
        }
      );
    });

    return () => {
      unsubscribeSnapshot();
      unsubscribeAuth();
    };
    
  }, [auth, db, appId]); // Stable dependencies only. Callbacks are handled via refs.

  return null; // This component operates strictly as a background data pipeline
}