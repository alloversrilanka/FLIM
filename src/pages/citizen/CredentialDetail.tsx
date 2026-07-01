import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { ArrowLeft, Share2, ScanLine, WifiOff, Check } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCitizenStore } from '../../store/citizenStore';
import { credentialMeta } from '../../lib/credentialMeta';
import { effectiveStatus } from '../../services/vc';
import { toSignedVC, encodeVC } from '../../services/vc';
import StatusPill from '../../components/StatusPill';

export default function CredentialDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const credentials = useCitizenStore((s) => s.credentials);
  const credential = credentials.find((c) => c.id === id);
  const [qr, setQr] = useState<string>('');
  const [shared, setShared] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!credential) return;
    const vc = toSignedVC(credential);
    QRCode.toDataURL(encodeVC(vc), { margin: 1, width: 320, color: { dark: '#0E1330', light: '#ffffff' } }).then(setQr);
  }, [credential]);

  if (!credential) {
    return (
      <div className="p-6">
        <p>{t('error')}</p>
        <button onClick={() => navigate('/citizen/wallet')} className="text-saffron underline mt-2">
          {t('back')}
        </button>
      </div>
    );
  }

  const meta = credentialMeta[credential.type];
  const status = effectiveStatus(credential);

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-ink flex flex-col items-center justify-center gap-6 p-8">
        <p className="text-white/70 text-sm text-center">{t('scanThisQr')}</p>
        {qr && <img src={qr} alt="Credential QR code" className="w-64 h-64 rounded-2xl bg-white p-3" />}
        <p className="font-mono-doc text-white/50 text-xs">{credential.docNo}</p>
        <button
          onClick={() => setFullscreen(false)}
          className="mt-4 px-6 py-2.5 rounded-full bg-white/10 text-white text-sm font-medium hover:bg-white/20"
        >
          {t('close')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className={`${meta.bgClass} px-5 pt-6 pb-8 text-white relative`}>
        <Link to="/citizen/wallet" className="text-white/80 hover:text-white inline-flex mb-4" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <p className="text-xs text-white/70">{credential.agency}</p>
        <h1 className="font-display text-xl font-bold mt-0.5">{t(meta.labelKey as never)}</h1>
        <p className="font-mono-doc text-sm text-white/80 mt-1">{credential.docNo}</p>
        <div className="mt-3">
          <StatusPill status={status} />
        </div>
      </div>

      <div className="px-5 -mt-5">
        <div className="card p-5 flex flex-col items-center">
          {qr ? (
            <img src={qr} alt="Signed verifiable credential QR code" className="w-48 h-48" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-navy/30 text-sm">{t('loading')}</div>
          )}
          <p className="text-xs text-navy/40 mt-2 text-center">{t('scanThisQr')}</p>
        </div>
      </div>

      <div className="px-5 py-5 flex flex-col gap-4">
        <div className="card p-4">
          <p className="text-xs text-navy/40 mb-1">{t('holder')}</p>
          <p className="font-medium">{credential.holderName}</p>
          <p className="font-mono-doc text-xs text-navy/50">{credential.holderNic}</p>
        </div>

        <div className="card p-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-navy/40">{t('issuedOn')}</p>
            <p className="font-mono-doc text-sm">{credential.issuedAt}</p>
          </div>
          <div>
            <p className="text-xs text-navy/40">{t('validUntil')}</p>
            <p className="font-mono-doc text-sm">{credential.validUntil}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-navy/40">{t('issuer')}</p>
            <p className="text-sm">{credential.agency}</p>
          </div>
        </div>

        <div className="card p-4 flex flex-col gap-3">
          {credential.fields.map((f) => (
            <div key={f.label} className="flex items-center justify-between text-sm">
              <span className="text-navy/50">{f.label}</span>
              <span className="font-mono-doc">{f.value}</span>
            </div>
          ))}
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-navy/45">
          <WifiOff className="w-3.5 h-3.5" /> {t('availableOffline')}
        </p>

        <div className="grid grid-cols-2 gap-3 mt-1">
          <button
            onClick={() => {
              setShared(true);
              setTimeout(() => setShared(false), 2000);
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-navy/15 py-3 text-sm font-medium hover:bg-navy/5"
          >
            {shared ? <Check className="w-4 h-4 text-valid" /> : <Share2 className="w-4 h-4" />}
            {shared ? t('shareLinkGenerated') : t('shareInfo')}
          </button>
          <button
            onClick={() => setFullscreen(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-ink text-white py-3 text-sm font-medium hover:bg-navy"
          >
            <ScanLine className="w-4 h-4" /> {t('showToOfficer')}
          </button>
        </div>
      </div>
    </div>
  );
}
