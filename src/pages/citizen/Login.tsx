import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Landmark, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCitizenStore } from '../../store/citizenStore';
import LanguageToggle from '../../components/LanguageToggle';

type Step = 'nic' | 'otp' | 'success';

function isValidNic(v: string) {
  return /^\d{12}$/.test(v) || /^\d{9}[vVxX]$/.test(v);
}

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useCitizenStore((s) => s.login);
  const [step, setStep] = useState<Step>('nic');
  const [nic, setNic] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidNic(nic)) {
      setError(t('invalidNic'));
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setTimeout(() => {
      setBusy(false);
      if (otp !== '123456') {
        setError(t('invalidOtp'));
        return;
      }
      login();
      setStep('success');
      setTimeout(() => navigate('/citizen/home', { replace: true }), 900);
    }, 600);
  };

  return (
    <div className="h-full flex flex-col px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <Link to="/" className="text-navy/50 hover:text-navy" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <LanguageToggle />
      </div>

      <div className="flex flex-col items-center text-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-maroon/10 flex items-center justify-center mb-4">
          <Landmark className="w-7 h-7 text-maroon" />
        </div>
        <h1 className="font-display text-xl font-bold">{t('loginTitle')}</h1>
      </div>

      {step === 'nic' && (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
          <label htmlFor="nic" className="text-sm font-medium text-navy/70">
            {t('nicLabel')}
          </label>
          <input
            id="nic"
            inputMode="numeric"
            autoComplete="off"
            value={nic}
            onChange={(e) => setNic(e.target.value)}
            placeholder={t('nicPlaceholder')}
            className="font-mono-doc px-4 py-3 rounded-xl border border-navy/15 bg-white focus:border-saffron outline-none text-lg tracking-wide"
          />
          {error && <p className="text-invalid text-sm" role="alert">{error}</p>}
          <button type="submit" className="mt-2 bg-ink text-white rounded-xl py-3 font-semibold hover:bg-navy transition-colors">
            {t('sendOtp')}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <h2 className="font-display font-semibold">{t('otpTitle')}</h2>
          <p className="text-sm text-navy/50">{t('otpSubtitle')}</p>
          <input
            inputMode="numeric"
            maxLength={6}
            autoFocus
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            className="font-mono-doc text-center text-2xl tracking-[0.5em] px-4 py-3 rounded-xl border border-navy/15 bg-white focus:border-saffron outline-none"
            placeholder="••••••"
          />
          <p className="text-xs text-navy/40 text-center">{t('otpHint')}</p>
          {error && <p className="text-invalid text-sm" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={busy || otp.length !== 6}
            className="mt-2 bg-ink text-white rounded-xl py-3 font-semibold hover:bg-navy transition-colors disabled:opacity-50"
          >
            {busy ? t('verifying') : t('verify')}
          </button>
        </form>
      )}

      {step === 'success' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 animate-[fadeIn_0.3s_ease]">
          <div className="w-16 h-16 rounded-full bg-valid/10 flex items-center justify-center">
            <BadgeCheck className="w-9 h-9 text-valid" />
          </div>
          <p className="font-display font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-valid" /> {t('sludiVerified')}
          </p>
        </div>
      )}
    </div>
  );
}
