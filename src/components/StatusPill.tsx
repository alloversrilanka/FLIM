import type { CredentialStatus } from '../types';
import { useTranslation } from '../i18n';

const styles: Record<CredentialStatus, string> = {
  valid: 'bg-valid/10 text-valid',
  expired: 'bg-expired/10 text-expired',
  revoked: 'bg-invalid/10 text-invalid',
};

const labelKeys: Record<CredentialStatus, 'statusValid' | 'statusExpired' | 'statusRevoked'> = {
  valid: 'statusValid',
  expired: 'statusExpired',
  revoked: 'statusRevoked',
};

export default function StatusPill({ status }: { status: CredentialStatus }) {
  const { t } = useTranslation();
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden />
      {t(labelKeys[status])}
    </span>
  );
}
