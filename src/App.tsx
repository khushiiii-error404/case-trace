/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { BookOpen, Menu, Plus, Sparkles, User as UserIcon, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CaseSidebar } from './components/CaseSidebar.tsx';
import { CaseSummaryView } from './components/CaseSummaryView.tsx';
import { ContradictionsView } from './components/ContradictionsView.tsx';
import { DocumentsView } from './components/DocumentsView.tsx';
import { EvidenceMapView } from './components/EvidenceMapView.tsx';
import { LandingAuthPage } from './components/LandingAuthPage.tsx';
import { LegalAssistantDrawer } from './components/LegalAssistantDrawer.tsx';
import { AddDocumentModal, NewCaseModal } from './components/Modals.tsx';
import { SourceDrawer } from './components/SourceDrawer.tsx';
import { TimelineView } from './components/TimelineView.tsx';
import { UserProfileModal } from './components/UserProfileModal.tsx';
import { auth, googleProvider } from './firebase.ts';
import {
  addDocumentToFirestore,
  appendAssistantExchangeToFirestore,
  clearAssistantMessagesInFirestore,
  createCaseInFirestore,
  deleteCaseFromFirestore,
  deleteDocumentFromFirestore,
  ensureUserProfile,
  saveCaseAnalysisToFirestore,
  saveClaimsToFirestore,
  saveContradictionsToFirestore,
  saveUserProfile,
  seedInitialCasesIfEmpty,
  subscribeUserCases,
} from './services/firestoreService.ts';
import type {
  ClaimStatus,
  DocType,
  LegalCase,
  SourceHighlightTarget,
  UserProfile,
} from './types/case.ts';

type WorkspaceTab = 'map' | 'timeline' | 'contradictions' | 'summary' | 'documents';

async function parseApiJson<T>(res: Response, fallbackError: string): Promise<T> {
  const raw = await res.text();
  if (!raw) {
    if (!res.ok) {
      throw new Error(`${fallbackError} (HTTP ${res.status})`);
    }
    return {} as T;
  }
  try {
    const parsed = JSON.parse(raw) as T & { error?: string };
    if (!res.ok) {
      throw new Error(parsed.error || `${fallbackError} (HTTP ${res.status})`);
    }
    return parsed;
  } catch (err: unknown) {
    if (err instanceof SyntaxError) {
      throw new Error(
        res.status === 413
          ? 'Case payload is too large for a single request. Try removing unused exhibits or splitting large files.'
          : res.status === 403
            ? 'Access blocked or Gemini API key rejected (HTTP 403). Check your GEMINI_API_KEY in Settings > Secrets and reload the page.'
            : `Server returned an unexpected response (HTTP ${res.status}). Please retry in a moment.`,
      );
    }
    throw err;
  }
}

export default function App() {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cases, setCases] = useState<LegalCase[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('map');
  const [loading, setLoading] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const [newCaseOpen, setNewCaseOpen] = useState<boolean>(false);
  const [addDocOpen, setAddDocOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [assistantOpen, setAssistantOpen] = useState<boolean>(false);
  const [showWebsite, setShowWebsite] = useState<boolean>(false);
  const [sourceTarget, setSourceTarget] = useState<SourceHighlightTarget | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (!user) {
        setCases([]);
        setProfile(null);
        setActiveCaseId('');
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    if (!currentUser.emailVerified) {
      setAuthError('Your account email must be verified before opening private chambers.');
      setLoading(false);
      return;
    }

    let active = true;
    let unsubscribeCases: (() => void) | null = null;
    setLoading(true);
    setErrorBanner(null);

    (async () => {
      try {
        const loadedProfile = await ensureUserProfile(currentUser);
        if (!active) return;
        setProfile(loadedProfile);

        await seedInitialCasesIfEmpty(currentUser.uid, currentUser.email);
        if (!active) return;

        unsubscribeCases = subscribeUserCases(
          currentUser.uid,
          (list) => {
            if (!active) return;
            setCases(list);
            setActiveCaseId((prev) => {
              if (prev && list.some((c) => c.id === prev)) return prev;
              return list[0]?.id ?? '';
            });
            setLoading(false);
          },
          (err) => {
            if (!active) return;
            setErrorBanner(err.message || 'Unable to synchronize cases from Firestore.');
            setLoading(false);
          },
        );
      } catch (err: unknown) {
        if (!active) return;
        setErrorBanner(
          err instanceof Error ? err.message : 'Unable to initialize your legal chambers.',
        );
        setLoading(false);
      }
    })();

    return () => {
      active = false;
      if (unsubscribeCases) {
        unsubscribeCases();
      }
    };
  }, [currentUser]);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? cases[0] ?? null,
    [cases, activeCaseId],
  );

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  };

  const handleSignOut = async () => {
    setErrorBanner(null);
    setSourceTarget(null);
    setAssistantOpen(false);
    setProfileOpen(false);
    setShowWebsite(false);
    await signOut(auth);
  };

  const handleSaveProfile = async (next: Omit<UserProfile, 'updatedAt'>) => {
    if (!currentUser) return;
    const saved = await saveUserProfile(currentUser.uid, next);
    setProfile(saved);
  };

  const handleCreateCase = async (payload: {
    title: string;
    caseNumber: string;
    jurisdiction: string;
    category: string;
    description: string;
  }) => {
    if (!currentUser) return;
    const newId = await createCaseInFirestore(currentUser.uid, payload);
    setActiveCaseId(newId);
    setActiveTab('documents');
  };

  const handleDeleteCase = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteCaseFromFirestore(currentUser.uid, id);
      if (activeCaseId === id) {
        const remaining = cases.filter((c) => c.id !== id);
        setActiveCaseId(remaining[0]?.id ?? '');
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete case.');
    }
  };

  const handleUploadFile = async (payload: {
    file: File;
    title: string;
    docType: DocType;
  }) => {
    if (!currentUser || !activeCase) return;
    const form = new FormData();
    form.append('file', payload.file);
    form.append('title', payload.title);
    form.append('docType', payload.docType);

    const res = await fetch('/api/extract-pdf', {
      method: 'POST',
      body: form,
    });
    const data = await parseApiJson<{
      document: Parameters<typeof addDocumentToFirestore>[2];
    }>(res, 'Failed to process document.');
    await addDocumentToFirestore(currentUser.uid, activeCase.id, data.document);
  };

  const handleUploadText = async (payload: {
    title: string;
    docType: DocType;
    content: string;
  }) => {
    if (!currentUser || !activeCase) return;
    const res = await fetch('/api/extract-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await parseApiJson<{
      document: Parameters<typeof addDocumentToFirestore>[2];
    }>(res, 'Failed to save document.');
    await addDocumentToFirestore(currentUser.uid, activeCase.id, data.document);
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!activeCase) return;
    try {
      await deleteDocumentFromFirestore(activeCase.id, docId);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to remove document.');
    }
  };

  const handleRunAnalysis = async () => {
    if (!activeCase || isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorBanner(null);
    try {
      const compactCase: LegalCase = {
        ...activeCase,
        documents: activeCase.documents.map((d) => ({ ...d, fullText: '' })),
        assistantMessages: [],
      };
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ legalCase: compactCase }),
      });
      const data = await parseApiJson<Parameters<typeof saveCaseAnalysisToFirestore>[1]>(
        res,
        'AI analysis failed.',
      );
      await saveCaseAnalysisToFirestore(activeCase.id, data);
      if (activeTab === 'documents') {
        setActiveTab('map');
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'AI analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateClaim = async (
    claimId: string,
    payload: { status: ClaimStatus; reviewerNote: string },
  ) => {
    if (!activeCase) return;
    try {
      const nextClaims = activeCase.claims.map((c) =>
        c.id === claimId
          ? { ...c, status: payload.status, reviewerNote: payload.reviewerNote }
          : c,
      );
      await saveClaimsToFirestore(activeCase.id, nextClaims);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update claim.');
    }
  };

  const handleToggleResolveContradiction = async (
    contradictionId: string,
    resolved: boolean,
  ) => {
    if (!activeCase) return;
    try {
      const nextContradictions = activeCase.contradictions.map((c) =>
        c.id === contradictionId ? { ...c, resolved } : c,
      );
      await saveContradictionsToFirestore(activeCase.id, nextContradictions);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update contradiction.');
    }
  };

  const handleAskAssistant = async (question: string) => {
    if (!currentUser || !activeCase) return;
    const compactCase: LegalCase = {
      ...activeCase,
      documents: activeCase.documents.map((d) => ({ ...d, fullText: '' })),
      assistantMessages: [],
    };
    const res = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        legalCase: compactCase,
        profile,
        question,
        history: (activeCase.assistantMessages ?? []).slice(-6),
      }),
    });
    const data = await parseApiJson<{
      answer: string;
      applicableProvisions?: Parameters<typeof appendAssistantExchangeToFirestore>[3]['applicableProvisions'];
      citedDocRefs?: Parameters<typeof appendAssistantExchangeToFirestore>[3]['citedDocRefs'];
      suggestedFollowUps?: string[];
    }>(res, 'Assistant request failed.');
    await appendAssistantExchangeToFirestore(currentUser.uid, activeCase.id, question, {
      content: data.answer,
      applicableProvisions: data.applicableProvisions ?? [],
      citedDocRefs: data.citedDocRefs ?? [],
      suggestedFollowUps: data.suggestedFollowUps ?? [],
    });
  };

  const handleClearAssistant = async () => {
    if (!currentUser || !activeCase) return;
    try {
      await clearAssistantMessagesInFirestore(currentUser.uid, activeCase.id);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to clear assistant history.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="font-editorial text-2xl font-semibold text-slate-900">CaseTrace</div>
          <div className="text-xs font-mono text-slate-500">Opening Chambers...</div>
        </div>
      </div>
    );
  }

  if (!currentUser || !currentUser.emailVerified || showWebsite) {
    return (
      <LandingAuthPage
        onGoogleSignIn={handleGoogleSignIn}
        authError={authError}
        isSignedIn={Boolean(currentUser && currentUser.emailVerified)}
        onEnterWorkspace={() => setShowWebsite(false)}
      />
    );
  }

  const openConflictsCount = activeCase
    ? activeCase.contradictions.filter((c) => !c.resolved).length
    : 0;
  const gapCount = activeCase
    ? activeCase.claims.filter((c) => c.status === 'insufficient_evidence').length
    : 0;

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F7F4EE] text-[#181614]">
      <CaseSidebar
        cases={cases}
        activeCaseId={activeCase?.id ?? ''}
        profile={profile}
        onSelectCase={(id) => {
          setActiveCaseId(id);
          setErrorBanner(null);
        }}
        onOpenNewCase={() => setNewCaseOpen(true)}
        onDeleteCase={handleDeleteCase}
        onOpenProfile={() => setProfileOpen(true)}
        onSignOut={handleSignOut}
        onOpenWebsite={() => setShowWebsite(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top Header */}
        <header className="h-14 px-4 sm:px-6 bg-[#FCFBF8] border-b border-[#E4DDD0] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 text-[#575148] hover:text-[#181614] rounded-md"
              aria-label="Open case list"
            >
              <Menu className="w-5 h-5" />
            </button>

            {activeCase ? (
              <div className="min-w-0 flex items-center gap-2 text-sm">
                <span className="text-[#8B5E2A] hidden sm:inline shrink-0">Docket</span>
                <span className="text-[#CFC5B4] hidden sm:inline shrink-0" aria-hidden="true">
                  /
                </span>
                <h1 className="font-editorial text-base font-semibold text-[#181614] truncate">
                  {activeCase.title}
                </h1>
                {activeCase.caseNumber && (
                  <>
                    <span className="text-[#CFC5B4] hidden md:inline shrink-0" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden md:inline font-mono text-xs text-[#6E6254] tabular-nums shrink-0">
                      {activeCase.caseNumber}
                    </span>
                  </>
                )}
              </div>
            ) : (
              <span className="font-editorial text-base font-semibold text-[#181614]">
                CaseTrace Chambers
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeCase && (
              <>
                <button
                  type="button"
                  onClick={() => setAddDocOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#3A352E] bg-[#FCFBF8] border border-[#DDD5C7] hover:bg-[#F2EDE3] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Add Document</span>
                  <span className="sm:hidden">Doc</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAssistantOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#162B5A] bg-[#EFE9DD] hover:bg-[#E5DEC9] border border-[#DDD5C7] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Indian Law AI</span>
                </button>

                <button
                  type="button"
                  onClick={handleRunAnalysis}
                  disabled={isAnalyzing || activeCase.documents.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Case'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              title="Counsel & Researcher Profile"
              aria-label="Open User Profile"
              className="p-1.5 text-[#575148] hover:text-[#181614] hover:bg-[#F2EDE3] border border-[#DDD5C7] rounded-lg transition-colors shrink-0"
            >
              <UserIcon className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Workspace Navigation Tabs */}
        {activeCase && (
          <nav
            aria-label="Case Workspace Views"
            className="px-4 sm:px-6 bg-[#FCFBF8] border-b border-[#E4DDD0] flex items-center justify-between gap-4 overflow-x-auto shrink-0 no-print"
          >
            <div className="flex items-center gap-6">
              {(
                [
                  { id: 'map', label: 'Evidence Map' },
                  {
                    id: 'timeline',
                    label: `Timeline (${activeCase.timeline.length})`,
                  },
                  {
                    id: 'contradictions',
                    label: `Contradictions & Gaps (${openConflictsCount + gapCount})`,
                  },
                  { id: 'summary', label: 'Case Summary' },
                  {
                    id: 'documents',
                    label: `Source Documents (${activeCase.documents.length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'border-[#162B5A] text-[#162B5A] font-semibold'
                        : 'border-transparent text-[#575148] hover:text-[#181614]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeCase.lastAnalyzedAt && (
              <div className="hidden xl:block text-xs text-[#7A7368] font-mono tabular-nums whitespace-nowrap shrink-0">
                {profile?.statutePreference ?? 'BNS / BNSS / BSA'} · Analyzed{' '}
                {new Date(activeCase.lastAnalyzedAt).toLocaleDateString()}
              </div>
            )}
          </nav>
        )}

        {/* Error Banner */}
        {errorBanner && (
          <div className="px-6 py-2.5 bg-[#FDF2F2] border-b border-[#E5B8B8] flex items-center justify-between gap-4 text-xs text-[#7F1D1D] shrink-0">
            <span className="break-words">{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="p-1 text-[#8B2626] hover:text-[#7F1D1D] rounded shrink-0"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 min-h-0 overflow-y-auto">
          {loading ? (
            <div className="p-8 max-w-4xl mx-auto space-y-4">
              <div className="h-7 w-64 bg-[#E4DDD0] rounded animate-pulse" />
              <div className="h-4 w-96 bg-[#E4DDD0] rounded animate-pulse" />
              <div className="h-72 bg-[#FCFBF8] border border-[#E4DDD0] rounded-xl animate-pulse" />
            </div>
          ) : !activeCase ? (
            <div className="h-full flex items-center justify-center p-8">
              <div className="max-w-md text-center bg-[#FCFBF8] border border-[#DDD5C7] rounded-xl p-8">
                <div className="text-xs font-mono text-[#8B5E2A]">
                  Private Chambers · Indian Law Docket
                </div>
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#181614]">
                  Open Your First Case Brief
                </h2>
                <p className="mt-2 text-sm text-[#575148] leading-relaxed">
                  Create a case workspace to upload plaints, FIRs, affidavits, or exhibits and map
                  claims to evidence under Indian law.
                </p>
                <button
                  type="button"
                  onClick={() => setNewCaseOpen(true)}
                  className="mt-6 px-5 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] rounded-lg transition-colors"
                >
                  Create New Case
                </button>
              </div>
            </div>
          ) : activeTab === 'map' ? (
            <EvidenceMapView
              legalCase={activeCase}
              onInspectSource={setSourceTarget}
              onUpdateClaim={handleUpdateClaim}
              onRunAnalysis={handleRunAnalysis}
              onAddDocument={() => setAddDocOpen(true)}
              isAnalyzing={isAnalyzing}
            />
          ) : activeTab === 'timeline' ? (
            <TimelineView
              legalCase={activeCase}
              onInspectSource={setSourceTarget}
              onRunAnalysis={handleRunAnalysis}
              isAnalyzing={isAnalyzing}
            />
          ) : activeTab === 'contradictions' ? (
            <ContradictionsView
              legalCase={activeCase}
              onInspectSource={setSourceTarget}
              onToggleResolveContradiction={handleToggleResolveContradiction}
            />
          ) : activeTab === 'summary' ? (
            <CaseSummaryView
              legalCase={activeCase}
              onRunAnalysis={handleRunAnalysis}
              isAnalyzing={isAnalyzing}
            />
          ) : (
            <DocumentsView
              legalCase={activeCase}
              onAddDocument={() => setAddDocOpen(true)}
              onDeleteDocument={handleDeleteDocument}
            />
          )}
        </main>
      </div>

      {/* Indian Law AI Legal Assistant Drawer */}
      <LegalAssistantDrawer
        open={assistantOpen}
        legalCase={activeCase}
        profile={profile}
        onClose={() => setAssistantOpen(false)}
        onAskQuestion={handleAskAssistant}
        onClearHistory={handleClearAssistant}
        onInspectSource={setSourceTarget}
      />

      {/* Source Document Verification Drawer */}
      <SourceDrawer
        target={sourceTarget}
        documents={activeCase?.documents ?? []}
        onClose={() => setSourceTarget(null)}
      />

      {/* Modals */}
      <UserProfileModal
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSave={handleSaveProfile}
        onSignOut={handleSignOut}
      />

      <NewCaseModal
        open={newCaseOpen}
        onClose={() => setNewCaseOpen(false)}
        onCreate={handleCreateCase}
      />

      <AddDocumentModal
        open={addDocOpen}
        onClose={() => setAddDocOpen(false)}
        onUploadFile={handleUploadFile}
        onUploadText={handleUploadText}
      />
    </div>
  );
}
