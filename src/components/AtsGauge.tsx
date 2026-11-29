import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface AtsGaugeProps {
  score: number;
  riskLevel: string;
}

export function AtsGauge({ score, riskLevel }: AtsGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const isLow = clamped < 60;
  const isModerate = clamped >= 60 && clamped < 80;

  const strokeColor = isLow ? '#DC2626' : isModerate ? '#D97706' : '#10B981';
  const badgeClasses = isLow
    ? 'bg-red-50 text-red-700 border-red-200'
    : isModerate
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-200 rounded-xl">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="12"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono-tabular text-3xl font-bold text-[#0F172A]">
            {clamped}
            <span className="text-base font-medium text-slate-400">/100</span>
          </span>
          <span className="text-[11px] font-medium text-slate-500 mt-0.5">ATS Match</span>
        </div>
      </div>

      <div
        className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${badgeClasses}`}
      >
        {isLow ? (
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        ) : isModerate ? (
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{riskLevel}</span>
      </div>
    </div>
  );
}
