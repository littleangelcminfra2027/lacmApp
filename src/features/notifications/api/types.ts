import type { SupplierProduct } from '@/features/suppliers';

interface NotificationBase {
  id: string;
  /** ISO date-time it was sent. */
  createdAt: string;
  readAt: string | null;
}

/**
 * Each kind keeps its facts in `params`, and the screen writes the sentence
 * in the user's language, so a notification reads right after a language switch.
 */
export type AppNotification = NotificationBase &
  (
    | {
        kind: 'quotesReceived';
        params: {
          count: number;
          material: SupplierProduct;
          amount: number;
          shop: string;
          requestId?: string;
        };
      }
    | {
        kind: 'bookingConfirmed';
        params: {
          machine: string;
          owner: string;
          place: string;
          date: string;
          hour: number;
        };
      }
    | { kind: 'newApplicants'; params: { count: number; names: string; job: string } }
    | {
        kind: 'wagesDue';
        params: { amount: number; workers: number; siteId: string; siteName: string };
      }
    | { kind: 'verified'; params: Record<string, never> }
    | {
        kind: 'rateWorker';
        params: { name: string; work: string; area: string; finishedOn: string };
      }
  );

export type NotificationKind = AppNotification['kind'];
