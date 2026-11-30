// Keep each Pages project in its own database, including when served under a subdirectory.
const databaseName = 'checkout-offline-demo.merchants.v1:' + new URL('.', import.meta.url).pathname;
const storeName = 'cache';
const recordId = 'merchants';
const conflict = '本机商户已在其他页面更改，请刷新网页后再试。';
const unavailable = '无法访问本机商户缓存，请检查浏览器的站点存储权限和可用空间。';

async function openDatabase() {
  return new Promise((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onblocked = () => { blocked = true; reject(new Error('本机缓存正在被占用，请关闭其他工作台页面后重试。')); };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

// Keep encryption outside the IDB transaction. The revision check and the write are atomic.
async function accessRecord(mode, change) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const read = store.get(recordId);
      let value, error;
      read.onsuccess = () => {
        value = read.result;
        try { change?.(store, value); }
        catch (cause) { error = cause; tx.abort(); }
      };
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(error || tx.error || new Error(unavailable));
    });
  } finally { db.close(); }
}

function validSnapshot(snapshot) {
  const envs = ['production','sandbox'];
  return envs.includes(snapshot?.env) && envs.every(env => {
    const rows = snapshot.merchants?.[env], selected = snapshot.selected?.[env];
    return Array.isArray(rows) && rows.every(row => row?.id && row.id === row.credentials?.fingerprint &&
      ['accId','clientId','salt','revision'].every(key => typeof row.credentials[key] === 'string' && row.credentials[key])) &&
      (rows.length ? rows.some(row => row.id === selected) : selected === '');
  });
}

export function createMerchantCache() {
  let revision, key, damaged = false, warning = '';

  async function restore() {
    let record;
    try { record = await accessRecord('readonly'); }
    catch { warning = unavailable; return null; }
    if (!record) return null;
    revision = record.revision;
    try {
      const bytes = await crypto.subtle.decrypt({name:'AES-GCM', iv:record.iv}, record.key, record.data);
      const snapshot = JSON.parse(new TextDecoder().decode(bytes));
      if (!validSnapshot(snapshot)) throw new Error();
      key = record.key;
      return snapshot;
    } catch {
      damaged = true;
      warning = '本机商户缓存无法读取。请清空商户后重新导入并勾选「记住本机商户」。';
      return null;
    }
  }

  async function replace(expected, record) {
    try {
      await accessRecord('readwrite', (store, current) => {
        if (current?.revision !== expected) throw new Error(conflict);
        if (record) store.put(record, recordId);
        else store.delete(recordId);
      });
    } catch (error) {
      throw new Error(error.message === conflict ? conflict : unavailable);
    }
    revision = record?.revision;
    key = record?.key;
    damaged = false;
    warning = '';
  }

  async function save(snapshot) {
    if (damaged) throw new Error(warning);
    const expected = revision;
    let record;
    try {
      const encryptionKey = key || await crypto.subtle.generateKey({name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt({name:'AES-GCM',iv}, encryptionKey, new TextEncoder().encode(JSON.stringify(snapshot)));
      record = {revision:crypto.randomUUID(), key:encryptionKey, iv, data};
    } catch { throw new Error('浏览器无法加密商户配置。可继续在当前页面导入使用。'); }
    await replace(expected, record);
  }

  return {
    restore, save, remove:() => replace(revision, null),
    get enabled() { return Boolean(key); },
    get damaged() { return damaged; },
    get warning() { return warning; }
  };
}
