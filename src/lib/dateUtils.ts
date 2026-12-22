/**
 * Timezone and Date helper utilities for Discipline & Habit-Challenge Platform
 */

export function getLocalDate(timezone: string = 'Asia/Kolkata', date: Date = new Date()): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date); // YYYY-MM-DD
  } catch (err) {
    // Fallback to ISO string date if timezone format error
    return date.toISOString().split('T')[0];
  }
}

export function getDayOfWeek(localDateStr: string): number {
  // Parse YYYY-MM-DD in UTC to avoid local machine timezone shifts
  const [year, month, day] = localDateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

export function isRestDay(localDateStr: string, restWeekday: number = 0): boolean {
  return getDayOfWeek(localDateStr) === restWeekday;
}

export interface SleepCheckResult {
  durationHours: number;
  isUnderSevenHours: boolean;
  message?: string;
  suggestion?: string;
}

export function checkSleepDuration(wakeTarget: string = '05:00', sleepTarget: string = '22:00'): SleepCheckResult {
  try {
    const [wakeH, wakeM] = wakeTarget.split(':').map(Number);
    const [sleepH, sleepM] = sleepTarget.split(':').map(Number);

    let wakeTotalMins = wakeH * 60 + wakeM;
    let sleepTotalMins = sleepH * 60 + sleepM;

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
  } catch (err) {
    return { durationHours: 8, isUnderSevenHours: false };
  }
}
