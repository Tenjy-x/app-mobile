// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDLQ_pqwBJYZpeX_OqHBVEKdPcykq4vSeQ",
  authDomain: "mobile-ea5b5.firebaseapp.com",
  projectId: "mobile-ea5b5",
  storageBucket: "mobile-ea5b5.firebasestorage.app",
  messagingSenderId: "360096975401",
  appId: "1:360096975401:web:fcbf36ea6c6a3b3f766a38",
  measurementId: "G-Q5R58V866E"
};

// Initialize Firebase
export const firebaseapp = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
isSupported().then((supported) => {
  if (supported) {
     getAnalytics(firebaseapp);
  }
});

export const auth = getAuth(firebaseapp);
export const db = getFirestore(firebaseapp);

