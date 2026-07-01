import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, Receipt, Wallet, CreditCard } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { useCitizenStore } from '../../store/citizenStore';
import { useFinesStore } from '../../store/finesStore';
import type { NotificationKind } from '../../types';

const kindIcon: Record<NotificationKind, typeof Bell> = {
  fine: Receipt,
  reminder: Bell,
  service: Wallet,
  payment: CreditCard,
};

export default function Notifications() {
  const { t } = useTranslation();
  const citizen = useCitizenStore((s) => s.citizen);
  const notifications = useFinesStore((s) => s.notifications).filter((n) => n.citizenId === citizen.id);
  const markAllRead = useFinesStore((s) => s.markAllRead);

  return (
    <div className="h-full overflow-y-auto px-5 pt-6 pb-6">
      <div className="flex items-center gap-3 mb-5">
        <Link to="/citizen/home" className="text-navy/50 hover:text-navy" aria-label={t('back')}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display text-xl font-bold flex-1">{t('notifications')}</h1>
        {notifications.some((n) => !n.read) && (
          <button onClick={() => markAllRead(citizen.id)} className="text-xs text-saffron font-medium">
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 && (
        <div className="card p-8 flex flex-col items-center text-center gap-2">
          <Bell className="w-10 h-10 text-navy/20" />
          <p className="text-sm text-navy/50">{t('comingSoon')}</p>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {notifications.map((n) => {
          const Icon = kindIcon[n.kind];
          return (
            <div key={n.id} className={`card p-4 flex gap-3 ${n.read ? 'opacity-60' : ''}`}>
              <div className="w-9 h-9 rounded-full bg-navy/5 flex items-center justify-center shrink-0">
                <Icon className="w-4.5 h-4.5 text-navy/60" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-saffron" aria-label="unread" />}
                </div>
                <p className="text-sm text-navy/60 mt-0.5">{n.body}</p>
                <p className="text-[11px] text-navy/35 mt-1">{new Date(n.createdAt).toLocaleString('en-LK')}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
