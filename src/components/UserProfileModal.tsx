import { LogOut, Scale, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { StatutePreference, UserProfile, UserRole } from '../types/case.ts';

interface UserProfileModalProps {
  open: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onSave: (next: Omit<UserProfile, 'updatedAt'>) => Promise<void>;
  onSignOut?: () => Promise<void>;
}

const ROLES: UserRole[] = [
  'Advocate',
  'Law Student (LL.B. / B.A. LL.B.)',
  'Legal Researcher',
  'Judicial Clerk',
];

const STATUTE_PREFS: StatutePreference[] = [
  'BNS / BNSS / BSA (2023)',
  'IPC / CrPC / IEA (Legacy)',
  'Both (Cross-Referenced)',
];

const INDIAN_FORUMS = [
  'Supreme Court of India',
  'High Court of Karnataka, Bengaluru',
  'High Court of Delhi',
  'High Court of Bombay',
  'High Court of Judicature at Madras',
  'City Civil & Sessions Court',
  'National Company Law Tribunal (NCLT)',
];

export function UserProfileModal({
  open,
  profile,
  onClose,
  onSave,
  onSignOut,
}: UserProfileModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Law Student (LL.B. / B.A. LL.B.)');
  const [barOrRollNumber, setBarOrRollNumber] = useState('');
  const [organization, setOrganization] = useState('');
  const [primaryCourt, setPrimaryCourt] = useState('High Court of Karnataka, Bengaluru');
  const [statutePreference, setStatutePreference] =
    useState<StatutePreference>('Both (Cross-Referenced)');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile && open) {
      setFullName(profile.fullName);
      setEmail(profile.email);
      setRole(profile.role);
      setBarOrRollNumber(profile.barOrRollNumber);
      setOrganization(profile.organization);
      setPrimaryCourt(profile.primaryCourt);
      setStatutePreference(profile.statutePreference);
      setBio(profile.bio);
      setError(null);
    }
  }, [profile, open]);

  if (!open) return null;

  const initials = (fullName || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        fullName: fullName.trim(),
        email: email.trim(),
        role,
        barOrRollNumber: barOrRollNumber.trim(),
        organization: organization.trim(),
        primaryCourt: primaryCourt.trim(),
        statutePreference,
        bio: bio.trim(),
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        className="relative z-10 w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-950 text-white flex items-center justify-center text-xs font-semibold font-mono shrink-0">
              {initials}
            </div>
            <div>
              <h2
                id="profile-modal-title"
                className="font-editorial text-lg font-semibold text-slate-900"
              >
                Counsel &amp; Researcher Profile
              </h2>
              <p className="text-xs text-slate-500">
                Configures forum context and Indian statutory preferences for AI analysis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md"
            aria-label="Close profile dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-role" className="block text-xs font-medium text-slate-700 mb-1">
                Designation / Role
              </label>
              <select
                id="prof-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-bar-id" className="block text-xs font-medium text-slate-700 mb-1">
                Bar Enrolment / University Roll No.
              </label>
              <input
                id="prof-bar-id"
                type="text"
                value={barOrRollNumber}
                onChange={(e) => setBarOrRollNumber(e.target.value)}
                placeholder="e.g., KAR/1842/2025 or Roll No."
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-org" className="block text-xs font-medium text-slate-700 mb-1">
                Chambers / Law School / Firm
              </label>
              <input
                id="prof-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g., Bengaluru Legal Research Desk"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
            </div>

            <div>
              <label htmlFor="prof-court" className="block text-xs font-medium text-slate-700 mb-1">
                Primary Court / Forum (India)
              </label>
              <input
                id="prof-court"
                list="indian-courts-list"
                value={primaryCourt}
                onChange={(e) => setPrimaryCourt(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
              />
              <datalist id="indian-courts-list">
                {INDIAN_FORUMS.map((forum) => (
                  <option key={forum} value={forum} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label htmlFor="prof-statute" className="block text-xs font-medium text-slate-700 mb-1">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-blue-900" aria-hidden="true" />
                <span>Preferred Indian Statutory Framework</span>
              </span>
            </label>
            <select
              id="prof-statute"
              value={statutePreference}
              onChange={(e) => setStatutePreference(e.target.value as StatutePreference)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
            >
              {STATUTE_PREFS.map((pref) => (
                <option key={pref} value={pref}>
                  {pref}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Used by the Indian Law AI Assistant when citing BNS/BNSS/BSA (2023) vs. IPC/CrPC/IEA sections.
            </p>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-700 mb-1">
              Practice Areas &amp; Research Focus
            </label>
            <textarea
              id="prof-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g., Civil commercial disputes, criminal trial defence, electronic evidence..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
            />
          </div>

          <div className="pt-3 flex items-center justify-between gap-3 border-t border-slate-100">
            <div>
              {onSignOut && (
                <button
                  type="button"
                  onClick={async () => {
                    onClose();
                    await onSignOut();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors"
              >
                {saving ? 'Saving Profile...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
