import React, { useEffect, useState } from 'react';
import { Delete, Lock, ShieldCheck } from 'lucide-react';
import { pinService } from '../services/pinService';

type PinStage = 'create' | 'confirm' | 'unlock';

interface PinScreenProps {
  setupMode?: boolean;
  allowSkip?: boolean;
  onUnlocked: () => void;
  onCancel?: () => void;
  onSkip?: () => void;
}

export const PinScreen: React.FC<PinScreenProps> = ({
  setupMode = false,
  allowSkip = false,
  onUnlocked,
  onCancel,
  onSkip,
}) => {
  const [stage, setStage] = useState<PinStage>(() => {
    if (setupMode) return 'create';
    return pinService.hasPin() ? 'unlock' : 'create';
  });
  const [input, setInput] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);

  const triggerShake = () => {
    setShaking(true);
    window.setTimeout(() => setShaking(false), 420);
  };

  const title =
    stage === 'unlock'
      ? 'Entre ton code PIN'
      : stage === 'confirm'
        ? 'Confirme le code'
        : 'Choisis un code à 4 chiffres';

  const subtitle =
    stage === 'unlock'
      ? 'Tes données restent chiffrées localement sur cet appareil.'
      : stage === 'confirm'
        ? 'Saisis à nouveau ton code pour valider la protection.'
        : 'Protège ton suivi avec un code personnel haché en SHA-256.';

  const submitPin = async (pin: string) => {
    if (stage === 'create') {
      setFirstPin(pin);
      setInput('');
      setStage('confirm');
      return;
    }

    if (stage === 'confirm') {
      if (pin === firstPin) {
        await pinService.setPin(pin);
        onUnlocked();
      } else {
        triggerShake();
        setError('Les codes ne correspondent pas');
        setFirstPin('');
        setInput('');
        setStage('create');
      }
      return;
    }

    const ok = await pinService.verifyPin(pin);
    if (ok) {
      onUnlocked();
    } else {
      triggerShake();
      setError('Code incorrect');
      setInput('');
    }
  };

  const handleKey = (key: string) => {
    if (key === 'del') {
      setInput((prev) => prev.slice(0, -1));
      setError('');
      return;
    }
    if (!/^\d$/.test(key) || input.length >= 4) return;
    const next = input + key;
    setInput(next);
    setError('');
    if (next.length === 4) {
      window.setTimeout(() => {
        void submitPin(next);
      }, 120);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('del');
      } else if (e.key === 'Escape' && onCancel) {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm bg-white border border-[#EAE6E1] rounded-3xl px-7 py-9 shadow-[0_12px_40px_-20px_rgba(30,27,24,0.12)]">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF0F2] text-[#C83E53] flex items-center justify-center mb-5">
            {stage === 'unlock' ? <Lock className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <p className="text-xs font-medium tracking-wide text-[#6B6560] mb-1">
            Flow Tracker
          </p>
          <h1 className="font-display text-2xl font-semibold text-[#1E1B18] tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[#6B6560] leading-relaxed max-w-[26ch]">
            {subtitle}
          </p>

          <div
            className={`mt-7 flex items-center justify-center gap-4 ${shaking ? 'animate-pin-shake' : ''}`}
            aria-label="Saisie du code PIN à 4 chiffres"
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < input.length;
              return (
                <span
                  key={idx}
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                    filled
                      ? 'bg-[#C83E53] border-[#C83E53] scale-110'
                      : 'bg-transparent border-[#D6CFC7]'
                  }`}
                />
              );
            })}
          </div>

          <div className="h-6 mt-3 flex items-center justify-center">
            {error ? (
              <p className="text-xs font-medium text-[#C83E53]" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {keys.map((k, index) => {
            if (!k) {
              return <div key={`empty-${index}`} className="h-14" />;
            }
            if (k === 'del') {
              return (
                <button
                  key="del"
                  type="button"
                  onClick={() => handleKey('del')}
                  aria-label="Effacer le dernier chiffre"
                  className="h-14 min-h-[48px] rounded-2xl flex items-center justify-center text-[#6B6560] hover:bg-[#FAF9F7] hover:text-[#1E1B18] active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E53]"
                >
                  <Delete className="w-5 h-5" />
                </button>
              );
            }
            return (
              <button
                key={k}
                type="button"
                onClick={() => handleKey(k)}
                className="h-14 min-h-[48px] rounded-2xl text-xl font-semibold tabular-nums text-[#1E1B18] bg-[#FAF9F7] hover:bg-[#F3EFEA] active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E53]"
              >
                {k}
              </button>
            );
          })}
        </div>

        {(onCancel || (allowSkip && stage !== 'unlock')) && (
          <div className="mt-6 pt-4 border-t border-[#EAE6E1] flex items-center justify-center gap-4">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#6B6560] hover:text-[#1E1B18] transition-colors whitespace-nowrap"
              >
                Annuler
              </button>
            )}
            {allowSkip && stage !== 'unlock' && onSkip && (
              <button
                type="button"
                onClick={() => {
                  pinService.markOnboardingSkipped();
                  onSkip();
                }}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#6B6560] hover:text-[#1E1B18] transition-colors whitespace-nowrap"
              >
                Continuer sans code PIN
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
