import { initializeApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyC_PLACEHOLDER_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "gulp-app.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "gulp-app",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "gulp-app.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef123456"
};

// Log configuration status
if (firebaseConfig.apiKey === "AIzaSyC_PLACEHOLDER_KEY") {
  console.warn(
    "⚠️ Firebase is in demo mode. Set environment variables to enable database features."
  );
  console.warn("See .env.example for configuration instructions");
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore (for documents: bars, groups, users, performances)
const db = getFirestore(app);

// Enable offline persistence for Firestore
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.log('Multiple tabs open, persistence disabled');
    } else if (err.code === 'unimplemented') {
      console.log('Browser doesnt support persistence');
    }
  });
} catch (err) {
  console.log('Persistence error:', err);
}

// Initialize Auth
const auth = getAuth(app);

export { app, db, auth };

