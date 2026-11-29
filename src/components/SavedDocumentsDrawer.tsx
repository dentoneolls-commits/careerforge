import {
  CheckCircle2,
  Download,
  FileText,
  FolderOpen,
  Lock,
  Trash2,
  X,
} from 'lucide-react';
import type { SavedDocumentEntry } from '../types/career';
import {
  downloadCoverLetterPdf,
  downloadEditableWordDoc,
  downloadResumePdf,
} from '../utils/exportUtils';

interface SavedDocumentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  documents: SavedDocumentEntry[];
  isUnlocked: boolean;
  onLoadDocument: (doc: SavedDocumentEntry) => void;
  onDeleteDocument: (id: string) => void;
  onOpenCheckout: () => void;
}

export function SavedDocumentsDrawer({
  isOpen,
  onClose,
  documents,
  isUnlocked,
  onLoadDocument,
  onDeleteDocument,
  onOpenCheckout,
}: SavedDocumentsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-files-title"
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 id="saved-files-title" className="font-display text-base font-bold">
              My Saved Files &amp; History
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Cached locally for instant offline reopening
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved files drawer"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {documents.length === 0 ? (
            <div className="text-center py-14 px-4 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
              <FolderOpen className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
              <p className="font-display text-sm font-bold text-[#0F172A]">
                No Saved Applications Yet
              </p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Run a free ATS scan on any job description and your tailored 5-in-1 resume kit will automatically save here for offline access.
              </p>
            </div>
          ) : (
            documents.map((doc) => {
              const dateLabel = new Date(doc.savedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              const canDownload = Boolean(
                isUnlocked && doc.kit && !doc.kit.isRedactedPreview
              );
              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500 font-medium">
                        <span>{dateLabel}</span>
                        <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                        <span className="font-mono-tabular text-blue-600 font-semibold">
                          ATS {doc.atsScore}% &rarr; {doc.projectedAtsScore}%
                        </span>
                      </p>
                      <h3 className="font-display text-sm font-bold text-[#0F172A] mt-0.5 truncate">
                        {doc.jobTitle || 'Target Role Application'}
                      </h3>
                      <p className="text-xs text-slate-600 truncate">
                        {doc.candidateName}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteDocument(doc.id)}
                      aria-label={`Delete ${doc.jobTitle}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        canDownload ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {canDownload ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Unlocked</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Locked Preview</span>
                        </>
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        onLoadDocument(doc);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Reopen Kit
                    </button>
                  </div>

                  {canDownload && doc.kit ? (
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => downloadResumePdf(doc.kit!, doc.jobTitle)}
                        className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Resume PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadCoverLetterPdf(doc.kit!, doc.jobTitle)}
                        className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Cover PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadEditableWordDoc(doc.kit!, doc.jobTitle)}
                        className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Word .doc</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCheckout();
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Lock className="w-3 h-3 text-slate-500" />
                      <span>Locked — Pay to Download PDF &amp; Word</span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
