// Firebase Web SDK v10 (Modular ESM via gstatic CDN)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCHelEBNtsfuxFQRaDHIxpqzFFIUKS1Dww",
  authDomain: "ramgprods-website.firebaseapp.com",
  projectId: "ramgprods-website",
  storageBucket: "ramgprods-website.firebasestorage.app",
  messagingSenderId: "659575817993",
  appId: "1:659575817993:web:9f8286ff0d2dcff9d5b5d8"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Services
const auth = getAuth(app);
const db = getFirestore(app);

console.log("[Firebase] Initialized successfully. App Name:", app.name);

export { app, auth, db };
