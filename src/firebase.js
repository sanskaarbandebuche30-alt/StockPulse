import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAavbbUHadt18udChVTfmEC3oar1W70iek",
  authDomain: "stockpulse-app-e9d69.firebaseapp.com",
  projectId: "stockpulse-app-e9d69",
  storageBucket: "stockpulse-app-e9d69.firebasestorage.app",
  messagingSenderId: "298603435428",
  appId: "1:298603435428:web:e1cfd4a09a8d5ed209dd31",
  measurementId: "G-FEQGS7Q5FG",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);