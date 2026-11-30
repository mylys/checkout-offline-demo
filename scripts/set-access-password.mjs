// Read the password from stdin. Only the verification key and the password-wrapped signing key are published.
import { webcrypto } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const password = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
if (!password) throw new Error('请通过标准输入提供访问密码');
const { subtle } = webcrypto;
const salt = webcrypto.getRandomValues(new Uint8Array(16));
const iv = webcrypto.getRandomValues(new Uint8Array(12));
const iterations = 600000;
const material = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
const wrappingKey = await subtle.deriveKey({name:'PBKDF2', salt, iterations, hash:'SHA-256'}, material,
  {name:'AES-GCM', length:256}, false, ['wrapKey']);
const keyPair = await subtle.generateKey({name:'ECDSA', namedCurve:'P-256'}, true, ['sign','verify']);
const wrapped = await subtle.wrapKey('pkcs8', keyPair.privateKey, wrappingKey, {name:'AES-GCM', iv});
const base64 = value => Buffer.from(value).toString('base64');
const config = { iterations, salt:base64(salt), iv:base64(iv), wrappedKey:base64(wrapped),
  publicKey:await subtle.exportKey('jwk', keyPair.publicKey) };
writeFileSync(new URL('../access-password.json', import.meta.url), JSON.stringify(config,null,2) + '\n');
