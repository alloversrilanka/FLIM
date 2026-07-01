import * as ed from '@noble/ed25519';
import { sha512 } from '@noble/hashes/sha2.js';
import { sha256 } from '@noble/hashes/sha2.js';

// @noble/ed25519 v3 requires wiring a sha512 implementation for its sync API.
ed.hashes.sha512 = sha512;

export const bytesToHex = ed.etc.bytesToHex;
export const hexToBytes = ed.etc.hexToBytes;

function utf8(input: string): Uint8Array {
  return new TextEncoder().encode(input);
}

export function sha256Hex(input: string): string {
  return bytesToHex(sha256(utf8(input)));
}

export interface Keypair {
  privateKeyHex: string;
  publicKeyHex: string;
}

export function generateKeypair(seedHex?: string): Keypair {
  const secretKey = seedHex ? hexToBytes(seedHex) : ed.utils.randomSecretKey();
  const publicKey = ed.getPublicKey(secretKey);
  return { privateKeyHex: bytesToHex(secretKey), publicKeyHex: bytesToHex(publicKey) };
}

/** Deterministic "canonical JSON" — stable key order so the signed payload always hashes the same way. */
export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(',')}]`;
  }
  const keys = Object.keys(value as Record<string, unknown>).sort();
  const body = keys
    .map((k) => `${JSON.stringify(k)}:${canonicalize((value as Record<string, unknown>)[k])}`)
    .join(',');
  return `{${body}}`;
}

export function signPayload(payload: unknown, privateKeyHex: string): string {
  const message = utf8(canonicalize(payload));
  const signature = ed.sign(message, hexToBytes(privateKeyHex));
  return bytesToHex(signature);
}

export function verifyPayload(payload: unknown, signatureHex: string, publicKeyHex: string): boolean {
  try {
    const message = utf8(canonicalize(payload));
    return ed.verify(hexToBytes(signatureHex), message, hexToBytes(publicKeyHex));
  } catch {
    return false;
  }
}

export function hashPayload(payload: unknown): string {
  return sha256Hex(canonicalize(payload));
}
