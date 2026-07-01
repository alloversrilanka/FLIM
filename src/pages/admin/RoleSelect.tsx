import { Link } from 'react-router-dom';
import { ArrowLeft, Landmark, Car, ShieldHalf } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useAdminStore, type AdminRole } from '../../store/adminStore';
import LanguageToggle from '../../components/LanguageToggle';

export default function RoleSelect() {
  const { t } = useTranslation();
  const setRole = useAdminStore((s) => s.setRole);

  const roles: { code: AdminRole; label: string; icon: typeof Landmark }[] = [
    { code: 'mode', label: t('roleModeAdmin'), icon: Landmark },
    { code: 'dmt', label: t('roleDmt'), icon: Car },
    { code: 'police', label: t('rolePolice'), icon: ShieldHalf },
  ];

  return (
    <div className="min-h-screen bg-ink text-white flex flex-col items-center justify-center px-6 gap-8">
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
        <Link to="/" className="text-white/70 hover:text-white" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <LanguageToggle dark />
      </div>
      <h1 className="font-display text-2xl font-bold">{t('selectRole')}</h1>
      <div className="grid sm:grid-cols-3 gap-5 w-full max-w-2xl">
        {roles.map((r) => (
          <button
            key={r.code}
            onClick={() => setRole(r.code)}
            className="rounded-[20px] bg-white/[0.05] border border-white/10 hover:bg-white/[0.1] transition-colors p-6 flex flex-col items-center gap-3 text-white"
          >
            <r.icon className="w-8 h-8 text-saffron" />
            <span className="font-medium text-sm">{r.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
