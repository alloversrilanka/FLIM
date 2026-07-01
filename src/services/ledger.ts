// Permissioned-ledger simulation with W3C Verifiable Credential semantics.
// Only credential HASHES and issuer/status metadata are ever written here — never personal data.
// MOCK: in production this file's exported functions would call a Hyperledger Fabric / Indy-Aries
// (or MOSIP Inji) client, or the EVM CredentialRegistry contract described in the optional prompt.
// The interface (anchorCredential, getIssuerKey, checkStatus, appendAudit) stays the same either way.
import { createStore } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';
import type { CredentialPayload, Issuer, LedgerEntry, LedgerEvent } from '../types';
import { hashPayload } from './crypto';
import { issuers as seedIssuers } from '../data/seed';

interface LedgerState {
  issuerKeys: Record<string, Issuer>;
  revoked: Record<string, true>;
  entries: LedgerEntry[];
}

const GENESIS_HASH = '0'.repeat(64);

function computeAnchorHash(prevHash: string, event: LedgerEvent, detail: string, timestamp: string, credentialId?: string) {
  return hashPayload({ prevHash, event, detail, timestamp, credentialId: credentialId ?? null });
}

export const ledgerVanillaStore = createStore<LedgerState>()(
  persist(
    () => ({
      issuerKeys: Object.fromEntries(seedIssuers.map((i) => [i.did, i])),
      revoked: {} as Record<string, true>,
      entries: [] as LedgerEntry[],
    }),
    { name: 'gsa-ledger-v1' },
  ),
);

/** Append-only, tamper-evident: every entry chains to the hash of the one before it. */
export function appendAudit(event: LedgerEvent, issuerDid: string, detail: string, credentialId?: string): LedgerEntry {
  const state = ledgerVanillaStore.getState();
  const prevHash = state.entries.length ? state.entries[state.entries.length - 1].anchorHash : GENESIS_HASH;
  const timestamp = new Date().toISOString();
  const anchorHash = computeAnchorHash(prevHash, event, detail, timestamp, credentialId);
  const entry: LedgerEntry = {
    seq: state.entries.length + 1,
    anchorHash,
    prevHash,
    credentialId,
    event,
    issuerDid,
    timestamp,
    detail,
  };
  ledgerVanillaStore.setState({ entries: [...state.entries, entry] });
  return entry;
}

export function getIssuerKey(did: string): Issuer | undefined {
  return ledgerVanillaStore.getState().issuerKeys[did];
}

export function listIssuers(): Issuer[] {
  return Object.values(ledgerVanillaStore.getState().issuerKeys);
}

/** Anchors a credential hash (not its contents) on issuance. */
export function anchorCredential(payload: CredentialPayload, detail?: string): LedgerEntry {
  return appendAudit('issued', payload.issuerDid, detail ?? `${payload.title} (${payload.docNo}) issued`, payload.id);
}

/** Bitstring-status-list-style revocation: flips a flag and writes an audit entry. */
export function revokeCredential(payload: CredentialPayload, reason: string): LedgerEntry {
  const state = ledgerVanillaStore.getState();
  ledgerVanillaStore.setState({ revoked: { ...state.revoked, [payload.id]: true } });
  return appendAudit('revoked', payload.issuerDid, reason, payload.id);
}

export function isRevoked(credentialId: string): boolean {
  return !!ledgerVanillaStore.getState().revoked[credentialId];
}

export interface StatusCheck {
  revoked: boolean;
  expired: boolean;
  issuer?: Issuer;
}

export function checkStatus(payload: CredentialPayload): StatusCheck {
  return {
    revoked: isRevoked(payload.id),
    expired: new Date(payload.validUntil).getTime() < Date.now(),
    issuer: getIssuerKey(payload.issuerDid),
  };
}

export function recordVerification(credentialId: string | undefined, issuerDid: string, detail: string): LedgerEntry {
  return appendAudit('verified', issuerDid, detail, credentialId);
}

export function recordFineIssued(issuerDid: string, detail: string, credentialId?: string): LedgerEntry {
  return appendAudit('fine_issued', issuerDid, detail, credentialId);
}

export function recordFinePaid(issuerDid: string, detail: string, credentialId?: string): LedgerEntry {
  return appendAudit('fine_paid', issuerDid, detail, credentialId);
}

export function getAuditLog(): LedgerEntry[] {
  return ledgerVanillaStore.getState().entries;
}

/** Re-walks the chain and confirms every entry's anchorHash still matches its recomputed hash. */
export function verifyHashChain(): boolean {
  const entries = getAuditLog();
  let prev = GENESIS_HASH;
  for (const e of entries) {
    if (e.prevHash !== prev) return false;
    if (computeAnchorHash(e.prevHash, e.event, e.detail, e.timestamp, e.credentialId) !== e.anchorHash) return false;
    prev = e.anchorHash;
  }
  return true;
}

/** Signed offline snapshot of issuer keys + revocation list, cacheable on the Checker device
 * so it can verify signatures and revocation status without any connectivity. */
export interface LedgerSnapshot {
  issuerKeys: Record<string, Issuer>;
  revoked: Record<string, true>;
  snapshotHash: string;
  takenAt: string;
}

export function takeOfflineSnapshot(): LedgerSnapshot {
  const state = ledgerVanillaStore.getState();
  const issuerKeys = state.issuerKeys;
  const revoked = state.revoked;
  return {
    issuerKeys,
    revoked,
    snapshotHash: hashPayload({ issuerKeys, revoked }),
    takenAt: new Date().toISOString(),
  };
}

export function resetLedger() {
  ledgerVanillaStore.setState({
    issuerKeys: Object.fromEntries(seedIssuers.map((i) => [i.did, i])),
    revoked: {},
    entries: [],
  });
}
