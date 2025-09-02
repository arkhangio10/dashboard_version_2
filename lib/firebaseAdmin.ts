import { readFileSync } from 'fs';
import path from 'path';
import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

let adminApp: App;

export function getAdminApp() {
  if (!getApps().length) {
    // Ruta local segura (NO subir credenciales.json al repo público)
    const credPath = path.join(process.cwd(), 'credenciales.json');
    const serviceAccount = JSON.parse(readFileSync(credPath,'utf8'));
    adminApp = initializeApp({ credential: cert(serviceAccount) });
  } else {
    adminApp = getApps()[0];
  }
  return adminApp;
}

export const adminDb = getFirestore(getAdminApp());
