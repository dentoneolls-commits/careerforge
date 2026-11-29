import { Check } from 'lucide-react';
import type { CountryCurrency, PlanTier } from '../types/career';
import { formatConvertedPrice, getExactKesAmount } from '../data/currencies';
import { CurrencySelector } from './CurrencySelector';

interface PricingSectionProps {
  currency: CountryCurrency;
  onCurrencyChange: (currency: CountryCurrency) => void;
  rates: Record<string, number>;
  rateSource: 'live' | 'fallback';
  isUnlocked: boolean;
  onOpenCheckout: (plan: PlanTier) => void;
}

export function PricingSection({
  currency,
  onCurrencyChange,
  rates,
  rateSource,
  isUnlocked,
  onOpenCheckout,
}: PricingSectionProps) {
  const singleLocal = formatConvertedPrice(15, currency, rates);
  const proLocal = formatConvertedPrice(29, currency, rates);
  const singleKes = new Intl.NumberFormat('en-US').format(getExactKesAmount(15, rates));
  const proKes = new Intl.NumberFormat('en-US').format(getExactKesAmount(29, rates));

  return (
    <section id="pricing" className="mt-16 pt-12 border-t border-slate-200 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Transparent Global Pricing
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1">
            Pay Once for One Role or Go Unlimited
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Automatic live conversion to your local currency · Pay via M-Pesa Pochi la Biashara or International Card.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
          <span className="text-xs text-slate-500">
            {rateSource === 'live' ? 'Live exchange rate' : 'Standard exchange rate'}
          </span>
          <CurrencySelector selected={currency} onSelect={onCurrencyChange} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Option A: Single Job Application Kit */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Single Job Application Kit
              </h3>
              <span className="text-xs font-medium text-slate-500">One-time payment</span>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[#0F172A]">
                {singleLocal}
              </span>
              {currency.currencyCode !== 'USD' && (
                <span className="font-mono-tabular text-xs text-slate-500">($15 USD)</span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-mono-tabular mt-1">
              M-Pesa Pochi equivalent: KSh {singleKes}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {[
                'Full 95%+ ATS-optimized Resume rewrite',
                'Tailored persuasive Cover Letter',
                'LinkedIn Headline & About Makeover',
                '10 Custom Interview Questions & STAR Answers',
                'Salary Negotiation Script & 30-60-90 Day Plan',
                'Instant PDF & Editable Word (.doc) exports',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onOpenCheckout('single')}
            className="mt-7 w-full py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-display text-sm font-semibold transition-colors cursor-pointer"
          >
            {isUnlocked ? 'Kit Unlocked' : `Get Single Kit (${singleLocal})`}
          </button>
        </div>

        {/* Option B: Unlimited Job Hunter Pro */}
        <div className="bg-[#0F172A] text-white border border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-bold">
                Unlimited Job Hunter Pro
              </h3>
              <span className="text-xs font-semibold text-emerald-400">Best Value</span>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-mono-tabular text-3xl sm:text-4xl font-bold">
                {proLocal}
              </span>
              <span className="text-sm text-slate-400">/month</span>
              {currency.currencyCode !== 'USD' && (
                <span className="font-mono-tabular text-xs text-slate-400">($29 USD)</span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono-tabular mt-1">
              M-Pesa Pochi equivalent: KSh {proKes}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
              {[
                'Everything in Single Job Application Kit',
                'Unlimited ATS scans across multiple job listings',
                'Unlimited tailored resumes, cover letters & LinkedIn kits',
                'Interactive AI Mock Interview Simulator (60s timer)',
                'Instant 1-10 Confidence & Clarity Scoring + Rewrites',
                'Priority PDF & Word (.doc) downloads anytime',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onOpenCheckout('pro')}
            className="mt-7 w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white font-display text-sm font-semibold transition-colors cursor-pointer"
          >
            {isUnlocked ? 'Pro Access Active' : `Start Unlimited Pro (${proLocal}/mo)`}
          </button>
        </div>
      </div>
    </section>
  );
}
