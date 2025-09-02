import { readFileSync } from 'fs';
import path from 'path';
import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { Firestore } from 'firebase-admin/firestore';
import * as firestoreAdmin from 'firebase-admin/firestore';
import { projectIndex, DEFAULT_PROJECT_KEY } from '../src/config/projects';

/**
 * Caché de aplicaciones Firebase Admin
 * Evita crear múltiples conexiones a los mismos proyectos
 */
interface AppCacheEntry {
  app: App;
  db: Firestore;
  lastUsed: number;
}

const MAX_CACHE_SIZE = 3; // Número máximo de apps en caché
const CACHE_TTL = 30 * 60 * 1000; // 30 minutos

// Definición correcta con tipo específico
const appCache: Record<string, AppCacheEntry> = {};

/**
 * Carga las credenciales de un proyecto desde variables de entorno
 * Las credenciales deben estar en BASE64 en formato FIREBASE_SA_{PROJECT_KEY}
 */
function loadServiceAccount(projectKey: string) {
  // Lista de posibles nombres de variables de entorno a probar
  const possibleEnvVars = [
    `FIREBASE_SA_${projectKey.toUpperCase()}`,      // Formato estándar: FIREBASE_SA_MAIN
    `FIREBASE_SA_${projectKey.toLowerCase()}`,      // Formato alternativo: FIREBASE_SA_main
    `FIREBASE_${projectKey.toUpperCase()}_SA`,      // Otro formato: FIREBASE_MAIN_SA
    `NEXT_PUBLIC_FIREBASE_SA_${projectKey.toUpperCase()}` // Con prefijo Next.js: NEXT_PUBLIC_FIREBASE_SA_MAIN
  ];
  
  // Verificar todas las variables posibles
  let envVar: string | undefined;
  let usedEnvName: string = '';
  
  for (const varName of possibleEnvVars) {
    if (process.env[varName]) {
      envVar = process.env[varName];
      usedEnvName = varName;
      break;
    }
  }
  
  // Si existe la variable de entorno, decodificarla
  if (envVar) {
    try {
      const jsonString = Buffer.from(envVar, 'base64').toString('utf8');
      
      // Verificar que sea un JSON válido
      if (!jsonString.trim().startsWith('{')) {
        throw new Error('El contenido decodificado no parece ser un JSON válido');
      }
      
      return JSON.parse(jsonString);
    } catch (e) {
      console.error(`Error decodificando credenciales para ${projectKey} desde variable ${usedEnvName}:`, e);
      console.error(`Primeros 20 caracteres decodificados: ${
        envVar ? Buffer.from(envVar, 'base64').toString('utf8').substring(0, 20) + '...' : 'N/A'
      }`);
      throw new Error(`Credenciales inválidas para ${projectKey}. Verifica el formato BASE64 de ${usedEnvName}`);
    }
  }
  
  // Si no existe la variable de entorno, mostrar error detallado con nombres intentados
  throw new Error(
    `No se encontraron credenciales para el proyecto "${projectKey}".\n` +
    `Se intentaron las siguientes variables de entorno: ${possibleEnvVars.join(', ')}\n` +
    `Debes configurar al menos una de estas variables con las credenciales en formato BASE64.\n` +
    `Ejecuta: [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((Get-Content -Raw "path/to/serviceAccount.json")))`
  );
}

/**
 * Limpia la caché si hay demasiadas aplicaciones
 */
function cleanupCache(excludeKey?: string) {
  if (Object.keys(appCache).length <= MAX_CACHE_SIZE) return;
  
  const now = Date.now();
  // Eliminar entradas expiradas
  Object.entries(appCache)
    .filter(([key, entry]) => key !== excludeKey && now - entry.lastUsed > CACHE_TTL)
    .forEach(([key, _]) => {
      try {
        // Las apps de Firebase Admin no se pueden eliminar directamente
        // Solo eliminamos de nuestro caché
      } catch (e) {
        console.error(`Error eliminando app ${key} de caché:`, e);
      }
      delete appCache[key];
    });
    
  // Si aún hay demasiadas, eliminar la más antigua
  if (Object.keys(appCache).length > MAX_CACHE_SIZE) {
    const oldest = Object.entries(appCache)
      .filter(([key, _]) => key !== excludeKey)
      .sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0];
    
    if (oldest) {
      const [oldKey, _] = oldest;
      try {
        // Las apps de Firebase Admin no se pueden eliminar directamente
        // Solo eliminamos de nuestro caché
      } catch (e) {
        console.error(`Error eliminando app ${oldKey} de caché:`, e);
      }
      delete appCache[oldKey];
    }
  }
}

/**
 * Obtiene la instancia de Firebase Admin App para un proyecto
 */
export function getAdminApp(projectKey: string = DEFAULT_PROJECT_KEY) {
  // Validar que el proyecto existe
  if (!projectIndex[projectKey]) {
    console.warn(`Proyecto desconocido: ${projectKey}, usando proyecto por defecto`);
    projectKey = DEFAULT_PROJECT_KEY;
  }
  
  const now = Date.now();
  
  // Reusar app de caché si existe
  if (appCache[projectKey]) {
    appCache[projectKey].lastUsed = now;
    return appCache[projectKey].app;
  }
  
  // Limpiar caché si es necesario
  cleanupCache(projectKey);
  
  // Cargar credenciales
  const serviceAccount = loadServiceAccount(projectKey);
  
  // Crear nueva app
  const meta = projectIndex[projectKey];
  const app = initializeApp(
    { credential: cert(serviceAccount), projectId: meta.projectId }, 
    `admin-${projectKey}`
  );
  
  // Inicializar Firestore
  const db = firestoreAdmin.getFirestore(app);
  
  // Guardar en caché
  appCache[projectKey] = { app, db, lastUsed: now };
  
  return app;
}

/**
 * Obtiene la instancia de Firestore para un proyecto
 */
export function getAdminFirestore(projectKey: string = DEFAULT_PROJECT_KEY): Firestore {
  // Si ya existe en caché, devolver
  if (appCache[projectKey]) {
    appCache[projectKey].lastUsed = Date.now();
    return appCache[projectKey].db;
  }
  
  // Inicializar la app y obtener Firestore
  const app = getAdminApp(projectKey);
  
  // El objeto appCache ya debe estar actualizado por getAdminApp
  // pero aseguramos que exista la entrada
  if (!appCache[projectKey]) {
    const db = firestoreAdmin.getFirestore(app);
    appCache[projectKey] = { 
      app, 
      db, 
      lastUsed: Date.now() 
    };
  }
  
  return appCache[projectKey].db;
}

// Para compatibilidad con el código existente
export const adminDb = getAdminFirestore(DEFAULT_PROJECT_KEY);
