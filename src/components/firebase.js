import { initializeApp } from 'firebase/app';

// IMPORTANT: For security, it is highly recommended to use environment variables
// (e.g., import.meta.env.VITE_API_KEY) for these values, and not to commit them to version control.
const firebaseConfig = {
  apiKey: "AIzaSyCioK1ECb7E3hSuytE22Ykg4sDpWcnNmUw",
  authDomain: "vedicastro-2026.firebaseapp.com",
  projectId: "vedicastro-2026",
  storageBucket: "vedicastro-2026.firebasestorage.app",
  messagingSenderId: "261708630120",
  appId: "1:261708630120:web:c70b4159741593031853dd",
  measurementId: "G-GEVLSRCOK6"
};

// Initialize Firebase and export the app instance
const firebaseApp = initializeApp(firebaseConfig);

export default firebaseApp;