import { useMemo } from 'react';
import { ShieldCheck, ShieldX, FileSignature, Ban, ScanEye, Receipt, CreditCard } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useAuditLog } from '../../store/ledgerStore';
import { verifyHashChain } from '../../services/ledger';
import type { LedgerEvent } from '../../types';

const eventIcon: Record<LedgerEvent, typeof FileSignature> = {
  issued: FileSignature,
  revoked: Ban,
  verified: ScanEye,
  fine_issued: Receipt,
  fine_paid: CreditCard,
};

const eventColor: Record<LedgerEvent, string> = {
  issued: 'bg-agency-dl/10 text-agency-dl',
  revoked: 'bg-invalid/10 text-invalid',
  verified: 'bg-valid/10 text-valid',
  fine_issued: 'bg-maroon/10 text-maroon',
  fine_paid: 'bg-saffron/15 text-saffron',
};

export default function AuditFeed() {
  const { t } = useTranslation();
  const entries = useAuditLog();
  const chainOk = useMemo(() => verifyHashChain(), [entries]);
  const recent = [...entries].reverse().slice(0, 25);

  return (
    <div className="card p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-semibold">{t('auditFeed')}</h2>
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${chainOk ? 'bg-valid/10 text-valid' : 'bg-invalid/10 text-invalid'}`}>
          {chainOk ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldX className="w-3.5 h-3.5" />}
          hash-chain {chainOk ? 'intact' : 'broken'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1 max-h-[420px]">
        {recent.length === 0 && <p className="text-sm text-navy/40">No ledger activity yet.</p>}
        {recent.map((e) => {
          const Icon = eventIcon[e.event];
          return (
            <div key={e.seq} className="flex items-start gap-3 py-2 border-b border-navy/5 last:border-0">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${eventColor[e.event]}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{e.detail}</p>
                <p className="text-[11px] text-navy/40 font-mono-doc">
                  #{e.seq} · {new Date(e.timestamp).toLocaleTimeString('en-LK')} · {e.anchorHash.slice(0, 10)}…
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
