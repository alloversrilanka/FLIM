import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '../i18n';

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  reducedMotionAck: boolean;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'en',
      setLanguage: (language) => set({ language }),
      reducedMotionAck: false,
    }),
    { name: 'gsa-app-v1' },
  ),
);
