import en, { type TranslationKeys } from './en';
import si from './si';
import ta from './ta';
import { useAppStore } from '../store/appStore';

export type Language = 'en' | 'si' | 'ta';

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල' },
  { code: 'ta', label: 'தமிழ்' },
];

const dictionaries: Record<Language, Record<TranslationKeys, string>> = { en, si, ta };

export function translate(lang: Language, key: TranslationKeys): string {
  return dictionaries[lang]?.[key] ?? en[key] ?? key;
}

export function useTranslation() {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const t = (key: TranslationKeys) => translate(language, key);
  return { t, language, setLanguage };
}

export type { TranslationKeys };
