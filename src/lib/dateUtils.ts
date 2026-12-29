/**
 * Timezone and Date helper utilities for Discipline & Habit-Challenge Platform
 */

function parseLocalDateParts(localDateStr: string): { year: number; month: number; day: number } {
  if (typeof localDateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(localDateStr)) {
    throw new RangeError(`Invalid local date format "${localDateStr}"; expected YYYY-MM-DD`);
  }
  const [year, month, day] = localDateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(utcDate.getTime()) ||
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid calendar date "${localDateStr}"`);
  }
  return { year, month, day };
}

function parseTimeMinutes(timeStr: string): number | null {
  if (typeof timeStr !== 'string' || !/^\d{1,2}:\d{2}$/.test(timeStr.trim())) {
    return null;
  }
  const [hours, minutes] = timeStr.trim().split(':').map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

export function getLocalDate(timezone: string = 'Asia/Kolkata', date: Date = new Date()): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid Date passed to getLocalDate');
  }
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date); // YYYY-MM-DD
  } catch {
    // Fallback to UTC ISO date if timezone identifier is invalid
    return date.toISOString().split('T')[0];
  }
}

export function getDayOfWeek(localDateStr: string): number {
  const { year, month, day } = parseLocalDateParts(localDateStr);
  // Parse YYYY-MM-DD in UTC to avoid local machine timezone shifts
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

export function isRestDay(localDateStr: string, restWeekday: number = 0): boolean {
  if (!Number.isInteger(restWeekday) || restWeekday < 0 || restWeekday > 6) {
    throw new RangeError(`Invalid weekday ${restWeekday}; expected integer 0-6`);
  }
  return getDayOfWeek(localDateStr) === restWeekday;
}

export interface SleepCheckResult {
  durationHours: number;
  isUnderSevenHours: boolean;
  message?: string;
  suggestion?: string;
}

export function checkSleepDuration(wakeTarget: string = '05:00', sleepTarget: string = '22:00'): SleepCheckResult {
  let wakeTotalMins = parseTimeMinutes(wakeTarget);
  const sleepTotalMins = parseTimeMinutes(sleepTarget);

  if (wakeTotalMins === null || sleepTotalMins === null) {
    return { durationHours: 8, isUnderSevenHours: false };
  }

  if (wakeTotalMins <= sleepTotalMins) {
    wakeTotalMins += 24 * 60; // Wake up is next day
  }

  const durationMins = wakeTotalMins - sleepTotalMins;
  const durationHours = parseFloat((durationMins / 60).toFixed(1));

  if (durationHours < 7.0) {
    return {
      durationHours,
      isUnderSevenHours: true,
      message: `Your target sleep duration is ${durationHours} hours.`,
      suggestion: `To maintain high physical focus and recovery, consider shifting your sleep target 30-60 minutes earlier to reach at least 7.5 hours.`,
    };
  }

  return {
    durationHours,
    isUnderSevenHours: false,
  };
}
