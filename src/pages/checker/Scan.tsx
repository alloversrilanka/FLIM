import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { ArrowLeft, IdCard, FileClock, ShieldAlert, Wifi, WifiOff } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCheckerStore } from '../../store/checkerStore';
import CameraScanner from '../../components/CameraScanner';
import LanguageToggle from '../../components/LanguageToggle';
import { seedCredentials, buildForgedInsurance } from '../../data/seed';
import { decodeVC, toSignedVC, verifyCredential } from '../../services/vc';
import type { SignedVC } from '../../types';

export default function Scan() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const offlineMode = useCheckerStore((s) => s.offlineMode);
  const setOfflineMode = useCheckerStore((s) => s.setOfflineMode);
  const cachedSnapshot = useCheckerStore((s) => s.cachedSnapshot);
  const setScanResult = useCheckerStore((s) => s.setScanResult);

  const runVerification = (vc: SignedVC) => {
    const result = verifyCredential(vc, { offline: offlineMode, snapshot: cachedSnapshot ?? undefined });
    setScanResult(vc, result);
    navigate('/checker/result');
  };

  const demoScans: { key: string; label: string; icon: typeof IdCard; accent: string; build: () => SignedVC }[] = [
    {
      key: 'valid-dl',
      label: t('demoValidDl'),
      icon: IdCard,
      accent: 'bg-valid/10 text-valid',
      build: () => toSignedVC(seedCredentials.find((c) => c.type === 'DL')!),
    },
    {
      key: 'expired-rev',
      label: t('demoExpiredRev'),
      icon: FileClock,
      accent: 'bg-expired/10 text-expired',
      build: () => toSignedVC(seedCredentials.find((c) => c.type === 'REV')!),
    },
    {
      key: 'forged-ins',
      label: t('demoForgedIns'),
      icon: ShieldAlert,
      accent: 'bg-invalid/10 text-invalid',
      build: () => toSignedVC(buildForgedInsurance()),
    },
  ];

  const handleCameraDecode = (text: string) => {
    const vc = decodeVC(text);
    if (vc) runVerification(vc);
  };

  return (
    <div className="h-full overflow-y-auto px-5 pt-6 pb-8 bg-ink text-white">
      <div className="flex items-center justify-between mb-5">
        <Link to="/" className="text-white/70 hover:text-white" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <LanguageToggle dark />
      </div>

      <h1 className="font-display text-xl font-bold mb-1">{t('scanTitle')}</h1>
      <p className="text-sm text-white/50 mb-5">{t('scanSubtitle')}</p>

      <CameraScanner onDecode={handleCameraDecode} />

      <button
        onClick={() => setOfflineMode(!offlineMode)}
        className="w-full mt-5 flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          {offlineMode ? <WifiOff className="w-4 h-4 text-expired" /> : <Wifi className="w-4 h-4 text-valid" />}
          {t('offlineMode')}
        </span>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${offlineMode ? 'bg-expired/20 text-expired' : 'bg-valid/20 text-valid'}`}>
          {offlineMode ? t('offline') : t('online')}
        </span>
      </button>

      <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mt-6 mb-3">{t('demoScans')}</p>
      <div className="flex flex-col gap-2.5">
        {demoScans.map((d) => (
          <button
            key={d.key}
            onClick={() => runVerification(d.build())}
            className="flex items-center gap-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-3.5 text-left transition-colors"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${d.accent}`}>
              <d.icon className="w-4.5 h-4.5" />
            </div>
            <span className="text-sm font-medium">{d.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
