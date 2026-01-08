import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
   apiKey: "AIzaSyC77f1O75bM_6eXtf9OZ-f7_AZwAWXNP9o",
  authDomain: "signuplogin-ace3a.firebaseapp.com",
  projectId: "signuplogin-ace3a",
  storageBucket: "signuplogin-ace3a.firebasestorage.app",
  messagingSenderId: "344711942843",
  appId: "1:344711942843:web:3e0cd7edb883b262ff8f9e"

};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
