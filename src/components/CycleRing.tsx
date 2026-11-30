import React from 'react';

interface CycleRingProps {
  cycleDay: number;
  cycleLength: number;
  periodDuration: number;
  hasData: boolean;
  phaseLabel: string | null;
}

export const CycleRing: React.FC<CycleRingProps> = ({
  cycleDay,
  cycleLength,
  periodDuration,
  hasData,
  phaseLabel,
}) => {
  const size = 240;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const normalizedDay = hasData && cycleDay > 0 ? ((cycleDay - 1) % cycleLength) + 1 : 0;
  const periodRatio = Math.min(periodDuration / cycleLength, 0.45);
  const ovuDay = Math.max(periodDuration + 2, cycleLength - 14);
  const fertileStartRatio = Math.max(0, (ovuDay - 4) / cycleLength);
  const fertileSpanRatio = Math.min(5 / cycleLength, 0.28);

  const dayAngle = normalizedDay > 0 ? ((normalizedDay - 0.5) / cycleLength) * 2 * Math.PI - Math.PI / 2 : -Math.PI / 2;
  const markerX = size / 2 + radius * Math.cos(dayAngle);
  const markerY = size / 2 + radius * Math.sin(dayAngle);

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        role="img"
        aria-label={
          hasData && cycleDay > 0
            ? `Jour ${cycleDay} du cycle sur ${cycleLength} jours`
            : 'Aucune donnée de cycle enregistrée'
        }
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EFECE7"
          strokeWidth={strokeWidth}
        />

        {hasData && (
          <>
            {/* Period arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#C83E53"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${circumference * periodRatio} ${circumference}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              opacity={0.9}
            />

            {/* Fertile window arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#6E4487"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${circumference * fertileSpanRatio} ${circumference}`}
              strokeDashoffset={-circumference * fertileStartRatio}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              opacity={0.78}
            />

            {/* Today indicator dot */}
            {normalizedDay > 0 && (
              <g>
                <circle
                  cx={markerX}
                  cy={markerY}
                  r={10}
                  fill="#1E1B18"
                  stroke="#FFFFFF"
                  strokeWidth={3}
                />
              </g>
            )}
          </>
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        {hasData && cycleDay > 0 ? (
          <>
            <span className="text-xs font-medium text-[#6B6560]">
              Cycle en cours
            </span>
            <span className="font-display text-4xl font-semibold text-[#1E1B18] tabular-nums tracking-tight mt-0.5">
              Jour {cycleDay}
            </span>
            <span className="mt-1.5 text-xs font-medium text-[#6B6560] max-w-[16ch] leading-snug">
              {phaseLabel ?? `Sur ${cycleLength} jours`}
            </span>
          </>
        ) : (
          <>
            <span className="font-display text-2xl font-semibold text-[#1E1B18]">
              Bienvenue
            </span>
            <span className="mt-1.5 text-xs text-[#6B6560] max-w-[18ch] leading-relaxed">
              Enregistre ton premier jour de règles pour démarrer les prédictions.
            </span>
          </>
        )}
      </div>
    </div>
  );
};
