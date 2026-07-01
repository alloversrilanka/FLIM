import { useEffect, useState } from 'react';
import { Check, Settings2 } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useConfigStore } from '../../store/configStore';
import { violations } from '../../data/seed';
import { roleCanEditConfig, useAdminStore } from '../../store/adminStore';

export default function FineRateConfig() {
  const { t } = useTranslation();
  const fineRates = useConfigStore((s) => s.fineRates);
  const setFineRate = useConfigStore((s) => s.setFineRate);
  const role = useAdminStore((s) => s.role);
  const canEdit = roleCanEditConfig(role);

  const [draft, setDraft] = useState<Record<string, number>>(fineRates);
  const [saved, setSaved] = useState(false);

  useEffect(() => setDraft(fineRates), [fineRates]);

  const dirty = violations.some((v) => draft[v.code] !== fineRates[v.code]);

  const handleSave = () => {
    violations.forEach((v) => {
      if (draft[v.code] !== fineRates[v.code]) setFineRate(v.code, draft[v.code]);
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-1">
        <Settings2 className="w-4.5 h-4.5 text-navy/60" />
        <h2 className="font-display font-semibold">{t('fineRateConfig')}</h2>
      </div>
      <p className="text-xs text-navy/45 mb-4">{t('fineRateConfigDesc')}</p>

      <div className="flex flex-col gap-2.5">
        {violations.map((v) => (
          <div key={v.code} className="flex items-center justify-between gap-3">
            <span className="text-sm text-navy/70 flex-1">{v.label}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-navy/40 font-mono-doc">Rs.</span>
              <input
                type="number"
                disabled={!canEdit}
                value={draft[v.code] ?? v.baseAmount}
                onChange={(e) => setDraft((d) => ({ ...d, [v.code]: Number(e.target.value) }))}
                className="w-24 font-mono-doc text-sm px-2.5 py-1.5 rounded-lg border border-navy/15 disabled:bg-navy/5 disabled:text-navy/40"
              />
            </div>
          </div>
        ))}
      </div>

      {canEdit ? (
        <button
          onClick={handleSave}
          disabled={!dirty && !saved}
          className="mt-4 w-full rounded-xl bg-ink text-white py-2.5 text-sm font-semibold hover:bg-navy disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {saved ? <Check className="w-4 h-4" /> : null}
          {saved ? t('saved') : t('save')}
        </button>
      ) : (
        <p className="mt-4 text-xs text-navy/40 italic">Read-only for this role</p>
      )}
    </div>
  );
}
