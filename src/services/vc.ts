import type { Credential, CredentialPayload, CredentialStatus, SignedVC, VerificationResult } from '../types';
import { hashPayload, verifyPayload } from './crypto';
import { checkStatus, getIssuerKey, isRevoked, recordVerification, takeOfflineSnapshot, type LedgerSnapshot } from './ledger';

/** Live status derived from the ledger's revocation list + the payload's own validity date —
 * never trusted from a stale persisted field. */
export function effectiveStatus(payload: CredentialPayload): CredentialStatus {
  if (isRevoked(payload.id)) return 'revoked';
  if (new Date(payload.validUntil).getTime() < Date.now()) return 'expired';
  return 'valid';
}

export function toSignedVC(cred: Credential): SignedVC {
  const { signature, status: _status, ...payload } = cred;
  void _status;
  return { payload, signature, proofHash: hashPayload(payload) };
}

export function encodeVC(vc: SignedVC): string {
  return JSON.stringify(vc);
}

export function decodeVC(raw: string): SignedVC | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.payload && parsed.signature) return parsed as SignedVC;
    return null;
  } catch {
    return null;
  }
}

/** Mutates a field on a signed VC WITHOUT re-signing — used by the Checker's "tamper test"
 * dev button to prove verification genuinely depends on the signature. */
export function tamperVC(vc: SignedVC): SignedVC {
  const fields = vc.payload.fields.map((f, i) =>
    i === 0 ? { ...f, value: `${f.value} (edited)` } : f,
  );
  return { ...vc, payload: { ...vc.payload, fields } };
}

export interface VerifyOptions {
  offline: boolean;
  snapshot?: LedgerSnapshot;
}

export function verifyCredential(vc: SignedVC, opts: VerifyOptions): VerificationResult {
  const { payload, signature } = vc;
  const via: VerificationResult['via'] = opts.offline ? 'offline' : 'online';
  const issuer = opts.offline && opts.snapshot ? opts.snapshot.issuerKeys[payload.issuerDid] : getIssuerKey(payload.issuerDid);

  if (!issuer) {
    return { verdict: 'invalid', reasonKey: 'reasonSigMismatch', credential: payload, via };
  }

  const sigOk = verifyPayload(payload, signature, issuer.publicKeyHex);
  if (!sigOk) {
    recordVerification(payload.id, payload.issuerDid, `INVALID — signature mismatch for ${payload.docNo} (${via})`);
    return { verdict: 'invalid', reasonKey: 'reasonSigMismatch', credential: payload, issuer, via };
  }

  const revoked = opts.offline && opts.snapshot ? !!opts.snapshot.revoked[payload.id] : checkStatus(payload).revoked;
  if (revoked) {
    recordVerification(payload.id, payload.issuerDid, `INVALID — revoked ${payload.docNo} (${via})`);
    return { verdict: 'invalid', reasonKey: 'reasonRevoked', credential: payload, issuer, via };
  }

  const expired = new Date(payload.validUntil).getTime() < Date.now();
  if (expired) {
    recordVerification(payload.id, payload.issuerDid, `EXPIRED — ${payload.docNo} (${via})`);
    return { verdict: 'expired', reasonKey: 'reasonExpired', credential: payload, issuer, via };
  }

  recordVerification(payload.id, payload.issuerDid, `VALID — ${payload.docNo} (${via})`);
  return { verdict: 'valid', reasonKey: 'reasonSigValid', credential: payload, issuer, via };
}

export function getSnapshotForOffline(): LedgerSnapshot {
  return takeOfflineSnapshot();
}

export function payloadWithoutSignature(payload: CredentialPayload) {
  return payload;
}
