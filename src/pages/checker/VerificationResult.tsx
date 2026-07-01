import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, XCircle, Wifi, WifiOff, FlaskConical, ScanLine, Siren } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCheckerStore } from '../../store/checkerStore';
import { credentialMeta } from '../../lib/credentialMeta';
import { tamperVC, verifyCredential } from '../../services/vc';
import type { VerdictKind } from '../../types';

const verdictStyle: Record<VerdictKind, { bg: string; text: string; icon: typeof CheckCircle2; labelKey: 'verdictValid' | 'verdictExpired' | 'verdictInvalid' }> = {
  valid: { bg: 'bg-valid', text: 'text-valid', icon: CheckCircle2, labelKey: 'verdictValid' },
  expired: { bg: 'bg-expired', text: 'text-expired', icon: AlertTriangle, labelKey: 'verdictExpired' },
  invalid: { bg: 'bg-invalid', text: 'text-invalid', icon: XCircle, labelKey: 'verdictInvalid' },
};

export default function VerificationResult() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lastVC = useCheckerStore((s) => s.lastVC);
  const lastResult = useCheckerStore((s) => s.lastResult);
  const offlineMode = useCheckerStore((s) => s.offlineMode);
  const cachedSnapshot = useCheckerStore((s) => s.cachedSnapshot);
  const setScanResult = useCheckerStore((s) => s.setScanResult);
  const [tampered, setTampered] = useState(false);

  if (!lastVC || !lastResult) {
    navigate('/checker/scan', { replace: true });
    return null;
  }

  const style = verdictStyle[lastResult.verdict];
  const meta = lastResult.credential ? credentialMeta[lastResult.credential.type] : undefined;

  const runTamperTest = () => {
    const mutated = tamperVC(lastVC);
    const result = verifyCredential(mutated, { offline: offlineMode, snapshot: cachedSnapshot ?? undefined });
    setScanResult(mutated, result);
    setTampered(true);
  };

  return (
    <div className="h-full overflow-y-auto flex flex-col">
      <div className={`${style.bg} px-5 pt-8 pb-10 text-white flex flex-col items-center text-center`}>
        <style.icon className="w-16 h-16 mb-3" />
        <h1 className="font-display text-2xl font-extrabold tracking-wide">{t(style.labelKey)}</h1>
        <p className="text-sm text-white/85 mt-2 max-w-xs">{t(lastResult.reasonKey)}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs bg-white/15 px-2.5 py-1 rounded-full">
          {lastResult.via === 'offline' ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
          {t('verifiedVia')}: {lastResult.via === 'offline' ? t('offline') : t('online')}
        </span>
      </div>

      <div className="px-5 py-5 flex flex-col gap-4 flex-1">
        {lastResult.credential && (
          <>
            <div className="card p-4">
              <p className="text-xs text-navy/40 mb-1">{t('holder')}</p>
              <p className="font-medium">{lastResult.credential.holderName}</p>
              <p className="font-mono-doc text-xs text-navy/50">{lastResult.credential.holderNic}</p>
            </div>
            <div className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-navy/40">{meta ? t(meta.labelKey as never) : lastResult.credential.title}</p>
                <p className="font-mono-doc text-xs text-navy/50">{lastResult.credential.docNo}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-navy/40">{t('issuedOn')}: </span><span className="font-mono-doc">{lastResult.credential.issuedAt}</span></div>
                <div><span className="text-navy/40">{t('validUntil')}: </span><span className="font-mono-doc">{lastResult.credential.validUntil}</span></div>
              </div>
              {tampered && (
                <p className="mt-3 text-xs text-invalid font-medium">{t('tamperedNowInvalid')}</p>
              )}
            </div>
          </>
        )}

        <div className="mt-auto flex flex-col gap-2.5">
          {lastResult.verdict !== 'valid' && (
            <button
              onClick={() => navigate('/checker/issue-fine')}
              className="flex items-center justify-center gap-2 rounded-xl bg-maroon text-white py-3.5 text-sm font-semibold hover:brightness-110"
            >
              <Siren className="w-4 h-4" /> {t('recordViolation')}
            </button>
          )}
          {!tampered && (
            <button
              onClick={runTamperTest}
              className="flex items-center justify-center gap-2 rounded-xl border border-navy/15 py-3 text-xs font-medium text-navy/60 hover:bg-navy/5"
              title={t('tamperTestDesc')}
            >
              <FlaskConical className="w-4 h-4" /> {t('tamperTest')}
            </button>
          )}
          <button
            onClick={() => navigate('/checker/scan')}
            className="flex items-center justify-center gap-2 rounded-xl bg-ink text-white py-3.5 text-sm font-semibold hover:bg-navy"
          >
            <ScanLine className="w-4 h-4" /> {t('scanAnother')}
          </button>
        </div>
      </div>
    </div>
  );
}
