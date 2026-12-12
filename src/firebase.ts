import { initializeApp } from "firebase/app";
import { browserLocalPersistence, getAuth, setPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBb5eeY3jX8NoRhoTB2M1q6zEm6hWBt9fk",
  authDomain: "bharat-center.firebaseapp.com",
  projectId: "bharat-center",
  storageBucket: "bharat-center.firebasestorage.app",
  messagingSenderId: "77115206365",
  appId: "1:77115206365:web:d8ee16aa98f881a5fb8934"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Keep customer sessions permanently logged in across browser restarts until explicit Logout
void setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn("[Bharat Center Auth] Persistence configuration notice:", err);
});
