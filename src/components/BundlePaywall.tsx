import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  CountryCurrency,
  JobApplicationKit,
  PlanTier,
} from '../types/career';
import { formatConvertedPrice, getExactKesAmount } from '../data/currencies';
import { CurrencySelector } from './CurrencySelector';
import {
  downloadCoverLetterPdf,
  downloadEditableWordDoc,
  downloadResumePdf,
} from '../utils/exportUtils';

interface BundlePaywallProps {
  currentScore: number;
  jobTitle: string;
  kit: JobApplicationKit | null;
  isGeneratingKit: boolean;
  kitError: string | null;
  onRetryKit: () => void;
  isUnlocked: boolean;
  currency: CountryCurrency;
  onCurrencyChange: (currency: CountryCurrency) => void;
  rates: Record<string, number>;
  onOpenCheckout: (plan: PlanTier, tab?: 'mpesa' | 'card') => void;
  onInlineMpesaVerify: (transactionCode: string, plan: PlanTier) => Promise<void>;
}

type BundleTab = 'resume' | 'cover' | 'linkedin' | 'interview' | 'plan' | 'outreach';

const POCHI_FULL_NUMBER = '0707312715';

// Anti-inspect blurred placeholder lines (zero real text exists in DOM while locked)
function LockedDocumentPlaceholder({ rows = 6 }: { rows?: number }) {
  const widths = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-5/6', 'w-3/4'];
  return (
    <div
      aria-hidden="true"
      className="blur-md select-none pointer-events-none space-y-4 pt-3"
    >
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
        <div className="h-3.5 w-44 rounded bg-slate-300" />
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className={`h-3 rounded bg-slate-200 ${widths[i % widths.length]}`}
          />
        ))}
      </div>
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
        <div className="h-3.5 w-52 rounded bg-slate-300" />
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-5/6 rounded bg-slate-200" />
        <div className="h-3 w-4/5 rounded bg-slate-200" />
      </div>
    </div>
  );
}

export function BundlePaywall({
  currentScore,
  jobTitle,
  kit,
  isGeneratingKit,
  kitError,
  onRetryKit,
  isUnlocked,
  currency,
  onCurrencyChange,
  rates,
  onOpenCheckout,
  onInlineMpesaVerify,
}: BundlePaywallProps) {
  const [activeTab, setActiveTab] = useState<BundleTab>('resume');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline Unlock Card M-Pesa state
  const [paywallPlan, setPaywallPlan] = useState<PlanTier>('single');
  const [pochiRevealed, setPochiRevealed] = useState(false);
  const [copiedPochi, setCopiedPochi] = useState(false);
  const [mpesaCode, setMpesaCode] = useState('');
  const [mpesaError, setMpesaError] = useState<string | null>(null);
  const [isVerifyingMpesa, setIsVerifyingMpesa] = useState(false);

  const singlePrice = formatConvertedPrice(15, currency, rates);
  const proPrice = formatConvertedPrice(29, currency, rates);
  const paywallUsd = paywallPlan === 'single' ? 15 : 29;
  const exactKes = new Intl.NumberFormat('en-US').format(
    getExactKesAmount(paywallUsd, rates)
  );

  const handleCopy = async (id: string, text: string) => {
    if (!isUnlocked) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCopyPochi = async () => {
    try {
      await navigator.clipboard.writeText(POCHI_FULL_NUMBER);
      setCopiedPochi(true);
      setTimeout(() => setCopiedPochi(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleInlineMpesaSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = mpesaCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
      setMpesaError(
        'Enter a valid 10-character alphanumeric M-Pesa transaction code (e.g. SBL8X92K1M).'
      );
      return;
    }
    setIsVerifyingMpesa(true);
    setMpesaError(null);
    try {
      await onInlineMpesaVerify(cleaned, paywallPlan);
    } catch (err) {
      setMpesaError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setIsVerifyingMpesa(false);
    }
  };

  if (isGeneratingKit) {
    return (
      <section id="resume-builder" className="mt-10 scroll-mt-20">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <h3 className="font-display text-xl font-bold text-[#0F172A] mt-4">
            Building Your Tailored Job Application Bundle
          </h3>
          <p className="text-sm text-slate-600 mt-1.5 max-w-lg mx-auto">
            Rewriting your resume with quantified metrics, drafting a tailored cover letter, LinkedIn makeover, 10 STAR answers, and direct hiring-manager outreach...
          </p>
        </div>
      </section>
    );
  }

  if (kitError) {
    return (
      <section id="resume-builder" className="mt-10 scroll-mt-20">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-red-700">{kitError}</p>
          <button
            type="button"
            onClick={onRetryKit}
            className="mt-4 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
          >
            Retry Building Application Bundle
          </button>
        </div>
      </section>
    );
  }

  if (!kit) return null;

  const {
    optimizedResume,
    coverLetter,
    linkedinMakeover,
    interviewQuestions,
    careerActionPlan,
    directOutreach,
  } = kit;
  const targetScore = optimizedResume.projectedAtsScore || 96;
  const canRevealFull = isUnlocked && !kit.isRedactedPreview;

  return (
    <section id="resume-builder" className="mt-10 scroll-mt-20">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {/* Bundle Header */}
        <div className="bg-[#0F172A] text-white px-6 py-5 sm:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400">
              {canRevealFull
                ? 'Payment Verified · Full Access Unlocked'
                : '15% Free Teaser · Locked Until Payment'}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              {canRevealFull
                ? `Your ${targetScore}% ATS-Optimized Application Kit`
                : `Boost Your ATS Score from ${currentScore}% to ${targetScore}%`}
            </h2>
          </div>

          {/* Completely hide all Download PDF / Word / Copy buttons until payment is verified */}
          {canRevealFull ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => downloadResumePdf(kit, jobTitle)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download ATS Resume (PDF)</span>
              </button>
              <button
                type="button"
                onClick={() => downloadCoverLetterPdf(kit, jobTitle)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Cover Letter (PDF)</span>
              </button>
              <button
                type="button"
                onClick={() => downloadEditableWordDoc(kit, jobTitle)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Download Editable Word (.doc)</span>
              </button>
            </div>
          ) : (
            <div className="text-xs text-slate-300 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Downloads &amp; full text locked · Verify payment below to reveal</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-4 sm:px-8 overflow-x-auto">
          <div className="flex items-center gap-1 py-2 min-w-max">
            {[
              { id: 'resume' as const, label: '01. ATS Resume' },
              { id: 'cover' as const, label: '02. Cover Letter' },
              { id: 'linkedin' as const, label: '03. LinkedIn Makeover' },
              { id: 'interview' as const, label: '04. 10 STAR Answers' },
              { id: 'plan' as const, label: '05. Salary & 30-60-90 Plan' },
              { id: 'outreach' as const, label: '06. Direct Outreach' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Viewport + Strict Anti-Copy Blurred Overlay */}
        <div className="relative p-6 sm:p-8 min-h-[580px]">
          {/* TAB 1: ATS-OPTIMIZED EXECUTIVE RESUME (15% teaser -> 85% blurred placeholders when locked) */}
          {activeTab === 'resume' && (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="border-b border-slate-200 pb-4">
                <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                  {optimizedResume.candidateName}
                </h3>
                <p className="text-sm font-semibold text-blue-600 mt-0.5">
                  {optimizedResume.headline}
                </p>
                <p className="text-xs text-slate-500 mt-1">{optimizedResume.contactLine}</p>
              </div>

              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                  Professional Summary {canRevealFull ? '' : '(15% Teaser)'}
                </h4>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {optimizedResume.professionalSummary}
                </p>
              </div>

              {optimizedResume.experiences?.[0] && (
                <div>
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-blue-600 mb-2.5">
                    Professional Experience
                  </h4>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-[#0F172A] text-sm">
                        {optimizedResume.experiences[0].role} — {optimizedResume.experiences[0].company}
                      </p>
                      <span className="text-xs text-slate-500 font-mono-tabular">
                        {optimizedResume.experiences[0].period}
                      </span>
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                      {(canRevealFull
                        ? optimizedResume.experiences[0].bullets
                        : optimizedResume.experiences[0].bullets.slice(0, 1)
                      ).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {canRevealFull ? (
                <div className="space-y-6">
                  {optimizedResume.experiences?.slice(1).map((exp, idx) => (
                    <div key={idx} className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-semibold text-[#0F172A] text-sm">
                          {exp.role} — {exp.company}
                        </p>
                        <span className="text-xs text-slate-500 font-mono-tabular">{exp.period}</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                        {exp.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                      Core Competencies &amp; ATS Keywords
                    </h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {optimizedResume.coreCompetencies.join(' · ')}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                      Education &amp; Credentials
                    </h4>
                    <div className="space-y-2">
                      {optimizedResume.education.map((edu, idx) => (
                        <div key={idx} className="text-sm">
                          <span className="font-semibold text-[#0F172A]">{edu.degree}</span>
                          <span className="text-slate-500"> — {edu.institution} ({edu.year})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <LockedDocumentPlaceholder rows={7} />
              )}
            </div>
          )}

          {/* TAB 2: TAILORED PERSUASIVE COVER LETTER */}
          {activeTab === 'cover' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <p className="text-xs font-semibold text-blue-600">Tailored Cover Letter</p>
                  <p className="font-display font-bold text-[#0F172A] text-base mt-0.5">
                    {coverLetter.subjectLine}
                  </p>
                </div>
                {canRevealFull && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'cover',
                        `${coverLetter.subjectLine}\n\n${coverLetter.salutation}\n\n${coverLetter.paragraphs.join('\n\n')}\n\n${coverLetter.signOff}\n${optimizedResume.candidateName}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedId === 'cover' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'cover' ? 'Copied' : 'Copy Text'}</span>
                  </button>
                )}
              </div>

              <p className="text-sm font-medium text-slate-800">{coverLetter.salutation}</p>
              {coverLetter.paragraphs[0] && (
                <p className="text-sm text-slate-700 leading-relaxed">
                  {coverLetter.paragraphs[0]}
                </p>
              )}

              {canRevealFull ? (
                <div className="space-y-4">
                  {coverLetter.paragraphs.slice(1).map((p, i) => (
                    <p key={i} className="text-sm text-slate-700 leading-relaxed">
                      {p}
                    </p>
                  ))}
                  <p className="text-sm text-slate-800 pt-2">
                    {coverLetter.signOff}
                    <br />
                    <span className="font-semibold">{optimizedResume.candidateName}</span>
                  </p>
                </div>
              ) : (
                <LockedDocumentPlaceholder rows={6} />
              )}
            </div>
          )}

          {/* TAB 3: LINKEDIN PROFILE MAKEOVER */}
          {activeTab === 'linkedin' && (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h3 className="font-display font-bold text-[#0F172A] text-lg">
                  Recruiter-Searchable LinkedIn Makeover
                </h3>
                {canRevealFull && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'linkedin',
                        `HEADLINE:\n${linkedinMakeover.headline}\n\nABOUT:\n${linkedinMakeover.aboutSection}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedId === 'linkedin' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'linkedin' ? 'Copied' : 'Copy Profile'}</span>
                  </button>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-semibold text-blue-600 mb-1">Optimized Headline</p>
                <p className="text-sm font-semibold text-[#0F172A]">{linkedinMakeover.headline}</p>
              </div>

              {canRevealFull ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-blue-600 mb-1.5">About Section</p>
                    <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                      {linkedinMakeover.aboutSection}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-600 mb-1.5">Top Skills to Pin</p>
                    <p className="text-sm text-slate-800">{linkedinMakeover.topSkills.join(' · ')}</p>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {linkedinMakeover.aboutSection}
                  </p>
                  <LockedDocumentPlaceholder rows={5} />
                </>
              )}
            </div>
          )}

          {/* TAB 4: 10 CUSTOM INTERVIEW QUESTIONS & STAR ANSWERS */}
          {activeTab === 'interview' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {interviewQuestions[0] && (
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="font-semibold text-blue-600">
                      Question 01 · {interviewQuestions[0].category}
                    </span>
                    <span>{canRevealFull ? 'Unlocked' : 'Teaser Preview'}</span>
                  </div>
                  <h4 className="font-display font-bold text-[#0F172A] text-base">
                    {interviewQuestions[0].question}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 mb-3">
                    Why asked: {interviewQuestions[0].whyAsked}
                  </p>
                  <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-800 leading-relaxed">
                    <span className="font-semibold text-emerald-700 block mb-1">
                      Word-for-Word STAR Answer:
                    </span>
                    {interviewQuestions[0].starAnswer.fullScript}
                  </div>
                </div>
              )}

              {canRevealFull ? (
                <div className="space-y-4">
                  {interviewQuestions.slice(1).map((q) => (
                    <div key={q.id} className="p-5 rounded-xl border border-slate-200 bg-white">
                      <p className="text-xs font-semibold text-blue-600 mb-1">
                        Question {String(q.id).padStart(2, '0')} · {q.category}
                      </p>
                      <h4 className="font-display font-bold text-[#0F172A] text-base">
                        {q.question}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 mb-3">Why asked: {q.whyAsked}</p>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm text-slate-800 leading-relaxed">
                        <span className="font-semibold text-emerald-700 block mb-1">
                          Word-for-Word STAR Answer:
                        </span>
                        {q.starAnswer.fullScript}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <LockedDocumentPlaceholder rows={7} />
              )}
            </div>
          )}

          {/* TAB 5: SALARY NEGOTIATION SCRIPT & 30-60-90 DAY PLAN */}
          {activeTab === 'plan' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div>
                <h3 className="font-display font-bold text-[#0F172A] text-lg">
                  Salary Negotiation Script &amp; 30-60-90 Day Action Plan
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bring this 1-page roadmap to your final interview to separate yourself from every other candidate.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h4 className="font-display text-sm font-bold text-[#0F172A] mb-2">
                  Compensation Negotiation Script {canRevealFull ? '' : '(Teaser)'}
                </h4>
                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {careerActionPlan.salaryScript}
                </p>
              </div>

              {canRevealFull ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { title: 'First 30 Days', items: careerActionPlan.day30 },
                    { title: 'Days 31–60', items: careerActionPlan.day60 },
                    { title: 'Days 61–90', items: careerActionPlan.day90 },
                  ].map((phase) => (
                    <div key={phase.title} className="p-4 rounded-xl border border-slate-200 bg-white">
                      <h4 className="font-display text-sm font-bold text-blue-600 mb-2">
                        {phase.title}
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                        {phase.items.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <LockedDocumentPlaceholder rows={6} />
              )}
            </div>
          )}

          {/* TAB 6: 1-CLICK HIRING MANAGER COLD EMAIL & LINKEDIN DM */}
          {activeTab === 'outreach' && (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="font-display font-bold text-[#0F172A] text-lg">
                  Direct Outreach: Bypass the ATS Queue
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Send these 3 tailored messages directly to the hiring manager or recruiter for {jobTitle}.
                </p>
              </div>

              {directOutreach ? (
                canRevealFull ? (
                  <div className="space-y-5">
                    <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div>
                          <span className="font-display text-sm font-bold text-[#0F172A]">
                            1. LinkedIn Connection Request Note
                          </span>
                          <span className="ml-2 font-mono-tabular text-[11px] text-blue-600 font-semibold">
                            {directOutreach.linkedinConnectionNote.length}/280 chars
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('dm-li', directOutreach.linkedinConnectionNote)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {copiedId === 'dm-li' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === 'dm-li' ? 'Copied' : 'Copy Note'}</span>
                        </button>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed bg-white border border-slate-200 rounded-lg p-3.5">
                        {directOutreach.linkedinConnectionNote}
                      </p>
                    </div>

                    <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#0F172A]">
                          2. Direct Cold Email (Attach Your New CV)
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:?subject=${encodeURIComponent(directOutreach.coldEmailSubject)}&body=${encodeURIComponent(directOutreach.coldEmailBody)}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Open in Email</span>
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                'dm-cold',
                                `Subject: ${directOutreach.coldEmailSubject}\n\n${directOutreach.coldEmailBody}`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            {copiedId === 'dm-cold' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedId === 'dm-cold' ? 'Copied' : 'Copy Email'}</span>
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-slate-600">
                        Subject: {directOutreach.coldEmailSubject}
                      </p>
                      <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                        {directOutreach.coldEmailBody}
                      </p>
                    </div>

                    <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5 text-emerald-600" />
                          <span>3. Polite 7-Day Follow-Up Message</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              'dm-follow',
                              `Subject: ${directOutreach.followUpSubject}\n\n${directOutreach.followUpBody}`
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {copiedId === 'dm-follow' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === 'dm-follow' ? 'Copied' : 'Copy Follow-Up'}</span>
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-slate-600">
                        Subject: {directOutreach.followUpSubject}
                      </p>
                      <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                        {directOutreach.followUpBody}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <p className="text-xs font-semibold text-blue-600 mb-1">
                        LinkedIn Connection Teaser
                      </p>
                      <p className="text-sm text-slate-800">
                        {directOutreach.linkedinConnectionNote}
                      </p>
                    </div>
                    <LockedDocumentPlaceholder rows={6} />
                  </div>
                )
              ) : (
                <p className="text-sm text-slate-500">
                  Run a fresh scan to generate customized Hiring Manager outreach scripts for this role.
                </p>
              )}
            </div>
          )}

          {/* UNLOCK FULL RESPONSE PAYWALL CARD OVER BLURRED SECTION */}
          {!canRevealFull && (
            <div className="sticky bottom-6 mt-6 z-20 flex justify-center">
              <div className="w-full max-w-2xl bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-blue-600 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Unlock Full Response (85% Locked)</span>
                  </span>
                  <CurrencySelector
                    selected={currency}
                    onSelect={onCurrencyChange}
                    compact
                    align="right"
                  />
                </div>

                <div>
                  <h3 className="font-display text-lg sm:text-2xl font-bold text-[#0F172A] tracking-tight">
                    Boost Your ATS Score from {currentScore}% to {targetScore}% &amp; Unlock Your Full Job Kit
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Pay once or go unlimited to reveal the full rewritten Resume, Cover Letter, LinkedIn Makeover, 10 STAR Answers, Direct Outreach, and PDF/Word exports.
                  </p>
                </div>

                {/* Plan Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaywallPlan('single')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paywallPlan === 'single'
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-xs sm:text-sm font-bold text-[#0F172A]">
                        Single Job Kit
                      </span>
                      <span className="font-mono-tabular text-base font-bold text-[#0F172A]">
                        {singlePrice}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      One-time · Full kit + PDF &amp; Word (.doc) exports
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaywallPlan('pro')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paywallPlan === 'pro'
                        ? 'border-emerald-600 bg-emerald-50/60'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-xs sm:text-sm font-bold text-[#0F172A]">
                        Unlimited Pro
                      </span>
                      <span className="font-mono-tabular text-base font-bold text-emerald-700">
                        {proPrice}/mo
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Unlimited scans + AI Mock Interview Simulator
                    </p>
                  </button>
                </div>

                {/* Inline M-Pesa Pochi la Biashara Verification Box */}
                <form
                  onSubmit={handleInlineMpesaSubmit}
                  className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-950">
                      M-Pesa Pochi la Biashara
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-emerald-700">
                      Send Exact: KSh {exactKes}
                    </span>
                  </div>

                  <div className="bg-white border border-emerald-200 rounded-lg px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-tabular text-sm font-bold text-[#0F172A] tracking-wider">
                      <span>070</span>
                      <span
                        className={`inline-block mx-0.5 transition-all ${
                          pochiRevealed ? '' : 'blur-[5px] select-none'
                        }`}
                      >
                        {pochiRevealed ? '7 312' : 'X XXX'}
                      </span>
                      <span>715</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPochiRevealed((v) => !v)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {pochiRevealed ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Reveal</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyPochi}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0F172A] hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        {copiedPochi ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Pochi Number</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={mpesaCode}
                      onChange={(e) => {
                        setMpesaCode(e.target.value.toUpperCase());
                        setMpesaError(null);
                      }}
                      maxLength={10}
                      placeholder="Enter M-Pesa Code (e.g. SBL8X92K1M)"
                      aria-label="Enter 10-character M-Pesa transaction code"
                      className="flex-1 font-mono-tabular uppercase tracking-wider px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="submit"
                      disabled={isVerifyingMpesa}
                      className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 disabled:bg-emerald-400 text-white font-display text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isVerifyingMpesa ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Verify &amp; Unlock</span>
                    </button>
                  </div>
                  {mpesaError && <p className="text-xs text-red-700">{mpesaError}</p>}
                </form>

                {/* International Card / Paystack / Stripe Button */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Outside Kenya? Pay with Visa, Mastercard, Paystack, or Stripe</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCheckout(paywallPlan, 'card')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Card / International Checkout</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
