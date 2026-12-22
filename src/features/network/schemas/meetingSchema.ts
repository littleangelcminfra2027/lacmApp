import { z } from 'zod';

import { MEETING_HOURS, MEETING_MODES, MEETING_TOPICS } from '../constants/network';

export const MEETING_MESSAGE_MAX_LENGTH = 300;

/** Error messages are i18n keys so the screen can show them in any language. */
export const meetingSchema = z.object({
  topic: z.enum(MEETING_TOPICS),
  mode: z.enum(MEETING_MODES),
  date: z.string().min(1, { message: 'network.meeting.errors.date' }),
  hour: z.literal(MEETING_HOURS),
  message: z.string().trim().max(MEETING_MESSAGE_MAX_LENGTH),
});

export type MeetingInput = z.input<typeof meetingSchema>;
export type MeetingValues = z.output<typeof meetingSchema>;
