import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAVHX-N6z5mAHrUwcmjRraN7DI2N1Sn69Q",
  authDomain: "family-tree-app-v2.firebaseapp.com",
  projectId: "family-tree-app-v2",
  storageBucket: "family-tree-app-v2.firebasestorage.app",
  messagingSenderId: "270496724270",
  appId: "1:270496724270:web:23b8e50c5bfef4ec5cb6bf",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
