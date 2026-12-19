import { useEffect, useRef, useState } from 'react'
import { get, set } from 'idb-keyval'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import type { User } from 'firebase/auth'
import { collection, onSnapshot, runTransaction, writeBatch, doc } from 'firebase/firestore'
import { connect, householdId } from './sync'
import { initialData, seed, starterBundles } from './model'
import type { PlannerData, Records } from './model'

const firebase = connect()
const storageKey = 'groceries-planner.v1'

async function loadDeviceData() {
  const saved = await get<PlannerData>(storageKey)
  return saved ? { ...saved, bundles: saved.bundles ?? starterBundles } : null
}

type Change = {
  [K in keyof Records]: { key: K; id: string; fields: Partial<Records[K]> }
}[keyof Records]

function applyChanges(data: PlannerData, changes: Change[]) {
  const template = new Map(data.template.map(item => [item.id, item]))
  const shopping = new Map(data.shopping.map(item => [item.id, item]))
  const bundles = new Map(data.bundles.map(item => [item.id, item]))
  for (const { key, id, fields } of changes) {
    if (key === 'template') template.set(id, { ...template.get(id), ...fields, id } as Records['template'])
    else if (key === 'bundles') bundles.set(id, { ...bundles.get(id), ...fields, id } as Records['bundles'])
    else shopping.set(id, { ...shopping.get(id), ...fields, id } as Records['shopping'])
  }
  return { template: [...template.values()], shopping: [...shopping.values()], bundles: [...bundles.values()] }
}

export function usePlanner() {
  const [data, setData] = useState(initialData)
  const dataRef = useRef(data)
  const [ready, setReady] = useState(false)
  const [fullName, setFullName] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!firebase)
  const [pending, setPending] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState('')
  const [accessDenied, setAccessDenied] = useState(false)

  function update(data: PlannerData) {
    dataRef.current = data
    setData(data)
  }

  useEffect(() => {
    const updateNetwork = () => setOnline(navigator.onLine)
    window.addEventListener('online', updateNetwork)
    window.addEventListener('offline', updateNetwork)
    return () => {
      window.removeEventListener('online', updateNetwork)
      window.removeEventListener('offline', updateNetwork)
    }
  }, [])

  useEffect(() => {
    if (firebase) {
      return onAuthStateChanged(firebase.auth, user => {
        update(initialData)
        setReady(false)
        setFullName('')
        setError('')
        setAccessDenied(false)
        setPending(false)
        setUser(user)
        setAuthReady(true)
      })
    }
    let active = true
    loadDeviceData().then(saved => {
      if (active && saved) update(saved)
    }).catch(() => {
      if (active) setError('This browser could not load saved groceries.')
    }).finally(() => {
      if (active) setReady(true)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!firebase || !user) return
    const db = firebase.db
    const template = collection(db, 'households', householdId, 'template')
    const shopping = collection(db, 'households', householdId, 'shopping')
    const bundles = collection(db, 'households', householdId, 'bundles')
    const state = {
      bundles: { received: false, pending: false, cache: false },
      template: { received: false, pending: false, cache: false },
      shopping: { received: false, pending: false, cache: false },
    }
    function refreshStatus() {
      const lists = Object.values(state)
      setPending(lists.some(list => list.pending))
      setFromCache(lists.some(list => list.cache))
      setReady(lists.every(list => list.received))
    }
    function onError(error: { code: string }) {
      setAccessDenied(error.code === 'permission-denied')
      setError(error.code === 'permission-denied'
        ? 'This account does not have access to the household.'
        : 'Could not load the household. Check your connection and reload.')
    }
    function listenToLists() {
      const stopTemplate = onSnapshot(template, { includeMetadataChanges: true }, snapshot => {
        const byId = new Map(seed.map(item => [item.id, item]))
        for (const record of snapshot.docs) {
          byId.set(record.id, { ...byId.get(record.id), ...record.data(), id: record.id } as Records['template'])
        }
        update({ ...dataRef.current, template: [...byId.values()] })
        state.template = { received: true, pending: snapshot.metadata.hasPendingWrites, cache: snapshot.metadata.fromCache }
        refreshStatus()
      }, onError)
      const stopShopping = onSnapshot(shopping, { includeMetadataChanges: true }, snapshot => {
        update({ ...dataRef.current, shopping: snapshot.docs.map(record => ({ ...record.data(), id: record.id }) as Records['shopping']) })
        state.shopping = { received: true, pending: snapshot.metadata.hasPendingWrites, cache: snapshot.metadata.fromCache }
        refreshStatus()
      }, onError)
      const stopBundles = onSnapshot(bundles, { includeMetadataChanges: true }, snapshot => {
        const byId = new Map(starterBundles.map(bundle => [bundle.id, bundle]))
        for (const record of snapshot.docs) {
          byId.set(record.id, { ...byId.get(record.id), ...record.data(), id: record.id } as Records['bundles'])
        }
        update({ ...dataRef.current, bundles: [...byId.values()] })
        state.bundles = { received: true, pending: snapshot.metadata.hasPendingWrites, cache: snapshot.metadata.fromCache }
        refreshStatus()
      }, onError)
      return () => { stopTemplate(); stopShopping(); stopBundles() }
    }

    let stopLists: (() => void) | undefined
    const membership = doc(db, 'households', householdId, 'members', user.uid)
    const stopMembership = onSnapshot(membership, { includeMetadataChanges: true }, snapshot => {
      if (snapshot.exists() && !snapshot.metadata.hasPendingWrites) {
        setFullName(snapshot.get('fullName') || '')
        setAccessDenied(false)
        setError('')
        stopLists ??= listenToLists()
      } else if (!snapshot.metadata.fromCache) {
        stopLists?.()
        stopLists = undefined
        update(initialData)
        setAccessDenied(true)
        setError('This account does not have access to the household.')
      }
    }, onError)
    return () => { stopMembership(); stopLists?.() }
  }, [user])

  function commit(changes: Change[]) {
    if (!changes.length) return
    if (firebase && user) {
      const batch = writeBatch(firebase.db)
      for (const { key, id, fields } of changes) {
        batch.set(doc(firebase.db, 'households', householdId, key, id), fields, { merge: true })
      }
      void batch.commit().catch(() => setError('The household could not save that change.'))
      return
    }
    saveLocal(applyChanges(dataRef.current, changes))
  }

  function undoShoppingAdditions(additions: Records['shopping'][]) {
    const shopping = new Map(dataRef.current.shopping.map(item => [item.id, item]))
    commit(additions.flatMap(addition => {
      const item = shopping.get(addition.id)
      return item?.status === 'open' && item.added === addition.added
        ? [{ key: 'shopping', id: item.id, fields: { status: 'removed' } }]
        : []
    }))
  }

  function saveLocal(data: PlannerData) {
    dataRef.current = data
    void set(storageKey, data).catch(() => {
      setError('Changes could not be saved on this device.')
    }).finally(() => {
      if (dataRef.current === data) setData(data)
    })
  }

  function replaceLocal(data: PlannerData) {
    if (!firebase) saveLocal(data)
  }

  async function importToHousehold(source: PlannerData) {
    if (!firebase || !user) throw new Error('Sign in before importing groceries.')
    const { db } = firebase
    const entries = [
      ...source.template.map(item => ({ key: 'template', item })),
      ...source.shopping.filter(item => item.status !== 'removed').map(item => ({ key: 'shopping', item })),
      ...source.bundles.map(item => ({ key: 'bundles', item })),
    ]
    if (entries.length > 450) throw new Error('This backup has more than 450 records. A smaller backup is needed.')
    return runTransaction(db, async transaction => {
      const records = await Promise.all(entries.map(async ({ key, item }) => ({
        item, snapshot: await transaction.get(doc(db, 'households', householdId, key, item.id)),
      })))
      let added = 0
      for (const { item, snapshot } of records) {
        if (snapshot.exists()) continue
        transaction.set(snapshot.ref, item)
        added++
      }
      return added
    })
  }

  async function joinHousehold(fullName: string, invite: string) {
    if (!firebase || !/^[0-9a-f]{48}$/.test(invite)) throw new Error('Invalid invitation.')
    const { auth, db } = firebase
    const { uid } = auth.currentUser ?? (await signInAnonymously(auth)).user
    const memberRef = doc(db, 'households', householdId, 'members', uid)
    const inviteRef = doc(db, 'households', householdId, 'invites', invite)
    await runTransaction(db, async transaction => {
      if ((await transaction.get(memberRef)).exists()) return
      transaction.set(memberRef, { fullName, invite })
      transaction.update(inviteRef, { usedBy: uid })
    })
  }

  return { data, ready, authReady, user, fullName, shared: Boolean(firebase), online, pending, fromCache, accessDenied, error, commit, undoShoppingAdditions, replaceLocal, loadDeviceData, importToHousehold, joinHousehold }
}
