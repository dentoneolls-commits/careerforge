import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  DollarSign,
  Loader2,
  Mail,
  PhoneCall,
  TrendingUp,
} from 'lucide-react';
import type {
  CountryCurrency,
  SalaryNegotiationResult,
} from '../types/career';
import { CurrencySelector } from './CurrencySelector';

interface SalarySimulatorProps {
  defaultJobTitle: string;
  resumeText: string;
  currency: CountryCurrency;
  onCurrencyChange: (c: CountryCurrency) => void;
}

export function SalarySimulator({
  defaultJobTitle,
  resumeText,
  currency,
  onCurrencyChange,
}: SalarySimulatorProps) {
  const [roleTitle, setRoleTitle] = useState(defaultJobTitle || '');
  const [locationStatus, setLocationStatus] = useState('Remote (Global)');
  const [offeredAmount, setOfferedAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SalaryNegotiationResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (defaultJobTitle && !roleTitle) {
      setRoleTitle(defaultJobTitle);
    }
  }, [defaultJobTitle, roleTitle]);

  const formatMoney = (val: number) => {
    const formatted = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(Math.round(val));
    return `${currency.symbol}${currency.symbol.length > 2 ? ' ' : ''}${formatted}`;
  };

  const handleAnalyzeOffer = async (e: FormEvent) => {
    e.preventDefault();
    const num = Number(offeredAmount.replace(/[^0-9.]/g, ''));
    if (!roleTitle.trim() || !locationStatus.trim() || !num || num <= 0) {
      setError('Enter a job title, location/remote status, and a positive offer amount.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/salary/negotiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: roleTitle.trim(),
          locationStatus: locationStatus.trim(),
          offeredAmount: num,
          currencyCode: currency.currencyCode,
          currencySymbol: currency.symbol,
          resumeText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not simulate counter-offer.');
      }
      setResult(data as SalaryNegotiationResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze salary offer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Multi-Currency Offer &amp; Counter-Offer Simulator
          </p>
          <h3 className="font-display text-xl font-bold text-[#0F172A] mt-0.5">
            Benchmark Your Offer &amp; Generate Safe Counter-Offer Scripts
          </h3>
        </div>
        <CurrencySelector selected={currency} onSelect={onCurrencyChange} compact />
      </div>

      <form onSubmit={handleAnalyzeOffer} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
            Job Title
          </label>
          <input
            type="text"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="e.g. Senior Product Designer"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
            Location / Remote Status
          </label>
          <input
            type="text"
            value={locationStatus}
            onChange={(e) => setLocationStatus(e.target.value)}
            placeholder="e.g. Nairobi Hybrid or Remote US"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
            Offer Amount ({currency.currencyCode})
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-tabular text-xs font-semibold text-slate-500">
              {currency.symbol}
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={offeredAmount}
              onChange={(e) => setOfferedAmount(e.target.value)}
              placeholder={currency.currencyCode === 'KES' ? '180000' : '75000'}
              className="w-full font-mono-tabular pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="py-2.5 px-5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:bg-blue-400 text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer h-[42px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Benchmarking...</span>
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4" />
              <span>Simulate Counter-Offer</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      {result && (
        <div className="space-y-6 pt-2">
          {/* Market Benchmark Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-[11px] font-semibold text-slate-500">
                Offer Assessment
              </span>
              <p className="font-display text-base font-bold text-[#0F172A] mt-1">
                {result.offerAssessment}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <span className="text-[11px] font-semibold text-slate-500">
                Market Low – Median
              </span>
              <p className="font-mono-tabular text-base font-bold text-[#0F172A] mt-1">
                {formatMoney(result.estimatedRange.low)} – {formatMoney(result.estimatedRange.median)}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <span className="text-[11px] font-semibold text-slate-500">
                Market Top Band (90th)
              </span>
              <p className="font-mono-tabular text-base font-bold text-[#0F172A] mt-1">
                {formatMoney(result.estimatedRange.high)}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60">
              <span className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" />
                <span>Recommended Counter</span>
              </span>
              <p className="font-mono-tabular text-lg font-bold text-emerald-700 mt-1">
                {formatMoney(result.targetCounterAmount)}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {result.estimatedRange.rationale}
          </p>

          {/* Word-for-Word Email & Phone Scripts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span>Email Counter-Offer Script</span>
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'sal-email',
                      `Subject: ${result.emailCounterScript.subject}\n\n${result.emailCounterScript.body}`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {copiedId === 'sal-email' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === 'sal-email' ? 'Copied' : 'Copy Email'}</span>
                </button>
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Subject: {result.emailCounterScript.subject}
              </p>
              <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-white border border-slate-200 rounded-lg p-3.5">
                {result.emailCounterScript.body}
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                    <PhoneCall className="w-4 h-4 text-emerald-600" />
                    <span>Live Phone Counter Script</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleCopy('sal-phone', result.phoneCounterScript)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedId === 'sal-phone' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === 'sal-phone' ? 'Copied' : 'Copy Script'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-white border border-slate-200 rounded-lg p-3.5">
                  {result.phoneCounterScript}
                </p>
              </div>

              <div className="pt-2">
                <p className="text-xs font-bold text-[#0F172A] mb-1.5">
                  If Base Pay Is Capped, Negotiate These 3 Levers:
                </p>
                <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {result.nonSalaryLevers.map((lever, idx) => (
                    <li key={idx}>{lever}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
