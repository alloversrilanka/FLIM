# Gov Super App — Sri Lanka (Prototype)

A responsive PWA prototype of Sri Lanka's citizen-centric government super app for the Ministry
of Digital Economy. One codebase, three role-based experiences behind a role switcher:

- **Citizen App** — SLUDI-style login, a credential wallet (Driving Licence, Revenue Licence,
  Insurance, Emission Test), fines & GovPay payments, profile, notifications.
- **Checker App (Police)** — scan/verify credentials (camera or demo quick-scans), record
  violations, issue fines, works offline.
- **Admin Dashboard** — KPIs, adoption/usage/revenue charts, a live ledger audit feed, and a
  fine-rate config panel that changes what the Checker charges with no rebuild.

**This is a demonstrable prototype with synthetic data only** — no real personal data, no real
government systems. SLUDI, GovPay, and DMT/insurer/emission integrations are mocked behind a
`services/` layer (see `// MOCK:` comments) so they can be swapped for real APIs later.

## Real cryptography

Credentials are genuine W3C-Verifiable-Credential-style objects: each issuer (DMT, an insurer, an
emission test centre) has an ed25519 keypair and DID. Issuance signs the canonical credential
payload; the QR code encodes the full signed VC. Verification recomputes the hash and checks the
signature against the issuer's public key plus a revocation/expiry status list — so a tampered
field or a forged signature is genuinely detected, not hardcoded per demo button. A permissioned
ledger simulation (`src/services/ledger.ts`) anchors credential hashes and keeps an append-only,
hash-chained audit log, browsable from the Admin dashboard.

## Stack

React + TypeScript + Vite, Tailwind CSS v4, React Router, Zustand (persisted to localStorage),
`@noble/ed25519` / `@noble/hashes`, `qrcode` / `jsqr`, Recharts, lucide-react. Tri-language UI
(English / සිංහල / தமிழ்).

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
```

Open `/` for the role switcher, or jump straight to `/citizen`, `/checker`, or `/admin`.

### Demo script

- Citizen login: any NIC-shaped number, OTP `123456`.
- Checker → Scan → try the three demo quick-scans (valid / expired / forged) and the offline mode
  toggle; use "Tamper test (dev)" on a valid result to see real signature verification fail.
- Issue a fine on a non-valid document → it appears instantly in the Citizen's Fines and
  Notifications → pay with GovPay → receipt + ledger entry.
- Admin → change a fine rate and save → the Checker's calculated fine updates immediately.
