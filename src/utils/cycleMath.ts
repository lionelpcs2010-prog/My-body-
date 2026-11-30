import { PeriodRecord } from '../types/cycle';

/** Format a local Date object to YYYY-MM-DD without timezone shifts. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse YYYY-MM-DD (or ISO string) into a local midnight Date. */
export function parseDateKey(key: string): Date {
  const datePart = key.slice(0, 10);
  const [y, m, d] = datePart.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

/** Normalize any Date to local midnight. */
export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 0, 0, 0, 0);
  return next;
}

/** Exact integer calendar-day difference (a - b) immune to DST. */
export function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86_400_000);
}

export function getToday(): Date {
  return startOfLocalDay(new Date());
}

export function getLastPeriod(records: PeriodRecord[]): Date | null {
  if (records.length === 0) return null;
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  return parseDateKey(sorted[sorted.length - 1].date);
}

export function getNextPeriod(
  records: PeriodRecord[],
  cycleLength: number,
  today: Date = getToday(),
): Date | null {
  const last = getLastPeriod(records);
  if (!last) return null;
  let next = addDays(last, cycleLength);
  while (diffDays(next, today) < 0) {
    next = addDays(next, cycleLength);
  }
  return next;
}

export function getOvulationDate(nextPeriod: Date | null): Date | null {
  if (!nextPeriod) return null;
  return addDays(nextPeriod, -14);
}

export function getCycleDay(
  lastPeriod: Date | null,
  today: Date = getToday(),
): number {
  if (!lastPeriod) return 0;
  const diff = diffDays(today, lastPeriod);
  return diff >= 0 ? diff + 1 : 0;
}

export function isPeriodDay(
  day: Date,
  records: PeriodRecord[],
  periodDuration: number,
): boolean {
  for (const r of records) {
    const start = parseDateKey(r.date);
    const diff = diffDays(day, start);
    if (diff >= 0 && diff < periodDuration) return true;
  }
  return false;
}

export function isPredictedPeriodDay(
  day: Date,
  nextPeriod: Date | null,
  periodDuration: number,
): boolean {
  if (!nextPeriod) return false;
  const diff = diffDays(day, nextPeriod);
  return diff >= 0 && diff < periodDuration;
}

export function isFertileDay(day: Date, ovulationDate: Date | null): boolean {
  if (!ovulationDate) return false;
  const diff = diffDays(day, ovulationDate);
  return diff >= -3 && diff <= 1;
}

export function isOvulationDay(day: Date, ovulationDate: Date | null): boolean {
  if (!ovulationDate) return false;
  return diffDays(day, ovulationDate) === 0;
}

export function findRecordForDay(
  day: Date,
  records: PeriodRecord[],
): PeriodRecord | undefined {
  const key = toDateKey(day);
  return records.find((r) => r.date.slice(0, 10) === key);
}

export interface CyclePhaseInfo {
  label: string;
  summary: string;
  tone: 'period' | 'follicular' | 'fertile' | 'luteal';
}

export function getCyclePhase(
  cycleDay: number,
  cycleLength: number,
  periodDuration: number,
): CyclePhaseInfo | null {
  if (cycleDay <= 0) return null;
  const normalizedDay = ((cycleDay - 1) % cycleLength) + 1;
  const ovuDay = Math.max(periodDuration + 2, cycleLength - 14);

  if (normalizedDay <= periodDuration) {
    return {
      label: 'Phase menstruelle',
      summary: 'Période des règles en cours',
      tone: 'period',
    };
  }
  if (normalizedDay >= ovuDay - 3 && normalizedDay <= ovuDay + 1) {
    return {
      label: normalizedDay === ovuDay ? "Jour d'ovulation estimé" : 'Fenêtre fertile',
      summary: 'Période de fertilité maximale estimée',
      tone: 'fertile',
    };
  }
  if (normalizedDay < ovuDay - 3) {
    return {
      label: 'Phase folliculaire',
      summary: 'Renouvellement énergétique progressif',
      tone: 'follicular',
    };
  }
  return {
    label: 'Phase lutéale',
    summary: 'Préparation au prochain cycle',
    tone: 'luteal',
  };
}

export function getAverageObservedCycle(records: PeriodRecord[]): number | null {
  if (records.length < 2) return null;
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const intervals: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const gap = diffDays(parseDateKey(sorted[i].date), parseDateKey(sorted[i - 1].date));
    if (gap >= 15 && gap <= 60) {
      intervals.push(gap);
    }
  }
  if (intervals.length === 0) return null;
  const sum = intervals.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / intervals.length);
}

export function formatDateFr(
  date: Date,
  style: 'long' | 'medium' | 'monthYear' | 'weekday' = 'long',
): string {
  if (style === 'monthYear') {
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      month: 'long',
      year: 'numeric',
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }
  if (style === 'weekday') {
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }
  if (style === 'medium') {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
