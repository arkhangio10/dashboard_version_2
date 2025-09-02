import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getFunctions, Functions } from 'firebase/functions';
import { projectCatalog, DEFAULT_PROJECT_KEY } from '../src/config/projects';

// Configuraciones de Firebase para cada proyecto
const firebaseConfigs: Record<string, any> = {
  // Proyecto principal (existente)
  main: {
    apiKey: 'AIzaSyDIYhOKNaW9ezL_QTgf0PBvOECgIcIFNyM',
    authDomain: 'pruebas-9e15f.firebaseapp.com',
    projectId: 'pruebas-9e15f',
    storageBucket: 'pruebas-9e15f.firebasestorage.app',
    messagingSenderId: '296337222687',
    appId: '1:296337222687:web:769e163e258d6c3f95392a'
  },
  // Proyecto Alma Mater
  almamater: {
    apiKey: 'AIzaSyAOolcSBvqjUSY41TmH42dEQYzRjV4Gnc8',
    authDomain: 'alma-mater-55dd4.firebaseapp.com',
    projectId: 'alma-mater-55dd4',
    storageBucket: 'alma-mater-55dd4.firebasestorage.app',
    messagingSenderId: '46848366036',
    appId: '1:46848366036:web:e26131018c45fdaa14b241'
  }
};

// Cache para instancias de Firebase
interface FirebaseInstances {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  functions: Functions;
}

const instances: Record<string, FirebaseInstances> = {};

/**
 * Obtiene las instancias de Firebase para un proyecto específico
 */
export function getFirebaseInstances(projectKey: string = DEFAULT_PROJECT_KEY): FirebaseInstances {
  // Si ya existe en caché, devolver
  if (instances[projectKey]) {
    return instances[projectKey];
  }
  
  // Validar que existe la configuración
  const config = firebaseConfigs[projectKey];
  if (!config) {
    console.warn(`No se encontró configuración para el proyecto ${projectKey}, usando proyecto por defecto`);
    return getFirebaseInstances(DEFAULT_PROJECT_KEY);
  }
  
  // Crear instancias para este proyecto
  const appName = `client-${projectKey}`;
  const app = initializeApp(config, appName);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const functions = getFunctions(app, 'us-central1');
  
  // Guardar en caché
  instances[projectKey] = { app, auth, db, functions };
  
  return instances[projectKey];
}

// Para compatibilidad con código existente - Instancias por defecto
const defaultInstances = getFirebaseInstances(DEFAULT_PROJECT_KEY);
export const app = defaultInstances.app;
export const auth = defaultInstances.auth;
export const db = defaultInstances.db;
export const functions = defaultInstances.functions;

