import { useRef, type ChangeEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { AtsScanResult, CandidateProfileMode } from '../types/career';
import { AtsGauge } from './AtsGauge';

interface ScannerWorkspaceProps {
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
  savedCount: number;
  onOpenSavedFiles: () => void;
}

const PROFILE_MODES: Array<{
  id: CandidateProfileMode;
  label: string;
  hint: string;
}> = [
  { id: 'standard', label: 'Standard Experienced', hint: 'Emphasizes KPIs & progression' },
  { id: 'career-switcher', label: 'Career Switcher', hint: 'Bridges transferable skills' },
  { id: 'employment-gap', label: 'Employment Gap', hint: 'Reframes breaks with confidence' },
  { id: 'fresh-grad', label: 'Fresh Graduate', hint: 'Elevates projects & internships' },
];

export function ScannerWorkspace({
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
  savedCount,
  onOpenSavedFiles,
}: ScannerWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (text.trim()) {
        onResumeTextChange(text.trim());
      }
    } catch {
      // Ignore unreadable binary formats cleanly
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <section id="ats-scanner" className="scroll-mt-20">
      {/* Two-Box Workspace */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
        {/* Smart Candidate Profile Mode Selector */}
        <div className="mb-6 pb-5 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
              Candidate Profile Mode
            </span>
            <span className="text-xs text-slate-500">
              {PROFILE_MODES.find((m) => m.id === profileMode)?.hint}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1 bg-slate-100 rounded-xl">
            {PROFILE_MODES.map((mode) => {
              const active = profileMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onProfileModeChange(mode.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Box 1: Current CV / Resume */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <label
                htmlFor="cv-textarea"
                className="font-display text-sm font-semibold text-[#0F172A] flex items-center gap-2"
              >
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <span>1. Your Current CV / Resume</span>
              </label>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.rtf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-[#0F172A] border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload .txt</span>
                </button>
                <button
                  type="button"
                  onClick={onLoadSampleWeakCv}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Load Sample Weak CV</span>
                </button>
              </div>
            </div>

            <textarea
              id="cv-textarea"
              value={resumeText}
              onChange={(e) => onResumeTextChange(e.target.value)}
              placeholder="Paste your current CV or resume text here (work experience, summary, skills, education)..."
              rows={11}
              className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors resize-y leading-relaxed"
            />
          </div>

          {/* Box 2: Target Job Title & Job Description */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <label
                htmlFor="jd-textarea"
                className="font-display text-sm font-semibold text-[#0F172A]"
              >
                2. Target Job Title &amp; Job Description
              </label>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                Paste exact listing
              </span>
            </div>

            <input
              type="text"
              value={jobTitle}
              onChange={(e) => onJobTitleChange(e.target.value)}
              placeholder="Target Job Title (e.g. Remote Customer Support Specialist)"
              aria-label="Target Job Title"
              className="w-full mb-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
            />

            <textarea
              id="jd-textarea"
              value={jobDescription}
              onChange={(e) => onJobDescriptionChange(e.target.value)}
              placeholder="Paste the full target job description (responsibilities, required skills, qualifications)..."
              rows={8}
              className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors resize-y leading-relaxed"
            />
          </div>
        </div>

        {scanError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
            <span>{scanError}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-5 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500">
            <button
              type="button"
              onClick={onOpenSavedFiles}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>My Saved Files{savedCount > 0 ? ` (${savedCount})` : ''}</span>
            </button>
            <span>No sign-up required</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Private &amp; offline-cached</span>
          </div>

          <button
            type="button"
            onClick={onScan}
            disabled={isScanning}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:bg-blue-400 text-white font-display text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning Resume vs Job Description...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Scan My Resume Free</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Free Diagnostic Results */}
      {scanResult && (
        <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold tracking-wide text-blue-600">
                Free ATS Diagnostic Report
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1 tracking-tight">
                {jobTitle ? `Match Analysis for ${jobTitle}` : 'Your ATS Match & Gap Breakdown'}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                {scanResult.summaryVerdict}
              </p>
            </div>
          </div>

          {/* 6-Second Recruiter First Impression Audit Card */}
          {scanResult.recruiterRoast && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600 shrink-0" />
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
                    6-Second Recruiter First Impression Audit
                  </h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Free Preview · Full rewrite below
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 space-y-3">
                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      What Catches the Eye First
                    </p>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {scanResult.recruiterRoast.topNotice}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {scanResult.recruiterRoast.firstImpressionVerdict}
                    </p>
                  </div>

                  <div className="bg-white border border-red-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-red-700 mb-2">
                      Passive &amp; Cliché Flags Spotted
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                      {scanResult.recruiterRoast.redFlags.map((flag, i) => (
                        <li key={i}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Side-by-Side Before vs After Bullet Transformation */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-blue-600 mb-3">
                      Side-by-Side Quantified Impact Transformation (1 Free Sample)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl border border-red-200 bg-red-50/50">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-red-700 mb-1.5">
                          Before (Your Current CV)
                        </span>
                        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                          &ldquo;{scanResult.recruiterRoast.sampleTransformation.before}&rdquo;
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                          After (Quantified Impact)
                        </span>
                        <p className="text-xs sm:text-sm text-[#0F172A] font-medium leading-relaxed">
                          &ldquo;{scanResult.recruiterRoast.sampleTransformation.after}&rdquo;
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                      <span className="font-semibold text-[#0F172A]">Why it converts:</span>{' '}
                      {scanResult.recruiterRoast.sampleTransformation.whyItWorks}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      Every bullet rewritten in your 5-in-1 bundle below
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('resume-builder')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <span>View Full Rewrite</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Score Gauge Column */}
            <div className="lg:col-span-4 space-y-4">
              <AtsGauge score={scanResult.atsScore} riskLevel={scanResult.riskLevel} />

              {/* Matched Keywords */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <h3 className="font-display text-xs font-semibold text-[#0F172A] flex items-center gap-1.5 mb-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Matched Keywords ({scanResult.matchedKeywords.length})</span>
                </h3>
                {scanResult.matchedKeywords.length > 0 ? (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {scanResult.matchedKeywords.join(' · ')}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Very few exact role keywords detected in your current draft.
                  </p>
                )}
              </div>

              {/* Formatting Alerts */}
              {scanResult.formattingAlerts.length > 0 && (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                  <h3 className="font-display text-xs font-semibold text-amber-900 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Formatting &amp; Structure Alerts</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-amber-900/90 leading-relaxed">
                    {scanResult.formattingAlerts.map((alert, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono-tabular font-semibold text-amber-700">
                          0{idx + 1}.
                        </span>
                        <span>{alert}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Missing Keywords + Weak Verbs Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Missing High-Impact Keywords */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    Missing High-Impact Keywords ({scanResult.missingKeywords.length})
                  </h3>
                  <span className="text-xs text-slate-500">
                    Found in JD · Absent in your CV
                  </span>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-2.5 px-4">Keyword</th>
                        <th className="py-2.5 px-4">Priority</th>
                        <th className="py-2.5 px-4">Why Recruiters Screen For It</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scanResult.missingKeywords.map((item, idx) => {
                        const isCrit = item.importance === 'Critical';
                        return (
                          <tr key={idx} className="hover:bg-slate-50/60">
                            <td className="py-2.5 px-4 font-semibold text-[#0F172A] whitespace-nowrap">
                              {item.keyword}
                            </td>
                            <td className="py-2.5 px-4 whitespace-nowrap">
                              <span
                                className={`text-xs font-semibold ${
                                  isCrit
                                    ? 'text-red-700'
                                    : item.importance === 'High'
                                      ? 'text-amber-700'
                                      : 'text-slate-600'
                                }`}
                              >
                                {item.importance}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-xs text-slate-600 leading-relaxed">
                              {item.context}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Weak Verb & Passive Phrase Alerts */}
              <div>
                <h3 className="font-display text-base font-bold text-[#0F172A] mb-3">
                  Weak Verbs &amp; Passive Phrase Alerts ({scanResult.weakPhrases.length})
                </h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {scanResult.weakPhrases.map((wp, idx) => (
                    <div key={idx} className="p-4 bg-white space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <p className="text-xs font-medium text-red-700">
                          Found in CV: &ldquo;{wp.original}&rdquo;
                        </p>
                        <span className="text-xs text-slate-500">{wp.issue}</span>
                      </div>
                      <p className="text-sm text-emerald-800 bg-emerald-50/60 border border-emerald-200/80 rounded-lg px-3 py-2">
                        <span className="font-semibold">Strong Action Upgrade:</span>{' '}
                        {wp.suggestedUpgrade}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
