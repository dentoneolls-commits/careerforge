import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';

interface InstallBannerProps {
  visible: boolean;
  onInstallClick: () => void;
  onDismiss: () => void;
}

export function InstallBanner({ visible, onInstallClick, onDismiss }: InstallBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Install CareerForge AI App"
      className="fixed bottom-16 md:bottom-5 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40"
    >
      <div className="bg-[#0F172A] text-white border border-slate-700 rounded-2xl px-4 py-3 shadow-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="CareerForge AI icon"
            className="w-9 h-9 rounded-lg shrink-0 border border-slate-700"
          />
          <div className="min-w-0">
            <p className="font-display text-xs sm:text-sm font-bold text-white truncate">
              Install App (No App Store Needed)
            </p>
            <p className="text-[11px] text-slate-300 truncate">
              Instant home-screen access &amp; offline saved resumes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onInstallClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss install banner"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface InstallGuideModalProps {
  isOpen: boolean;
  isIOS: boolean;
  onClose: () => void;
}

export function InstallGuideModal({ isOpen, isIOS, onClose }: InstallGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            <h2 id="install-guide-title" className="font-display text-base font-bold">
              {isIOS ? 'Install CareerForge on iPhone / iPad' : 'Install CareerForge AI App'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isIOS ? (
            <>
              <p className="text-xs text-slate-600 leading-relaxed">
                Add CareerForge AI to your iOS home screen for full-screen launch and offline access to your saved resumes:
              </p>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Share className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#0F172A]">
                      1. Tap the Share icon below
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Look for the square-with-arrow Share icon in Safari&apos;s bottom toolbar.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-[#10B981] text-white flex items-center justify-center shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#0F172A]">
                      2. Tap &ldquo;Add to Home Screen&rdquo;
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Scroll down the share sheet, tap &ldquo;Add to Home Screen&rdquo;, then tap &ldquo;Add&rdquo;.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-600 leading-relaxed">
                Install CareerForge AI directly from your browser in two seconds—no app store needed:
              </p>
              <div className="space-y-2.5 text-xs text-slate-700">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-[#0F172A] block mb-0.5">
                    1. Open Browser Install Menu
                  </span>
                  In Chrome, Edge, or Brave, click the Install icon in the right side of the address bar (or open the browser menu &rarr; &ldquo;Install CareerForge AI&rdquo;).
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-[#0F172A] block mb-0.5">
                    2. Confirm &ldquo;Install&rdquo;
                  </span>
                  Launches as a standalone app with instant offline access to your saved resumes and PDFs.
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

export function OfflineIndicator({ isOnline }: { isOnline: boolean }) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-18 right-4 z-40 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode · Saved Files &amp; Cached UI Active</span>
    </div>
  );
}
