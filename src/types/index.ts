export type CredentialType = 'DL' | 'REV' | 'INS' | 'EMI';

export type CredentialStatus = 'valid' | 'expired' | 'revoked';

export interface CredentialField {
  label: string;
  value: string;
}

export interface Citizen {
  id: string;
  name: string;
  nic: string;
  sludiId: string;
  language: 'en' | 'si' | 'ta';
  biometricEnabled: boolean;
  phone: string;
}

/** The payload that gets signed. Never mutate after signing without re-signing. */
export interface CredentialPayload {
  id: string;
  type: CredentialType;
  title: string;
  agency: string;
  docNo: string;
  holderId: string;
  holderName: string;
  holderNic: string;
  issuedAt: string;
  validUntil: string;
  fields: CredentialField[];
  issuerDid: string;
}

export interface Credential extends CredentialPayload {
  signature: string;
  status: CredentialStatus;
}

/** The full signed Verifiable Credential structure encoded into the QR. */
export interface SignedVC {
  payload: CredentialPayload;
  signature: string;
  proofHash: string;
}

export type FineStatus = 'unpaid' | 'paid';

export interface Fine {
  ref: string;
  citizenId: string;
  credentialId?: string;
  violationCode: string;
  violation: string;
  amount: number;
  demeritPoints: number;
  place: string;
  date: string;
  officerId: string;
  status: FineStatus;
  receiptNo?: string;
}

export type NotificationKind = 'fine' | 'reminder' | 'service' | 'payment';

export interface Notification {
  id: string;
  citizenId: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export type LedgerEvent = 'issued' | 'revoked' | 'verified' | 'fine_issued' | 'fine_paid';

export interface LedgerEntry {
  seq: number;
  anchorHash: string;
  prevHash: string;
  credentialId?: string;
  event: LedgerEvent;
  issuerDid: string;
  timestamp: string;
  detail: string;
}

export interface Issuer {
  did: string;
  name: string;
  agencyCode: CredentialType;
  publicKeyHex: string;
}

export type VerdictKind = 'valid' | 'expired' | 'invalid';

export interface VerificationResult {
  verdict: VerdictKind;
  reasonKey: 'reasonSigValid' | 'reasonExpired' | 'reasonSigMismatch' | 'reasonRevoked';
  credential?: CredentialPayload;
  issuer?: Issuer;
  via: 'online' | 'offline';
}

export interface ViolationDef {
  code: string;
  labelKey: string;
  label: string;
  baseAmount: number;
  demeritPoints: number;
}
