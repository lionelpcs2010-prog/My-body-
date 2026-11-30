import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Edit3,
  Flower2,
  Plus,
  Trash2,
} from 'lucide-react';
import { CycleData, FLOW_LABELS } from '../types/cycle';
import {
  diffDays,
  findRecordForDay,
  formatDateFr,
  getNextPeriod,
  getOvulationDate,
  getToday,
  isFertileDay,
  isOvulationDay,
  isPeriodDay,
  isPredictedPeriodDay,
  parseDateKey,
  toDateKey,
} from '../utils/cycleMath';

interface CalendarViewProps {
  data: CycleData;
  onOpenRecordModal: (dateKey: string) => void;
  onDeleteRecord: (dateKey: string) => void;
}

const WEEKDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  data,
  onOpenRecordModal,
  onDeleteRecord,
}) => {
  const today = getToday();
  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedKey, setSelectedKey] = useState<string>(() => toDateKey(today));

  const nextPeriod = getNextPeriod(data.records, data.cycleLength, today);
  const ovulationDate = getOvulationDate(nextPeriod);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, month, d, 0, 0, 0, 0));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const selectedDate = parseDateKey(selectedKey);
  const selectedRecord = findRecordForDay(selectedDate, data.records);
  const selectedIsPeriod = isPeriodDay(
    selectedDate,
    data.records,
    data.periodDuration,
  );
  const selectedIsPredicted = isPredictedPeriodDay(
    selectedDate,
    nextPeriod,
    data.periodDuration,
  );
  const selectedIsFertile = isFertileDay(selectedDate, ovulationDate);
  const selectedIsOvu = isOvulationDay(selectedDate, ovulationDate);

  const goPrevMonth = () => setViewMonth(new Date(year, month - 1, 1));
  const goNextMonth = () => setViewMonth(new Date(year, month + 1, 1));
  const goToday = () => {
    setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedKey(toDateKey(today));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Calendar Card */}
      <section className="lg:col-span-8 bg-white border border-[#EAE6E1] rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#1E1B18]">
              {formatDateFr(viewMonth, 'monthYear')}
            </h1>
            <p className="text-xs text-[#6B6560] mt-0.5">
              Sélectionne un jour pour consulter ou enregistrer tes règles.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToday}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EAE6E1] text-xs font-medium text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors whitespace-nowrap"
            >
              Aujourd&apos;hui
            </button>
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Mois précédent"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE6E1] flex items-center justify-center text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Mois suivant"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE6E1] flex items-center justify-center text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1.5 mb-2">
          {WEEKDAYS_FR.map((wd) => (
            <div
              key={wd}
              className="text-center text-xs font-semibold text-[#6B6560] py-2"
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Day Grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={`blank-${idx}`} className="h-12 sm:h-14" />;
            }

            const key = toDateKey(day);
            const isToday = diffDays(day, today) === 0;
            const isSelected = key === selectedKey;
            const period = isPeriodDay(day, data.records, data.periodDuration);
            const predicted = isPredictedPeriodDay(
              day,
              nextPeriod,
              data.periodDuration,
            );
            const fertile = isFertileDay(day, ovulationDate);
            const ovu = isOvulationDay(day, ovulationDate);
            const hasExactRecord = Boolean(findRecordForDay(day, data.records));

            let cellStyle =
              'bg-[#FAF9F7] border-[#EAE6E1] text-[#1E1B18] hover:border-[#D6CFC7]';
            if (period) {
              cellStyle =
                'bg-[#C83E53] border-[#C83E53] text-white hover:bg-[#B23246]';
            } else if (predicted) {
              cellStyle =
                'bg-[#FDF0F2] border-dashed border-[#C83E53]/65 text-[#8F2436] hover:bg-[#FCE2E6]';
            } else if (fertile) {
              cellStyle =
                'bg-[#F5EEF8] border-[#D7BCE6] text-[#532F69] hover:bg-[#ECE0F2]';
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                aria-label={`${formatDateFr(day, 'weekday')}${period ? ', règles enregistrées' : predicted ? ', règles prévues' : ovu ? ', ovulation estimée' : fertile ? ', fenêtre fertile' : ''}`}
                className={`relative h-12 sm:h-14 min-h-[44px] rounded-2xl border flex flex-col items-center justify-center transition-all tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E53] ${cellStyle} ${
                  isSelected
                    ? 'ring-2 ring-[#1E1B18] ring-offset-2 ring-offset-white'
                    : ''
                }`}
              >
                <span
                  className={`text-sm font-semibold ${
                    isToday && !period ? 'underline decoration-2 underline-offset-4' : ''
                  }`}
                >
                  {day.getDate()}
                </span>

                {/* Semantic non-color-only indicators */}
                <span className="h-3 flex items-center justify-center gap-0.5 mt-0.5">
                  {hasExactRecord && (
                    <Droplets
                      className={`w-2.5 h-2.5 ${period ? 'text-white' : 'text-[#C83E53]'}`}
                      aria-hidden="true"
                    />
                  )}
                  {ovu && (
                    <Flower2
                      className={`w-2.5 h-2.5 ${period ? 'text-white' : 'text-[#6E4487]'}`}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Accessible Legend */}
        <div className="mt-6 pt-5 border-t border-[#EAE6E1] flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-[#6B6560]">
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-[#C83E53] inline-flex items-center justify-center">
              <Droplets className="w-2.5 h-2.5 text-white" />
            </span>
            Règles enregistrées
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-[#FDF0F2] border border-dashed border-[#C83E53]" />
            Règles prévues
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded-md bg-[#F5EEF8] border border-[#D7BCE6]" />
            Fenêtre fertile
          </span>
          <span className="inline-flex items-center gap-2">
            <Flower2 className="w-4 h-4 text-[#6E4487]" />
            Ovulation estimée
          </span>
        </div>
      </section>

      {/* Side Day Inspector Panel */}
      <aside className="lg:col-span-4 bg-white border border-[#EAE6E1] rounded-3xl p-6 space-y-5">
        <div>
          <p className="text-xs font-medium text-[#6B6560]">Jour sélectionné</p>
          <h2 className="font-display text-xl font-semibold text-[#1E1B18] mt-1">
            {formatDateFr(selectedDate, 'weekday')}
          </h2>
        </div>

        {/* Status summary */}
        <div className="py-4 border-y border-[#EAE6E1] space-y-2 text-sm">
          {selectedIsPeriod ? (
            <p className="flex items-center gap-2 font-medium text-[#8F2436]">
              <Droplets className="w-4 h-4 text-[#C83E53] shrink-0" />
              <span>Jour de règles (enregistré)</span>
            </p>
          ) : selectedIsPredicted ? (
            <p className="flex items-center gap-2 font-medium text-[#8F2436]">
              <Droplets className="w-4 h-4 text-[#C83E53] shrink-0" />
              <span>Règles prévues à cette date</span>
            </p>
          ) : selectedIsOvu ? (
            <p className="flex items-center gap-2 font-medium text-[#532F69]">
              <Flower2 className="w-4 h-4 text-[#6E4487] shrink-0" />
              <span>Jour d&apos;ovulation estimé</span>
            </p>
          ) : selectedIsFertile ? (
            <p className="flex items-center gap-2 font-medium text-[#532F69]">
              <Flower2 className="w-4 h-4 text-[#6E4487] shrink-0" />
              <span>Fenêtre fertile estimée</span>
            </p>
          ) : (
            <p className="text-[#6B6560]">Aucun événement prévu ce jour-là.</p>
          )}

          {selectedRecord && (
            <div className="pt-2 space-y-1.5 text-sm text-[#1E1B18]">
              <p>
                <span className="text-[#6B6560]">Flux :</span>{' '}
                <span className="font-medium">
                  {FLOW_LABELS[selectedRecord.flow]}
                </span>
              </p>
              {selectedRecord.mood && (
                <p>
                  <span className="text-[#6B6560]">Humeur :</span>{' '}
                  <span className="font-medium">{selectedRecord.mood}</span>
                </p>
              )}
              {selectedRecord.symptoms.length > 0 && (
                <p>
                  <span className="text-[#6B6560]">Symptômes :</span>{' '}
                  <span className="font-medium">
                    {selectedRecord.symptoms.join(', ')}
                  </span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onOpenRecordModal(selectedKey)}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#C83E53] hover:bg-[#B23246] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {selectedRecord ? (
              <>
                <Edit3 className="w-4 h-4" />
                <span>Modifier cet enregistrement</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Marquer le début des règles</span>
              </>
            )}
          </button>

          {selectedRecord && (
            <button
              type="button"
              onClick={() => onDeleteRecord(selectedKey)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#C83E53] hover:bg-[#FDF0F2] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>Supprimer l&apos;enregistrement</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
