import { LogOut, Plus, Scale, Settings, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { LegalCase, UserProfile } from '../types/case.ts';

interface CaseSidebarProps {
  cases: LegalCase[];
  activeCaseId: string;
  profile: UserProfile | null;
  onSelectCase: (id: string) => void;
  onOpenNewCase: () => void;
  onDeleteCase: (id: string) => void;
  onOpenProfile: () => void;
  onSignOut: () => Promise<void>;
  onOpenWebsite?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function CaseSidebar({
  cases,
  activeCaseId,
  profile,
  onSelectCase,
  onOpenNewCase,
  onDeleteCase,
  onOpenProfile,
  onSignOut,
  onOpenWebsite,
  mobileOpen,
  onCloseMobile,
}: CaseSidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const initials = (profile?.fullName || 'KB')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#FCFBF8] border-r border-[#E4DDD0]">
      <div className="flex items-center justify-between px-5 h-14 border-b border-[#E4DDD0] shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenWebsite?.();
            onCloseMobile();
          }}
          title="CaseTrace Home"
          className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-80 transition-opacity"
        >
          <Scale className="w-4 h-4 text-[#8B5E2A] shrink-0" aria-hidden="true" />
          <span className="font-editorial text-lg font-semibold tracking-tight text-[#181614] whitespace-nowrap">
            CaseTrace
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-[#575148] hover:text-[#181614] rounded-md focus-visible:outline-2 focus-visible:outline-[#162B5A]"
          aria-label="Close case sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 border-b border-[#E4DDD0]">
        <button
          type="button"
          onClick={onOpenNewCase}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162B5A]"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>New Case</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="px-2 pb-2 text-xs font-medium text-[#6E6254]">
          Case Dossiers ({cases.length})
        </div>

        <ul className="space-y-1">
          {cases.map((item) => {
            const isActive = item.id === activeCaseId;
            const conflictCount = item.contradictions.filter((c) => !c.resolved).length;
            const isConfirming = confirmDeleteId === item.id;

            return (
              <li key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCase(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#162B5A] ${
                    isActive
                      ? 'bg-[#EFE9DD] text-[#181614]'
                      : 'text-[#4D473F] hover:bg-[#F4F0E8] hover:text-[#181614]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold leading-snug line-clamp-2 pr-5">
                      {item.title}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#6E6254] tabular-nums">
                    <span>{item.documents.length} docs</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.claims.length} claims</span>
                    {conflictCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#8B2626] font-medium">
                          {conflictCount} {conflictCount === 1 ? 'conflict' : 'conflicts'}
                        </span>
                      </>
                    )}
                  </div>
                </button>

                {!isConfirming && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(item.id);
                    }}
                    title="Delete case"
                    aria-label={`Delete ${item.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute top-2.5 right-2 p-1 text-[#7A7368] hover:text-[#8B2626] rounded transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                {isConfirming && (
                  <div className="mt-1 px-3 py-2 bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#7F1D1D] font-medium">Remove case?</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCase(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 bg-[#8B2626] text-white font-medium rounded hover:bg-[#701D1D]"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 text-[#4D473F] hover:text-[#181614] font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* User Profile & Sign-Out Anchor */}
      <div className="p-3 border-t border-[#E4DDD0] shrink-0 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            onOpenProfile();
            onCloseMobile();
          }}
          className="flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-[#F4F0E8] transition-colors text-left focus-visible:outline-2 focus-visible:outline-[#162B5A]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#162B5A] text-[#FAF8F4] flex items-center justify-center text-xs font-mono font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#181614] truncate">
                {profile?.fullName || 'Counsel Profile'}
              </div>
              <div className="text-[11px] text-[#6E6254] truncate">
                {profile?.role || 'Indian Legal Workspace'}
              </div>
            </div>
          </div>
          <Settings className="w-3.5 h-3.5 text-[#7A7368] shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            onSignOut();
            onCloseMobile();
          }}
          title="Sign out"
          aria-label="Sign out"
          className="p-2 text-[#6E6254] hover:text-[#8B2626] hover:bg-[#FDF2F2] rounded-lg transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#162B5A]"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 h-full">{sidebarBody}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
