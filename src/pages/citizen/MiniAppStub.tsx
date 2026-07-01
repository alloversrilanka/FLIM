import { Link } from 'react-router-dom';
import { ArrowLeft, Blocks, Sparkles } from 'lucide-react';
import { useTranslation } from '../../i18n';

const upcoming = ['Land Registry', 'Health e-Channelling', 'Passport Renewal', 'Utility Bill Payments'];

export default function MiniAppStub() {
  const { t } = useTranslation();
  return (
    <div className="px-5 pt-6 pb-6 h-full overflow-y-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/citizen/home" className="text-navy/50 hover:text-navy" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display text-xl font-bold">{t('addMiniApp')}</h1>
      </div>

      <div className="card p-6 flex flex-col items-center text-center gap-3 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-saffron/15 flex items-center justify-center">
          <Blocks className="w-7 h-7 text-saffron" />
        </div>
        <h2 className="font-display font-semibold">{t('miniAppSdk')}</h2>
        <p className="text-sm text-navy/55">{t('miniAppSdkDesc')}</p>
      </div>

      <p className="text-xs font-semibold text-navy/40 mb-2 uppercase tracking-wide">{t('comingSoon')}</p>
      <div className="flex flex-col gap-2">
        {upcoming.map((name) => (
          <div key={name} className="card p-4 flex items-center gap-3 opacity-70">
            <Sparkles className="w-4 h-4 text-navy/40" />
            <span className="text-sm font-medium flex-1">{name}</span>
            <span className="text-[11px] text-navy/40">{t('comingSoon')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
