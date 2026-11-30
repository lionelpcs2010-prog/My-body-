export type FlowLevel = 1 | 2 | 3;

export interface PeriodRecord {
  /** Local calendar date in YYYY-MM-DD format */
  date: string;
  symptoms: string[];
  mood: string;
  /** 1 = Légère, 2 = Normale, 3 = Abondante */
  flow: FlowLevel;
}

export interface CycleSettings {
  cycleLength: number;
  periodDuration: number;
  notificationsEnabled: boolean;
  reminderDaysBefore: number;
}

export interface CycleData extends CycleSettings {
  records: PeriodRecord[];
}

export type AppTab = 'home' | 'calendar' | 'history' | 'settings';

export const FLOW_LABELS: Record<FlowLevel, string> = {
  1: 'Légère',
  2: 'Normale',
  3: 'Abondante',
};

export const SYMPTOM_OPTIONS = [
  'Crampes',
  'Fatigue',
  'Maux de tête',
  'Ballonnements',
  'Sensibilité mammaire',
  'Douleurs lombaires',
  'Nausées',
  'Acné',
] as const;

export const MOOD_OPTIONS = [
  'Sereine',
  'Énergique',
  'Fatiguée',
  'Émotive',
  'Irritable',
  'Anxieuse',
] as const;
