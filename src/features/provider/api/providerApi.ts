import { delay } from '@/utils/delay';
import { toIsoDate } from '@/utils/date';

import { createSampleEarnings } from './sampleEarnings';
import { createSampleRequests } from './sampleRequests';
import type { Earning, ProviderRequest, SentQuote } from './types';

/**
 * The provider side: requests from customers, quotes and earnings. It runs on
 * sample data in both modes for now. Which nearby jobs a worker sees, and how
 * a machine booking reaches its owner, are open questions (QUESTIONS.md), so
 * the live queries wait for those answers.
 */

const DEMO_DELAY_MS = 250;

let demoRequests: ProviderRequest[] = [];
let demoEarnings: Earning[] = [];
let demoQuotes: SentQuote[] = [];

/** Puts the demo requests, quotes and earnings back to the samples. Used by tests and between users. */
export function resetDemoProvider(): void {
  demoRequests = createSampleRequests();
  demoEarnings = createSampleEarnings();
  demoQuotes = [];
}
resetDemoProvider();

function findRequest(requestId: string): ProviderRequest {
  const request = demoRequests.find(item => item.id === requestId);
  if (!request) {
    throw new Error(`Request ${requestId} not found`);
  }
  return request;
}

/** Every request, newest first. */
export async function fetchRequests(): Promise<ProviderRequest[]> {
  await delay(DEMO_DELAY_MS);
  return [...demoRequests].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}

/** Accept or decline a job, hire request or machine booking. */
export async function respondToRequest(
  requestId: string,
  answer: 'accepted' | 'declined',
): Promise<ProviderRequest> {
  await delay(DEMO_DELAY_MS);
  const request = findRequest(requestId);
  if (request.kind === 'quote') {
    throw new Error('Quote requests are answered with a quote');
  }
  const updated = { ...request, status: answer };
  demoRequests = demoRequests.map(item => (item.id === requestId ? updated : item));
  return updated;
}

export async function sendQuote(quote: SentQuote): Promise<SentQuote> {
  await delay(DEMO_DELAY_MS);
  const request = findRequest(quote.requestId);
  if (request.kind !== 'quote') {
    throw new Error(`${quote.requestId} is not a quote request`);
  }
  demoQuotes = [...demoQuotes.filter(item => item.requestId !== quote.requestId), quote];
  demoRequests = demoRequests.map(item =>
    item.id === quote.requestId
      ? { ...request, status: 'quoted', quotedTotal: quote.total }
      : item,
  );
  return quote;
}

/** Every finished job, newest first. */
export async function fetchEarnings(): Promise<Earning[]> {
  await delay(DEMO_DELAY_MS);
  return [...demoEarnings].sort((a, b) => b.workDate.localeCompare(a.workDate));
}

/** Notes that the provider reminded the customer about an unpaid job. */
export async function remindPayment(earningId: string): Promise<Earning> {
  await delay(DEMO_DELAY_MS);
  const earning = demoEarnings.find(item => item.id === earningId);
  if (!earning) {
    throw new Error(`Earning ${earningId} not found`);
  }
  const updated = { ...earning, remindedOn: toIsoDate(new Date()) };
  demoEarnings = demoEarnings.map(item => (item.id === earningId ? updated : item));
  return updated;
}
