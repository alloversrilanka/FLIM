import { useNavigate } from 'react-router-dom';
import { Fingerprint, LogOut, Bell, MessageSquare, Mail, Smartphone as SmartphoneIcon } from 'lucide-react';
import { useTranslation, LANGUAGES } from '../../i18n';
import { useCitizenStore, type NotificationChannel } from '../../store/citizenStore';

const channelIcons: Record<NotificationChannel, typeof Bell> = {
  push: Bell,
  sms: MessageSquare,
  whatsapp: SmartphoneIcon,
  email: Mail,
};

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${checked ? 'bg-valid' : 'bg-navy/15'}`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[22px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export default function Profile() {
  const { t, language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const citizen = useCitizenStore((s) => s.citizen);
  const setBiometric = useCitizenStore((s) => s.setBiometric);
  const channels = useCitizenStore((s) => s.notificationChannels);
  const setChannel = useCitizenStore((s) => s.setChannel);
  const logout = useCitizenStore((s) => s.logout);

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-5">
      <h1 className="font-display text-xl font-bold">{t('profile')}</h1>

      <div className="card p-4">
        <p className="text-xs text-navy/40 mb-3">{t('identity')}</p>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><span className="text-navy/50">{t('nicLabel')}</span><span className="font-mono-doc">{citizen.nic}</span></div>
          <div className="flex justify-between"><span className="text-navy/50">{t('sludiId')}</span><span className="font-mono-doc">{citizen.sludiId}</span></div>
          <div className="flex justify-between"><span className="text-navy/50">Phone</span><span className="font-mono-doc">{citizen.phone}</span></div>
        </div>
      </div>

      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Fingerprint className="w-5 h-5 text-navy/60" />
          <span className="text-sm font-medium">{t('biometricLogin')}</span>
        </div>
        <Toggle checked={citizen.biometricEnabled} onChange={setBiometric} label={t('biometricLogin')} />
      </div>

      <div className="card p-4">
        <p className="text-xs text-navy/40 mb-3">{t('notificationChannels')}</p>
        <div className="flex flex-col gap-3">
          {(Object.keys(channels) as NotificationChannel[]).map((c) => {
            const Icon = channelIcons[c];
            return (
              <div key={c} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className="w-4.5 h-4.5 text-navy/50" />
                  <span className="text-sm">{t(c)}</span>
                </div>
                <Toggle checked={channels[c]} onChange={(v) => setChannel(c, v)} label={t(c)} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="card p-4">
        <p className="text-xs text-navy/40 mb-3">{t('language')}</p>
        <div className="flex gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setLanguage(l.code)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium border ${
                language === l.code ? 'bg-saffron border-saffron text-ink' : 'border-navy/15 text-navy/60'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => {
          logout();
          navigate('/citizen/login', { replace: true });
        }}
        className="flex items-center justify-center gap-2 rounded-xl border border-invalid/30 text-invalid py-3 text-sm font-semibold hover:bg-invalid/5"
      >
        <LogOut className="w-4 h-4" /> {t('logout')}
      </button>
    </div>
  );
}
