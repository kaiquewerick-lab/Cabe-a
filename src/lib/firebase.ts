import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAQYbB_VnkPjeFs3WHEWLXNyyxbEaonow8",
  authDomain: "dragonstudios-2aaca.firebaseapp.com",
  projectId: "dragonstudios-2aaca",
  storageBucket: "dragonstudios-2aaca.firebasestorage.app",
  messagingSenderId: "1077857939305",
  appId: "1:1077857939305:web:a98af773989adf7fb817f8",
  measurementId: "G-BGEYSRZDNY",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const firestore = getFirestore(app);
export default app;
