import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Fine, Notification } from '../types';
import { useConfigStore } from './configStore';
import { recordFineIssued, recordFinePaid } from '../services/ledger';
import { dispatchNotification } from '../services/notifications';
import { processPayment } from '../services/govpay';
import { violations } from '../data/seed';

interface FinesState {
  fines: Fine[];
  notifications: Notification[];
  issueFine: (input: {
    citizenId: string;
    credentialId?: string;
    violationCode: string;
    place: string;
    officerId: string;
    issuerDid: string;
  }) => Fine;
  payFine: (ref: string) => Promise<Fine>;
  markRead: (id: string) => void;
  markAllRead: (citizenId: string) => void;
}

function nextRef(existing: Fine[]): string {
  const y = new Date().getFullYear();
  return `FN-${y}-${String(existing.length + 1).padStart(6, '0')}`;
}

export const useFinesStore = create<FinesState>()(
  persist(
    (set, get) => ({
      fines: [],
      notifications: [],
      issueFine: ({ citizenId, credentialId, violationCode, place, officerId, issuerDid }) => {
        const def = violations.find((v) => v.code === violationCode);
        const { fineRates, demeritOverrides } = useConfigStore.getState();
        const amount = fineRates[violationCode] ?? def?.baseAmount ?? 0;
        const demeritPoints = demeritOverrides[violationCode] ?? def?.demeritPoints ?? 0;
        const fine: Fine = {
          ref: nextRef(get().fines),
          citizenId,
          credentialId,
          violationCode,
          violation: def?.label ?? violationCode,
          amount,
          demeritPoints,
          place,
          date: new Date().toISOString(),
          officerId,
          status: 'unpaid',
        };
        recordFineIssued(issuerDid, `${fine.violation} — Rs. ${amount} (${fine.ref})`, credentialId);
        const notification: Notification = {
          id: `ntf-${Date.now()}`,
          citizenId,
          kind: 'fine',
          title: 'New fine issued',
          body: `${fine.violation} — Rs. ${amount.toLocaleString('en-LK')} at ${place}`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        dispatchNotification(['push', 'sms'], notification.title, notification.body);
        set((s) => ({ fines: [fine, ...s.fines], notifications: [notification, ...s.notifications] }));
        return fine;
      },
      payFine: async (ref) => {
        const fine = get().fines.find((f) => f.ref === ref);
        if (!fine) throw new Error('Fine not found');
        const result = await processPayment(fine.amount);
        const updated: Fine = { ...fine, status: 'paid', receiptNo: result.receiptNo };
        recordFinePaid('did:gov:lk:dmt-revenue', `${fine.violation} paid — receipt ${result.receiptNo}`, fine.credentialId);
        const notification: Notification = {
          id: `ntf-${Date.now()}`,
          citizenId: fine.citizenId,
          kind: 'payment',
          title: 'Payment successful',
          body: `Receipt ${result.receiptNo} — Rs. ${fine.amount.toLocaleString('en-LK')}`,
          createdAt: new Date().toISOString(),
          read: false,
        };
        dispatchNotification(['push'], notification.title, notification.body);
        set((s) => ({
          fines: s.fines.map((f) => (f.ref === ref ? updated : f)),
          notifications: [notification, ...s.notifications],
        }));
        return updated;
      },
      markRead: (id) =>
        set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllRead: (citizenId) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.citizenId === citizenId ? { ...n, read: true } : n)),
        })),
    }),
    { name: 'gsa-fines-v1' },
  ),
);
