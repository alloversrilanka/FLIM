import { Blocks } from 'lucide-react';
import { useTranslation } from '../../i18n';

const miniApps = [
  { name: 'Land Registry (RGD)', agency: 'Registrar General’s Dept.', status: 'approved' },
  { name: 'Health e-Channelling', agency: 'Ministry of Health', status: 'approved' },
  { name: 'Passport Renewal', agency: 'Dept. of Immigration & Emigration', status: 'pending' },
  { name: 'Utility Bill Payments', agency: 'CEB / Water Board', status: 'review' },
  { name: 'Student Scholarship Portal', agency: 'Ministry of Education', status: 'pending' },
] as const;

const statusStyle: Record<string, string> = {
  approved: 'bg-valid/10 text-valid',
  pending: 'bg-expired/10 text-expired',
  review: 'bg-navy/10 text-navy',
};

export default function MiniAppOnboarding() {
  const { t } = useTranslation();
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Blocks className="w-4.5 h-4.5 text-navy/60" />
        <h2 className="font-display font-semibold">{t('miniAppOnboarding')}</h2>
      </div>
      <div className="flex flex-col gap-2.5">
        {miniApps.map((m) => (
          <div key={m.name} className="flex items-center justify-between gap-3 py-1.5">
            <div>
              <p className="text-sm font-medium">{m.name}</p>
              <p className="text-xs text-navy/45">{m.agency}</p>
            </div>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusStyle[m.status]}`}>{m.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
