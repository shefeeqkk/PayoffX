const PBKDF2_ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const KEY_CHECK_PAYLOAD = { v: 1, tag: 'PAYOFFX_KEY_CHECK_OK' };

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getSubtleCrypto(): SubtleCrypto {
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    throw new Error('Web Crypto API is unavailable in this environment.');
  }
  return globalThis.crypto.subtle;
}

export function generateSaltBase64(): string {
  const salt = new Uint8Array(SALT_BYTES);
  globalThis.crypto.getRandomValues(salt);
  return bytesToBase64(salt);
}

export function generateIvBytes(): Uint8Array {
  const iv = new Uint8Array(IV_BYTES);
  globalThis.crypto.getRandomValues(iv);
  return iv;
}

export async function deriveVaultKey(
  password: string,
  saltBase64: string
): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const salt = base64ToBytes(saltBase64);

  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptJson<T>(
  key: CryptoKey,
  data: T
): Promise<{ ciphertext: string; iv: string }> {
  const subtle = getSubtleCrypto();
  const iv = generateIvBytes();
  const plaintext = encoder.encode(JSON.stringify(data));

  const encrypted = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as BufferSource,
    },
    key,
    plaintext
  );

  return {
    ciphertext: bytesToBase64(new Uint8Array(encrypted)),
    iv: bytesToBase64(iv),
  };
}

export async function decryptJson<T>(
  key: CryptoKey,
  ciphertext: string,
  iv: string
): Promise<T> {
  const subtle = getSubtleCrypto();
  const cipherBytes = base64ToBytes(ciphertext);
  const ivBytes = base64ToBytes(iv);

  const decrypted = await subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: ivBytes as BufferSource,
    },
    key,
    cipherBytes as BufferSource
  );

  return JSON.parse(decoder.decode(decrypted)) as T;
}

export async function createKeyCheckToken(
  key: CryptoKey
): Promise<{ key_check_cipher: string; key_check_iv: string }> {
  const { ciphertext, iv } = await encryptJson(key, KEY_CHECK_PAYLOAD);
  return {
    key_check_cipher: ciphertext,
    key_check_iv: iv,
  };
}

export async function verifyKeyCheckToken(
  key: CryptoKey,
  cipher: string,
  iv: string
): Promise<boolean> {
  try {
    const payload = await decryptJson<{ v: number; tag: string }>(key, cipher, iv);
    return payload.v === KEY_CHECK_PAYLOAD.v && payload.tag === KEY_CHECK_PAYLOAD.tag;
  } catch {
    return false;
  }
}

export async function generateHouseholdKeyRaw(): Promise<string> {
  const raw = new Uint8Array(32);
  globalThis.crypto.getRandomValues(raw);
  return bytesToBase64(raw);
}

export async function importHouseholdKey(rawBase64: string): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const raw = base64ToBytes(rawBase64);
  return subtle.importKey(
    'raw',
    raw as BufferSource,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export { PBKDF2_ITERATIONS, SALT_BYTES, IV_BYTES };
