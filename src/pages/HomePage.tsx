import { useEffect, useState } from 'react';
import { CheckCircle2, DollarSign, Mic, ShieldCheck } from 'lucide-react';
import type {
  AtsScanResult,
  CandidateProfileMode,
  CountryCurrency,
  JobApplicationKit,
  JobTrackerStatus,
  PlanTier,
  SavedDocumentEntry,
} from '../types/career';
import type { RoleSeoProfile } from '../data/roles';
import { ScannerWorkspace } from '../components/ScannerWorkspace';
import { BundlePaywall } from '../components/BundlePaywall';
import { InterviewSimulator } from '../components/InterviewSimulator';
import { SalarySimulator } from '../components/SalarySimulator';
import { JobTrackerKanban } from '../components/JobTrackerKanban';
import { PricingSection } from '../components/PricingSection';
import { RoleDirectory } from '../components/RoleDirectory';

interface HomePageProps {
  resumeText: string;
  onResumeTextChange: (val: string) => void;
  jobTitle: string;
  onJobTitleChange: (val: string) => void;
  jobDescription: string;
  onJobDescriptionChange: (val: string) => void;
  profileMode: CandidateProfileMode;
  onProfileModeChange: (mode: CandidateProfileMode) => void;
  onLoadSampleWeakCv: () => void;
  onScan: () => void;
  isScanning: boolean;
  scanError: string | null;
  scanResult: AtsScanResult | null;
  kit: JobApplicationKit | null;
  isGeneratingKit: boolean;
  kitError: string | null;
  onRetryKit: () => void;
  isUnlocked: boolean;
  unlockToken: string | null;
  unlockBanner: string | null;
  currency: CountryCurrency;
  onCurrencyChange: (currency: CountryCurrency) => void;
  rates: Record<string, number>;
  rateSource: 'live' | 'fallback';
  onOpenCheckout: (plan: PlanTier, tab?: 'mpesa' | 'card') => void;
  onInlineMpesaVerify: (transactionCode: string, plan: PlanTier) => Promise<void>;
  onOpenAdminModal: () => void;
  onPrefillRole: (role: RoleSeoProfile) => void;
  savedDocuments: SavedDocumentEntry[];
  onOpenSavedFiles: () => void;
  onUpdateTrackerStatus: (id: string, status: JobTrackerStatus) => void;
  onAddManualApplication: (jobTitle: string, companyName: string, status: JobTrackerStatus) => void;
  onLoadSavedDocument: (doc: SavedDocumentEntry) => void;
  onDeleteSavedDocument: (id: string) => void;
}

export function HomePage({
  resumeText,
  onResumeTextChange,
  jobTitle,
  onJobTitleChange,
  jobDescription,
  onJobDescriptionChange,
  profileMode,
  onProfileModeChange,
  onLoadSampleWeakCv,
  onScan,
  isScanning,
  scanError,
  scanResult,
  kit,
  isGeneratingKit,
  kitError,
  onRetryKit,
  isUnlocked,
  unlockToken,
  unlockBanner,
  currency,
  onCurrencyChange,
  rates,
  rateSource,
  onOpenCheckout,
  onInlineMpesaVerify,
  onOpenAdminModal,
  onPrefillRole,
  savedDocuments,
  onOpenSavedFiles,
  onUpdateTrackerStatus,
  onAddManualApplication,
  onLoadSavedDocument,
  onDeleteSavedDocument,
}: HomePageProps) {
  const [studioTab, setStudioTab] = useState<'interview' | 'salary'>('interview');

  useEffect(() => {
    document.title = 'CareerForge AI – AI Resume Rewriter, ATS Scanner & Interview Studio';
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-28 md:pb-20">
      {/* Crisp Conversion-Focused Hero Header */}
      <div className="max-w-3xl mb-8 sm:mb-10">
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          <span>AI Resume Rewriter</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          <span>6-Second Recruiter Roast</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          <span>Salary &amp; Interview Studio</span>
        </p>

        <h1
          className="font-display text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight mt-2.5 leading-[1.1]"
          style={{ textWrap: 'balance' }}
        >
          Stop Getting Auto-Rejected. Pass Any ATS Screen in 30 Seconds.
        </h1>

        <p className="text-base sm:text-lg text-slate-600 mt-3.5 leading-relaxed max-w-2xl">
          Paste your CV and target job description below for an instant free ATS match score, 6-second recruiter audit, and a complete tailored application bundle.
        </p>

        {unlockBanner && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{unlockBanner}</span>
          </div>
        )}
      </div>

      {/* Free Instant ATS Resume Scanner & Gap Analyzer */}
      <ScannerWorkspace
        resumeText={resumeText}
        onResumeTextChange={onResumeTextChange}
        jobTitle={jobTitle}
        onJobTitleChange={onJobTitleChange}
        jobDescription={jobDescription}
        onJobDescriptionChange={onJobDescriptionChange}
        profileMode={profileMode}
        onProfileModeChange={onProfileModeChange}
        onLoadSampleWeakCv={onLoadSampleWeakCv}
        onScan={onScan}
        isScanning={isScanning}
        scanError={scanError}
        scanResult={scanResult}
        savedCount={savedDocuments.length}
        onOpenSavedFiles={onOpenSavedFiles}
      />

      {/* Paid Deliverables + Blurred Paywall */}
      {scanResult ? (
        <BundlePaywall
          currentScore={scanResult.atsScore}
          jobTitle={jobTitle || 'Target Role'}
          kit={kit}
          isGeneratingKit={isGeneratingKit}
          kitError={kitError}
          onRetryKit={onRetryKit}
          isUnlocked={isUnlocked}
          currency={currency}
          onCurrencyChange={onCurrencyChange}
          rates={rates}
          onOpenCheckout={onOpenCheckout}
          onInlineMpesaVerify={onInlineMpesaVerify}
        />
      ) : (
        <section id="resume-builder" className="mt-12 scroll-mt-20">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold text-blue-600">
                  Complete AI Application Studio
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-1">
                  What You Get After Scanning Your Resume
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  onLoadSampleWeakCv();
                  document.getElementById('ats-scanner')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try with Sample Weak CV
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  num: '01',
                  title: 'ATS-Optimized Resume',
                  desc: 'Rewritten with strong action verbs, quantified metrics, and 95%+ keyword alignment.',
                },
                {
                  num: '02',
                  title: 'Tailored Cover Letter',
                  desc: 'Persuasive letter addressed to the hiring manager matching the role priorities.',
                },
                {
                  num: '03',
                  title: 'LinkedIn Makeover',
                  desc: 'Recruiter-searchable Headline and About section tuned for inbound views.',
                },
                {
                  num: '04',
                  title: '10 STAR Answers',
                  desc: 'Custom behavioral and technical questions with word-for-word scripts.',
                },
                {
                  num: '05',
                  title: 'Salary & 30-60-90 Plan',
                  desc: 'Compensation negotiation script and a 1-page action roadmap for interviews.',
                },
                {
                  num: '06',
                  title: 'Hiring Manager Direct Outreach',
                  desc: '280-char LinkedIn DM, direct cold email, and 7-day follow-up message.',
                },
              ].map((item) => (
                <div key={item.num} className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="font-mono-tabular text-xs font-bold text-blue-600">
                    {item.num}.
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#0F172A] mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Career Studio Switcher: Interview Simulator + Salary & Offer Simulator */}
      <div className="mt-16 pt-12 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setStudioTab('interview')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                studioTab === 'interview'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Mic className="w-4 h-4 text-blue-600" />
              <span>Interview Simulator</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('salary')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                studioTab === 'salary'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>Salary &amp; Offer</span>
            </button>
          </div>

          <span className="text-xs text-slate-500">
            Practice 60s answers or benchmark your offer in {currency.currencyCode}
          </span>
        </div>

        <div className={studioTab === 'interview' ? 'block' : 'hidden'}>
          <InterviewSimulator
            isUnlocked={isUnlocked}
            unlockToken={unlockToken}
            jobTitle={jobTitle}
            questions={kit?.interviewQuestions || []}
            onOpenCheckout={onOpenCheckout}
          />
        </div>

        <div id="salary-offer" className={studioTab === 'salary' ? 'block' : 'hidden'}>
          <SalarySimulator
            defaultJobTitle={jobTitle}
            resumeText={resumeText}
            currency={currency}
            onCurrencyChange={onCurrencyChange}
          />
        </div>
      </div>

      {/* Built-In My Job Tracker Kanban Board */}
      <JobTrackerKanban
        documents={savedDocuments}
        isUnlocked={isUnlocked}
        onUpdateStatus={onUpdateTrackerStatus}
        onAddManualApplication={onAddManualApplication}
        onLoadDocument={onLoadSavedDocument}
        onDeleteDocument={onDeleteSavedDocument}
        onOpenCheckout={() => onOpenCheckout('single')}
      />

      {/* Global Multi-Currency Pricing Section */}
      <PricingSection
        currency={currency}
        onCurrencyChange={onCurrencyChange}
        rates={rates}
        rateSource={rateSource}
        isUnlocked={isUnlocked}
        onOpenCheckout={onOpenCheckout}
      />

      {/* Searchable 12-Role SEO Directory */}
      <RoleDirectory onPrefillRole={onPrefillRole} />

      {/* Quiet Footer */}
      <footer className="mt-20 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-[#0F172A]">CareerForge AI</span>
          <span aria-hidden="true">·</span>
          <span>Built to get job seekers hired faster</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Client-side PDF &amp; Word exports · M-Pesa &amp; Global Currencies</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <button
            type="button"
            onClick={onOpenAdminModal}
            className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            Admin
          </button>
        </div>
      </footer>
    </main>
  );
}
