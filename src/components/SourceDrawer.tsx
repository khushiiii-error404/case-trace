import { FileText, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CaseDocument, SourceHighlightTarget } from '../types/case.ts';

interface SourceDrawerProps {
  target: SourceHighlightTarget | null;
  documents: CaseDocument[];
  onClose: () => void;
}

function renderHighlightedText(pageText: string, excerpt: string) {
  const needle = excerpt.trim();
  if (!needle || needle.length < 6) {
    return <span className="whitespace-pre-wrap">{pageText}</span>;
  }

  const lowerPage = pageText.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  let matchIndex = lowerPage.indexOf(lowerNeedle);
  let matchLength = needle.length;

  // Fallback: match the first 48 chars if full excerpt spans formatting differences
  if (matchIndex === -1 && lowerNeedle.length > 36) {
    const snippet = lowerNeedle.slice(0, 36);
    matchIndex = lowerPage.indexOf(snippet);
    matchLength = snippet.length;
  }

  if (matchIndex === -1) {
    return <span className="whitespace-pre-wrap">{pageText}</span>;
  }

  const before = pageText.slice(0, matchIndex);
  const matched = pageText.slice(matchIndex, matchIndex + matchLength);
  const after = pageText.slice(matchIndex + matchLength);

  return (
    <span className="whitespace-pre-wrap">
      {before}
      <mark className="bg-amber-200/80 text-slate-950 px-0.5 rounded-sm font-medium">
        {matched}
      </mark>
      {after}
    </span>
  );
}

export function SourceDrawer({ target, documents, onClose }: SourceDrawerProps) {
  const doc = target ? documents.find((d) => d.id === target.docId) : undefined;
  const [activePage, setActivePage] = useState<number>(target?.page || 1);

  useEffect(() => {
    if (target) {
      setActivePage(target.page || 1);
    }
  }, [target]);

  if (!target || !doc) return null;

  const pageObj = doc.pages.find((p) => p.pageNumber === activePage) ?? doc.pages[0];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/35"
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        aria-label="Source Document Verification"
        className="relative z-10 w-full max-w-2xl bg-white h-full border-l border-slate-200 flex flex-col shadow-xl"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <FileText className="w-3.5 h-3.5 text-blue-900 shrink-0" aria-hidden="true" />
              <span className="truncate">{target.contextTitle}</span>
            </div>
            <h3 className="mt-1 font-editorial text-lg font-semibold text-slate-900 truncate">
              {doc.title}
            </h3>
            <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
              {doc.fileName} · Page {pageObj?.pageNumber ?? 1} of {doc.pageCount}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Close source drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {target.excerpt && (
          <div className="px-6 py-3 bg-amber-50/70 border-b border-amber-200/80">
            <div className="text-xs font-semibold text-amber-900">Cited Passage</div>
            <p className="mt-1 text-xs text-slate-800 leading-relaxed italic">
              “{target.excerpt}”
            </p>
          </div>
        )}

        {doc.pageCount > 1 && (
          <div className="px-6 py-2.5 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
            <span className="text-xs text-slate-500 shrink-0">Pages:</span>
            {doc.pages.map((p) => (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => setActivePage(p.pageNumber)}
                className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  p.pageNumber === (pageObj?.pageNumber ?? 1)
                    ? 'bg-blue-950 text-white font-medium'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                p.{p.pageNumber}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 bg-slate-50/50">
          <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-800 leading-7 font-sans">
            {pageObj
              ? renderHighlightedText(pageObj.text, target.excerpt)
              : 'No text available for this page.'}
          </div>
        </div>
      </section>
    </div>
  );
}
