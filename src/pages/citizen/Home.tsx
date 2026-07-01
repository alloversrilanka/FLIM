import { Link } from 'react-router-dom';
import { Bell, ShieldCheck, Wallet, Receipt, User, Plus, IdCard, FileText, Gauge } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCitizenStore } from '../../store/citizenStore';
import { useFinesStore } from '../../store/finesStore';
import LanguageToggle from '../../components/LanguageToggle';

function greetingKey(): 'goodMorning' | 'goodAfternoon' | 'goodEvening' {
  const h = new Date().getHours();
  if (h < 12) return 'goodMorning';
  if (h < 18) return 'goodAfternoon';
  return 'goodEvening';
}

export default function Home() {
  const { t } = useTranslation();
  const citizen = useCitizenStore((s) => s.citizen);
  const notifications = useFinesStore((s) => s.notifications).filter((n) => n.citizenId === citizen.id);
  const unread = notifications.filter((n) => !n.read).length;

  const modules = [
    { to: '/citizen/wallet', icon: Wallet, label: t('wallet'), accent: 'bg-saffron/15 text-saffron' },
    { to: '/citizen/credential/cred-dl-001', icon: IdCard, label: t('drivingLicence'), accent: 'bg-agency-dl/10 text-agency-dl' },
    { to: '/citizen/credential/cred-rev-001', icon: FileText, label: t('revenueLicence'), accent: 'bg-agency-rev/10 text-agency-rev' },
    { to: '/citizen/credential/cred-ins-001', icon: ShieldCheck, label: t('insurance'), accent: 'bg-agency-ins/10 text-agency-ins' },
    { to: '/citizen/credential/cred-emi-001', icon: Gauge, label: t('emission'), accent: 'bg-agency-emi/10 text-agency-emi' },
    { to: '/citizen/fines', icon: Receipt, label: t('finesPayments'), accent: 'bg-maroon/10 text-maroon' },
    { to: '/citizen/profile', icon: User, label: t('profile'), accent: 'bg-navy/10 text-navy' },
  ];

  return (
    <div className="px-5 pt-6 pb-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-sm text-navy/50">{t(greetingKey())}</p>
          <h1 className="font-display text-xl font-bold">{citizen.name.split(' ')[0]}</h1>
          <span className="inline-flex items-center gap-1 text-xs text-valid font-medium mt-1">
            <ShieldCheck className="w-3.5 h-3.5" /> {t('sludiVerified')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Link
            to="/citizen/notifications"
            className="relative w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center"
            aria-label={t('notifications')}
          >
            <Bell className="w-5 h-5 text-navy" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-invalid text-white text-[10px] font-bold flex items-center justify-center">
                {unread}
              </span>
            )}
          </Link>
        </div>
      </div>

      <h2 className="text-sm font-semibold text-navy/60 mb-3">{t('modules')}</h2>
      <div className="grid grid-cols-3 gap-3">
        {modules.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            className="card flex flex-col items-center justify-center gap-2 py-4 px-2 text-center hover:-translate-y-0.5 transition-transform"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${m.accent}`}>
              <m.icon className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium leading-tight">{m.label}</span>
          </Link>
        ))}
        <Link
          to="/citizen/mini-app"
          className="flex flex-col items-center justify-center gap-2 py-4 px-2 text-center rounded-[20px] border-2 border-dashed border-navy/20 hover:border-saffron transition-colors"
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-navy/5 text-navy/40">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium leading-tight text-navy/50">{t('addMiniApp')}</span>
        </Link>
      </div>
    </div>
  );
}
