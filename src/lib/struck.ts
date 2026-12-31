/* The strike is remembered for 30 days, shared with checkout.schedulezero.store. */
const COOKIE = 'sz_struck';
export const wasStruck = (): boolean => {
  try { return document.cookie.includes(`${COOKIE}=1`); } catch { return false; }
};
export const rememberStrike = (on: boolean): void => {
  const shared = location.hostname.endsWith('schedulezero.store') ? ';domain=.schedulezero.store' : '';
  try {
    document.cookie = `${COOKIE}=1;path=/;max-age=${on ? 2592000 : 0};samesite=lax${shared}`;
  } catch { /* cookies off: the strike just isn't remembered */ }
};
