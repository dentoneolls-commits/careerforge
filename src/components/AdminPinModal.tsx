import { useState, type FormEvent } from 'react';
import { Loader2, Lock, X } from 'lucide-react';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  kitId?: string;
  onAdminUnlockSuccess: (unlockToken: string, fullKit: unknown, methodLabel: string) => void;
}

export function AdminPinModal({
  isOpen,
  onClose,
  kitId,
  onAdminUnlockSuccess,
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Enter the admin PIN.');
      return;
    }

    setIsVerifying(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim(), kitId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid PIN.');
      }
      setPin('');
      onAdminUnlockSuccess(data.unlockToken, data.kit, data.methodLabel || 'Admin');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
    >
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h2 id="admin-pin-title" className="font-display text-sm font-bold">
              Admin Verification
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin verification"
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Enter Secret Admin PIN
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError(null);
              }}
              placeholder="••••"
              className="w-full font-mono-tabular px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-blue-600"
            />
            {error && <p className="mt-1.5 text-xs text-red-700">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isVerifying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>Unlock Test Session</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
