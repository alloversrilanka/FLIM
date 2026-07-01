import { useState } from 'react';
import { Receipt as ReceiptIcon, MapPin, CalendarDays } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCitizenStore } from '../../store/citizenStore';
import { useFinesStore } from '../../store/finesStore';
import GovPaySheet from './GovPaySheet';
import type { Fine } from '../../types';

export default function Fines() {
  const { t } = useTranslation();
  const citizen = useCitizenStore((s) => s.citizen);
  const fines = useFinesStore((s) => s.fines).filter((f) => f.citizenId === citizen.id);
  const [paying, setPaying] = useState<Fine | null>(null);
  const [receiptView, setReceiptView] = useState<Fine | null>(null);

  return (
    <div className="px-5 pt-6 pb-6">
      <h1 className="font-display text-xl font-bold mb-5">{t('finesPayments')}</h1>

      {fines.length === 0 && (
        <div className="card p-8 flex flex-col items-center text-center gap-2">
          <ReceiptIcon className="w-10 h-10 text-navy/20" />
          <p className="text-sm text-navy/50">{t('noFines')}</p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {fines.map((f) => (
          <div key={f.ref} className="card p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-doc text-xs text-navy/40">{f.ref}</p>
                <h2 className="font-semibold mt-0.5">{f.violation}</h2>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  f.status === 'paid' ? 'bg-valid/10 text-valid' : 'bg-invalid/10 text-invalid'
                }`}
              >
                {f.status === 'paid' ? t('paid') : t('unpaid')}
              </span>
            </div>

            <div className="flex flex-col gap-1 mt-3 text-xs text-navy/50">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> {f.place}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" /> {new Date(f.date).toLocaleString('en-LK')}
              </span>
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-navy/10">
              <div>
                <p className="text-xs text-navy/40">{t('amount')}</p>
                <p className="font-mono-doc font-semibold text-lg">Rs. {f.amount.toLocaleString('en-LK')}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-navy/40">{t('demeritPoints')}</p>
                <p className="font-mono-doc font-semibold">{f.demeritPoints}</p>
              </div>
            </div>

            {f.status === 'unpaid' ? (
              <button
                onClick={() => setPaying(f)}
                className="w-full mt-3 rounded-xl bg-saffron text-ink py-2.5 text-sm font-semibold hover:brightness-95"
              >
                {t('payWithGovPay')}
              </button>
            ) : (
              <button
                onClick={() => setReceiptView(f)}
                className="w-full mt-3 rounded-xl border border-navy/15 py-2.5 text-sm font-medium hover:bg-navy/5"
              >
                {t('viewReceipt')}
              </button>
            )}
          </div>
        ))}
      </div>

      {paying && <GovPaySheet fine={paying} onClose={() => setPaying(null)} />}

      {receiptView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm mx-4 bg-white rounded-3xl p-6">
            <h2 className="font-display font-bold text-lg mb-4">{t('paymentReceipt')}</h2>
            <div className="rounded-2xl bg-app-bg p-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between"><span className="text-navy/50">{t('receiptNo')}</span><span className="font-mono-doc font-semibold">{receiptView.receiptNo}</span></div>
              <div className="flex justify-between"><span className="text-navy/50">{t('violation')}</span><span>{receiptView.violation}</span></div>
              <div className="flex justify-between"><span className="text-navy/50">{t('amount')}</span><span className="font-mono-doc">Rs. {receiptView.amount.toLocaleString('en-LK')}</span></div>
            </div>
            <button onClick={() => setReceiptView(null)} className="mt-4 w-full rounded-xl bg-ink text-white py-3 text-sm font-semibold hover:bg-navy">
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
