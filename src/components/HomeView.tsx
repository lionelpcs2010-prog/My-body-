import React from 'react';
import { CalendarDays, Droplets, Flower2, Plus, Sparkles } from 'lucide-react';
import { AppTab, CycleData, FLOW_LABELS } from '../types/cycle';
import {
  addDays,
  diffDays,
  findRecordForDay,
  formatDateFr,
  getCycleDay,
  getCyclePhase,
  getLastPeriod,
  getNextPeriod,
  getOvulationDate,
  getToday,
  toDateKey,
} from '../utils/cycleMath';
import { CycleRing } from './CycleRing';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  data: CycleData;
  onLogToday: () => void;
  onNavigate: (tab: AppTab) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  data,
  onLogToday,
  onNavigate,
}) => {
  const today = getToday();
  const lastPeriod = getLastPeriod(data.records);
  const nextPeriod = getNextPeriod(data.records, data.cycleLength, today);
  const ovulationDate = getOvulationDate(nextPeriod);
  const cycleDay = getCycleDay(lastPeriod, today);
  const phase = getCyclePhase(cycleDay, data.cycleLength, data.periodDuration);
  const todayRecord = findRecordForDay(today, data.records);

  const daysUntilNext = nextPeriod ? diffDays(nextPeriod, today) : null;
  const fertileStart = ovulationDate ? addDays(ovulationDate, -3) : null;
  const fertileEnd = ovulationDate ? addDays(ovulationDate, 1) : null;

  const recentSorted = [...data.records].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const latestRecord = recentSorted[0];

  return (
    <div className="space-y-8">
      {/* Main 2-column split on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Focal Anchor Cycle Ring */}
        <section className="lg:col-span-5 bg-white border border-[#EAE6E1] rounded-3xl p-7 md:p-8 flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between text-xs font-medium text-[#6B6560]">
            <span>{formatDateFr(today, 'weekday')}</span>
            <span className="tabular-nums">Cycle de {data.cycleLength} j</span>
          </div>

          <div className="my-6">
            <CycleRing
              cycleDay={cycleDay}
              cycleLength={data.cycleLength}
              periodDuration={data.periodDuration}
              hasData={lastPeriod !== null}
              phaseLabel={phase?.label ?? null}
            />
          </div>

          <div className="w-full space-y-4">
            {phase ? (
              <p className="text-sm text-[#6B6560]">{phase.summary}</p>
            ) : (
              <p className="text-sm text-[#6B6560]">
                Aucune donnée enregistrée pour le moment.
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onLogToday}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#C83E53] hover:bg-[#B23246] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {todayRecord
                    ? "Modifier l'entrée du jour"
                    : "Marquer règles aujourd'hui"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-[#EAE6E1] bg-[#FAF9F7] hover:bg-[#F3EFEA] text-[#1E1B18] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <CalendarDays className="w-4 h-4 text-[#6B6560]" />
                <span>Voir le calendrier</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right: Predictions & Key Metrics */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
            {/* Next period prediction */}
            <div className="bg-white border border-[#EAE6E1] rounded-3xl p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#6B6560]">
                  Prochaines règles prévues
                </span>
                <Droplets className="w-5 h-5 text-[#C83E53]" aria-hidden="true" />
              </div>

              {nextPeriod && daysUntilNext !== null ? (
                <div className="mt-5">
                  <p className="font-display text-2xl md:text-3xl font-semibold text-[#1E1B18] tabular-nums tracking-tight">
                    {formatDateFr(nextPeriod, 'long')}
                  </p>
                  <p className="mt-2 text-sm text-[#6B6560] tabular-nums">
                    {daysUntilNext === 0 ? (
                      <span className="font-semibold text-[#C83E53]">
                        Prévues aujourd&apos;hui
                      </span>
                    ) : (
                      <>
                        Dans{' '}
                        <span className="font-semibold text-[#1E1B18]">
                          {daysUntilNext} jour{daysUntilNext > 1 ? 's' : ''}
                        </span>
                      </>
                    )}{' '}
                    · Durée estimée {data.periodDuration} j
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <p className="font-display text-xl font-medium text-[#1E1B18]">
                    En attente d&apos;une date
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B6560]">
                    Ajoute un premier jour de règles pour calculer ta prochaine échéance.
                  </p>
                </div>
              )}
            </div>

            {/* Ovulation prediction */}
            <div className="bg-white border border-[#EAE6E1] rounded-3xl p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#6B6560]">
                  Ovulation estimée
                </span>
                <Flower2 className="w-5 h-5 text-[#6E4487]" aria-hidden="true" />
              </div>

              {ovulationDate && fertileStart && fertileEnd ? (
                <div className="mt-5">
                  <p className="font-display text-2xl md:text-3xl font-semibold text-[#1E1B18] tabular-nums tracking-tight">
                    {formatDateFr(ovulationDate, 'long')}
                  </p>
                  <p className="mt-2 text-sm text-[#6B6560] tabular-nums">
                    Fenêtre fertile du {formatDateFr(fertileStart, 'medium')} au{' '}
                    {formatDateFr(fertileEnd, 'medium')}
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <p className="font-display text-xl font-medium text-[#1E1B18]">
                    Non calculée
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B6560]">
                    Estimée automatiquement 14 jours avant les prochaines règles.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Latest logged summary / Privacy & Cycle Bar */}
          <div className="bg-white border border-[#EAE6E1] rounded-3xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
                  {latestRecord
                    ? 'Dernier enregistrement'
                    : 'Suivi 100 % local et privé'}
                </h2>
                {latestRecord ? (
                  <p className="mt-1 text-sm text-[#6B6560] tabular-nums">
                    {formatDateFr(
                      new Date(`${latestRecord.date}T00:00:00`),
                      'long',
                    )}{' '}
                    · Flux {FLOW_LABELS[latestRecord.flow].toLowerCase()}
                    {latestRecord.mood ? ` · Humeur : ${latestRecord.mood}` : ''}
                    {latestRecord.symptoms.length > 0
                      ? ` · ${latestRecord.symptoms.join(', ')}`
                      : ''}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[#6B6560]">
                    Toutes tes données restent uniquement stockées sur cet appareil.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center shrink-0">
                <PWAInstallButton />
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors whitespace-nowrap shrink-0"
                >
                  Historique ({data.records.length})
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Full-width 28-day / cycleLength Horizon Legend */}
      <section className="bg-white border border-[#EAE6E1] rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
              Repères du cycle
            </h2>
            <p className="text-sm text-[#6B6560]">
              Projection basée sur un cycle moyen de {data.cycleLength} jours et des règles de {data.periodDuration} jours.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#6B6560]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C83E53]" />
              Règles (J1–J{data.periodDuration})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#6E4487]" />
              Fenêtre fertile
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E1B18]" />
              Aujourd&apos;hui
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {Array.from({ length: Math.min(data.cycleLength, 28) }).map((_, i) => {
            const dayNum = i + 1;
            const ovuDay = Math.max(data.periodDuration + 2, data.cycleLength - 14);
            const isPeriod = dayNum <= data.periodDuration;
            const isFertile = dayNum >= ovuDay - 3 && dayNum <= ovuDay + 1;
            const isOvu = dayNum === ovuDay;
            const normalizedCurrent =
              cycleDay > 0 ? ((cycleDay - 1) % data.cycleLength) + 1 : 0;
            const isCurrent = normalizedCurrent === dayNum;

            return (
              <div
                key={dayNum}
                className={`h-11 rounded-xl flex flex-col items-center justify-center text-xs tabular-nums border transition-colors ${
                  isCurrent
                    ? 'bg-[#1E1B18] border-[#1E1B18] text-white font-semibold'
                    : isPeriod
                      ? 'bg-[#FDF0F2] border-[#F4C7CE] text-[#8F2436] font-medium'
                      : isFertile
                        ? 'bg-[#F5EEF8] border-[#DECBE8] text-[#532F69] font-medium'
                        : 'bg-[#FAF9F7] border-[#EAE6E1] text-[#6B6560]'
                }`}
              >
                <span>J{dayNum}</span>
                {isOvu && !isCurrent && (
                  <Sparkles className="w-2.5 h-2.5 text-[#6E4487]" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
        {toDateKey(today) && data.cycleLength > 28 && (
          <p className="mt-3 text-xs text-[#6B6560]">
            Affichage des 28 premiers jours · Consulte le calendrier complet pour les jours J29 à J{data.cycleLength}.
          </p>
        )}
      </section>
    </div>
  );
};
