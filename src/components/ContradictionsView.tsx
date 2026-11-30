import { AlertTriangle, CheckCircle2, ExternalLink, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import type { LegalCase, SourceHighlightTarget } from '../types/case.ts';

interface ContradictionsViewProps {
  legalCase: LegalCase;
  onInspectSource: (target: SourceHighlightTarget) => void;
  onToggleResolveContradiction: (contradictionId: string, resolved: boolean) => Promise<void>;
}

export function ContradictionsView({
  legalCase,
  onInspectSource,
  onToggleResolveContradiction,
}: ContradictionsViewProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const insufficientClaims = legalCase.claims.filter(
    (c) => c.status === 'insufficient_evidence',
  );

  const handleToggle = async (id: string, nextResolved: boolean) => {
    setUpdatingId(id);
    try {
      await onToggleResolveContradiction(id, nextResolved);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
      {/* Section 1: Cross-Document Contradictions */}
      <section>
        <div className="pb-5 border-b border-slate-200">
          <h2 className="font-editorial text-2xl font-semibold text-slate-900">
            Cross-Document Contradictions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Conflicting factual statements identified across witness testimony, filings, and objective logs.
          </p>
        </div>

        {legalCase.contradictions.length === 0 ? (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            No cross-document contradictions detected in the current document set.
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {legalCase.contradictions.map((con) => (
              <article
                key={con.id}
                className={`bg-white border rounded-xl p-6 ${
                  con.resolved ? 'border-slate-200 opacity-85' : 'border-red-300'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      {con.resolved ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reviewed / Resolved</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-red-700 uppercase">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{con.severity} severity conflict</span>
                        </span>
                      )}
                      {con.affectedClaimIds.length > 0 && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-500 font-mono tabular-nums">
                            Affects {con.affectedClaimIds.length}{' '}
                            {con.affectedClaimIds.length === 1 ? 'claim' : 'claims'}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-editorial text-xl font-semibold text-slate-900">
                      {con.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    disabled={updatingId === con.id}
                    onClick={() => handleToggle(con.id, !con.resolved)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      con.resolved
                        ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {con.resolved ? 'Reopen Conflict' : 'Mark Reviewed'}
                  </button>
                </div>

                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{con.description}</p>

                {/* Side-by-side statement comparison */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Statement A · {con.statementA.speakerOrSource}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                        {con.statementA.docTitle} · p.{con.statementA.page}
                      </div>
                      <blockquote className="mt-3 text-xs text-slate-800 italic leading-relaxed">
                        “{con.statementA.excerpt}”
                      </blockquote>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onInspectSource({
                          docId: con.statementA.docId,
                          page: con.statementA.page,
                          excerpt: con.statementA.excerpt,
                          contextTitle: `${con.title} · Statement A`,
                        })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-900 hover:text-blue-700 self-start"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verify Statement A</span>
                    </button>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Statement B · {con.statementB.speakerOrSource}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                        {con.statementB.docTitle} · p.{con.statementB.page}
                      </div>
                      <blockquote className="mt-3 text-xs text-slate-800 italic leading-relaxed">
                        “{con.statementB.excerpt}”
                      </blockquote>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onInspectSource({
                          docId: con.statementB.docId,
                          page: con.statementB.page,
                          excerpt: con.statementB.excerpt,
                          contextTitle: `${con.title} · Statement B`,
                        })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-900 hover:text-blue-700 self-start"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verify Statement B</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Evidentiary Analysis: </span>
                  {con.analysis}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Claims with Insufficient Supporting Evidence */}
      <section>
        <div className="pb-5 border-b border-slate-200">
          <h2 className="font-editorial text-2xl font-semibold text-slate-900">
            Claims Lacking Supporting Evidence
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Assertions requiring additional discovery, documentary corroboration, or forensic records.
          </p>
        </div>

        {insufficientClaims.length === 0 ? (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            All extracted claims either have supporting evidence or are directly contradicted.
          </div>
        ) : (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 w-24">Code</th>
                    <th className="py-3 px-4">Claim &amp; Missing Support</th>
                    <th className="py-3 px-4 w-44">Asserted By</th>
                    <th className="py-3 px-4 w-48 text-right">Source Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {insufficientClaims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 align-top font-mono text-xs font-semibold text-amber-800 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{claim.code}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-semibold text-slate-900">{claim.title}</div>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {claim.reasoning}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-slate-700">
                        {claim.assertedBy}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right">
                        <button
                          type="button"
                          onClick={() =>
                            onInspectSource({
                              docId: claim.sourceDocId,
                              page: claim.sourcePage,
                              excerpt: claim.verbatimPassage,
                              contextTitle: `${claim.code} · Unsupported Claim`,
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-900 hover:text-blue-700"
                        >
                          <span className="truncate max-w-[140px]">
                            {claim.sourceDocTitle} (p.{claim.sourcePage})
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
