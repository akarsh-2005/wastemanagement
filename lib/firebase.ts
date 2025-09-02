import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: 'cleansweep-j7vmp',
  appId: '1:383305310837:web:44871b06a6a258f6e38e3c',
  storageBucket: 'cleansweep-j7vmp.appspot.com',
  apiKey: 'AIzaSyA5TQFAcwuKD0aSUyByf-yVSi-hsaiHbzs',
  authDomain: 'cleansweep-j7vmp.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '383305310837',
};

function initializeFirebase() {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(firebaseConfig);
}

const app = initializeFirebase();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
