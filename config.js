// Firebase Configuration
// Replace the placeholder values below with your actual Firebase project credentials
// To get these values, go to: https://console.firebase.google.com/
// 1. Create a new project or select an existing one
// 2. Go to Project Settings (gear icon) -> General tab
// 3. Scroll down to "Your apps" section and click on the web app (</>)
// 4. Copy the configuration values and paste them below

const firebaseConfig = {
  apiKey: "AIzaSyBwa-NXZu8FejPBLWeYksu93g6BecU4_VE",
  authDomain: "plan-pareja.firebaseapp.com",
  projectId: "plan-pareja",
  messagingSenderId: "176867087786",
  appId: "1:176867087786:web:6bc0a387be16aa5c1007d3"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore
const db = firebase.firestore();
