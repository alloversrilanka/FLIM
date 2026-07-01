import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { violations } from '../data/seed';
import type { ViolationDef } from '../types';

interface ConfigState {
  /** violation code -> current fine amount (Rs). Seeded from the base amounts, editable in Admin. */
  fineRates: Record<string, number>;
  demeritOverrides: Record<string, number>;
  setFineRate: (code: string, amount: number) => void;
  setDemeritPoints: (code: string, points: number) => void;
  resetDefaults: () => void;
}

function defaults() {
  const fineRates: Record<string, number> = {};
  const demeritOverrides: Record<string, number> = {};
  violations.forEach((v) => {
    fineRates[v.code] = v.baseAmount;
    demeritOverrides[v.code] = v.demeritPoints;
  });
  return { fineRates, demeritOverrides };
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      ...defaults(),
      setFineRate: (code, amount) => set((s) => ({ fineRates: { ...s.fineRates, [code]: amount } })),
      setDemeritPoints: (code, points) => set((s) => ({ demeritOverrides: { ...s.demeritOverrides, [code]: points } })),
      resetDefaults: () => set(defaults()),
    }),
    { name: 'gsa-config-v1' },
  ),
);

export function getViolationDefs(): ViolationDef[] {
  return violations;
}
