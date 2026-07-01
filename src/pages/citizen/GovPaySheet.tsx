import { useEffect, useState } from 'react';
import { Fingerprint, X, CheckCircle2, Loader2 } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useFinesStore } from '../../store/finesStore';
import { MOCK_WALLET_BALANCE } from '../../services/govpay';
import type { Fine } from '../../types';

type Stage = 'confirm' | 'biometric' | 'processing' | 'success';

export default function GovPaySheet({ fine, onClose }: { fine: Fine; onClose: () => void }) {
  const { t } = useTranslation();
  const payFine = useFinesStore((s) => s.payFine);
  const [stage, setStage] = useState<Stage>('confirm');
  const [receiptNo, setReceiptNo] = useState('');

  const startPayment = () => setStage('biometric');

  useEffect(() => {
    if (stage !== 'biometric') return;
    const t1 = setTimeout(() => setStage('processing'), 1300);
    return () => clearTimeout(t1);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'processing') return;
    let cancelled = false;
    payFine(fine.ref).then((updated) => {
      if (cancelled) return;
      setReceiptNo(updated.receiptNo ?? '');
      setStage('success');
    });
    return () => {
      cancelled = true;
    };
  }, [stage, fine.ref, payFine]);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink/50" role="dialog" aria-modal="true" aria-label={t('govPayTitle')}>
      <div className="w-full md:max-w-sm bg-white rounded-t-3xl md:rounded-3xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-navy">{t('govPayTitle')}</h2>
          {stage === 'confirm' && (
            <button onClick={onClose} aria-label={t('close')} className="text-navy/40 hover:text-navy">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {stage === 'confirm' && (
          <>
            <div className="rounded-2xl bg-app-bg p-4 flex items-center justify-between">
              <span className="text-sm text-navy/60">{t('walletBalance')}</span>
              <span className="font-mono-doc font-semibold">Rs. {MOCK_WALLET_BALANCE.toLocaleString('en-LK')}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-navy/60">{t('amount')}</span>
              <span className="font-mono-doc font-semibold text-lg">Rs. {fine.amount.toLocaleString('en-LK')}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={onClose} className="rounded-xl border border-navy/15 py-3 text-sm font-medium hover:bg-navy/5">
                {t('cancel')}
              </button>
              <button onClick={startPayment} className="rounded-xl bg-saffron text-ink py-3 text-sm font-semibold hover:brightness-95">
                {t('pay')}
              </button>
            </div>
          </>
        )}

        {stage === 'biometric' && (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-20 h-20 rounded-full bg-saffron/15 flex items-center justify-center animate-pulse">
              <Fingerprint className="w-10 h-10 text-saffron" />
            </div>
            <p className="font-medium text-navy/70">{t('confirmBiometric')}</p>
            <p className="text-xs text-navy/40">{t('scanningFingerprint')}</p>
          </div>
        )}

        {stage === 'processing' && (
          <div className="flex flex-col items-center gap-4 py-6">
            <Loader2 className="w-10 h-10 text-navy/50 animate-spin" />
            <p className="font-medium text-navy/70">{t('processingPayment')}</p>
          </div>
        )}

        {stage === 'success' && (
          <div className="flex flex-col items-center gap-3 py-4">
            <CheckCircle2 className="w-14 h-14 text-valid" />
            <p className="font-display font-semibold text-lg">{t('paymentSuccess')}</p>
            <div className="w-full rounded-2xl bg-app-bg p-4 flex flex-col gap-1.5 mt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-navy/50">{t('receiptNo')}</span>
                <span className="font-mono-doc font-semibold">{receiptNo}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-navy/50">{t('amount')}</span>
                <span className="font-mono-doc">Rs. {fine.amount.toLocaleString('en-LK')}</span>
              </div>
            </div>
            <button onClick={onClose} className="mt-3 w-full rounded-xl bg-ink text-white py-3 text-sm font-semibold hover:bg-navy">
              {t('done')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
