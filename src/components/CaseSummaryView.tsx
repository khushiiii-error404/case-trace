import { Download, Printer } from 'lucide-react';
import type { LegalCase } from '../types/case.ts';
import { buildMarkdownBrief, downloadTextFile } from '../utils/exportBrief.ts';

interface CaseSummaryViewProps {
  legalCase: LegalCase;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
}

export function CaseSummaryView({
  legalCase,
  onRunAnalysis,
  isAnalyzing,
}: CaseSummaryViewProps) {
  if (!legalCase.summary) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h3 className="font-editorial text-xl font-semibold text-slate-900">
            No Structured Case Summary Yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Run AI analysis on the uploaded documents to generate a structured legal brief covering undisputed facts, disputed issues, key parties, and review recommendations.
          </p>
          {legalCase.documents.length > 0 && (
            <button
              type="button"
              onClick={onRunAnalysis}
              disabled={isAnalyzing}
              className="mt-5 px-4 py-2 text-sm font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors"
            >
              {isAnalyzing ? 'Analyzing Documents...' : 'Generate Case Summary'}
            </button>
          )}
        </div>
      </div>
    );
  }

  const supportedCount = legalCase.claims.filter((c) => c.status === 'supported').length;
  const contradictedCount = legalCase.claims.filter((c) => c.status === 'contradicted').length;
  const insufficientCount = legalCase.claims.filter(
    (c) => c.status === 'insufficient_evidence',
  ).length;

  const handleDownloadBrief = () => {
    const slug = legalCase.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadTextFile(`${slug || 'case'}-brief.md`, buildMarkdownBrief(legalCase));
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-mono text-slate-500 tabular-nums">
            {[legalCase.caseNumber, legalCase.jurisdiction, legalCase.category]
              .filter(Boolean)
              .join(' · ')}
          </div>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-slate-900">
            {legalCase.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleDownloadBrief}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Brief (.md)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-950 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print Brief</span>
          </button>
        </div>
      </div>

      {/* Case Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500">Total Claims</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {legalCase.claims.length}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Supported Claims</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-700 font-mono tabular-nums">
            {supportedCount}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Contradicted Claims</div>
          <div className="mt-1 text-2xl font-semibold text-red-700 font-mono tabular-nums">
            {contradictedCount}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Insufficient Support</div>
          <div className="mt-1 text-2xl font-semibold text-amber-700 font-mono tabular-nums">
            {insufficientCount}
          </div>
        </div>
      </div>

      {/* Executive Overview */}
      <section>
        <h3 className="font-editorial text-lg font-semibold text-slate-900">
          Executive Overview
        </h3>
        <p className="mt-2.5 text-[15px] text-slate-700 leading-7 max-w-3xl">
          {legalCase.summary.overview}
        </p>
      </section>

      {/* Undisputed Facts & Disputed Issues */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-editorial text-base font-semibold text-slate-900">
            Undisputed Facts
          </h3>
          {legalCase.summary.undisputedFacts.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">None recorded.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700 leading-relaxed list-disc pl-4">
              {legalCase.summary.undisputedFacts.map((fact, idx) => (
                <li key={idx}>{fact}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-editorial text-base font-semibold text-slate-900">
            Disputed Issues
          </h3>
          {legalCase.summary.disputedIssues.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">None recorded.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700 leading-relaxed list-disc pl-4">
              {legalCase.summary.disputedIssues.map((issue, idx) => (
                <li key={idx}>{issue}</li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Involved Parties & Witnesses */}
      {legalCase.people.length > 0 && (
        <section>
          <h3 className="font-editorial text-lg font-semibold text-slate-900 mb-3">
            Involved Parties &amp; Witnesses
          </h3>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 px-4">Affiliation</th>
                    <th className="py-2.5 px-4">Case Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {legalCase.people.map((person) => (
                    <tr key={person.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {person.name}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{person.role}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{person.affiliation}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{person.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Review Recommendations */}
      {legalCase.summary.reviewRecommendations.length > 0 && (
        <section className="bg-slate-50 border border-slate-200 rounded-xl p-5">
          <h3 className="font-editorial text-base font-semibold text-slate-900">
            Items Requiring Further Verification
          </h3>
          <ol className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed list-decimal pl-5">
            {legalCase.summary.reviewRecommendations.map((rec, idx) => (
              <li key={idx}>{rec}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
