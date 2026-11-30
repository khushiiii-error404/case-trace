import { BookOpen, ExternalLink, RotateCcw, Send, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { LegalCase, SourceHighlightTarget, UserProfile } from '../types/case.ts';

interface LegalAssistantDrawerProps {
  open: boolean;
  legalCase: LegalCase | null;
  profile: UserProfile | null;
  onClose: () => void;
  onAskQuestion: (question: string) => Promise<void>;
  onClearHistory: () => Promise<void>;
  onInspectSource: (target: SourceHighlightTarget) => void;
}

const STARTER_PROMPTS = [
  'Evaluate electronic evidence admissibility under Section 63 BSA, 2023 (Sec. 65B IEA).',
  'Which Indian statutory provisions (BNS, Contract Act, CPC, IT Act) govern these claims?',
  'Draft targeted cross-examination questions exploiting the detected contradictions.',
  'Identify evidentiary gaps and burden-of-proof issues under BSA Sections 104–105.',
];

export function LegalAssistantDrawer({
  open,
  legalCase,
  profile,
  onClose,
  onAskQuestion,
  onClearHistory,
  onInspectSource,
}: LegalAssistantDrawerProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const messages = legalCase?.assistantMessages ?? [];

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages.length]);

  if (!open || !legalCase) return null;

  const submitPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setError(null);
    setInput('');
    try {
      await onAskQuestion(trimmed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach Indian Law Assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitPrompt(input);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Indian Law AI Assistant"
        className="relative z-10 w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col shadow-xl"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-900 shrink-0" aria-hidden="true" />
              <h2 className="font-editorial text-base font-semibold text-slate-900">
                Indian Law AI Assistant
              </h2>
            </div>
            <div className="mt-1 text-xs text-slate-500 truncate">
              {legalCase.title} · {profile?.statutePreference ?? 'BNS / BNSS / BSA (2023)'}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                title="Clear conversation"
                aria-label="Clear assistant conversation"
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
              aria-label="Close Indian Law AI Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50/60">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs font-semibold text-slate-900">
                  Case-Grounded Indian Legal Research
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Ask questions about the active case exhibits under Indian law—including{' '}
                  <span className="font-medium text-slate-800">
                    BNS 2023, BNSS 2023, BSA 2023
                  </span>
                  , IPC/CrPC/IEA cross-references, Indian Contract Act 1872, CPC 1908, and IT Act 2000.
                </p>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">
                  Suggested Indian Law Queries
                </div>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={sending}
                      onClick={() => submitPrompt(q)}
                      className="w-full text-left px-3.5 py-2.5 text-xs text-slate-800 bg-white border border-slate-200 hover:border-blue-900 hover:bg-blue-50/30 rounded-lg transition-colors leading-relaxed"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] bg-blue-950 text-white rounded-xl px-4 py-2.5 text-xs leading-relaxed">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>

                  {msg.applicableProvisions && msg.applicableProvisions.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100">
                      <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                        Applicable Indian Statutory Provisions
                      </div>
                      <ul className="space-y-1.5">
                        {msg.applicableProvisions.map((prov, idx) => (
                          <li
                            key={idx}
                            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                          >
                            <div className="font-semibold text-blue-950">
                              {prov.statute} ·{' '}
                              <span className="font-mono">{prov.section}</span>
                            </div>
                            <div className="mt-0.5 text-slate-600 leading-snug">
                              {prov.relevance}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.citedDocRefs && msg.citedDocRefs.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100">
                      <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                        Case Record Citations
                      </div>
                      <div className="space-y-1.5">
                        {msg.citedDocRefs.map((ref, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              onInspectSource({
                                docId: ref.docId,
                                page: ref.page,
                                excerpt: ref.excerpt,
                                contextTitle: 'Legal AI Citation',
                              })
                            }
                            className="w-full text-left px-3 py-2 bg-amber-50/50 border border-amber-200/80 hover:border-blue-900 rounded-lg transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-blue-900">
                              <span className="truncate">
                                {ref.docTitle} · p.{ref.page}
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </div>
                            <div className="mt-1 text-[11px] text-slate-700 italic line-clamp-2">
                              “{ref.excerpt}”
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <div className="text-[11px] font-medium text-slate-500">
                        Follow-up questions
                      </div>
                      {msg.suggestedFollowUps.map((q, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={sending}
                          onClick={() => submitPrompt(q)}
                          className="block w-full text-left text-xs text-blue-900 hover:text-blue-700 hover:underline"
                        >
                          → {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )
          )}

          {sending && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-500">
              Analyzing Indian statutes and case exhibits...
            </div>
          )}

          {error && (
            <div className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Composer */}
        <div className="p-4 bg-white border-t border-slate-200 shrink-0">
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submitPrompt(input);
                }
              }}
              placeholder="Ask about BNS/BNSS/BSA sections, Contract Act, Sec. 63 electronic proof..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-900 resize-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send legal query"
              className="px-3.5 py-2.5 bg-blue-950 hover:bg-blue-900 disabled:opacity-50 text-white rounded-lg transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="mt-2 text-[11px] text-slate-400">
            AI research assistant for Indian legal analysis. Verify citations against official Gazette texts.
          </p>
        </div>
      </aside>
    </div>
  );
}
