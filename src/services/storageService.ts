import { CycleData, FlowLevel, PeriodRecord } from '../types/cycle';

const KEYS = {
  cycleLength: 'flow_tracker_cycle_length',
  periodDuration: 'flow_tracker_period_duration',
  records: 'flow_tracker_records',
  notificationsEnabled: 'flow_tracker_notifications_enabled',
  reminderDaysBefore: 'flow_tracker_reminder_days_before',
} as const;

const DEFAULT_DATA: CycleData = {
  cycleLength: 28,
  periodDuration: 5,
  notificationsEnabled: false,
  reminderDaysBefore: 2,
  records: [],
};

function sanitizeFlow(val: unknown): FlowLevel {
  if (val === 1 || val === 2 || val === 3) return val;
  return 2;
}

function sanitizeRecord(raw: unknown): PeriodRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.date !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(obj.date)) {
    return null;
  }
  return {
    date: obj.date.slice(0, 10),
    symptoms: Array.isArray(obj.symptoms)
      ? obj.symptoms.filter((s): s is string => typeof s === 'string')
      : [],
    mood: typeof obj.mood === 'string' ? obj.mood : '',
    flow: sanitizeFlow(obj.flow),
  };
}

export const storageService = {
  load(): CycleData {
    try {
      const cycleRaw = localStorage.getItem(KEYS.cycleLength);
      const durationRaw = localStorage.getItem(KEYS.periodDuration);
      const recordsRaw = localStorage.getItem(KEYS.records);
      const notifRaw = localStorage.getItem(KEYS.notificationsEnabled);
      const reminderRaw = localStorage.getItem(KEYS.reminderDaysBefore);

      const cycleLength = cycleRaw
        ? Math.min(45, Math.max(20, parseInt(cycleRaw, 10) || 28))
        : DEFAULT_DATA.cycleLength;
      const periodDuration = durationRaw
        ? Math.min(12, Math.max(1, parseInt(durationRaw, 10) || 5))
        : DEFAULT_DATA.periodDuration;
      const notificationsEnabled = notifRaw === 'true';
      const reminderDaysBefore = reminderRaw
        ? Math.min(7, Math.max(0, parseInt(reminderRaw, 10) || 2))
        : DEFAULT_DATA.reminderDaysBefore;

      let records: PeriodRecord[] = [];
      if (recordsRaw) {
        const parsed = JSON.parse(recordsRaw);
        if (Array.isArray(parsed)) {
          records = parsed
            .map(sanitizeRecord)
            .filter((r): r is PeriodRecord => r !== null)
            .sort((a, b) => a.date.localeCompare(b.date));
        }
      }

      return {
        cycleLength,
        periodDuration,
        notificationsEnabled,
        reminderDaysBefore,
        records,
      };
    } catch {
      return { ...DEFAULT_DATA };
    }
  },

  save(data: CycleData): void {
    try {
      localStorage.setItem(KEYS.cycleLength, String(data.cycleLength));
      localStorage.setItem(KEYS.periodDuration, String(data.periodDuration));
      localStorage.setItem(
        KEYS.notificationsEnabled,
        String(data.notificationsEnabled),
      );
      localStorage.setItem(
        KEYS.reminderDaysBefore,
        String(data.reminderDaysBefore),
      );
      localStorage.setItem(KEYS.records, JSON.stringify(data.records));
    } catch {
      // Ignore storage quota issues safely
    }
  },

  clearAll(): CycleData {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    return { ...DEFAULT_DATA, records: [] };
  },

  parseBackupJson(jsonText: string): CycleData | null {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object') return null;
      const obj = parsed as Record<string, unknown>;
      const cycleLength =
        typeof obj.cycleLength === 'number'
          ? Math.min(45, Math.max(20, Math.round(obj.cycleLength)))
          : 28;
      const periodDuration =
        typeof obj.periodDuration === 'number'
          ? Math.min(12, Math.max(1, Math.round(obj.periodDuration)))
          : 5;
      const records = Array.isArray(obj.records)
        ? obj.records
            .map(sanitizeRecord)
            .filter((r): r is PeriodRecord => r !== null)
            .sort((a, b) => a.date.localeCompare(b.date))
        : [];
      return {
        cycleLength,
        periodDuration,
        notificationsEnabled: Boolean(obj.notificationsEnabled),
        reminderDaysBefore:
          typeof obj.reminderDaysBefore === 'number'
            ? Math.min(7, Math.max(0, Math.round(obj.reminderDaysBefore)))
            : 2,
        records,
      };
    } catch {
      return null;
    }
  },
};
