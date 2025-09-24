import { toZonedTime, fromZonedTime, format } from 'date-fns-tz';
import { startOfDay, subDays } from 'date-fns';
import { env } from './env';

export const timezone = env.DASH_TIMEZONE;

export function toTimezone(date: Date): Date {
  return toZonedTime(date, timezone);
}

export function fromTimezone(date: Date): Date {
  return fromZonedTime(date, timezone);
}

export function formatInTimezone(date: Date, formatStr: string = 'yyyy-MM-dd HH:mm:ss'): string {
  return format(toTimezone(date), formatStr, { timeZone: timezone });
}

export function getStartOfDay365DaysAgo(): Date {
  const now = new Date();
  const startOfToday = startOfDay(now);
  const startOf365DaysAgo = subDays(startOfToday, 365);
  return fromTimezone(startOf365DaysAgo);
}

export function getEndOfToday(): Date {
  const now = new Date();
  return now;
}
