import './vendor/js-md5-0.8.3.min.js';

const storageKey = 'checkout-offline-demo.access.v1';
const encoder = new TextEncoder();
const signatureAlgorithm = {name:'ECDSA', hash:'SHA-256'};
const from64 = value => Uint8Array.from(atob(value), character => character.charCodeAt(0));
const to64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const shanghaiOffset = 8 * 60 * 60 * 1000;
const dayLength = 24 * 60 * 60 * 1000;
const today = () => new Date(Date.now() + shanghaiOffset).toISOString().slice(0,10).replaceAll('-','');
const signedData = proof => encoder.encode([storageKey, location.origin, proof.date, proof.digest].join('\n'));
let activeProof = null;
let persisted = false;
let pendingConfig;
let submitting = false;
let expiryTimer;

function accessConfig() {
  if (!pendingConfig) pendingConfig = (async () => {
    const response = await fetch('./access-password.json?v=2.6.1', {cache:'no-cache'});
    if (!response.ok) throw new Error('无法读取访问配置');
    const data = await response.json();
    const verificationKey = await crypto.subtle.importKey('jwk', data.publicKey,
      {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']);
    return {...data, verificationKey};
  })().catch(error => { pendingConfig = null; throw error; });
  return pendingConfig;
}

function readProof() {
  try { return JSON.parse(localStorage.getItem(storageKey)); } catch { return null; }
}
async function validProof(proof) {
  if (!proof || proof.date !== today() || !/^[a-f0-9]{32}$/.test(proof.digest) ||
      typeof proof.signature !== 'string' || proof.signature.length !== 88) return false;
  const {verificationKey} = await accessConfig();
  try { return await crypto.subtle.verify(signatureAlgorithm, verificationKey, from64(proof.signature), signedData(proof)); }
  catch { return false; }
}

async function provePassword(password) {
  const config = await accessConfig();
  const material = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
  const wrappingKey = await crypto.subtle.deriveKey({
    name:'PBKDF2', salt:from64(config.salt), iterations:config.iterations, hash:'SHA-256'
  },material,{name:'AES-GCM',length:256},false,['unwrapKey']);
  let key;
  try {
    key = await crypto.subtle.unwrapKey('pkcs8',from64(config.wrappedKey),wrappingKey,
      {name:'AES-GCM',iv:from64(config.iv)},{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  } catch (error) {
    if (error.name === 'OperationError') return null;
    throw error;
  }
  const date = today();
  const proof = {date, digest:window.md5(password + date)};
  proof.signature = to64(await crypto.subtle.sign(signatureAlgorithm,key,signedData(proof)));
  return proof;
}

function checkExpiry() {
  if (!activeProof) return;
  if (activeProof.date !== today()) {
    document.body.inert = true;
    location.reload();
    return;
  }
  clearTimeout(expiryTimer);
  expiryTimer = setTimeout(checkExpiry,dayLength - (Date.now() + shanghaiOffset) % dayLength);
}
async function resumeAccess() {
  checkExpiry();
  if (!activeProof || !persisted) return;
  const saved = readProof();
  if (saved?.signature === activeProof.signature && saved.date === activeProof.date && saved.digest === activeProof.digest) return;
  if (await validProof(saved).catch(() => false)) activeProof = saved;
  else location.reload();
}
window.addEventListener('pageshow',resumeAccess);
window.addEventListener('focus',resumeAccess);
document.addEventListener('visibilitychange',() => { if (!document.hidden) resumeAccess(); });
window.addEventListener('storage',event => {
  if (event.key !== null && event.key !== storageKey) return;
  if (activeProof) resumeAccess();
  else if (!submitting && readProof()) location.reload();
});

async function enter(proof) {
  activeProof = proof;
  checkExpiry();
  document.body.inert = true;
  document.body.setAttribute('aria-busy','true');
  try {
    const {loadPage} = await import('./entry.js?v=2.6.1');
    await loadPage();
  } catch {
    showGate();
    document.body.inert = false;
    const error = document.getElementById('access-error');
    error.textContent = '工作台加载失败，请刷新重试。';
    error.hidden = false;
  }
}

function showGate() {
  document.body.innerHTML = `<main class="access-card">
    <div class="access-brand"><span aria-hidden="true">P</span>PingPong Checkout</div>
    <h1>解锁支付工作台</h1>
    <form id="access-form">
      <label for="access-password">访问密码</label>
      <div class="access-field">
        <input id="access-password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required aria-describedby="access-error">
        <button id="access-toggle" type="button" aria-label="显示密码" aria-pressed="false">显示</button>
      </div>
      <p id="access-error" role="alert" hidden></p>
      <button id="access-submit" class="access-submit" type="submit">进入工作台</button>
    </form></main>`;
  document.body.removeAttribute('aria-busy');
  const form = document.getElementById('access-form');
  const input = document.getElementById('access-password');
  const toggle = document.getElementById('access-toggle');
  const submit = document.getElementById('access-submit');
  const error = document.getElementById('access-error');
  toggle.onclick = () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.textContent = show ? '隐藏' : '显示';
    toggle.setAttribute('aria-pressed', String(show));
  };
  input.oninput = () => { input.removeAttribute('aria-invalid'); error.hidden = true; };
  form.onsubmit = async event => {
    event.preventDefault();
    if (submitting) return;
    submitting = true; submit.disabled = true; input.readOnly = true;
    submit.textContent = '正在验证…'; error.hidden = true;
    try {
      const proof = await provePassword(input.value);
      if (!proof) {
        error.textContent = '密码不正确，请重新输入。'; error.hidden = false;
        input.setAttribute('aria-invalid','true'); input.focus(); input.select();
        return;
      }
      if (proof.date !== today()) { location.reload(); return; }
      input.value = '';
      try { localStorage.setItem(storageKey,JSON.stringify(proof)); persisted = true; } catch {}
      await enter(proof);
    } catch {
      error.textContent = '暂时无法加载，请检查网络后重试。'; error.hidden = false;
      document.body.inert = false;
    } finally {
      submitting = false; submit.disabled = false; input.readOnly = false; submit.textContent = '进入工作台';
    }
  };
}

const saved = readProof();
if (await validProof(saved).catch(() => false)) {
  persisted = true;
  await enter(saved);
} else {
  showGate();
}
