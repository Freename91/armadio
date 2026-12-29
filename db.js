const apri = () => new Promise((ok, no) => { const r = indexedDB.open('armadio', 1); r.onupgradeneeded = () => { for (const s of ['capi', 'outfit']) r.result.createObjectStore(s, { keyPath: 'id' }); r.result.createObjectStore('note'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let D; const con = async (s, modo, f) => { D ??= apri(); const d = await D; return new Promise((ok, no) => { const t = d.transaction(s, modo), r = f(t.objectStore(s)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
export const tutti = s => con(s, 'readonly', o => o.getAll());
export const metti = (s, v) => con(s, 'readwrite', o => o.put(v));
export const mettiTutti = (s, l) => con(s, 'readwrite', o => { l.forEach(v => o.put(v)); });
export const togli = (s, id) => con(s, 'readwrite', o => o.delete(id));
export const leggi = k => con('note', 'readonly', o => o.get(k));
export const scrivi = (k, v) => con('note', 'readwrite', o => o.put(v, k));
