import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Clock, Home, Plus, Settings } from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PinScreen } from './components/PinScreen';
import { RecordSheet } from './components/RecordSheet';
import { SettingsView } from './components/SettingsView';
import { notificationService } from './services/notificationService';
import { pinService } from './services/pinService';
import { storageService } from './services/storageService';
import { AppTab, CycleData, PeriodRecord } from './types/cycle';
import {
  addDays,
  findRecordForDay,
  getNextPeriod,
  getToday,
  parseDateKey,
  toDateKey,
} from './utils/cycleMath';

const AUTO_LOCK_MS = 30_000;

export default function App() {
  const [data, setData] = useState<CycleData>(() => storageService.load());
  const [hasPin, setHasPin] = useState<boolean>(() => pinService.hasPin());
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    if (pinService.hasPin()) return true;
    return !pinService.isOnboardingSkipped();
  });
  const [pinSetupMode, setPinSetupMode] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [recordModalDateKey, setRecordModalDateKey] = useState<string | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hiddenAtRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // Persist data on every change
  useEffect(() => {
    storageService.save(data);
  }, [data]);

  // Schedule browser notification reminder when enabled
  useEffect(() => {
    if (!data.notificationsEnabled) {
      notificationService.clearAll();
      return;
    }
    const nextPeriod = getNextPeriod(data.records, data.cycleLength, getToday());
    if (!nextPeriod) return;
    const reminderDate = addDays(nextPeriod, -data.reminderDaysBefore);
    reminderDate.setHours(9, 0, 0, 0);
    if (reminderDate.getTime() > Date.now()) {
      notificationService.scheduleReminder(
        'next-period',
        reminderDate,
        'Flow Tracker — Rappel de cycle',
        data.reminderDaysBefore === 0
          ? "Tes prochaines règles sont prévues aujourd'hui."
          : `Tes prochaines règles sont prévues dans ${data.reminderDaysBefore} jour${data.reminderDaysBefore > 1 ? 's' : ''}.`,
      );
    }
  }, [data]);

  // Auto-lock after 30s in background
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current !== null) {
        const elapsed = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        if (elapsed >= AUTO_LOCK_MS && pinService.hasPin()) {
          setPinSetupMode(false);
          setIsLocked(true);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const handleSaveRecord = (record: PeriodRecord) => {
    setData((prev) => {
      const filtered = prev.records.filter((r) => r.date !== record.date);
      const nextRecords = [...filtered, record].sort((a, b) =>
        a.date.localeCompare(b.date),
      );
      return { ...prev, records: nextRecords };
    });
    showToast('Enregistrement sauvegardé localement.');
  };

  const handleDeleteRecord = (dateKey: string) => {
    setData((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.date !== dateKey),
    }));
    showToast('Enregistrement supprimé.');
  };

  const handleUpdateSettings = (partial: Partial<CycleData>) => {
    setData((prev) => ({ ...prev, ...partial }));
  };

  const handleReplaceAllData = (nextData: CycleData) => {
    setData(nextData);
  };

  const openTodayModal = () => {
    setRecordModalDateKey(toDateKey(getToday()));
  };

  if (isLocked || pinSetupMode) {
    return (
      <PinScreen
        setupMode={pinSetupMode}
        allowSkip={!hasPin && !pinSetupMode}
        onUnlocked={() => {
          setHasPin(pinService.hasPin());
          setIsLocked(false);
          setPinSetupMode(false);
        }}
        onCancel={
          pinSetupMode
            ? () => {
                setPinSetupMode(false);
              }
            : undefined
        }
        onSkip={() => {
          setHasPin(false);
          setIsLocked(false);
        }}
      />
    );
  }

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Accueil', icon: <Home className="w-5 h-5" /> },
    {
      id: 'calendar',
      label: 'Calendrier',
      icon: <CalendarDays className="w-5 h-5" />,
    },
    {
      id: 'history',
      label: 'Historique',
      icon: <Clock className="w-5 h-5" />,
    },
    {
      id: 'settings',
      label: 'Paramètres',
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  const modalExistingRecord = recordModalDateKey
    ? findRecordForDay(parseDateKey(recordModalDateKey), data.records)
    : undefined;

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1E1B18] flex flex-col pb-20 md:pb-0">
      {/* Top Navigation Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-[#FAF9F7]/90 backdrop-blur-md border-b border-[#EAE6E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0 text-left"
          >
            Flow Tracker
          </button>

          {/* Zone 2: Concise single-line nav links (desktop) */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Navigation principale"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#C83E53] text-[#1E1B18] font-semibold'
                      : 'border-transparent text-[#6B6560] hover:text-[#1E1B18]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={openTodayModal}
              className="min-h-[40px] md:min-h-[44px] px-4 py-2 rounded-xl bg-[#C83E53] hover:bg-[#B23246] text-white text-xs md:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Marquer aujourd&apos;hui</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-10">
        {activeTab === 'home' && (
          <HomeView
            data={data}
            onLogToday={openTodayModal}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarView
            data={data}
            onOpenRecordModal={(dateKey) => setRecordModalDateKey(dateKey)}
            onDeleteRecord={handleDeleteRecord}
          />
        )}
        {activeTab === 'history' && (
          <HistoryView
            data={data}
            onEditRecord={(dateKey) => setRecordModalDateKey(dateKey)}
            onDeleteRecord={handleDeleteRecord}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            data={data}
            hasPin={hasPin}
            onUpdateSettings={handleUpdateSettings}
            onReplaceAllData={handleReplaceAllData}
            onSetupPin={() => setPinSetupMode(true)}
            onRemovePin={() => {
              setHasPin(false);
              showToast('Code PIN supprimé.');
            }}
            onLockNow={() => {
              if (pinService.hasPin()) {
                setPinSetupMode(false);
                setIsLocked(true);
              }
            }}
            onToast={showToast}
          />
        )}
      </main>

      {/* Quiet Footer (desktop) */}
      <footer className="hidden md:block border-t border-[#EAE6E1] py-5">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-[#6B6560]">
          <span>Flow Tracker · Suivi menstruel personnel</span>
          <span>Données conservées localement sur cet appareil</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE6E1]"
        aria-label="Navigation mobile"
      >
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#C83E53]' : 'text-[#6B6560]'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Record / Edit Day Modal */}
      <RecordSheet
        isOpen={recordModalDateKey !== null}
        dateKey={recordModalDateKey ?? toDateKey(getToday())}
        existingRecord={modalExistingRecord}
        onClose={() => setRecordModalDateKey(null)}
        onSave={handleSaveRecord}
        onDelete={handleDeleteRecord}
      />

      {/* Offline status indicator */}
      <OfflineIndicator />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#1E1B18] text-white text-sm font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
