import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCheckerStore } from '../../store/checkerStore';
import { useConfigStore } from '../../store/configStore';
import { useFinesStore } from '../../store/finesStore';
import { violations } from '../../data/seed';
import type { Fine } from '../../types';

const suggestByReason: Record<string, string> = {
  reasonExpired: 'EXPIRED_REVENUE',
  reasonSigMismatch: 'FORGED_DOCUMENT',
  reasonRevoked: 'FORGED_DOCUMENT',
};

const PLACES = ['Galle Road, Colombo 04', 'Baseline Road, Colombo 09', 'Kandy Road, Kadawatha', 'High Level Road, Nugegoda'];

export default function IssueFine() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lastResult = useCheckerStore((s) => s.lastResult);
  const officerId = useCheckerStore((s) => s.officerId);
  const fineRates = useConfigStore((s) => s.fineRates);
  const demeritOverrides = useConfigStore((s) => s.demeritOverrides);
  const issueFine = useFinesStore((s) => s.issueFine);

  const suggested = lastResult ? suggestByReason[lastResult.reasonKey] ?? violations[0].code : violations[0].code;
  const [code, setCode] = useState(suggested);
  const [place, setPlace] = useState(PLACES[0]);
  const [issued, setIssued] = useState<Fine | null>(null);

  const def = useMemo(() => violations.find((v) => v.code === code)!, [code]);
  const amount = fineRates[code] ?? def.baseAmount;
  const demeritPoints = demeritOverrides[code] ?? def.demeritPoints;

  if (!lastResult?.credential) {
    navigate('/checker/scan', { replace: true });
    return null;
  }

  const handleIssue = () => {
    const fine = issueFine({
      citizenId: lastResult.credential!.holderId,
      credentialId: lastResult.credential!.id,
      violationCode: code,
      place,
      officerId,
      issuerDid: lastResult.credential!.issuerDid,
    });
    setIssued(fine);
  };

  if (issued) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 text-center gap-4">
        <CheckCircle2 className="w-16 h-16 text-valid" />
        <h1 className="font-display text-xl font-bold">{t('fineIssued')}</h1>
        <p className="font-mono-doc text-sm text-navy/50">{issued.ref}</p>
        <div className="card p-4 w-full max-w-xs text-left text-sm flex flex-col gap-1.5">
          <div className="flex justify-between"><span className="text-navy/50">{t('violation')}</span><span>{issued.violation}</span></div>
          <div className="flex justify-between"><span className="text-navy/50">{t('amount')}</span><span className="font-mono-doc">Rs. {issued.amount.toLocaleString('en-LK')}</span></div>
          <div className="flex justify-between"><span className="text-navy/50">{t('demeritPoints')}</span><span className="font-mono-doc">{issued.demeritPoints}</span></div>
        </div>
        <button
          onClick={() => navigate('/checker/scan')}
          className="mt-2 w-full max-w-xs rounded-xl bg-ink text-white py-3 text-sm font-semibold hover:bg-navy"
        >
          {t('scanAnother')}
        </button>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-5 pt-6 pb-6">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="text-navy/50 hover:text-navy" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-xl font-bold">{t('recordViolation')}</h1>
      </div>

      <div className="card p-4 mb-4">
        <p className="text-xs text-navy/40 mb-1">{t('holder')}</p>
        <p className="font-medium">{lastResult.credential.holderName}</p>
        <p className="font-mono-doc text-xs text-navy/50">{lastResult.credential.docNo}</p>
      </div>

      <label className="text-sm font-medium text-navy/70 mb-2 block">{t('selectViolation')}</label>
      <div className="flex flex-col gap-2 mb-5">
        {violations.map((v) => (
          <button
            key={v.code}
            onClick={() => setCode(v.code)}
            className={`text-left rounded-xl border px-4 py-3 text-sm transition-colors ${
              code === v.code ? 'border-saffron bg-saffron/10 font-semibold' : 'border-navy/15 hover:bg-navy/5'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{v.label}</span>
              <span className="font-mono-doc text-xs text-navy/50">Rs. {(fineRates[v.code] ?? v.baseAmount).toLocaleString('en-LK')}</span>
            </div>
          </button>
        ))}
      </div>

      <label className="text-sm font-medium text-navy/70 mb-2 block">{t('place')}</label>
      <div className="relative mb-5">
        <MapPin className="w-4 h-4 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2" />
        <select
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-navy/15 bg-white text-sm"
        >
          {PLACES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="card p-4 mb-5">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-navy/50">{t('calculatedFine')}</span>
          <span className="font-mono-doc font-semibold text-lg">Rs. {amount.toLocaleString('en-LK')}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-navy/50">{t('demeritPoints')}</span>
          <span className="font-mono-doc">{demeritPoints}</span>
        </div>
      </div>

      <button onClick={handleIssue} className="w-full rounded-xl bg-maroon text-white py-3.5 text-sm font-semibold hover:brightness-110">
        {t('issueFine')}
      </button>
    </div>
  );
}
