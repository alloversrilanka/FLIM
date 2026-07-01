import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AdminRole = 'mode' | 'dmt' | 'police';

interface AdminState {
  role: AdminRole | null;
  setRole: (r: AdminRole | null) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      role: null,
      setRole: (role) => set({ role }),
    }),
    { name: 'gsa-admin-v1' },
  ),
);

export const roleCanEditConfig = (role: AdminRole | null) => role === 'mode' || role === 'dmt';
