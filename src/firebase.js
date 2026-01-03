// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// These values are taken directly from your BloodDonarWeb registration
const firebaseConfig = {
  apiKey: "AIzaSyDqpitDWE05l8rSsDLLTiPG0X-DfdHIVZA",
  authDomain: "blood-donation-app-1f3b7.firebaseapp.com",
  projectId: "blood-donation-app-1f3b7",
  storageBucket: "blood-donation-app-1f3b7.firebasestorage.app",
  messagingSenderId: "523488091922",
  appId: "1:523488091922:web:87793b78f70c7a98d01dcb",
  measurementId: "G-MOZZWSLPRT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore (The Database) and export it for use in App.js
export const db = getFirestore(app);