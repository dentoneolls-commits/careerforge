import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import type { CountryCurrency, PlanTier } from '../types/career';
import { formatConvertedPrice, getExactKesAmount } from '../data/currencies';

interface CheckoutModalProps {
  isOpen: boolean;
  initialTab?: 'mpesa' | 'card';
  onClose: () => void;
  selectedPlan: PlanTier;
  onSelectPlan: (plan: PlanTier) => void;
  currency: CountryCurrency;
  rates: Record<string, number>;
  kitId?: string;
  onPaymentVerified: (unlockToken: string, fullKit: unknown, methodLabel: string) => void;
}

const POCHI_FULL_NUMBER = '0707312715';

export function CheckoutModal({
  isOpen,
  initialTab = 'mpesa',
  onClose,
  selectedPlan,
  onSelectPlan,
  currency,
  rates,
  kitId,
  onPaymentVerified,
}: CheckoutModalProps) {
  const [paymentTab, setPaymentTab] = useState<'mpesa' | 'card'>(initialTab);
  const [numberRevealed, setNumberRevealed] = useState(false);
  const [copiedPochi, setCopiedPochi] = useState(false);
  const [mpesaCode, setMpesaCode] = useState('');
  const [mpesaError, setMpesaError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Card form fields
  const [cardEmail, setCardEmail] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardError, setCardError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPaymentTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const usdPrice = selectedPlan === 'single' ? 15 : 29;
  const localPrice = formatConvertedPrice(usdPrice, currency, rates);
  const exactKesAmount = getExactKesAmount(usdPrice, rates);
  const formattedKes = new Intl.NumberFormat('en-US').format(exactKesAmount);

  const handleCopyPochi = async () => {
    try {
      await navigator.clipboard.writeText(POCHI_FULL_NUMBER);
      setCopiedPochi(true);
      setTimeout(() => setCopiedPochi(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleMpesaVerify = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = mpesaCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
      setMpesaError(
        'Enter a valid 10-character alphanumeric M-Pesa confirmation code (e.g. SBL8X92K1M).'
      );
      return;
    }

    setIsVerifying(true);
    setMpesaError(null);
    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: 'mpesa',
          transactionCode: cleaned,
          kitId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'M-Pesa verification failed.');
      }
      onPaymentVerified(data.unlockToken, data.kit, data.methodLabel);
      onClose();
    } catch (err) {
      setMpesaError(err instanceof Error ? err.message : 'Verification error.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCardSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, '');
    if (!cardEmail.includes('@') || !cardName.trim()) {
      setCardError('Please enter your email address and cardholder name.');
      return;
    }
    if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
      setCardError('Please enter valid card details to complete checkout.');
      return;
    }

    setIsVerifying(true);
    setCardError(null);
    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: 'card',
          email: cardEmail.trim(),
          cardLast4: digits.slice(-4),
          kitId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Card checkout failed.');
      }
      onPaymentVerified(data.unlockToken, data.kit, data.methodLabel);
      onClose();
    } catch (err) {
      setCardError(err instanceof Error ? err.message : 'Checkout error.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="checkout-modal-title" className="font-display text-lg font-bold">
              Unlock CareerForge AI
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Payment required to reveal full documents &amp; PDF/Word downloads
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout modal"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Plan Switcher */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSelectPlan('single')}
              className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                selectedPlan === 'single'
                  ? 'border-blue-600 bg-blue-50/70'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block text-xs font-semibold text-slate-500">
                Single Job Kit
              </span>
              <span className="font-mono-tabular text-base font-bold text-[#0F172A]">
                {formatConvertedPrice(15, currency, rates)}
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5">One-time</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectPlan('pro')}
              className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                selectedPlan === 'pro'
                  ? 'border-emerald-600 bg-emerald-50/70'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="block text-xs font-semibold text-emerald-700">
                Unlimited Pro + Mock AI
              </span>
              <span className="font-mono-tabular text-base font-bold text-[#0F172A]">
                {formatConvertedPrice(29, currency, rates)}
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5">Per month</span>
            </button>
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setPaymentTab('mpesa')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                paymentTab === 'mpesa'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              <span>M-Pesa (Pochi la Biashara)</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentTab('card')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                paymentTab === 'card'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 text-blue-600" />
              <span>Card / Paystack / Stripe</span>
            </button>
          </div>

          {/* TAB 1: M-PESA POCHI LA BIASHARA */}
          {paymentTab === 'mpesa' ? (
            <form onSubmit={handleMpesaVerify} className="space-y-4">
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-900">
                    Exact Amount to Send (KES)
                  </span>
                  <span className="font-mono-tabular text-lg font-bold text-emerald-700">
                    KSh {formattedKes}
                  </span>
                </div>

                <div className="bg-white border border-emerald-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] font-medium text-slate-500">
                      Pochi la Biashara Phone Number
                    </span>
                    <div className="font-mono-tabular text-base font-bold text-[#0F172A] tracking-wider mt-0.5">
                      <span>070</span>
                      <span
                        className={`inline-block mx-0.5 transition-all ${
                          numberRevealed ? '' : 'blur-[5px] select-none'
                        }`}
                      >
                        {numberRevealed ? '7 312' : 'X XXX'}
                      </span>
                      <span>715</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setNumberRevealed((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {numberRevealed ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Reveal Number</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyPochi}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      {copiedPochi ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Pochi Number</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold">Instructions:</span> Go to M-Pesa &rarr; Lipa na M-Pesa &rarr; Pochi la Biashara &rarr; Enter Phone Number &rarr; Enter KES Amount (<span className="font-mono-tabular font-semibold">KSh {formattedKes}</span>).
                </p>
              </div>

              <div>
                <label
                  htmlFor="mpesa-code-input"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Enter M-Pesa Transaction Code
                </label>
                <input
                  id="mpesa-code-input"
                  type="text"
                  value={mpesaCode}
                  onChange={(e) => {
                    setMpesaCode(e.target.value.toUpperCase());
                    setMpesaError(null);
                  }}
                  maxLength={10}
                  placeholder="e.g. SBL8X92K1M"
                  className="w-full font-mono-tabular uppercase tracking-wider px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-emerald-600"
                />
                {mpesaError && (
                  <p className="mt-1.5 text-xs text-red-700">{mpesaError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-emerald-600 disabled:bg-emerald-400 text-white font-display text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Transaction...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify &amp; Unlock Full Kit</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* TAB 2: CARD / INTERNATIONAL (PAYSTACK / STRIPE) */
            <form onSubmit={handleCardSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-medium text-slate-600">
                  Total Due ({currency.currencyCode})
                </span>
                <span className="font-mono-tabular text-base font-bold text-[#0F172A]">
                  {localPrice}
                  {selectedPlan === 'pro' ? '/mo' : ''}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Receipt To
                  </label>
                  <input
                    type="email"
                    value={cardEmail}
                    onChange={(e) => setCardEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  className="w-full font-mono-tabular px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/28"
                    className="w-full font-mono-tabular px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    CVC
                  </label>
                  <input
                    type="text"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="123"
                    maxLength={4}
                    className="w-full font-mono-tabular px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {cardError && <p className="text-xs text-red-700">{cardError}</p>}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:bg-blue-400 text-white font-display text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{isVerifying ? 'Processing Payment...' : `Pay ${localPrice} & Unlock Now`}</span>
              </button>
            </form>
          )}

          {/* Security Footer (No public Demo Unlock) */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-bit encrypted · Instant unlock upon verified payment</span>
          </div>
        </div>
      </div>
    </div>
  );
}
