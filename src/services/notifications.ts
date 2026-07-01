// MOCK: multi-channel delivery. A real integration would call a push provider (FCM/APNs),
// an SMS gateway (e.g. Dialog/Mobitel aggregator), the WhatsApp Business API, and an email/SES-style
// service. Here we just log which channels *would* have fired.

export type NotificationChannel = 'push' | 'sms' | 'whatsapp' | 'email';

export function dispatchNotification(channels: NotificationChannel[], title: string, body: string) {
  channels.forEach((channel) => {
    // eslint-disable-next-line no-console
    console.info(`// MOCK: ${channel.toUpperCase()} delivery ->`, title, '-', body);
  });
}
