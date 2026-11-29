import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import type {
  AtsScanResult,
  CandidateProfileMode,
  CountryCurrency,
  JobApplicationKit,
  JobTrackerStatus,
  PlanTier,
  SavedDocumentEntry,
} from './types/career';
import { DEFAULT_FALLBACK_RATES, WORLD_COUNTRIES } from './data/currencies';
import { ROLE_PROFILES, type RoleSeoProfile } from './data/roles';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { Navbar } from './components/Navbar';
import { AdminPinModal } from './components/AdminPinModal';
import { CheckoutModal } from './components/CheckoutModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SavedDocumentsDrawer } from './components/SavedDocumentsDrawer';
import {
  InstallBanner,
  InstallGuideModal,
  OfflineIndicator,
} from './components/PWAInstallUI';
import { HomePage } from './pages/HomePage';
import { RoleSeoPage } from './pages/RoleSeoPage';

const DEFAULT_CURRENCY = WORLD_COUNTRIES[0]; // USD
const SAVED_DOCS_STORAGE_KEY = 'cf_saved_kits_v1';

function loadSavedDocs(): SavedDocumentEntry[] {
  try {
    const raw = localStorage.getItem(SAVED_DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as SavedDocumentEntry[]).map((doc) => ({
      ...doc,
      isUnlocked: false,
      status: doc.status || 'Saved',
    }));
  } catch {
    return [];
  }
}

export default function App() {
  const [currency, setCurrency] = useState<CountryCurrency>(() => {
    try {
      const saved = localStorage.getItem('cf_currency_code');
      if (saved) {
        const match = WORLD_COUNTRIES.find((c) => c.currencyCode === saved);
        if (match) return match;
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_CURRENCY;
  });

  const [rates, setRates] = useState<Record<string, number>>(DEFAULT_FALLBACK_RATES);
  const [rateSource, setRateSource] = useState<'live' | 'fallback'>('fallback');

  // Scanner & Bundle State
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [profileMode, setProfileMode] = useState<CandidateProfileMode>('standard');

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<AtsScanResult | null>(null);

  const [isGeneratingKit, setIsGeneratingKit] = useState(false);
  const [kitError, setKitError] = useState<string | null>(null);
  const [kit, setKit] = useState<JobApplicationKit | null>(null);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);

  // Strict Default Locked State (tokens stay strictly in React memory, never localStorage)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);
  const [unlockBanner, setUnlockBanner] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutTab, setCheckoutTab] = useState<'mpesa' | 'card'>('mpesa');
  const [checkoutPlan, setCheckoutPlan] = useState<PlanTier>('single');
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  // PWA & Offline Saved Documents State
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('cf_install_banner_dismissed') === 'true';
    } catch {
      return false;
    }
  });
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [savedDocuments, setSavedDocuments] = useState<SavedDocumentEntry[]>(loadSavedDocs);

  const persistSavedDocs = useCallback((next: SavedDocumentEntry[]) => {
    setSavedDocuments(next);
    try {
      localStorage.setItem(SAVED_DOCS_STORAGE_KEY, JSON.stringify(next.slice(0, 20)));
    } catch {
      // Handle storage quota gracefully
    }
  }, []);

  const upsertSavedDocument = useCallback((entry: SavedDocumentEntry) => {
    setSavedDocuments((prev) => {
      const existing = prev.find((item) => item.id === entry.id);
      const merged: SavedDocumentEntry = existing
        ? { ...entry, status: existing.status || entry.status }
        : entry;
      const filtered = prev.filter((item) => item.id !== entry.id);
      const next = [merged, ...filtered].slice(0, 20);
      try {
        localStorage.setItem(SAVED_DOCS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota error
      }
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.removeItem('cf_unlocked');
    } catch {
      // Ignore
    }
    let active = true;
    fetch('/api/rates')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.rates) return;
        setRates({ ...DEFAULT_FALLBACK_RATES, ...data.rates });
        setRateSource(data.source === 'live' ? 'live' : 'fallback');
      })
      .catch(() => {
        // Keep built-in fallback rates seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCurrencyChange = (next: CountryCurrency) => {
    setCurrency(next);
    try {
      localStorage.setItem('cf_currency_code', next.currencyCode);
    } catch {
      // Ignore
    }
  };

  const handleLoadSampleWeakCv = () => {
    const defaultRole = ROLE_PROFILES[0];
    setResumeText(defaultRole.sampleWeakCv);
    if (!jobTitle.trim() && !jobDescription.trim()) {
      setJobTitle(defaultRole.sampleJobTitle);
      setJobDescription(defaultRole.sampleJobDescription);
    }
    setScanError(null);
  };

  const handlePrefillRole = useCallback((role: RoleSeoProfile) => {
    setJobTitle(role.sampleJobTitle);
    setJobDescription(role.sampleJobDescription);
    setResumeText(role.sampleWeakCv);
    if (role.slug === 'entry-level-graduate') {
      setProfileMode('fresh-grad');
    }
    setScanError(null);
    setTimeout(() => {
      document.getElementById('ats-scanner')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  }, []);

  const generateFullKit = useCallback(
    async (
      docId: string,
      cv: string,
      title: string,
      jd: string,
      scanned: AtsScanResult,
      unlockedState: boolean,
      token: string | null,
      mode: CandidateProfileMode
    ) => {
      setIsGeneratingKit(true);
      setKitError(null);
      try {
        const missingKeywords = scanned.missingKeywords?.map((m) => m.keyword) || [];
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (unlockedState && token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch('/api/generate-kit', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            resumeText: cv,
            jobTitle: title,
            jobDescription: jd,
            missingKeywords,
            profileMode: mode,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not generate your application kit.');
        }
        const generatedKit = data as JobApplicationKit;
        const verifiedFull = unlockedState && !generatedKit.isRedactedPreview;
        setKit(generatedKit);

        upsertSavedDocument({
          id: docId,
          kitId: generatedKit.kitId,
          savedAt: new Date().toISOString(),
          jobTitle: title.trim() || generatedKit.optimizedResume.headline || 'Target Role',
          candidateName: generatedKit.optimizedResume.candidateName || 'Candidate',
          atsScore: scanned.atsScore,
          projectedAtsScore: generatedKit.optimizedResume.projectedAtsScore || 96,
          isUnlocked: verifiedFull,
          status: 'Saved',
          resumeText: cv,
          jobDescription: jd,
          scanResult: scanned,
          kit: generatedKit,
        });
      } catch (err) {
        setKitError(err instanceof Error ? err.message : 'Failed to build application bundle.');
      } finally {
        setIsGeneratingKit(false);
      }
    },
    [upsertSavedDocument]
  );

  const handleScan = async () => {
    if (resumeText.trim().length < 40) {
      setScanError('Please paste your CV/Resume text (or click "Load Sample Weak CV") first.');
      return;
    }
    if (jobDescription.trim().length < 40) {
      setScanError('Please paste the Target Job Description to compare against your CV.');
      return;
    }

    setIsScanning(true);
    setScanError(null);
    setScanResult(null);
    setKit(null);
    setKitError(null);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          jobTitle,
          jobDescription,
          profileMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ATS scan failed. Please try again.');
      }
      const scanned = data as AtsScanResult;
      const newDocId = `doc_${Date.now()}`;
      setActiveDocId(newDocId);
      setScanResult(scanned);

      upsertSavedDocument({
        id: newDocId,
        savedAt: new Date().toISOString(),
        jobTitle: jobTitle.trim() || 'Target Role',
        candidateName: 'Candidate Resume',
        atsScore: scanned.atsScore,
        projectedAtsScore: 96,
        isUnlocked,
        status: 'Saved',
        resumeText,
        jobDescription,
        scanResult: scanned,
        kit: null,
      });

      void generateFullKit(
        newDocId,
        resumeText,
        jobTitle,
        jobDescription,
        scanned,
        isUnlocked,
        unlockToken,
        profileMode
      );
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unexpected scan error.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleRetryKit = () => {
    if (!scanResult) return;
    const docId = activeDocId || `doc_${Date.now()}`;
    setActiveDocId(docId);
    void generateFullKit(
      docId,
      resumeText,
      jobTitle,
      jobDescription,
      scanResult,
      isUnlocked,
      unlockToken,
      profileMode
    );
  };

  const handleOpenCheckout = (plan: PlanTier, tab: 'mpesa' | 'card' = 'mpesa') => {
    setCheckoutPlan(plan);
    setCheckoutTab(tab);
    setCheckoutOpen(true);
  };

  const handleUnlockVerified = useCallback(
    async (token: string, fullKit: unknown, methodLabel: string) => {
      setUnlockToken(token);
      setIsUnlocked(true);
      setUnlockBanner(
        `Full Access Unlocked via ${methodLabel} — Full Resume, Cover Letter, PDF & Word downloads, Direct Outreach, and Interview Simulator are now active.`
      );

      let resolvedKit: JobApplicationKit | null =
        fullKit && typeof fullKit === 'object' ? (fullKit as JobApplicationKit) : null;

      if (!resolvedKit && kit?.kitId) {
        try {
          const res = await fetch(`/api/kit/${kit.kitId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            resolvedKit = (await res.json()) as JobApplicationKit;
          }
        } catch {
          // Ignore; user can click Regenerate if server kit expired
        }
      }

      if (resolvedKit) {
        setKit(resolvedKit);
        setSavedDocuments((prev) => {
          const next = prev.map((doc) =>
            doc.id === activeDocId || (resolvedKit?.kitId && doc.kitId === resolvedKit.kitId)
              ? { ...doc, isUnlocked: true, kit: resolvedKit }
              : doc
          );
          try {
            localStorage.setItem(SAVED_DOCS_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore
          }
          return next;
        });
      }
    },
    [activeDocId, kit?.kitId]
  );

  const handleInlineMpesaVerify = useCallback(
    async (transactionCode: string, _plan: PlanTier) => {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: 'mpesa',
          transactionCode,
          kitId: kit?.kitId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not verify M-Pesa transaction code.');
      }
      await handleUnlockVerified(
        data.unlockToken,
        data.kit,
        data.methodLabel || `M-Pesa (${transactionCode})`
      );
    },
    [handleUnlockVerified, kit?.kitId]
  );

  const handleLoadSavedDocument = async (doc: SavedDocumentEntry) => {
    if (doc.resumeText) setResumeText(doc.resumeText);
    setJobTitle(doc.jobTitle);
    if (doc.jobDescription) setJobDescription(doc.jobDescription);
    if (doc.scanResult) setScanResult(doc.scanResult);

    let kitToLoad = doc.kit;
    if (isUnlocked && unlockToken && kitToLoad?.isRedactedPreview && kitToLoad.kitId) {
      try {
        const res = await fetch(`/api/kit/${kitToLoad.kitId}`, {
          headers: { Authorization: `Bearer ${unlockToken}` },
        });
        if (res.ok) {
          kitToLoad = (await res.json()) as JobApplicationKit;
        }
      } catch {
        // Keep stored preview if offline
      }
    }

    setKit(kitToLoad);
    setActiveDocId(doc.id);
    setScanError(null);
    setKitError(null);
    setTimeout(() => {
      document.getElementById('resume-builder')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleDeleteSavedDocument = (id: string) => {
    persistSavedDocs(savedDocuments.filter((d) => d.id !== id));
  };

  const handleUpdateTrackerStatus = (id: string, status: JobTrackerStatus) => {
    persistSavedDocs(
      savedDocuments.map((d) => (d.id === id ? { ...d, status } : d))
    );
  };

  const handleAddManualApplication = (
    title: string,
    companyName: string,
    status: JobTrackerStatus
  ) => {
    const manualEntry: SavedDocumentEntry = {
      id: `manual_${Date.now()}`,
      savedAt: new Date().toISOString(),
      jobTitle: title,
      companyName,
      candidateName: companyName,
      atsScore: 95,
      projectedAtsScore: 96,
      isUnlocked,
      status,
      resumeText: '',
      jobDescription: '',
      scanResult: {
        atsScore: 95,
        riskLevel: 'Strong Match',
        summaryVerdict: 'Tracked application entry.',
        matchedKeywords: [],
        missingKeywords: [],
        weakPhrases: [],
        formattingAlerts: [],
      },
      kit: null,
    };
    persistSavedDocs([manualEntry, ...savedDocuments]);
  };

  const handleNavigateSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGetAppClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setInstallGuideOpen(true);
      }
    } else {
      setInstallGuideOpen(true);
    }
  };

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem('cf_install_banner_dismissed', 'true');
    } catch {
      // Ignore
    }
  };

  const showFloatingInstallBanner = !isInstalled && !bannerDismissed;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white text-slate-900">
        <Navbar
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
          onNavigateSection={handleNavigateSection}
          isInstalled={isInstalled}
          onGetAppClick={handleGetAppClick}
        />

        <OfflineIndicator isOnline={isOnline} />

        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                resumeText={resumeText}
                onResumeTextChange={setResumeText}
                jobTitle={jobTitle}
                onJobTitleChange={setJobTitle}
                jobDescription={jobDescription}
                onJobDescriptionChange={setJobDescription}
                profileMode={profileMode}
                onProfileModeChange={setProfileMode}
                onLoadSampleWeakCv={handleLoadSampleWeakCv}
                onScan={handleScan}
                isScanning={isScanning}
                scanError={scanError}
                scanResult={scanResult}
                kit={kit}
                isGeneratingKit={isGeneratingKit}
                kitError={kitError}
                onRetryKit={handleRetryKit}
                isUnlocked={isUnlocked}
                unlockToken={unlockToken}
                unlockBanner={unlockBanner}
                currency={currency}
                onCurrencyChange={handleCurrencyChange}
                rates={rates}
                rateSource={rateSource}
                onOpenCheckout={handleOpenCheckout}
                onInlineMpesaVerify={handleInlineMpesaVerify}
                onOpenAdminModal={() => setAdminModalOpen(true)}
                onPrefillRole={handlePrefillRole}
                savedDocuments={savedDocuments}
                onOpenSavedFiles={() => setSavedDrawerOpen(true)}
                onUpdateTrackerStatus={handleUpdateTrackerStatus}
                onAddManualApplication={handleAddManualApplication}
                onLoadSavedDocument={handleLoadSavedDocument}
                onDeleteSavedDocument={handleDeleteSavedDocument}
              />
            }
          />
          <Route
            path="/roles/:slug"
            element={<RoleSeoPage onLaunchRoleScanner={handlePrefillRole} />}
          />
        </Routes>

        <InstallBanner
          visible={showFloatingInstallBanner}
          onInstallClick={handleGetAppClick}
          onDismiss={handleDismissBanner}
        />

        <MobileBottomNav
          savedCount={savedDocuments.length}
          onNavigateSection={handleNavigateSection}
          onOpenSavedFiles={() => setSavedDrawerOpen(true)}
        />

        <SavedDocumentsDrawer
          isOpen={savedDrawerOpen}
          onClose={() => setSavedDrawerOpen(false)}
          documents={savedDocuments}
          isUnlocked={isUnlocked}
          onLoadDocument={handleLoadSavedDocument}
          onDeleteDocument={handleDeleteSavedDocument}
          onOpenCheckout={() => handleOpenCheckout('single')}
        />

        <InstallGuideModal
          isOpen={installGuideOpen}
          isIOS={isIOS}
          onClose={() => setInstallGuideOpen(false)}
        />

        <CheckoutModal
          isOpen={checkoutOpen}
          initialTab={checkoutTab}
          onClose={() => setCheckoutOpen(false)}
          selectedPlan={checkoutPlan}
          onSelectPlan={setCheckoutPlan}
          currency={currency}
          rates={rates}
          kitId={kit?.kitId}
          onPaymentVerified={handleUnlockVerified}
        />

        <AdminPinModal
          isOpen={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
          kitId={kit?.kitId}
          onAdminUnlockSuccess={handleUnlockVerified}
        />
      </div>
    </BrowserRouter>
  );
}
