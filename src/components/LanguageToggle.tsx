import { LANGUAGES, useTranslation } from '../i18n';

export default function LanguageToggle({ dark }: { dark?: boolean }) {
  const { language, setLanguage } = useTranslation();
  return (
    <div
      className={`flex items-center rounded-full p-0.5 text-xs font-medium ${dark ? 'bg-white/10' : 'bg-white shadow-sm'}`}
      role="radiogroup"
      aria-label="Language"
    >
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={language === l.code}
          onClick={() => setLanguage(l.code)}
          className={`px-2.5 py-1.5 rounded-full transition-colors ${
            language === l.code
              ? 'bg-saffron text-ink'
              : dark
                ? 'text-white/70 hover:text-white'
                : 'text-navy/60 hover:text-navy'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
