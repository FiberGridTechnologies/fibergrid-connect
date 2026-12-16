import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCbyv_sCEUA1MCIyE2pfYpyCWwVfkfy7c8',
  authDomain: 'fibergrid-connect.firebaseapp.com',
  projectId: 'fibergrid-connect',
  storageBucket: 'fibergrid-connect.firebasestorage.app',
  messagingSenderId: '738601964537',
  appId: '1:738601964537:web:34381117ce4008e78f6328',
  measurementId: 'G-W8WNJT1NM8',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
