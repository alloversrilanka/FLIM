import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LedgerSnapshot } from '../services/ledger';
import { takeOfflineSnapshot } from '../services/ledger';
import type { SignedVC, VerificationResult } from '../types';

interface CheckerState {
  officerId: string;
  officerName: string;
  offlineMode: boolean;
  cachedSnapshot: LedgerSnapshot | null;
  lastVC: SignedVC | null;
  lastResult: VerificationResult | null;
  setOfflineMode: (v: boolean) => void;
  refreshSnapshot: () => void;
  setScanResult: (vc: SignedVC, result: VerificationResult) => void;
  clearScan: () => void;
}

export const useCheckerStore = create<CheckerState>()(
  persist(
    (set) => ({
      officerId: 'officer-4471',
      officerName: 'PC Silva',
      offlineMode: false,
      cachedSnapshot: null,
      lastVC: null,
      lastResult: null,
      setOfflineMode: (v) =>
        set((s) => ({ offlineMode: v, cachedSnapshot: v && !s.cachedSnapshot ? takeOfflineSnapshot() : s.cachedSnapshot })),
      refreshSnapshot: () => set({ cachedSnapshot: takeOfflineSnapshot() }),
      setScanResult: (vc, result) => set({ lastVC: vc, lastResult: result }),
      clearScan: () => set({ lastVC: null, lastResult: null }),
    }),
    { name: 'gsa-checker-v1', partialize: (s) => ({ officerId: s.officerId, officerName: s.officerName, offlineMode: s.offlineMode, cachedSnapshot: s.cachedSnapshot }) },
  ),
);
