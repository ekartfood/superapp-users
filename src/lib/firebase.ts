import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Try to load dynamic config from localStorage (set via Admin Dashboard)
let storedConfig = null;
try {
  const saved = localStorage.getItem("ez_firebase_config");
  if (saved) {
    storedConfig = JSON.parse(saved);
  }
} catch (e) {
  console.error("Failed to parse stored Firebase config");
}

const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

const firebaseConfig = (storedConfig && storedConfig.apiKey) ? storedConfig : envConfig;

// Initialize Firebase only if API key is present and valid
const apiKey = firebaseConfig.apiKey;
const hasConfig = apiKey && apiKey.length > 20 && !apiKey.includes("YOUR_API_KEY");

let app = null;
let db = null;
let auth = null;
let storage = null;

if (hasConfig) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    storage = getStorage(app);
  } catch (e) {
    console.error("Firebase initialization failed:", e);
    app = null;
    db = null;
    auth = null;
    storage = null;
  }
} else {
  console.warn("Firebase not configured or API key invalid. Using local mock API.");
}

export { db, auth, storage };
export default app;
