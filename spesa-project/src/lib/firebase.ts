import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBCB_YjDsBqZcMkGXO8zbby1fBYh6pUYnc",
  authDomain: "spesa-13b2c.firebaseapp.com",
  projectId: "spesa-13b2c",
  storageBucket: "spesa-13b2c.firebasestorage.app",
  messagingSenderId: "582083941657",
  appId: "1:582083941657:web:2f7fd9e1414837ef5ce188",
  measurementId: "G-Q9LP4KH8BM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
