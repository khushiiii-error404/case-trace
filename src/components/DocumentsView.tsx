import { FileText, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CaseDocument, DocType, LegalCase } from '../types/case.ts';

interface DocumentsViewProps {
  legalCase: LegalCase;
  onAddDocument: () => void;
  onDeleteDocument: (docId: string) => Promise<void>;
}

function formatDocType(docType: DocType): string {
  switch (docType) {
    case 'witness_statement':
      return 'Witness Statement';
    case 'investigation_report':
      return 'Investigation Report';
    case 'evidence_record':
      return 'Evidence Record';
    case 'correspondence':
      return 'Correspondence';
    default:
      return 'Legal Filing';
  }
}

export function DocumentsView({
  legalCase,
  onAddDocument,
  onDeleteDocument,
}: DocumentsViewProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>(
    legalCase.documents[0]?.id ?? '',
  );
  const [activePage, setActivePage] = useState<number>(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!legalCase.documents.some((d) => d.id === selectedDocId)) {
      setSelectedDocId(legalCase.documents[0]?.id ?? '');
      setActivePage(1);
    }
  }, [legalCase.documents, selectedDocId]);

  const activeDoc: CaseDocument | undefined = legalCase.documents.find(
    (d) => d.id === selectedDocId,
  );

  const pageObj = activeDoc?.pages.find((p) => p.pageNumber === activePage) ?? activeDoc?.pages[0];

  if (legalCase.documents.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h3 className="font-editorial text-xl font-semibold text-slate-900">
            No Source Documents Uploaded
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Upload PDF files, witness statements, investigation reports, or evidence logs to begin organizing this case.
          </p>
          <button
            type="button"
            onClick={onAddDocument}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-950 hover:bg-blue-900 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Document</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col lg:flex-row min-h-0">
      {/* Left Document List */}
      <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            Documents ({legalCase.documents.length})
          </span>
          <button
            type="button"
            onClick={onAddDocument}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-900 hover:text-blue-700"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        <ul className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {legalCase.documents.map((doc) => {
            const isSelected = doc.id === activeDoc?.id;
            const isConfirming = confirmDeleteId === doc.id;

            return (
              <li key={doc.id} className={isSelected ? 'bg-slate-100/80' : 'bg-white'}>
                <div className="p-3.5 flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDocId(doc.id);
                      setActivePage(1);
                    }}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{formatDocType(doc.docType)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {doc.pageCount}p
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                      {doc.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 font-mono truncate">
                      {doc.fileName}
                    </div>
                  </button>

                  {!isConfirming && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(doc.id)}
                      aria-label={`Remove ${doc.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {isConfirming && (
                  <div className="mx-3.5 mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between gap-2 text-xs">
                    <span className="text-red-800 font-medium">Remove document?</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteDocument(doc.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 bg-red-700 text-white rounded font-medium hover:bg-red-800"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 text-slate-700 font-medium"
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

      {/* Right Full Document Reader */}
      {activeDoc && (
        <div className="flex-1 flex flex-col min-w-0 bg-slate-50/50">
          <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-editorial text-lg font-semibold text-slate-900 truncate">
                {activeDoc.title}
              </h3>
              <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                {formatDocType(activeDoc.docType)} · {activeDoc.fileName} · Page{' '}
                {pageObj?.pageNumber ?? 1} of {activeDoc.pageCount}
              </div>
            </div>

            {activeDoc.pageCount > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {activeDoc.pages.map((p) => (
                  <button
                    key={p.pageNumber}
                    type="button"
                    onClick={() => setActivePage(p.pageNumber)}
                    className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap ${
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
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-800 leading-7 whitespace-pre-wrap">
              {pageObj?.text || 'No text content on this page.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
