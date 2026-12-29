import { describe, expect, it } from 'vitest';
import {
  createKeyCheckToken,
  decryptJson,
  deriveVaultKey,
  encryptJson,
  generateSaltBase64,
  verifyKeyCheckToken,
} from '../crypto';

describe('Web Crypto zero-knowledge primitives', () => {
  it('derives a non-extractable 256-bit AES-GCM key from PBKDF2', async () => {
    const salt = generateSaltBase64();
    const key = await deriveVaultKey('Str0ngVaultPass!2026', salt);

    expect(key.type).toBe('secret');
    expect(key.extractable).toBe(false);
    expect(key.algorithm.name).toBe('AES-GCM');
    expect((key.algorithm as AesKeyAlgorithm).length).toBe(256);
    expect(key.usages).toContain('encrypt');
    expect(key.usages).toContain('decrypt');
  });

  it('round-trips encrypted JSON payloads and produces distinct IVs per write', async () => {
    const salt = generateSaltBase64();
    const key = await deriveVaultKey('Str0ngVaultPass!2026', salt);
    const payload = { id: 'loan-1', name: 'Test Loan', totalAmount: 500000, balanceAmount: 325000 };

    const first = await encryptJson(key, payload);
    const second = await encryptJson(key, payload);

    expect(first.iv).not.toBe(second.iv);
    expect(first.ciphertext).not.toBe(second.ciphertext);

    const decrypted = await decryptJson<typeof payload>(key, first.ciphertext, first.iv);
    expect(decrypted).toEqual(payload);
  });

  it('verifies key check token with correct password and rejects wrong password', async () => {
    const salt = generateSaltBase64();
    const rightKey = await deriveVaultKey('CorrectHorseBattery!1', salt);
    const wrongKey = await deriveVaultKey('WrongHorseBattery!2', salt);

    const token = await createKeyCheckToken(rightKey);

    expect(
      await verifyKeyCheckToken(rightKey, token.key_check_cipher, token.key_check_iv)
    ).toBe(true);
    expect(
      await verifyKeyCheckToken(wrongKey, token.key_check_cipher, token.key_check_iv)
    ).toBe(false);
  });
});
