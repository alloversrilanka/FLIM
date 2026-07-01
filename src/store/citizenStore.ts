import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Citizen, Credential } from '../types';
import { seedCitizen, seedCredentials } from '../data/seed';

export type NotificationChannel = 'push' | 'sms' | 'whatsapp' | 'email';

interface AuthState {
  loggedIn: boolean;
  sludiVerified: boolean;
}

interface CitizenState {
  citizen: Citizen;
  credentials: Credential[];
  auth: AuthState;
  notificationChannels: Record<NotificationChannel, boolean>;
  login: () => void;
  logout: () => void;
  setBiometric: (enabled: boolean) => void;
  setChannel: (channel: NotificationChannel, enabled: boolean) => void;
  setLanguagePref: (lang: Citizen['language']) => void;
}

export const useCitizenStore = create<CitizenState>()(
  persist(
    (set) => ({
      citizen: seedCitizen,
      credentials: seedCredentials,
      auth: { loggedIn: false, sludiVerified: false },
      notificationChannels: { push: true, sms: true, whatsapp: false, email: false },
      login: () => set({ auth: { loggedIn: true, sludiVerified: true } }),
      logout: () => set({ auth: { loggedIn: false, sludiVerified: false } }),
      setBiometric: (enabled) => set((s) => ({ citizen: { ...s.citizen, biometricEnabled: enabled } })),
      setChannel: (channel, enabled) =>
        set((s) => ({ notificationChannels: { ...s.notificationChannels, [channel]: enabled } })),
      setLanguagePref: (lang) => set((s) => ({ citizen: { ...s.citizen, language: lang } })),
    }),
    { name: 'gsa-citizen-v1' },
  ),
);
