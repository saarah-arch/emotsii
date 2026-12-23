import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAq3rYmaeWLoTKIOklTobXQYPJvFckc3WM",
  authDomain: "emotsii-3f757.firebaseapp.com",
  projectId: "emotsii-3f757",
  storageBucket: "emotsii-3f757.firebasestorage.app",
  messagingSenderId: "688824225444",
  appId: "1:688824225444:web:1f4876eb61c8b81ef46031"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
