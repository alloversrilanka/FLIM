import type { Citizen, Credential, CredentialPayload, Issuer, ViolationDef } from '../types';
import { generateKeypair, hashPayload, sha256Hex, signPayload } from '../services/crypto';

// MOCK: SLUDI identity — in production this citizen record comes from the SLUDI OIDC profile claim.
export const seedCitizen: Citizen = {
  id: 'citizen-001',
  name: 'Nimal Perera',
  nic: '199512345678',
  sludiId: 'SLUDI-LK-88421093',
  language: 'en',
  biometricEnabled: true,
  phone: '+94 77 123 4567',
};

interface IssuerSeed {
  did: string;
  name: string;
  agencyCode: Credential['type'];
  seed: string;
}

const issuerSeeds: IssuerSeed[] = [
  { did: 'did:gov:lk:dmt-licensing', name: 'Dept. of Motor Traffic — Licensing Division', agencyCode: 'DL', seed: 'dmt-licensing-issuer-key-v1' },
  { did: 'did:gov:lk:dmt-revenue', name: 'Dept. of Motor Traffic — Revenue Division', agencyCode: 'REV', seed: 'dmt-revenue-issuer-key-v1' },
  { did: 'did:gov:lk:insurer-ceylinco', name: 'Ceylinco General Insurance PLC', agencyCode: 'INS', seed: 'ceylinco-insurer-issuer-key-v1' },
  { did: 'did:gov:lk:emission-vecert', name: 'Vehicle Emission Test Centre — Colombo', agencyCode: 'EMI', seed: 'vecert-emission-issuer-key-v1' },
];

// MOCK: each issuer's ed25519 keypair. In production these live in the issuer's HSM; only the
// public key + DID are ever published to the ledger.
export const issuersWithKeys = issuerSeeds.map((s) => {
  const keypair = generateKeypair(sha256Hex(s.seed));
  return { ...s, ...keypair };
});

export const issuers: Issuer[] = issuersWithKeys.map((s) => ({
  did: s.did,
  name: s.name,
  agencyCode: s.agencyCode,
  publicKeyHex: s.publicKeyHex,
}));

function issuerKey(agencyCode: Credential['type']) {
  const found = issuersWithKeys.find((i) => i.agencyCode === agencyCode);
  if (!found) throw new Error(`No issuer for ${agencyCode}`);
  return found;
}

function buildCredential(payload: CredentialPayload): Credential {
  const issuer = issuerKey(payload.type);
  const signature = signPayload(payload, issuer.privateKeyHex);
  const validUntil = new Date(payload.validUntil).getTime();
  const status: Credential['status'] = validUntil < Date.now() ? 'expired' : 'valid';
  return { ...payload, signature, status };
}

const dlPayload: CredentialPayload = {
  id: 'cred-dl-001',
  type: 'DL',
  title: 'Driving Licence',
  agency: 'Dept. of Motor Traffic',
  docNo: 'B2841907',
  holderId: seedCitizen.id,
  holderName: seedCitizen.name,
  holderNic: seedCitizen.nic,
  issuedAt: '2019-04-12',
  validUntil: '2032-04-11',
  issuerDid: 'did:gov:lk:dmt-licensing',
  fields: [
    { label: 'Vehicle classes', value: 'A1, B1, B2' },
    { label: 'Blood group', value: 'O+' },
    { label: 'Date of birth', value: '1993-09-02' },
  ],
};

const revPayload: CredentialPayload = {
  id: 'cred-rev-001',
  type: 'REV',
  title: 'Motor Revenue Licence',
  agency: 'Dept. of Motor Traffic',
  docNo: 'WP KL-7743',
  holderId: seedCitizen.id,
  holderName: seedCitizen.name,
  holderNic: seedCitizen.nic,
  issuedAt: '2025-03-15',
  // Intentionally in the past relative to the app's "today" so the wallet and Checker
  // both show a genuinely expired (but validly signed) licence.
  validUntil: '2026-03-14',
  issuerDid: 'did:gov:lk:dmt-revenue',
  fields: [
    { label: 'Vehicle number', value: 'WP KL-7743' },
    { label: 'Vehicle class', value: 'Motor Car' },
    { label: 'Engine number', value: 'EN4471829' },
  ],
};

const insPayload: CredentialPayload = {
  id: 'cred-ins-001',
  type: 'INS',
  title: 'Motor Insurance Certificate',
  agency: 'Ceylinco General Insurance PLC',
  docNo: 'CGI-MTR-559812',
  holderId: seedCitizen.id,
  holderName: seedCitizen.name,
  holderNic: seedCitizen.nic,
  issuedAt: '2025-11-01',
  validUntil: '2026-10-31',
  issuerDid: 'did:gov:lk:insurer-ceylinco',
  fields: [
    { label: 'Vehicle number', value: 'WP KL-7743' },
    { label: 'Cover type', value: 'Comprehensive' },
    { label: 'Sum insured', value: 'Rs. 3,500,000' },
  ],
};

const emiPayload: CredentialPayload = {
  id: 'cred-emi-001',
  type: 'EMI',
  title: 'Emission Test Certificate',
  agency: 'Vehicle Emission Test Centre — Colombo',
  docNo: 'VECC-2026-118820',
  holderId: seedCitizen.id,
  holderName: seedCitizen.name,
  holderNic: seedCitizen.nic,
  issuedAt: '2026-05-20',
  validUntil: '2027-05-19',
  issuerDid: 'did:gov:lk:emission-vecert',
  fields: [
    { label: 'Vehicle number', value: 'WP KL-7743' },
    { label: 'CO level', value: '0.3% (pass)' },
    { label: 'Test centre', value: 'Colombo 05' },
  ],
};

export const seedCredentials: Credential[] = [
  buildCredential(dlPayload),
  buildCredential(revPayload),
  buildCredential(insPayload),
  buildCredential(emiPayload),
];

/** A tampered clone of the insurance certificate: data looks legitimate, but the
 * signature no longer matches because a field was changed after signing — a forgery attempt. */
export function buildForgedInsurance(): Credential {
  const genuine = seedCredentials.find((c) => c.type === 'INS')!;
  return {
    ...genuine,
    fields: genuine.fields.map((f) =>
      f.label === 'Sum insured' ? { ...f, value: 'Rs. 9,999,999' } : f,
    ),
    docNo: genuine.docNo,
    // signature intentionally left as the ORIGINAL signature over the ORIGINAL payload —
    // now stale because the payload above was mutated, so verification will fail.
  };
}

export const violations: ViolationDef[] = [
  { code: 'NO_VALID_LICENCE', labelKey: 'v_no_licence', label: 'Driving without a valid licence', baseAmount: 2500, demeritPoints: 4 },
  { code: 'EXPIRED_REVENUE', labelKey: 'v_expired_rev', label: 'Expired revenue licence', baseAmount: 5000, demeritPoints: 2 },
  { code: 'NO_INSURANCE', labelKey: 'v_no_insurance', label: 'No valid insurance cover', baseAmount: 10000, demeritPoints: 5 },
  { code: 'EXPIRED_EMISSION', labelKey: 'v_expired_emission', label: 'Expired emission test certificate', baseAmount: 3000, demeritPoints: 1 },
  { code: 'FORGED_DOCUMENT', labelKey: 'v_forged', label: 'Forged or tampered document', baseAmount: 25000, demeritPoints: 8 },
];

export function violationHash(): string {
  return hashPayload(violations);
}
