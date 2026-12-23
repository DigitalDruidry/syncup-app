/* global __firebase_config, __app_id, __initial_auth_token */
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';

// These values identify the project; they are not secrets. What protects the
// data is firestore.rules, which has to be published in the Firebase console.
const myFirebaseConfig = {
  apiKey: "AIzaSyB05e5GDNEA0keoQFqyRGYLIhKQmLTV_XU",
  authDomain: "syncup-app-a9d21.firebaseapp.com",
  projectId: "syncup-app-a9d21",
  storageBucket: "syncup-app-a9d21.firebasestorage.app",
  messagingSenderId: "116950162052",
  appId: "1:116950162052:web:02d15f94a1ac05ecfd80d1",
  measurementId: "G-LBGRV67W3J"
};

// The __ globals only exist inside an AI preview environment.
const appConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : myFirebaseConfig;

const appId = typeof __app_id !== 'undefined' ? __app_id : 'friend-group-catchups';

const app = initializeApp(appConfig);
export const auth = getAuth(app);
const db = getFirestore(app);

const catchupsRef = collection(db, 'artifacts', appId, 'public', 'data', 'catchups');
const catchupRef = (id) => doc(catchupsRef, id);

export const signIn = () =>
  typeof __initial_auth_token !== 'undefined' && __initial_auth_token
    ? signInWithCustomToken(auth, __initial_auth_token)
    : signInAnonymously(auth);

// The rules compare this code with the one stored in private/access, which no
// client can read, so the code itself never appears in the app.
export const joinGroup = (uid, code) =>
  setDoc(doc(db, 'artifacts', appId, 'members', uid), { code, joinedAt: serverTimestamp() });

export const watchCatchups = (onData, onError) =>
  onSnapshot(
    catchupsRef,
    (snapshot) => onData(snapshot.docs.map((d) => ({ ...d.data(), id: d.id }))),
    onError,
  );

export const createCatchup = (uid, data) =>
  addDoc(catchupsRef, { ...data, createdAt: serverTimestamp(), createdBy: uid });

export const createCatchups = (uid, items) => {
  const batch = writeBatch(db);
  for (const item of items) {
    batch.set(doc(catchupsRef), { ...item, createdAt: serverTimestamp(), createdBy: uid });
  }
  return batch.commit();
};

export const updateCatchup = (id, data) =>
  updateDoc(catchupRef(id), { ...data, updatedAt: serverTimestamp() });

export const deleteCatchup = (id) => deleteDoc(catchupRef(id));
