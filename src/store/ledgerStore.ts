import { useStore } from 'zustand';
import { ledgerVanillaStore } from '../services/ledger';
import type { LedgerEntry } from '../types';

export function useAuditLog(): LedgerEntry[] {
  return useStore(ledgerVanillaStore, (s) => s.entries);
}

export function useRevocationCount(): number {
  return useStore(ledgerVanillaStore, (s) => Object.keys(s.revoked).length);
}
