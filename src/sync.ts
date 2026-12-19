import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
export const householdId = import.meta.env.VITE_HOUSEHOLD_ID || 'groceries'

export async function fetchMember(uid: string, token: string, signal: AbortSignal) {
  const local = import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true'
  const origin = local ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'
  const path = [householdId, uid].map(encodeURIComponent)
  const response = await fetch(`${origin}/v1/projects/${config.projectId}/databases/(default)/documents/households/${path[0]}/members/${path[1]}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal,
  })
  if ([403, 404].includes(response.status)) return null
  if (!response.ok) throw new Error('Membership could not be verified.')
  const record = await response.json()
  return { fullName: String(record.fields?.fullName?.stringValue ?? '') }
}

export function connect() {
  if (!Object.values(config).every(Boolean)) return null
  const app = initializeApp(config)
  const auth = getAuth(app)
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  })
  if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  return { auth, db }
}
