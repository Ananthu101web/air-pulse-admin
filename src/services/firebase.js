// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// TODO: Replace with your app's Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyAUrBCGFb1Y0bXOmYKz1ap-FSoCL5pyuMM",
  authDomain: "air-pulse-caeee.firebaseapp.com",
  databaseURL: "https://air-pulse-caeee-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "air-pulse-caeee",
  storageBucket: "air-pulse-caeee.firebasestorage.app",
  messagingSenderId: "549621094021",
  appId: "1:549621094021:web:20f91971c9648677913bec"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
