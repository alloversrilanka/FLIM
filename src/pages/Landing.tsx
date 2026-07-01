import { Link } from 'react-router-dom';
import { Smartphone, ShieldCheck, LayoutDashboard, Landmark } from 'lucide-react';
import LanguageToggle from '../components/LanguageToggle';
import { useTranslation } from '../i18n';

export default function Landing() {
  const { t } = useTranslation();

  const roles = [
    { to: '/citizen', icon: Smartphone, title: t('roleCitizen'), desc: t('roleCitizenDesc'), accent: 'bg-saffron/15 text-saffron' },
    { to: '/checker', icon: ShieldCheck, title: t('roleChecker'), desc: t('roleCheckerDesc'), accent: 'bg-maroon/10 text-maroon' },
    { to: '/admin', icon: LayoutDashboard, title: t('roleAdmin'), desc: t('roleAdminDesc'), accent: 'bg-navy/10 text-navy' },
  ];

  return (
    <div className="min-h-screen bg-ink text-white flex flex-col">
      <header className="flex items-center justify-between px-6 py-5 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-saffron flex items-center justify-center">
            <Landmark className="w-5 h-5 text-ink" />
          </div>
          <div>
            <p className="font-display font-semibold leading-tight">{t('appName')}</p>
            <p className="text-xs text-white/50 leading-tight">{t('appTagline')}</p>
          </div>
        </div>
        <LanguageToggle dark />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-center mb-3">{t('chooseRole')}</h1>
        <p className="text-white/50 text-sm text-center max-w-md mb-10">{t('prototypeNotice')}</p>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl w-full">
          {roles.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="rounded-[20px] p-6 flex flex-col gap-4 bg-white/[0.04] hover:bg-white/[0.08] transition-colors border border-white/10 text-white focus-visible:outline-offset-4"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${r.accent}`}>
                <r.icon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg mb-1">{r.title}</h2>
                <p className="text-sm text-white/50">{r.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="text-center text-xs text-white/30 pb-6">
        MoDE — Ministry of Digital Economy · Gov Super App prototype · synthetic data only
      </footer>
    </div>
  );
}
