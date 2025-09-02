import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

// Nota: Reemplazar estas claves si corresponde; son públicas del proyecto web existente
const firebaseConfig = {
  apiKey: 'AIzaSyDIYhOKNaW9ezL_QTgf0PBvOECgIcIFNyM',
  authDomain: 'pruebas-9e15f.firebaseapp.com',
  projectId: 'pruebas-9e15f',
  storageBucket: 'pruebas-9e15f.firebasestorage.app',
  messagingSenderId: '296337222687',
  appId: '1:296337222687:web:769e163e258d6c3f95392a'
};

export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, 'us-central1');

