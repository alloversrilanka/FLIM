import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, BadgeCheck, ScanEye, Wallet2, LogOut, Landmark } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useTranslation } from '../../i18n';
import { useAdminStore } from '../../store/adminStore';
import { useAuditLog } from '../../store/ledgerStore';
import { useFinesStore } from '../../store/finesStore';
import { seedCredentials } from '../../data/seed';
import LanguageToggle from '../../components/LanguageToggle';
import FineRateConfig from './FineRateConfig';
import AuditFeed from './AuditFeed';
import MiniAppOnboarding from './MiniAppOnboarding';

const ADOPTION_TREND = [
  { month: 'Feb', citizens: 41200 },
  { month: 'Mar', citizens: 58900 },
  { month: 'Apr', citizens: 79400 },
  { month: 'May', citizens: 96700 },
  { month: 'Jun', citizens: 114300 },
  { month: 'Jul', citizens: 128431 },
];

const REVENUE_BASE = [
  { week: 'W1', rs: 812000 },
  { week: 'W2', rs: 945000 },
  { week: 'W3', rs: 1030000 },
  { week: 'W4', rs: 889000 },
];

const roleLabelKey: Record<string, 'roleModeAdmin' | 'roleDmt' | 'rolePolice'> = {
  mode: 'roleModeAdmin',
  dmt: 'roleDmt',
  police: 'rolePolice',
};

function KpiCard({ icon: Icon, label, value, accent }: { icon: typeof Users; label: string; value: string; accent: string }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accent}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-navy/45">{label}</p>
        <p className="font-display font-bold text-xl">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const role = useAdminStore((s) => s.role);
  const setRole = useAdminStore((s) => s.setRole);
  const entries = useAuditLog();
  const fines = useFinesStore((s) => s.fines);

  const credentialsIssued = 482910 + entries.filter((e) => e.event === 'issued').length;

  const today = new Date().toDateString();
  const verificationsToday = 3140 + entries.filter((e) => e.event === 'verified' && new Date(e.timestamp).toDateString() === today).length;

  const finesCollected = fines.filter((f) => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);

  const moduleUsage = useMemo(() => {
    const base: Record<string, number> = { DL: 1240, REV: 980, INS: 860, EMI: 540 };
    entries
      .filter((e) => e.event === 'verified' && e.credentialId)
      .forEach((e) => {
        const cred = seedCredentials.find((c) => c.id === e.credentialId);
        if (cred) base[cred.type] = (base[cred.type] ?? 0) + 1;
      });
    return [
      { module: t('drivingLicence'), count: base.DL },
      { module: t('revenueLicence'), count: base.REV },
      { module: t('insurance'), count: base.INS },
      { module: t('emission'), count: base.EMI },
    ];
  }, [entries, t]);

  const revenueData = useMemo(() => [...REVENUE_BASE, { week: 'This week', rs: finesCollected || 120000 }], [finesCollected]);

  return (
    <div className="min-h-screen bg-app-bg">
      <header className="bg-ink text-white px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-saffron flex items-center justify-center">
            <Landmark className="w-5 h-5 text-ink" />
          </div>
          <div>
            <p className="font-display font-semibold leading-tight">{t('adminTitle')}</p>
            <p className="text-xs text-white/50 leading-tight">{role ? t(roleLabelKey[role]) : ''}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle dark />
          <button
            onClick={() => setRole(null)}
            className="flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" /> {t('switchRole')}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={Users} label={t('kpiActiveCitizens')} value={ADOPTION_TREND.at(-1)!.citizens.toLocaleString('en-LK')} accent="bg-saffron/15 text-saffron" />
          <KpiCard icon={BadgeCheck} label={t('kpiCredentialsIssued')} value={credentialsIssued.toLocaleString('en-LK')} accent="bg-agency-dl/10 text-agency-dl" />
          <KpiCard icon={ScanEye} label={t('kpiVerificationsToday')} value={verificationsToday.toLocaleString('en-LK')} accent="bg-valid/10 text-valid" />
          <KpiCard icon={Wallet2} label={t('kpiFinesCollected')} value={finesCollected.toLocaleString('en-LK')} accent="bg-maroon/10 text-maroon" />
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="card p-5 lg:col-span-2">
            <h2 className="font-display font-semibold mb-4">{t('adoptionTrend')}</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={ADOPTION_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0E133014" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} width={50} />
                <Tooltip />
                <Line type="monotone" dataKey="citizens" stroke="#E8A33D" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-5">
            <h2 className="font-display font-semibold mb-4">{t('moduleUsage')}</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={moduleUsage} layout="vertical" margin={{ left: 8 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="module" type="category" tick={{ fontSize: 11 }} width={90} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B4CB8" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="card p-5">
            <h2 className="font-display font-semibold mb-4">{t('revenueCollection')}</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0E133014" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={60} />
                <Tooltip formatter={(v) => `Rs. ${Number(v).toLocaleString('en-LK')}`} />
                <Bar dataKey="rs" fill="#7A1F2B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <FineRateConfig />
          <MiniAppOnboarding />
        </div>

        <AuditFeed />
      </main>

      <p className="text-center text-xs text-navy/30 pb-6">
        <Link to="/" className="hover:underline">{t('back')} to role switcher</Link>
      </p>
    </div>
  );
}
