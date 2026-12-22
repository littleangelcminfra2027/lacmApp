export type TimeAgo =
  | { unit: 'justNow' }
  | { unit: 'minutes' | 'hours' | 'days'; count: number }
  | { unit: 'yesterday' };

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

/** How long ago something happened, as parts the screen can translate with `common.ago`. */
export function timeAgo(isoDateTime: string, now: Date = new Date()): TimeAgo {
  const received = new Date(isoDateTime);
  const elapsed = Math.max(0, now.getTime() - received.getTime());
  if (elapsed < MINUTE_MS) {
    return { unit: 'justNow' };
  }
  if (elapsed < HOUR_MS) {
    return { unit: 'minutes', count: Math.floor(elapsed / MINUTE_MS) };
  }
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (received >= startOfToday) {
    return { unit: 'hours', count: Math.floor(elapsed / HOUR_MS) };
  }
  const receivedDay = new Date(
    received.getFullYear(),
    received.getMonth(),
    received.getDate(),
  );
  const days = Math.round(
    (startOfToday.getTime() - receivedDay.getTime()) / (24 * HOUR_MS),
  );
  return days === 1 ? { unit: 'yesterday' } : { unit: 'days', count: days };
}
