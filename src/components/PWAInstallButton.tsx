import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  /** When true, always renders an install/guide button unless already installed in standalone mode. */
  showGuideFallback?: boolean;
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  showGuideFallback = false,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (!isInstallable && !isIOS && !showGuideFallback) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'full'
            ? 'w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1E1B18] hover:bg-[#342F2A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap'
            : 'min-h-[44px] px-4 py-2 rounded-xl border border-[#EAE6E1] bg-white hover:bg-[#FAF9F7] text-[#1E1B18] text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0'
        }
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" />
        )}
        <span>
          {isInstallable
            ? "Installer sur l'écran d'accueil"
            : isIOS
              ? "Installer sur iPhone / iPad"
              : "Ajouter sur l'écran du téléphone"}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#1E1B18]/45 backdrop-blur-xs p-0 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-3xl border border-[#EAE6E1] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6B6560]">
                  Application mobile
                </p>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-xl font-semibold text-[#1E1B18] mt-0.5"
                >
                  Installer Flow Tracker sur téléphone
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-[#6B6560] hover:bg-[#FAF9F7] hover:text-[#1E1B18]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#1E1B18]">
              <div className="p-4 rounded-2xl bg-[#FAF9F7] border border-[#EAE6E1] space-y-1.5">
                <p className="font-semibold flex items-center gap-2">
                  <Share className="w-4 h-4 text-[#C83E53]" />
                  <span>Sur iPhone / iPad (Safari)</span>
                </p>
                <p className="text-[#6B6560] leading-relaxed">
                  1. Ouvre cette page dans <strong>Safari</strong>.<br />
                  2. Touche le bouton <strong>Partager</strong> (en bas ou en haut de l&apos;écran).<br />
                  3. Sélectionne <strong>Sur l&apos;écran d&apos;accueil</strong> puis valide.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F7] border border-[#EAE6E1] space-y-1.5">
                <p className="font-semibold flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#C83E53]" />
                  <span>Sur Android (Chrome / Edge)</span>
                </p>
                <p className="text-[#6B6560] leading-relaxed">
                  1. Touche le menu <strong>⋮</strong> en haut à droite du navigateur.<br />
                  2. Choisis <strong>Ajouter à l&apos;écran d&apos;accueil</strong> ou <strong>Installer l&apos;application</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#1E1B18] hover:bg-[#342F2A] text-white text-sm font-semibold transition-colors"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
