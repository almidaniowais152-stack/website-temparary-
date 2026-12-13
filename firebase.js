import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";

import {
  getAuth
} from
"https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

import {
  getFirestore
} from
"https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAVQNwgRHyCiDAAg5F6y2_x2ATKX0bdCGY",
  authDomain: "community-website-3a053.firebaseapp.com",
  projectId: "community-website-3a053",
  storageBucket: "community-website-3a053.firebasestorage.app",
  messagingSenderId: "301348053686",
  appId: "1:301348053686:web:8937550af26187e6047c17",
  measurementId: "G-5LG0ZT7BPS"
};

const app = initializeApp(firebaseConfig);

export const auth =
getAuth(app);

export const db =
getFirestore(app);