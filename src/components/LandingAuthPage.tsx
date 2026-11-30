import { ArrowDown, ArrowRight, BookOpen, GitBranch, Scale, ShieldCheck, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

interface LandingAuthPageProps {
  onGoogleSignIn: () => Promise<void>;
  authError: string | null;
  isSignedIn?: boolean;
  onEnterWorkspace?: () => void;
}

type ShowcaseKey = 'criminal' | 'civil';

const SHOWCASE_MATTERS: Record<
  ShowcaseKey,
  {
    tabLabel: string;
    citation: string;
    forum: string;
    statute: string;
    exhibitTitle: string;
    exhibitPage: string;
    exhibitQuote: string;
    claimTitle: string;
    claimStatus: string;
    claimSummary: string;
    auditTitle: string;
    auditDetail: string;
    provision: string;
  }
> = {
  criminal: {
    tabLabel: 'Criminal Trial · Sec. 305 / 331 BNS',
    citation: 'C.C. No. 8914/2026',
    forum: 'Judicial Magistrate First Class, Pune',
    statute: 'BNS · BNSS · BSA 2023',
    exhibitTitle: 'MSEDCL Feeder Outage Docket #MH-PW-4410',
    exhibitPage: 'Exhibit D-2 · Page 1',
    exhibitQuote:
      'Feeder Line 12 (Sahyadri Industrial Sector, Bay 1–9) suffered a 11kV transformer relay trip. All high-mast sodium floodlights along Bay 7 remained completely unpowered from Nov 2 18:00 IST to Nov 4 09:15 IST.',
    claimTitle: 'Eyewitness Dock Identification at 11:32 PM IST',
    claimStatus: 'Contradicted by Official Utility Record',
    claimSummary:
      'FIR No. 0412/2026 (Sec. 173 BNSS) asserts PW-1 identified the accused fleeing Bay 7 under bright overhead sodium floodlights.',
    auditTitle: 'Impeachment & TIP Safeguard',
    auditDetail:
      'Official MSEDCL outage log directly refutes illumination at 11:32 PM IST; Finger Print Bureau also recorded zero chance prints on the seized crowbar.',
    provision: 'Sec. 54 BNSS (TIP) · Sec. 63 BSA Electronic Utility Record',
  },
  civil: {
    tabLabel: 'Civil Recovery · Contract Act & IT Act',
    citation: 'O.S. No. 4182/2026',
    forum: 'City Civil & Sessions Court, Bengaluru',
    statute: 'Indian Contract Act · Sec. 63 BSA',
    exhibitTitle: 'ShieldNet RFID Log & HR Asset Receipt',
    exhibitPage: 'Exhibit D-1 & D-2 · Page 1',
    exhibitQuote:
      '2026-10-14 18:42:09 IST | Ground Lobby OUT | RFID #B-8814 GRANTED · 22:15:44 IST | 4th-Fl Server Room | RFID #B-3109 (R. Subramanian) GRANTED.',
    claimTitle: 'Summary Dismissal for 10:15 PM Server Annex Entry',
    claimStatus: 'Refuted Across Two Independent Exhibits',
    claimSummary:
      'Termination Order forfeits Rs. 4,50,000 bonus alleging Plaintiff entered the 4th-Floor Server Annex and retained her ThinkPad laptop.',
    auditTitle: 'Documentary Exclusion & Penalty Test',
    auditDetail:
      'Access log proves card #B-8814 exited at 6:42 PM and was auto-suspended at 7:00 PM; signed HR receipt proves laptop surrender at 9:25 AM.',
    provision: 'Sec. 73–74 Contract Act · Sec. 94 BSA Documentary Bar',
  },
};

export function LandingAuthPage({
  onGoogleSignIn,
  authError,
  isSignedIn = false,
  onEnterWorkspace,
}: LandingAuthPageProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(Boolean(authError));
  const [showcaseKey, setShowcaseKey] = useState<ShowcaseKey>('criminal');
  const [heroImgError, setHeroImgError] = useState(false);
  const [deskImgError, setDeskImgError] = useState(false);
  const [libraryImgError, setLibraryImgError] = useState(false);

  const activeShowcase = SHOWCASE_MATTERS[showcaseKey];

  const handleGoogleAuth = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await onGoogleSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  const openAuthGate = () => {
    if (isSignedIn && onEnterWorkspace) {
      onEnterWorkspace();
      return;
    }
    setAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#181614] flex flex-col">
      {/* 3-Zone Editorial Website Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F4EE]/92 backdrop-blur-sm border-b border-[#DDD5C7]">
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-editorial text-xl font-semibold tracking-tight text-[#181614] whitespace-nowrap shrink-0"
          >
            CaseTrace
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#575148]"
          >
            <a
              href="#demo"
              className="hover:text-[#181614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Interactive Map
            </a>
            <a
              href="#architecture"
              className="hover:text-[#181614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#statutes"
              className="hover:text-[#181614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Indian Statutes
            </a>
            <a
              href="#chambers"
              className="hover:text-[#181614] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Private Chambers
            </a>
          </nav>

          <button
            type="button"
            onClick={openAuthGate}
            className="px-4 py-2 text-xs font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isSignedIn ? 'Open Workspace' : 'Sign In'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero: Monumental Indian Judicial Website Opening */}
        <section className="max-w-[1380px] mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-5xl"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#6E6254]">
              <span>यतो धर्मस्ततो जयः</span>
              <span aria-hidden="true">·</span>
              <span>Indian Law Edition</span>
              <span aria-hidden="true">·</span>
              <span>BNS · BNSS · BSA 2023</span>
            </div>

            <h1
              className="mt-6 font-editorial font-semibold tracking-tight text-[#141210] leading-[1.03]"
              style={{ fontSize: 'clamp(2.75rem, 5.4vw, 5.1rem)', textWrap: 'balance' }}
            >
              Where every claim <em className="italic font-medium text-[#162B5A]">meets</em> the
              evidentiary record.
            </h1>
          </motion.div>

          <div className="mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Narrative + Single Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col justify-between border-t border-[#CFC5B4] pt-6"
            >
              <div>
                <p className="text-base sm:text-lg text-[#3A352E] leading-relaxed">
                  CaseTrace is an evidentiary reasoning platform built for Indian Advocates, trial
                  counsel, and legal scholars. Upload plaints, Section 173 BNSS FIRs, witness
                  affidavits, and Section 63 BSA electronic logs to trace every factual assertion to
                  its exact page citation.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={openAuthGate}
                    className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Open Private Chambers</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <a
                    href="#demo"
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#3A352E] hover:text-[#162B5A] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Interactive Trace</span>
                    <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="mt-12 pt-6 border-t border-[#E4DDD0] grid grid-cols-2 gap-6 text-xs">
                <div>
                  <div className="font-mono text-[#8B5E2A]">Evidentiary Graph</div>
                  <div className="mt-1 font-medium text-[#181614]">
                    Supports, Contradicts &amp; Missing Proof Links
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[#8B5E2A]">Account Isolation</div>
                  <div className="mt-1 font-medium text-[#181614]">
                    Private per verified advocate Google account
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Architectural Plate: Supreme Court Sandstone Colonnade */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col"
            >
              <div className="flex-1 min-h-[360px] lg:min-h-[480px] rounded-xl overflow-hidden border border-[#DDD5C7] bg-[#241E1A] relative">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/supreme_court_colonnade_1795798477195.jpg"
                    alt="Indo-Saracenic red sandstone colonnade and copper dome of the Indian Supreme Court in morning sunlight"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#2B1E18] to-[#162B5A] text-[#FAF8F4]">
                    <Scale className="w-10 h-10 text-[#D4A36A] mb-3" aria-hidden="true" />
                    <div className="font-editorial text-xl font-semibold">CaseTrace Chambers</div>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-[#FAF8F4]">
                  <div className="text-xs font-mono text-[#E7C697]">
                    Fig. I · Constitutional Bench &amp; Trial Advocacy
                  </div>
                  <div className="mt-1 font-editorial text-lg font-medium">
                    Built for Supreme Court, High Court, Trial &amp; Moot Briefs
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Judicial Benchmark Strip */}
          <div className="mt-16 border-y border-[#DDD5C7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DDD5C7]">
            <div className="py-5 sm:pr-6">
              <div className="text-xs font-mono text-[#8B5E2A] tabular-nums">I · Criminal Sanhitas</div>
              <div className="mt-1.5 font-editorial text-base font-semibold text-[#181614]">
                BNS · BNSS · BSA 2023
              </div>
              <p className="mt-1 text-xs text-[#575148] leading-relaxed">
                Cross-referenced automatically with legacy IPC, CrPC &amp; Evidence Act sections.
              </p>
            </div>
            <div className="py-5 sm:px-6">
              <div className="text-xs font-mono text-[#8B5E2A] tabular-nums">II · Civil &amp; Commercial</div>
              <div className="mt-1.5 font-editorial text-base font-semibold text-[#181614]">
                CPC 1908 · Contract Act
              </div>
              <p className="mt-1 text-xs text-[#575148] leading-relaxed">
                Order XI discovery flags, breach damages, and employment dispute reasoning.
              </p>
            </div>
            <div className="py-5 sm:px-6">
              <div className="text-xs font-mono text-[#8B5E2A] tabular-nums">III · Digital Records</div>
              <div className="mt-1.5 font-editorial text-base font-semibold text-[#181614]">
                Sec. 63 BSA / 65B IEA
              </div>
              <p className="mt-1 text-xs text-[#575148] leading-relaxed">
                Flags electronic logs, CCTV, and UPI trails missing statutory certificates.
              </p>
            </div>
            <div className="py-5 sm:pl-6">
              <div className="text-xs font-mono text-[#8B5E2A] tabular-nums">IV · Record Verification</div>
              <div className="mt-1.5 font-editorial text-base font-semibold text-[#181614]">
                Verbatim Page Drawer
              </div>
              <p className="mt-1 text-xs text-[#575148] leading-relaxed">
                Click any claim or conflict node to jump directly to the highlighted page passage.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Website Walkthrough: Live Evidentiary Trace */}
        <section id="demo" className="border-t border-[#DDD5C7] bg-[#FCFBF8] py-20">
          <div className="max-w-[1380px] mx-auto px-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <div className="text-xs font-mono text-[#8B5E2A]">Interactive Preview</div>
                <h2
                  className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#141210] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Inspect how CaseTrace links exhibits, claims, and contradictions
                </h2>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EFE9DD] rounded-lg self-start lg:self-auto">
                {(Object.keys(SHOWCASE_MATTERS) as ShowcaseKey[]).map((key) => {
                  const selected = showcaseKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setShowcaseKey(key)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-[#FCFBF8] text-[#181614] shadow-sm'
                          : 'text-[#575148] hover:text-[#181614]'
                      }`}
                    >
                      {SHOWCASE_MATTERS[key].tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 bg-[#F7F4EE] border border-[#DDD5C7] rounded-xl p-6 sm:p-8">
              <div className="pb-5 border-b border-[#DDD5C7] flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-2.5 text-[#575148]">
                  <span className="font-mono font-semibold text-[#181614] tabular-nums">
                    {activeShowcase.citation}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeShowcase.forum}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8B5E2A] font-medium">{activeShowcase.statute}</span>
                </div>

                <button
                  type="button"
                  onClick={openAuthGate}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#162B5A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <span>Analyze Your Own Brief</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Step 1: Source Exhibit */}
                <div className="bg-[#FCFBF8] border border-[#E4DDD0] rounded-lg p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-[#6E6254]">01 · Source Exhibit</div>
                    <h3 className="mt-2 font-editorial text-lg font-semibold text-[#181614]">
                      {activeShowcase.exhibitTitle}
                    </h3>
                    <div className="mt-1 text-xs font-mono text-[#8B5E2A]">
                      {activeShowcase.exhibitPage}
                    </div>
                    <p className="mt-4 text-xs text-[#3A352E] leading-relaxed font-mono bg-[#F7F4EE] p-3.5 rounded border border-[#E4DDD0]">
                      “{activeShowcase.exhibitQuote}”
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E4DDD0] text-[11px] text-[#575148]">
                    Verbatim record extracted with page anchor
                  </div>
                </div>

                {/* Step 2: Extracted Claim */}
                <div className="bg-[#FCFBF8] border border-[#E4DDD0] rounded-lg p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-[#6E6254]">02 · Disputed Claim</div>
                    <h3 className="mt-2 font-editorial text-lg font-semibold text-[#181614]">
                      {activeShowcase.claimTitle}
                    </h3>
                    <div className="mt-1 text-xs font-semibold text-[#8B2626]">
                      {activeShowcase.claimStatus}
                    </div>
                    <p className="mt-4 text-sm text-[#4D473F] leading-relaxed">
                      {activeShowcase.claimSummary}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E4DDD0] text-[11px] text-[#575148]">
                    Mapped automatically on the Evidence Graph
                  </div>
                </div>

                {/* Step 3: Indian Law Audit */}
                <div className="bg-[#121D3B] text-[#FAF8F4] border border-[#1E2D54] rounded-lg p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-[#D4A36A]">
                      03 · Contradiction &amp; Statutory Audit
                    </div>
                    <h3 className="mt-2 font-editorial text-lg font-semibold text-[#FAF8F4]">
                      {activeShowcase.auditTitle}
                    </h3>
                    <p className="mt-4 text-sm text-[#D9D4CA] leading-relaxed">
                      {activeShowcase.auditDetail}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#253663] text-xs font-mono text-[#E7C697]">
                    {activeShowcase.provision}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Editorial Broadsheet Chapters */}
        <section id="architecture" className="border-t border-[#DDD5C7] bg-[#F7F4EE] py-20">
          <div className="max-w-[1380px] mx-auto px-6 space-y-16">
            {/* Chapter 01 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 bg-[#FCFBF8] border border-[#DDD5C7] rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[#6E6254]">
                    <span>01. Evidentiary Architecture</span>
                    <GitBranch className="w-4 h-4 text-[#162B5A]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-editorial text-2xl sm:text-3xl font-semibold text-[#181614]">
                    From red-tape brief bundles to structured proof
                  </h3>
                  <p className="mt-3 text-sm text-[#4D473F] leading-relaxed max-w-xl">
                    Instead of flattening complex paperbooks into generic summaries, CaseTrace maps
                    every source document to extracted evidence items, IST chronological events, and
                    disputed claims—making evidentiary gaps visible at a glance.
                  </p>
                </div>

                <div className="mt-8 border-t border-[#DDD5C7] divide-y divide-[#E4DDD0] text-xs">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#1B4D3E]">Corroborates Link</span>
                    <span className="text-[#575148]">
                      Exhibit directly proves date, signature, or statutory element
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#8B2626]">Contradicts Link</span>
                    <span className="text-[#575148]">
                      Official log refutes oral testimony or chargesheet assertion
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#8B5E2A]">Insufficient Support</span>
                    <span className="text-[#575148]">
                      Claim lacks admissible proof or Sec. 63 BSA certification
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col">
                <div className="flex-1 min-h-[290px] rounded-xl overflow-hidden border border-[#DDD5C7] bg-[#241E1A]">
                  {!deskImgError ? (
                    <img
                      src="/src/assets/images/indian_chambers_briefs_1795798477958.jpg"
                      alt="Indian Senior Advocate desk with red-tape bound legal briefs, antique brass scales, and All India Reporter volumes"
                      referrerPolicy="no-referrer"
                      onError={() => setDeskImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#1E1A16] text-[#FAF8F4]">
                      <Scale className="w-8 h-8 text-[#D4A36A] mb-2" aria-hidden="true" />
                      <div className="font-editorial text-lg">Senior Advocate Chambers</div>
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-xs font-editorial italic text-[#575148]">
                  Fig. II — Traditional cotton-tape brief indexing paired with digital page-pinned
                  verification across A.I.R. &amp; trial records.
                </p>
              </div>
            </div>

            {/* Chapter 02 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col order-2 lg:order-1">
                <div className="flex-1 min-h-[290px] rounded-xl overflow-hidden border border-[#DDD5C7] bg-[#241E1A]">
                  {!libraryImgError ? (
                    <img
                      src="/src/assets/images/editorial_legal_architecture_1795797344205.jpg"
                      alt="Advocates and legal researchers consulting statutory volumes in an Indian law library"
                      referrerPolicy="no-referrer"
                      onError={() => setLibraryImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#1E1A16] text-[#FAF8F4]">
                      <BookOpen className="w-8 h-8 text-[#D4A36A] mb-2" aria-hidden="true" />
                      <div className="font-editorial text-lg">Indian Judicial Library</div>
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-xs font-editorial italic text-[#575148]">
                  Fig. III — Research workflows structured for Bar preparation, High Court filings,
                  and moot court memorials.
                </p>
              </div>

              <div
                id="statutes"
                className="lg:col-span-7 bg-[#121D3B] text-[#FAF8F4] border border-[#1E2D54] rounded-xl p-8 flex flex-col justify-between order-1 lg:order-2"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[#D4A36A]">
                    <span>02. Indian Law AI Counsel</span>
                    <BookOpen className="w-4 h-4 text-[#D4A36A]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-editorial text-2xl sm:text-3xl font-semibold text-[#FAF8F4] tracking-wide">
                    Interrogate your brief against 2023 Sanhitas &amp; legacy codes
                  </h3>
                  <p className="mt-3 text-sm text-[#D9D4CA] leading-relaxed max-w-xl">
                    Every case workspace includes an Indian Law AI Counsel grounded exclusively in
                    your uploaded exhibits—answering questions on BNS, BNSS, BSA, Contract Act,
                    CPC 1908, and IT Act with exact page references and cross-examination leads.
                  </p>
                </div>

                <div className="mt-8 border-t border-[#253663] divide-y divide-[#253663] text-xs">
                  <div className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold text-[#FAF8F4]">
                      Bharatiya Nyaya Sanhita (BNS), 2023
                    </span>
                    <span className="font-mono text-[#E7C697]">Replaces IPC, 1860</span>
                  </div>
                  <div className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold text-[#FAF8F4]">
                      Bharatiya Nagarik Suraksha Sanhita (BNSS)
                    </span>
                    <span className="font-mono text-[#E7C697]">Replaces CrPC, 1973</span>
                  </div>
                  <div className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold text-[#FAF8F4]">
                      Bharatiya Sakshya Adhiniyam (BSA), 2023
                    </span>
                    <span className="font-mono text-[#E7C697]">Replaces Evidence Act, 1872</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Constitutional Pull-Quote & Private Chambers */}
        <section id="chambers" className="border-t border-[#DDD5C7] bg-[#FCFBF8] py-20">
          <div className="max-w-[1380px] mx-auto px-6">
            <div className="max-w-4xl mx-auto py-8 border-y border-[#CFC5B4] text-center">
              <blockquote
                className="font-editorial italic text-2xl sm:text-3xl text-[#181614] leading-snug"
                style={{ textWrap: 'balance' }}
              >
                “Persuasion before the Bench turns not on the volume of the paperbook, but on the
                exact alignment between pleading, exhibit, and chronology.”
              </blockquote>
              <div className="mt-4 text-xs font-mono text-[#6E6254]">
                Evidentiary Verification Standard · Designed for Indian Courts Practice
              </div>
            </div>

            <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#8B5E2A]">
                  <ShieldCheck className="w-4 h-4 text-[#162B5A]" aria-hidden="true" />
                  <span>Individual Chambers Persistence</span>
                </div>
                <h2
                  className="mt-3 font-editorial text-3xl font-semibold text-[#141210] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Create your private legal docket
                </h2>
                <p className="mt-3 text-sm text-[#575148] leading-relaxed max-w-md">
                  Sign up or log in with your Google account to save cases, upload PDF filings, and
                  preserve your Indian statutory profile across sessions.
                </p>
                <button
                  type="button"
                  onClick={openAuthGate}
                  className="mt-6 inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Sign Up or Log In</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="pt-4 border-t border-[#CFC5B4]">
                  <div className="text-sm font-semibold text-[#181614]">Isolated Case Vault</div>
                  <p className="mt-2 text-xs text-[#575148] leading-relaxed">
                    Every advocate’s dossiers, uploaded PDFs, and AI threads remain locked to their
                    own verified account ID.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#CFC5B4]">
                  <div className="text-sm font-semibold text-[#181614]">Bar &amp; Forum Profile</div>
                  <p className="mt-2 text-xs text-[#575148] leading-relaxed">
                    Configure your Bar enrolment or roll number, High Court forum, and preferred
                    2023 vs. legacy codes.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#CFC5B4]">
                  <div className="text-sm font-semibold text-[#181614]">Courtroom Exports</div>
                  <p className="mt-2 text-xs text-[#575148] leading-relaxed">
                    Export structured Markdown briefs or print courtroom-ready case summaries with
                    page citations intact.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Broadsheet Footer */}
      <footer className="border-t border-[#DDD5C7] bg-[#F7F4EE]">
        <div className="max-w-[1380px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#575148]">
          <div className="flex items-center gap-3">
            <span className="font-editorial text-sm font-semibold text-[#181614]">CaseTrace</span>
            <span aria-hidden="true">·</span>
            <span>AI Legal Evidence &amp; Argument Mapper for Indian Law</span>
          </div>
          <div>
            Legal research &amp; evidentiary mapping tool. Verify statutory citations with qualified
            counsel.
          </div>
        </div>
      </footer>

      {/* Clean Chambers Sign-Up / Sign-In Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#141210]/50 backdrop-blur-[2px]"
            onClick={() => setAuthModalOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chambers-auth-title"
            className="relative z-10 w-full max-w-md bg-[#FCFBF8] border border-[#DDD5C7] rounded-xl shadow-2xl p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#8B5E2A]">
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CaseTrace Private Chambers</span>
                </div>
                <h2
                  id="chambers-auth-title"
                  className="mt-2 font-editorial text-2xl font-semibold text-[#181614]"
                >
                  Sign Up or Log In
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 text-[#575148] hover:text-[#181614] rounded-md"
                aria-label="Close sign-in dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-3 text-xs text-[#575148] leading-relaxed">
              Continue with your Google account to open your private legal docket. New accounts
              receive an empty workspace ready for your own case filings.
            </p>

            {authError && (
              <div className="mt-4 px-3 py-2.5 bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg text-xs text-[#7F1D1D]">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={signingIn}
              className="mt-6 w-full flex items-center justify-center gap-3 px-5 py-3 text-sm font-medium text-[#FAF8F4] bg-[#162B5A] hover:bg-[#102046] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162B5A]"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#ffffff"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{signingIn ? 'Opening Google Sign-In...' : 'Continue with Google'}</span>
            </button>

            <div className="mt-4 pt-4 border-t border-[#E4DDD0] flex items-center justify-between text-[11px] text-[#6E6254]">
              <span>Isolated Firestore Storage</span>
              <span aria-hidden="true">·</span>
              <span>Indian Law AI Enabled</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
