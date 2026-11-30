import React, { useEffect, useState } from 'react';
import { Droplets, Trash2, X } from 'lucide-react';
import {
  FLOW_LABELS,
  FlowLevel,
  MOOD_OPTIONS,
  PeriodRecord,
  SYMPTOM_OPTIONS,
} from '../types/cycle';
import { formatDateFr, parseDateKey, toDateKey } from '../utils/cycleMath';

interface RecordSheetProps {
  isOpen: boolean;
  dateKey: string;
  existingRecord?: PeriodRecord;
  onClose: () => void;
  onSave: (record: PeriodRecord) => void;
  onDelete?: (dateKey: string) => void;
}

export const RecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  dateKey,
  existingRecord,
  onClose,
  onSave,
  onDelete,
}) => {
  const [flow, setFlow] = useState<FlowLevel>(2);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [mood, setMood] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (existingRecord) {
      setFlow(existingRecord.flow);
      setSymptoms(existingRecord.symptoms);
      setMood(existingRecord.mood);
    } else {
      setFlow(2);
      setSymptoms([]);
      setMood('');
    }
  }, [isOpen, dateKey, existingRecord]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const dateObj = parseDateKey(dateKey);
  const isToday = dateKey === toDateKey(new Date());

  const toggleSymptom = (item: string) => {
    setSymptoms((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      date: dateKey,
      flow,
      symptoms,
      mood,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#1E1B18]/45 backdrop-blur-xs p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-3xl border border-[#EAE6E1] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <span className="w-10 h-1.5 rounded-full bg-[#D6CFC7]" />
        </div>

        <div className="flex items-start justify-between gap-4 px-6 pt-4 md:pt-6 pb-4 border-b border-[#EAE6E1]">
          <div>
            <p className="text-xs font-medium text-[#6B6560]">
              {isToday ? "Aujourd'hui" : 'Début des règles'}
            </p>
            <h2
              id="record-sheet-title"
              className="font-display text-xl font-semibold text-[#1E1B18] mt-0.5"
            >
              {formatDateFr(dateObj, 'weekday')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-[#6B6560] hover:bg-[#FAF9F7] hover:text-[#1E1B18] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-6">
          {/* Flow intensity */}
          <div>
            <label className="block text-sm font-semibold text-[#1E1B18] mb-2.5">
              Intensité du flux
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {([1, 2, 3] as FlowLevel[]).map((level) => {
                const active = flow === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFlow(level)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-sm font-medium flex flex-col items-center justify-center gap-1 transition-all ${
                      active
                        ? 'bg-[#FDF0F2] border-[#C83E53] text-[#8F2436]'
                        : 'bg-[#FAF9F7] border-[#EAE6E1] text-[#6B6560] hover:border-[#D6CFC7] hover:text-[#1E1B18]'
                    }`}
                  >
                    <span className="flex items-center gap-0.5" aria-hidden="true">
                      {Array.from({ length: level }).map((_, idx) => (
                        <Droplets
                          key={idx}
                          className={`w-3.5 h-3.5 ${active ? 'text-[#C83E53]' : 'text-[#8C847D]'}`}
                        />
                      ))}
                    </span>
                    <span className="whitespace-nowrap">{FLOW_LABELS[level]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mood */}
          <div>
            <label className="block text-sm font-semibold text-[#1E1B18] mb-2.5">
              Humeur
            </label>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((item) => {
                const active = mood === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMood(active ? '' : item)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#1E1B18] border-[#1E1B18] text-white'
                        : 'bg-[#FAF9F7] border-[#EAE6E1] text-[#1E1B18] hover:border-[#D6CFC7]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Symptoms */}
          <div>
            <label className="block text-sm font-semibold text-[#1E1B18] mb-2.5">
              Symptômes observés
            </label>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_OPTIONS.map((item) => {
                const active = symptoms.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleSymptom(item)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#FDF0F2] border-[#C83E53] text-[#8F2436]'
                        : 'bg-[#FAF9F7] border-[#EAE6E1] text-[#1E1B18] hover:border-[#D6CFC7]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#EAE6E1]">
            {existingRecord && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(dateKey);
                  onClose();
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium text-[#C83E53] hover:bg-[#FDF0F2] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer ce jour</span>
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}

            <div className="flex items-center gap-2.5 sm:ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#6B6560] hover:text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors whitespace-nowrap"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-none min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C83E53] hover:bg-[#B23246] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {existingRecord ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
