import { useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  Download,
  FileText,
  Lock,
  Mail,
  Plus,
  Trash2,
} from 'lucide-react';
import type { JobTrackerStatus, SavedDocumentEntry } from '../types/career';
import {
  downloadCoverLetterPdf,
  downloadEditableWordDoc,
  downloadResumePdf,
} from '../utils/exportUtils';

interface JobTrackerKanbanProps {
  documents: SavedDocumentEntry[];
  isUnlocked: boolean;
  onUpdateStatus: (id: string, status: JobTrackerStatus) => void;
  onAddManualApplication: (jobTitle: string, companyName: string, status: JobTrackerStatus) => void;
  onLoadDocument: (doc: SavedDocumentEntry) => void;
  onDeleteDocument: (id: string) => void;
  onOpenCheckout: () => void;
}

const COLUMNS: Array<{ status: JobTrackerStatus; subtitle: string }> = [
  { status: 'Saved', subtitle: 'Tailored & Ready' },
  { status: 'Applied', subtitle: 'Submitted / Emailed' },
  { status: 'Interview', subtitle: 'Screening / Panel' },
  { status: 'Offer', subtitle: 'Negotiating / Closed' },
];

export function JobTrackerKanban({
  documents,
  isUnlocked,
  onUpdateStatus,
  onAddManualApplication,
  onLoadDocument,
  onDeleteDocument,
  onOpenCheckout,
}: JobTrackerKanbanProps) {
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [copiedThankYouId, setCopiedThankYouId] = useState<string | null>(null);

  const handleAdd = () => {
    if (!newRole.trim()) return;
    onAddManualApplication(newRole.trim(), newCompany.trim() || 'Target Company', 'Applied');
    setNewRole('');
    setNewCompany('');
  };

  const handleCopyThankYou = async (doc: SavedDocumentEntry) => {
    const company = doc.companyName || 'your team';
    const candidate =
      doc.kit?.optimizedResume?.candidateName && doc.kit.optimizedResume.candidateName !== 'Candidate Name'
        ? doc.kit.optimizedResume.candidateName
        : 'Candidate';

    const script = `Subject: Thank you — ${doc.jobTitle} interview

Hi [Interviewer Name],

Thank you for taking the time to speak with me today about the ${doc.jobTitle} role at ${company}. I enjoyed learning more about your team's priorities and how this position contributes directly to upcoming goals.

Our discussion reinforced my enthusiasm for bringing my background to ${company}, especially around delivering measurable results from week one. Please let me know if I can share any additional details as you finalize next steps.

Best regards,
${candidate}`;

    try {
      await navigator.clipboard.writeText(script);
      setCopiedThankYouId(doc.id);
      setTimeout(() => setCopiedThankYouId(null), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <section id="job-tracker" className="mt-16 pt-12 border-t border-slate-200 scroll-mt-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            My Job Tracker · Offline PWA Board
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1">
            Track Every Application, Interview &amp; Offer
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Every tailored CV you generate is automatically saved here in localStorage so you can move stages, reopen PDFs offline, and copy instant thank-you emails.
          </p>
        </div>

        {/* Quick Add Application */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <input
            type="text"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            placeholder="Job Title (e.g. Data Analyst)"
            aria-label="Add job title to tracker"
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
          <input
            type="text"
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            placeholder="Company (optional)"
            aria-label="Add company name to tracker"
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Role</span>
          </button>
        </div>
      </div>

      {/* 4-Column Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const items = documents.filter((d) => (d.status || 'Saved') === col.status);
          return (
            <div
              key={col.status}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col min-h-[260px]"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F172A]">
                    {col.status}
                  </h3>
                  <p className="text-[11px] text-slate-500">{col.subtitle}</p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[#0F172A] bg-white border border-slate-200 rounded-md px-2 py-0.5">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {items.length === 0 ? (
                  <div className="h-32 flex flex-col items-center justify-center text-center px-3 border border-dashed border-slate-200 rounded-xl bg-white/60">
                    <Briefcase className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-xs text-slate-500">
                      No roles in {col.status}
                    </span>
                  </div>
                ) : (
                  items.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-display text-sm font-bold text-[#0F172A] truncate">
                            {doc.jobTitle}
                          </h4>
                          <p className="text-xs text-slate-500 truncate">
                            {doc.companyName || doc.candidateName}
                            <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                            <span className="font-mono-tabular text-blue-600 font-semibold">
                              {doc.atsScore}%
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteDocument(doc.id)}
                          aria-label={`Remove ${doc.jobTitle}`}
                          className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Stage Move Selector */}
                      <div className="flex items-center justify-between gap-2">
                        <select
                          aria-label={`Move ${doc.jobTitle} stage`}
                          value={doc.status || 'Saved'}
                          onChange={(e) =>
                            onUpdateStatus(doc.id, e.target.value as JobTrackerStatus)
                          }
                          className="text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-blue-600 cursor-pointer"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.status} value={c.status}>
                              Stage: {c.status}
                            </option>
                          ))}
                        </select>

                        {doc.kit && (
                          <button
                            type="button"
                            onClick={() => onLoadDocument(doc)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-800 whitespace-nowrap cursor-pointer"
                          >
                            Open Kit
                          </button>
                        )}
                      </div>

                      {/* Quick Thank-You Email Copy + Unlocked Exports */}
                      <div className="pt-2 border-t border-slate-100 space-y-1.5">
                        {isUnlocked ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCopyThankYou(doc)}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              {copiedThankYouId === doc.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Thank-You Email Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Mail className="w-3 h-3 text-blue-600" />
                                  <span>Copy Interview Thank-You Email</span>
                                  <Copy className="w-3 h-3 text-slate-400" />
                                </>
                              )}
                            </button>

                            {doc.kit && !doc.kit.isRedactedPreview && (
                              <div className="grid grid-cols-3 gap-1">
                                <button
                                  type="button"
                                  onClick={() => downloadResumePdf(doc.kit!, doc.jobTitle)}
                                  className="inline-flex items-center justify-center gap-1 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-semibold cursor-pointer"
                                >
                                  <Download className="w-2.5 h-2.5" />
                                  <span>CV PDF</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadCoverLetterPdf(doc.kit!, doc.jobTitle)}
                                  className="inline-flex items-center justify-center gap-1 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-800 text-[10px] font-semibold cursor-pointer"
                                >
                                  <Download className="w-2.5 h-2.5" />
                                  <span>Letter</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadEditableWordDoc(doc.kit!, doc.jobTitle)}
                                  className="inline-flex items-center justify-center gap-1 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-semibold cursor-pointer"
                                >
                                  <FileText className="w-2.5 h-2.5" />
                                  <span>.doc</span>
                                </button>
                              </div>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenCheckout}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <Lock className="w-3 h-3 text-slate-500" />
                            <span>Pay to Unlock Exports &amp; Emails</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
