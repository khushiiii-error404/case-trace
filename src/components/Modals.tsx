import { Upload, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { DocType } from '../types/case.ts';

interface NewCaseModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    caseNumber: string;
    jurisdiction: string;
    category: string;
    description: string;
  }) => Promise<void>;
}

export function NewCaseModal({ open, onClose, onCreate }: NewCaseModalProps) {
  const [title, setTitle] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [jurisdiction, setJurisdiction] = useState('');
  const [category, setCategory] = useState('Civil Suit (CPC / Contract Act)');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a case title.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onCreate({ title, caseNumber, jurisdiction, category, description });
      setTitle('');
      setCaseNumber('');
      setJurisdiction('');
      setDescription('');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create case.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-case-title"
        className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="new-case-title" className="font-editorial text-lg font-semibold text-slate-900">
            Create New Case Workspace
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="case-title-input" className="block text-xs font-medium text-slate-700 mb-1">
              Case Title *
            </label>
            <input
              id="case-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sharma Exports v. Kaveri Logistics Pvt. Ltd."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="case-number-input" className="block text-xs font-medium text-slate-700 mb-1">
                Case / Filing Number
              </label>
              <input
                id="case-number-input"
                type="text"
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
                placeholder="e.g., O.S. No. 1142/2026"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>

            <div>
              <label htmlFor="case-category-input" className="block text-xs font-medium text-slate-700 mb-1">
                Matter Type
              </label>
              <select
                id="case-category-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              >
                <option value="Civil Suit (CPC / Contract Act)">Civil Suit (CPC / Contract Act)</option>
                <option value="Criminal Law (BNS / BNSS / BSA)">Criminal Law (BNS / BNSS / BSA)</option>
                <option value="Writ Petition (Art. 226 / 32)">Writ Petition (Art. 226 / 32)</option>
                <option value="Labour & Service Dispute">Labour &amp; Service Dispute</option>
                <option value="Commercial / NCLT Matter">Commercial / NCLT Matter</option>
                <option value="Moot Court / LL.B. Research">Moot Court / LL.B. Research</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="case-jurisdiction-input" className="block text-xs font-medium text-slate-700 mb-1">
              Court / Forum
            </label>
            <input
              id="case-jurisdiction-input"
              type="text"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              placeholder="e.g., High Court of Karnataka, Bengaluru"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label htmlFor="case-desc-input" className="block text-xs font-medium text-slate-700 mb-1">
              Case Overview &amp; Context
            </label>
            <textarea
              id="case-desc-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the dispute, parties, and core legal questions..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Creating...' : 'Create Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AddDocumentModalProps {
  open: boolean;
  onClose: () => void;
  onUploadFile: (payload: { file: File; title: string; docType: DocType }) => Promise<void>;
  onUploadText: (payload: { title: string; docType: DocType; content: string }) => Promise<void>;
}

export function AddDocumentModal({
  open,
  onClose,
  onUploadFile,
  onUploadText,
}: AddDocumentModalProps) {
  const [mode, setMode] = useState<'file' | 'paste'>('file');
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<DocType>('witness_statement');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'file') {
      if (!selectedFile) {
        setError('Select a PDF, TXT, or Markdown file to upload.');
        return;
      }
      setSubmitting(true);
      try {
        await onUploadFile({
          file: selectedFile,
          title: title.trim() || selectedFile.name.replace(/\.[^/.]+$/, ''),
          docType,
        });
        setTitle('');
        setSelectedFile(null);
        onClose();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to upload document.');
      } finally {
        setSubmitting(false);
      }
    } else {
      if (!pastedText.trim()) {
        setError('Paste the document text before adding.');
        return;
      }
      setSubmitting(true);
      try {
        await onUploadText({
          title: title.trim() || 'Pasted Legal Document',
          docType,
          content: pastedText,
        });
        setTitle('');
        setPastedText('');
        onClose();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to save document.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-doc-title"
        className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="add-doc-title" className="font-editorial text-lg font-semibold text-slate-900">
            Add Case Document
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                mode === 'file' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload PDF / Text File
            </button>
            <button
              type="button"
              onClick={() => setMode('paste')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                mode === 'paste' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Paste Document Text
            </button>
          </div>

          {error && (
            <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-title-input" className="block text-xs font-medium text-slate-700 mb-1">
                Document Title
              </label>
              <input
                id="doc-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Exhibit E — Witness Deposition"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>

            <div>
              <label htmlFor="doc-type-select" className="block text-xs font-medium text-slate-700 mb-1">
                Document Classification
              </label>
              <select
                id="doc-type-select"
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              >
                <option value="witness_statement">Witness Statement</option>
                <option value="investigation_report">Investigation Report</option>
                <option value="evidence_record">Evidence Record / Log</option>
                <option value="correspondence">Correspondence / Email</option>
                <option value="legal_filing">Legal Filing / Notice</option>
              </select>
            </div>
          </div>

          {mode === 'file' ? (
            <div>
              <label
                htmlFor="doc-file-input"
                className="flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-blue-900 rounded-xl p-6 cursor-pointer bg-slate-50/70 transition-colors"
              >
                <Upload className="w-6 h-6 text-slate-500 mb-2" aria-hidden="true" />
                <span className="text-sm font-medium text-slate-800">
                  {selectedFile ? selectedFile.name : 'Choose a PDF, TXT, or Markdown file'}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB selected`
                    : 'Maximum 10 MB · Page references preserved automatically'}
                </span>
                <input
                  id="doc-file-input"
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setSelectedFile(file);
                    if (file && !title) {
                      setTitle(file.name.replace(/\.[^/.]+$/, ''));
                    }
                  }}
                />
              </label>
            </div>
          ) : (
            <div>
              <label htmlFor="doc-paste-input" className="block text-xs font-medium text-slate-700 mb-1">
                Document Text *
              </label>
              <textarea
                id="doc-paste-input"
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste witness testimony, email logs, contract clauses, or investigation excerpts..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Processing...' : 'Add to Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
