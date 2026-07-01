import { Link } from 'react-router-dom';
import { ArrowLeft, WifiOff } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCitizenStore } from '../../store/citizenStore';
import { useRevocationCount } from '../../store/ledgerStore';
import { credentialMeta } from '../../lib/credentialMeta';
import { effectiveStatus } from '../../services/vc';
import StatusPill from '../../components/StatusPill';

export default function Wallet() {
  const { t } = useTranslation();
  const credentials = useCitizenStore((s) => s.credentials);
  useRevocationCount(); // re-render on ledger revocation changes

  return (
    <div className="px-5 pt-6 pb-6">
      <div className="flex items-center gap-3 mb-5">
        <Link to="/citizen/home" className="text-navy/50 hover:text-navy" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display text-xl font-bold">{t('myCredentials')}</h1>
      </div>

      <div className="flex flex-col gap-3">
        {credentials.map((c) => {
          const meta = credentialMeta[c.type];
          const status = effectiveStatus(c);
          return (
            <Link key={c.id} to={`/citizen/credential/${c.id}`} className="card overflow-hidden flex hover:-translate-y-0.5 transition-transform">
              <div className={`w-2 ${meta.bgClass}`} aria-hidden />
              <div className="flex-1 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-navy/45">{c.agency}</p>
                    <h2 className="font-display font-semibold">{t(meta.labelKey as never)}</h2>
                  </div>
                  <StatusPill status={status} />
                </div>
                <div className="flex items-center justify-between mt-3">
                  <p className="font-mono-doc text-xs text-navy/50">{c.docNo}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-navy/40">
                    <WifiOff className="w-3 h-3" /> {t('offlineCopy')}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
