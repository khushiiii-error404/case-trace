export type DocType =
  | 'witness_statement'
  | 'investigation_report'
  | 'evidence_record'
  | 'correspondence'
  | 'legal_filing';

export type ClaimStatus = 'supported' | 'contradicted' | 'insufficient_evidence';

export type EvidenceCategory =
  | 'documentary'
  | 'witness_testimony'
  | 'digital_log'
  | 'physical_forensic';

export type RelationshipType = 'supports' | 'contradicts' | 'related';

export type ContradictionSeverity = 'high' | 'medium' | 'low';

export type UserRole =
  | 'Advocate'
  | 'Law Student (LL.B. / B.A. LL.B.)'
  | 'Legal Researcher'
  | 'Judicial Clerk';

export type StatutePreference =
  | 'BNS / BNSS / BSA (2023)'
  | 'IPC / CrPC / IEA (Legacy)'
  | 'Both (Cross-Referenced)';

export interface UserProfile {
  fullName: string;
  email: string;
  role: UserRole;
  barOrRollNumber: string;
  organization: string;
  primaryCourt: string;
  statutePreference: StatutePreference;
  bio: string;
  updatedAt: string;
}

export interface LegalProvisionRef {
  statute: string;
  section: string;
  relevance: string;
}

export interface AssistantCitation {
  docId: string;
  docTitle: string;
  page: number;
  excerpt: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  applicableProvisions?: LegalProvisionRef[];
  citedDocRefs?: AssistantCitation[];
  suggestedFollowUps?: string[];
}

export interface DocumentPage {
  pageNumber: number;
  text: string;
}

export interface CaseDocument {
  id: string;
  title: string;
  docType: DocType;
  fileName: string;
  uploadedAt: string;
  pageCount: number;
  pages: DocumentPage[];
  fullText: string;
}

export interface PersonEntity {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  notes: string;
}

export interface ClaimItem {
  id: string;
  code: string;
  title: string;
  description: string;
  assertedBy: string;
  status: ClaimStatus;
  sourceDocId: string;
  sourceDocTitle: string;
  sourcePage: number;
  verbatimPassage: string;
  reasoning: string;
  reviewedByUser?: boolean;
  reviewerNote?: string;
}

export interface EvidenceItem {
  id: string;
  code: string;
  title: string;
  category: EvidenceCategory;
  description: string;
  sourceDocId: string;
  sourceDocTitle: string;
  sourcePage: number;
  verbatimPassage: string;
}

export interface ClaimEvidenceLink {
  id: string;
  claimId: string;
  evidenceId: string;
  type: RelationshipType;
  explanation: string;
}

export interface TimelineEvent {
  id: string;
  dateSortKey: string;
  displayDate: string;
  title: string;
  description: string;
  location: string;
  peopleInvolved: string[];
  sourceDocId: string;
  sourceDocTitle: string;
  sourcePage: number;
  verbatimPassage: string;
  hasDiscrepancy: boolean;
  discrepancyNote: string;
}

export interface ContradictionStatement {
  docId: string;
  docTitle: string;
  page: number;
  speakerOrSource: string;
  excerpt: string;
}

export interface ContradictionItem {
  id: string;
  title: string;
  severity: ContradictionSeverity;
  description: string;
  statementA: ContradictionStatement;
  statementB: ContradictionStatement;
  affectedClaimIds: string[];
  analysis: string;
  resolved?: boolean;
  reviewerNote?: string;
}

export interface CaseSummary {
  overview: string;
  undisputedFacts: string[];
  disputedIssues: string[];
  reviewRecommendations: string[];
}

export interface LegalCase {
  id: string;
  title: string;
  caseNumber: string;
  jurisdiction: string;
  category: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  lastAnalyzedAt: string | null;
  documents: CaseDocument[];
  people: PersonEntity[];
  claims: ClaimItem[];
  evidence: EvidenceItem[];
  relationships: ClaimEvidenceLink[];
  timeline: TimelineEvent[];
  contradictions: ContradictionItem[];
  summary: CaseSummary | null;
  assistantMessages?: AssistantMessage[];
}

export interface SourceHighlightTarget {
  docId: string;
  page: number;
  excerpt: string;
  contextTitle: string;
}
