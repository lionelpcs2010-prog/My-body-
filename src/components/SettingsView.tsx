import React, { useRef, useState } from 'react';
import {
  Bell,
  Download,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { pinService } from '../services/pinService';
import { storageService } from '../services/storageService';
import { CycleData } from '../types/cycle';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  data: CycleData;
  hasPin: boolean;
  onUpdateSettings: (partial: Partial<CycleData>) => void;
  onReplaceAllData: (nextData: CycleData) => void;
  onSetupPin: () => void;
  onRemovePin: () => void;
  onLockNow: () => void;
  onToast: (message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  data,
  hasPin,
  onUpdateSettings,
  onReplaceAllData,
  onSetupPin,
  onRemovePin,
  onLockNow,
  onToast,
}) => {
  const [permState, setPermState] = useState(() =>
    notificationService.getPermission(),
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleToggleNotifications = async () => {
    if (!notificationService.isSupported()) {
      onToast('Les notifications ne sont pas prises en charge par ce navigateur.');
      return;
    }

    if (!data.notificationsEnabled) {
      const granted = await notificationService.requestPermission();
      setPermState(notificationService.getPermission());
      if (granted) {
        onUpdateSettings({ notificationsEnabled: true });
        onToast('Rappels navigateur activés.');
      } else {
        onToast('Permission de notification refusée dans le navigateur.');
      }
    } else {
      onUpdateSettings({ notificationsEnabled: false });
      notificationService.clearAll();
      onToast('Rappels désactivés.');
    }
  };

  const handleTestNotification = async () => {
    const granted = await notificationService.requestPermission();
    setPermState(notificationService.getPermission());
    if (!granted) {
      onToast('Autorise les notifications dans ton navigateur pour tester.');
      return;
    }
    const ok = notificationService.showNow(
      'Flow Tracker',
      'Exemple de rappel : tes prochaines règles approchent.',
    );
    if (ok) {
      onToast('Notification de test envoyée.');
    } else {
      onToast('Impossible d’afficher la notification.');
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flow-tracker-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Sauvegarde exportée localement.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = storageService.parseBackupJson(text);
      if (!parsed) {
        onToast('Fichier JSON invalide.');
        return;
      }
      onReplaceAllData(parsed);
      onToast(`${parsed.records.length} entrée(s) importée(s).`);
    } catch {
      onToast('Erreur lors de la lecture du fichier.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#1E1B18]">
          Paramètres
        </h1>
        <p className="text-sm text-[#6B6560] mt-1">
          Personnalise ton cycle, la sécurité par code PIN et les rappels locaux.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cycle Settings */}
        <section className="bg-white border border-[#EAE6E1] rounded-3xl p-6 space-y-6">
          <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
            Paramètres du cycle
          </h2>

          {/* Cycle length */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#1E1B18]">
                Durée moyenne du cycle
              </p>
              <p className="text-xs text-[#6B6560] mt-0.5">
                Standard entre 21 et 35 jours
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    cycleLength: Math.max(20, data.cycleLength - 1),
                  })
                }
                aria-label="Diminuer la durée du cycle"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE6E1] flex items-center justify-center text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-14 text-center text-base font-semibold tabular-nums text-[#1E1B18]">
                {data.cycleLength} j
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    cycleLength: Math.min(45, data.cycleLength + 1),
                  })
                }
                aria-label="Augmenter la durée du cycle"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE6E1] flex items-center justify-center text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Period duration */}
          <div className="pt-5 border-t border-[#EAE6E1] flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#1E1B18]">
                Durée moyenne des règles
              </p>
              <p className="text-xs text-[#6B6560] mt-0.5">
                Nombre de jours affichés sur le calendrier
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    periodDuration: Math.max(1, data.periodDuration - 1),
                  })
                }
                aria-label="Diminuer la durée des règles"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE6E1] flex items-center justify-center text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-14 text-center text-base font-semibold tabular-nums text-[#1E1B18]">
                {data.periodDuration} j
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    periodDuration: Math.min(12, data.periodDuration + 1),
                  })
                }
                aria-label="Augmenter la durée des règles"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EAE6E1] flex items-center justify-center text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* PIN Security */}
        <section className="bg-white border border-[#EAE6E1] rounded-3xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
                Sécurité & Code PIN
              </h2>
              <p className="text-xs text-[#6B6560] mt-1 leading-relaxed">
                Le code est haché en SHA-256 avec sel unique. Verrouillage automatique après 30 s en arrière-plan.
              </p>
            </div>
            <ShieldCheck
              className={`w-5 h-5 shrink-0 ${hasPin ? 'text-[#2E7D4F]' : 'text-[#8C847D]'}`}
              aria-hidden="true"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSetupPin}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1E1B18] hover:bg-[#342F2A] text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              {hasPin ? 'Changer le code PIN' : 'Activer un code PIN'}
            </button>

            {hasPin && (
              <>
                <button
                  type="button"
                  onClick={onLockNow}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#1E1B18] hover:bg-[#FAF9F7] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Lock className="w-4 h-4 text-[#6B6560]" />
                  <span>Verrouiller</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pinService.removePin();
                    onRemovePin();
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#C83E53] hover:bg-[#FDF0F2] transition-colors whitespace-nowrap"
                >
                  Supprimer le PIN
                </button>
              </>
            )}
          </div>
        </section>

        {/* Browser Notifications */}
        <section className="bg-white border border-[#EAE6E1] rounded-3xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
                Notifications navigateur
              </h2>
              <p className="text-xs text-[#6B6560] mt-1 leading-relaxed">
                Affiche un rappel dans ton navigateur avant la date prévue (nécessite que l&apos;onglet reste ouvert).
              </p>
            </div>
            <Bell className="w-5 h-5 text-[#6B6560] shrink-0" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-sm font-medium text-[#1E1B18]">
                Rappel avant les règles
              </p>
              <p className="text-xs text-[#6B6560] tabular-nums">
                {data.reminderDaysBefore} jour{data.reminderDaysBefore > 1 ? 's' : ''} avant · Statut :{' '}
                {permState === 'granted'
                  ? 'Autorisé'
                  : permState === 'denied'
                    ? 'Bloqué'
                    : permState === 'unsupported'
                      ? 'Non supporté'
                      : 'Non demandé'}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={data.notificationsEnabled}
              onClick={handleToggleNotifications}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                data.notificationsEnabled
                  ? 'bg-[#C83E53] text-white'
                  : 'bg-[#FAF9F7] border border-[#EAE6E1] text-[#1E1B18] hover:bg-[#F3EFEA]'
              }`}
            >
              {data.notificationsEnabled ? 'Activées' : 'Activer'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAE6E1]">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#6B6560]">Délai :</span>
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdateSettings({ reminderDaysBefore: d })}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                    data.reminderDaysBefore === d
                      ? 'bg-[#1E1B18] text-white'
                      : 'bg-[#FAF9F7] border border-[#EAE6E1] text-[#6B6560] hover:text-[#1E1B18]'
                  }`}
                >
                  J-{d}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleTestNotification}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#EAE6E1] text-xs font-medium text-[#1E1B18] hover:bg-[#FAF9F7] transition-colors whitespace-nowrap"
            >
              Tester une notification
            </button>
          </div>
        </section>

        {/* Local Data & Backup */}
        <section className="bg-white border border-[#EAE6E1] rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
              Données 100 % locales
            </h2>
            <p className="text-xs text-[#6B6560] mt-1 leading-relaxed">
              Aucune donnée n&apos;est envoyée en ligne. Exporte ou restaure une sauvegarde JSON à tout moment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#1E1B18] hover:bg-[#FAF9F7] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#6B6560]" />
              <span>Exporter JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAE6E1] text-sm font-medium text-[#1E1B18] hover:bg-[#FAF9F7] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-[#6B6560]" />
              <span>Importer JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          <div className="pt-3 border-t border-[#EAE6E1]">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#C83E53] hover:bg-[#FDF0F2] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                <span>Effacer toutes les données</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5 bg-[#FDF0F2] p-3 rounded-2xl">
                <span className="text-xs font-medium text-[#8F2436]">
                  Supprimer définitivement tout l&apos;historique ?
                </span>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white text-xs font-medium text-[#1E1B18]"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cleared = storageService.clearAll();
                      onReplaceAllData(cleared);
                      setConfirmReset(false);
                      onToast('Toutes les données locales ont été effacées.');
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#C83E53] text-xs font-semibold text-white"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Mobile Home Screen Installation */}
        <section className="md:col-span-2 bg-white border border-[#EAE6E1] rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#FDF0F2] text-[#C83E53] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E1B18]">
                Installer sur l&apos;écran du téléphone
              </h2>
              <p className="text-xs text-[#6B6560] mt-1 leading-relaxed max-w-xl">
                Ajoute Flow Tracker sur l&apos;écran d&apos;accueil iOS ou Android pour l&apos;ouvrir comme une application native, en plein écran et hors ligne.
              </p>
            </div>
          </div>

          <div className="sm:w-72 shrink-0">
            <PWAInstallButton showGuideFallback variant="full" />
          </div>
        </section>
      </div>
    </div>
  );
};
