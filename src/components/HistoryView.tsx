import React from 'react';
import { CalendarDays, Droplets, Edit3, Trash2 } from 'lucide-react';
import { AppTab, CycleData, FLOW_LABELS } from '../types/cycle';
import {
  diffDays,
  formatDateFr,
  getAverageObservedCycle,
  parseDateKey,
} from '../utils/cycleMath';

interface HistoryViewProps {
  data: CycleData;
  onEditRecord: (dateKey: string) => void;
  onDeleteRecord: (dateKey: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  data,
  onEditRecord,
  onDeleteRecord,
  onNavigate,
}) => {
  const sortedAsc = [...data.records].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const sortedDesc = [...sortedAsc].reverse();
  const avgCycle = getAverageObservedCycle(data.records);

  const cycleSpanForDate = (dateKey: string): number | null => {
    const idx = sortedAsc.findIndex((r) => r.date === dateKey);
    if (idx <= 0) return null;
    const gap = diffDays(
      parseDateKey(sortedAsc[idx].date),
      parseDateKey(sortedAsc[idx - 1].date),
    );
    return gap > 0 ? gap : null;
  };

  return (
    <div className="space-y-6">
      {/* Header + Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#EAE6E1] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6B6560]">Cycles enregistrés</p>
          <p className="font-display text-3xl font-semibold text-[#1E1B18] tabular-nums mt-1">
            {data.records.length}
          </p>
        </div>
        <div className="bg-white border border-[#EAE6E1] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6B6560]">Moyenne observée</p>
          <p className="font-display text-3xl font-semibold text-[#1E1B18] tabular-nums mt-1">
            {avgCycle ? `${avgCycle} j` : '—'}
          </p>
        </div>
        <div className="bg-white border border-[#EAE6E1] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#6B6560]">Durée configurée</p>
          <p className="font-display text-3xl font-semibold text-[#1E1B18] tabular-nums mt-1">
            {data.cycleLength} j · {data.periodDuration} j
          </p>
        </div>
      </div>

      {/* Records List */}
      <section className="bg-white border border-[#EAE6E1] rounded-3xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#EAE6E1] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#1E1B18]">
              Historique des règles
            </h1>
            <p className="text-sm text-[#6B6560] mt-0.5">
              Consulte, modifie ou supprime tes entrées précédentes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#1E1B18] hover:bg-[#FAF9F7] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <CalendarDays className="w-4 h-4 text-[#6B6560]" />
            <span>Ajouter depuis le calendrier</span>
          </button>
        </div>

        {sortedDesc.length === 0 ? (
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF0F2] text-[#C83E53] flex items-center justify-center mx-auto mb-4">
              <Droplets className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
              Aucun historique pour l&apos;instant
            </h2>
            <p className="text-sm text-[#6B6560] mt-1.5">
              Enregistre une première date de règles pour voir ton historique et tes moyennes de cycle apparaître ici.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C83E53] hover:bg-[#B23246] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Ouvrir le calendrier
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#EAE6E1]">
            {sortedDesc.map((record) => {
              const dateObj = parseDateKey(record.date);
              const span = cycleSpanForDate(record.date);

              return (
                <li
                  key={record.date}
                  className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F7]/60 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#FDF0F2] text-[#C83E53] flex items-center justify-center shrink-0 mt-0.5">
                      <Droplets className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-[#1E1B18] tabular-nums">
                        {formatDateFr(dateObj, 'weekday')} {dateObj.getFullYear()}
                      </p>
                      <p className="mt-1 text-sm text-[#6B6560] tabular-nums">
                        Flux {FLOW_LABELS[record.flow].toLowerCase()}
                        {span ? ` · Cycle de ${span} jours` : ''}
                        {record.mood ? ` · Humeur : ${record.mood}` : ''}
                        {record.symptoms.length > 0
                          ? ` · ${record.symptoms.join(', ')}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditRecord(record.date)}
                      aria-label={`Modifier le ${formatDateFr(dateObj, 'long')}`}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#1E1B18] hover:bg-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Edit3 className="w-4 h-4 text-[#6B6560]" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(record.date)}
                      aria-label={`Supprimer le ${formatDateFr(dateObj, 'long')}`}
                      className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#C83E53] hover:bg-[#FDF0F2] inline-flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
