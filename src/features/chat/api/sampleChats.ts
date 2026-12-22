import type { ChatMessage } from './types';

/** Sample conversation with Ramesh Kumawat (sample worker w-1), as in design 81. */
const SAMPLE_PEER_ID = 'w-1';

function todayAt(hours: number, minutes: number, now: Date): string {
  const date = new Date(now);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function createSampleChats(now: Date = new Date()): Record<string, ChatMessage[]> {
  const read = todayAt(10, 16, now);
  return {
    [SAMPLE_PEER_ID]: [
      {
        id: 'cm-1',
        kind: 'text',
        body: 'Ramesh ji, can you start Monday with 2 more masons? Wall is 120 ft.',
        fromMe: true,
        sentAt: todayAt(10, 12, now),
        readAt: read,
      },
      {
        id: 'cm-2',
        kind: 'text',
        body: 'हाँ जी, सोमवार सुबह 9 बजे आ जाऊँगा। दो और मिस्त्री साथ लाऊँगा।',
        fromMe: false,
        sentAt: todayAt(10, 15, now),
        readAt: read,
      },
      {
        id: 'cm-3',
        kind: 'location',
        label: 'Plot 42, Sector 8, Mansarovar',
        fromMe: true,
        sentAt: todayAt(10, 18, now),
        readAt: todayAt(10, 19, now),
      },
      {
        id: 'cm-4',
        kind: 'photo',
        caption: 'Last wall I built',
        fromMe: false,
        sentAt: todayAt(10, 20, now),
        readAt: null,
      },
    ],
  };
}
