import type { CredentialType } from '../types';
import { IdCard, FileText, ShieldCheck, Gauge } from 'lucide-react';

export const credentialMeta: Record<
  CredentialType,
  { colorVar: string; bgClass: string; textClass: string; icon: typeof IdCard; labelKey: string }
> = {
  DL: { colorVar: '--color-agency-dl', bgClass: 'bg-agency-dl', textClass: 'text-agency-dl', icon: IdCard, labelKey: 'drivingLicence' },
  REV: { colorVar: '--color-agency-rev', bgClass: 'bg-agency-rev', textClass: 'text-agency-rev', icon: FileText, labelKey: 'revenueLicence' },
  INS: { colorVar: '--color-agency-ins', bgClass: 'bg-agency-ins', textClass: 'text-agency-ins', icon: ShieldCheck, labelKey: 'insurance' },
  EMI: { colorVar: '--color-agency-emi', bgClass: 'bg-agency-emi', textClass: 'text-agency-emi', icon: Gauge, labelKey: 'emission' },
};
