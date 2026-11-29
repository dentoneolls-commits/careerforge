import { Briefcase, FileCheck2, FolderOpen, Mic, ScanSearch } from 'lucide-react';

interface MobileBottomNavProps {
  savedCount: number;
  onNavigateSection: (sectionId: string) => void;
  onOpenSavedFiles: () => void;
}

export function MobileBottomNav({
  savedCount,
  onNavigateSection,
  onOpenSavedFiles,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile App Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 h-14 px-1 flex items-center justify-around"
    >
      <button
        type="button"
        onClick={() => onNavigateSection('ats-scanner')}
        className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 text-slate-600 hover:text-[#2563EB] text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ScanSearch className="w-4 h-4" />
        <span>Scanner</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('resume-builder')}
        className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 text-slate-600 hover:text-[#2563EB] text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
      >
        <FileCheck2 className="w-4 h-4" />
        <span>Kit</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('interview-prep')}
        className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 text-slate-600 hover:text-[#2563EB] text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Mic className="w-4 h-4" />
        <span>Studio</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('job-tracker')}
        className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 text-slate-600 hover:text-[#2563EB] text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Briefcase className="w-4 h-4" />
        <span>Tracker</span>
      </button>

      <button
        type="button"
        onClick={onOpenSavedFiles}
        className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 text-[#0F172A] hover:text-[#2563EB] text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
      >
        <FolderOpen className="w-4 h-4 text-[#2563EB]" />
        <span>Saved{savedCount > 0 ? ` (${savedCount})` : ''}</span>
      </button>
    </nav>
  );
}
