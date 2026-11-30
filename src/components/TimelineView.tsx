import { AlertTriangle, Calendar, ExternalLink, MapPin, Users } from 'lucide-react';
import { useState } from 'react';
import type { LegalCase, SourceHighlightTarget } from '../types/case.ts';

interface TimelineViewProps {
  legalCase: LegalCase;
  onInspectSource: (target: SourceHighlightTarget) => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
}

export function TimelineView({
  legalCase,
  onInspectSource,
  onRunAnalysis,
  isAnalyzing,
}: TimelineViewProps) {
  const [onlyDiscrepancies, setOnlyDiscrepancies] = useState(false);

  if (legalCase.timeline.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h3 className="font-editorial text-xl font-semibold text-slate-900">
            No Chronological Events Extracted
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Run AI analysis on your uploaded documents to extract dated events, involved witnesses, and timeline discrepancies.
          </p>
          {legalCase.documents.length > 0 && (
            <button
              type="button"
              onClick={onRunAnalysis}
              disabled={isAnalyzing}
              className="mt-5 px-4 py-2 text-sm font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors"
            >
              {isAnalyzing ? 'Analyzing Documents...' : 'Run AI Analysis'}
            </button>
          )}
        </div>
      </div>
    );
  }

  const events = onlyDiscrepancies
    ? legalCase.timeline.filter((t) => t.hasDiscrepancy)
    : legalCase.timeline;

  const discrepancyCount = legalCase.timeline.filter((t) => t.hasDiscrepancy).length;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-slate-900">
            Chronological Case Timeline
          </h2>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {legalCase.timeline.length} dated events · {discrepancyCount}{' '}
            {discrepancyCount === 1 ? 'discrepancy' : 'discrepancies'} flagged across exhibits
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setOnlyDiscrepancies(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              !onlyDiscrepancies
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Events
          </button>
          <button
            type="button"
            onClick={() => setOnlyDiscrepancies(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              onlyDiscrepancies
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Discrepancies Only ({discrepancyCount})
          </button>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-600">
          No timeline discrepancies matched the current filter.
        </div>
      ) : (
        <ol className="mt-8 space-y-5">
          {events.map((event) => (
            <li
              key={event.id}
              className={`bg-white border rounded-xl p-5 transition-colors ${
                event.hasDiscrepancy ? 'border-red-300' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono font-medium text-blue-950 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-blue-900 shrink-0" aria-hidden="true" />
                  <span>{event.displayDate}</span>
                </div>

                {event.hasDiscrepancy && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Timeline Discrepancy</span>
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-editorial text-lg font-semibold text-slate-900">
                {event.title}
              </h3>

              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">{event.description}</p>

              {event.hasDiscrepancy && event.discrepancyNote && (
                <div className="mt-3 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900 leading-relaxed">
                  <span className="font-semibold">Conflict Note: </span>
                  {event.discrepancyNote}
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-4">
                  {event.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{event.location}</span>
                    </span>
                  )}
                  {event.peopleInvolved.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{event.peopleInvolved.join(', ')}</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onInspectSource({
                      docId: event.sourceDocId,
                      page: event.sourcePage,
                      excerpt: event.verbatimPassage,
                      contextTitle: `Timeline Event · ${event.displayDate}`,
                    })
                  }
                  className="inline-flex items-center gap-1.5 font-medium text-blue-900 hover:text-blue-700 whitespace-nowrap"
                >
                  <span>
                    {event.sourceDocTitle} (p.{event.sourcePage})
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
