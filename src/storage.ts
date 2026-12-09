export type CaseFile = { id: string; title: string; content: string; createdAt: string; updatedAt: string; imageDataUrl?: string; imageName?: string; visualNotes?: string; hypotheses?: string }
const DB_NAME = 'enigma-local'
const STORE = 'investigations'
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
export async function getCases(): Promise<CaseFile[]> {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).getAll()
      request.onsuccess = () => resolve((request.result as CaseFile[]).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)))
      request.onerror = () => reject(request.error)
    })
  } catch { return JSON.parse(localStorage.getItem('enigma-cases') || '[]') as CaseFile[] }
}
export async function saveCase(item: CaseFile): Promise<void> {
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const request = db.transaction(STORE, 'readwrite').objectStore(STORE).put(item)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  } catch {
    if (item.imageDataUrl) throw new Error('IndexedDB indisponible : une image ne peut pas être enregistrée de façon fiable dans localStorage.')
    const all = await getCases()
    localStorage.setItem('enigma-cases', JSON.stringify([item, ...all.filter(x => x.id !== item.id)]))
  }
}
export async function removeCase(id: string): Promise<void> {
  const all = await getCases()
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const request = db.transaction(STORE, 'readwrite').objectStore(STORE).delete(id)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  } catch { localStorage.setItem('enigma-cases', JSON.stringify(all.filter(x => x.id !== id))) }
}
