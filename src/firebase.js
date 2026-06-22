import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCSjjejPDnHBH4QBSseWFdFEEFmM1V6HXM",
  authDomain: "idlivadahub.firebaseapp.com",
  projectId: "idlivadahub",
  storageBucket: "idlivadahub.firebasestorage.app",
  messagingSenderId: "38971157845",
  appId: "1:38971157845:web:d6ced0b7a908969e0813dc",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();