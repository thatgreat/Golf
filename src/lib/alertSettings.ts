export type AlertSettings = { news: boolean; tournaments: boolean };
export const alertsOff: AlertSettings = { news: false, tournaments: false };
export type SaveResult = 'ok' | 'denied' | 'restricted';
