// PLACEHOLDER: Replace with your actual Firebase config
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBUWFckIIY88PQRtDwQEs-z7PYP69S7MK0",
  authDomain: "prinkout.firebaseapp.com",
  projectId: "prinkout",
  storageBucket: "prinkout.firebasestorage.app",
  messagingSenderId: "646959037131",
  appId: "1:646959037131:web:8edbc86f2b68234fcfb94e",
  measurementId: "G-6JHCP4ZF1E"
};

// const firebaseConfig = JSON.parse(process.env.FIREBASE_CONFIG || '{}');

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
// End placeholder