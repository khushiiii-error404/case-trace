import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import type {
  AssistantCitation,
  AssistantMessage,
  CaseDocument,
  CaseSummary,
  ClaimEvidenceLink,
  ClaimItem,
  ContradictionItem,
  EvidenceItem,
  LegalCase,
  LegalProvisionRef,
  PersonEntity,
  TimelineEvent,
  UserProfile,
} from '../types/case.ts';

interface RawAiAnalysis {
  summary: CaseSummary;
  people: PersonEntity[];
  claims: Array<Omit<ClaimItem, 'sourceDocTitle'>>;
  evidence: Array<Omit<EvidenceItem, 'sourceDocTitle'>>;
  relationships: ClaimEvidenceLink[];
  timeline: Array<Omit<TimelineEvent, 'sourceDocTitle'>>;
  contradictions: Array<{
    id: string;
    title: string;
    severity: 'high' | 'medium' | 'low';
    description: string;
    statementA: {
      docId: string;
      page: number;
      speakerOrSource: string;
      excerpt: string;
    };
    statementB: {
      docId: string;
      page: number;
      speakerOrSource: string;
      excerpt: string;
    };
    affectedClaimIds: string[];
    analysis: string;
  }>;
}

interface RawAssistantResponse {
  answer: string;
  applicableProvisions: LegalProvisionRef[];
  citedDocRefs: Array<{
    docId: string;
    page: number;
    excerpt: string;
  }>;
  suggestedFollowUps: string[];
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run AI analysis.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('ECONNRESET');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt - 1)));
    }
  }
  throw lastError;
}

function parseModelJson<T>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

function formatDocumentsForPrompt(docs: CaseDocument[]): string {
  return docs
    .map((doc) => {
      const pagesText = doc.pages
        .map((p) => `--- PAGE ${p.pageNumber} ---\n${p.text}`)
        .join('\n\n');
      return `=== DOCUMENT START ===\nDOC_ID: ${doc.id}\nTITLE: ${doc.title}\nTYPE: ${doc.docType}\nFILENAME: ${doc.fileName}\n${pagesText}\n=== DOCUMENT END ===`;
    })
    .join('\n\n');
}

export async function analyzeCaseWithGemini(legalCase: LegalCase): Promise<{
  summary: CaseSummary;
  people: PersonEntity[];
  claims: ClaimItem[];
  evidence: EvidenceItem[];
  relationships: ClaimEvidenceLink[];
  timeline: TimelineEvent[];
  contradictions: ContradictionItem[];
}> {
  if (legalCase.documents.length === 0) {
    throw new Error('Upload at least one case document before running AI analysis.');
  }

  const ai = getAiClient();
  const docMap = new Map(legalCase.documents.map((d) => [d.id, d]));
  const fallbackDoc = legalCase.documents[0];

  const resolveDoc = (docId: string) => docMap.get(docId) ?? fallbackDoc;

  const prompt = `Analyze the following legal case and its uploaded source documents.

CASE METADATA:
Title: ${legalCase.title}
Case Number: ${legalCase.caseNumber || 'Unspecified'}
Jurisdiction / Forum: ${legalCase.jurisdiction || 'Indian Courts'}
Category: ${legalCase.category || 'Legal Analysis'}
Description: ${legalCase.description}

SOURCE DOCUMENTS:
${formatDocumentsForPrompt(legalCase.documents)}

INSTRUCTIONS:
1. Extract every key factual claim and legal assertion made in the documents. Assign sequential codes (CLM-01, CLM-02, ...).
2. Extract concrete evidence items (digital_log, documentary, witness_testimony, physical_forensic). Assign sequential codes (EVD-01, EVD-02, ...). Note electronic evidence certificates (e.g. Section 63 BSA / Section 65B IEA) when present or missing.
3. Link claims to evidence via relationships (supports, contradicts, related) with clear legal-analytical explanations.
4. Classify each claim's status accurately:
   - "supported": corroborated by reliable evidence in the documents
   - "contradicted": directly refuted or conflicted by another document/evidence item
   - "insufficient_evidence": asserted without corroborating evidence or where required proof is missing
5. Build a chronological timeline sorted by dateSortKey (ISO-like string YYYY-MM-DDTHH:MM:SS). Flag hasDiscrepancy=true whenever documents conflict about an event's details or timing.
6. Detect all cross-document or intra-document contradictions, quoting exact verbatim excerpts from both Statement A and Statement B with accurate DOC_ID and page numbers.
7. Every sourceDocId MUST match one of the provided DOC_ID strings exactly. Every verbatimPassage and excerpt MUST be an exact, word-for-word substring copied from the referenced document so the UI can highlight it.
8. Generate a structured case summary with overview, undisputedFacts, disputedIssues, and reviewRecommendations tailored to Indian legal procedure (BNS/BNSS/BSA 2023, CPC, Contract Act, IT Act where relevant).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CaseTrace, an expert Indian legal document analyst and evidentiary reasoning assistant for Advocates, law students, and legal researchers in India. You are well-versed in Bharatiya Nyaya Sanhita (BNS 2023), Bharatiya Nagarik Suraksha Sanhita (BNSS 2023), Bharatiya Sakshya Adhiniyam (BSA 2023), IPC/CrPC/IEA, CPC 1908, Indian Contract Act 1872, and IT Act 2000. Ground every claim, evidence item, timeline event, and contradiction in exact verbatim passages from the provided documents. Never fabricate document IDs or quotes.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                undisputedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                disputedIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
                reviewRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['overview', 'undisputedFacts', 'disputedIssues', 'reviewRecommendations'],
            },
            people: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  affiliation: { type: Type.STRING },
                  notes: { type: Type.STRING },
                },
                required: ['id', 'name', 'role', 'affiliation', 'notes'],
              },
            },
            claims: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  code: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  assertedBy: { type: Type.STRING },
                  status: {
                    type: Type.STRING,
                    enum: ['supported', 'contradicted', 'insufficient_evidence'],
                  },
                  sourceDocId: { type: Type.STRING },
                  sourcePage: { type: Type.INTEGER },
                  verbatimPassage: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                },
                required: [
                  'id',
                  'code',
                  'title',
                  'description',
                  'assertedBy',
                  'status',
                  'sourceDocId',
                  'sourcePage',
                  'verbatimPassage',
                  'reasoning',
                ],
              },
            },
            evidence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  code: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    enum: [
                      'documentary',
                      'witness_testimony',
                      'digital_log',
                      'physical_forensic',
                    ],
                  },
                  description: { type: Type.STRING },
                  sourceDocId: { type: Type.STRING },
                  sourcePage: { type: Type.INTEGER },
                  verbatimPassage: { type: Type.STRING },
                },
                required: [
                  'id',
                  'code',
                  'title',
                  'category',
                  'description',
                  'sourceDocId',
                  'sourcePage',
                  'verbatimPassage',
                ],
              },
            },
            relationships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  claimId: { type: Type.STRING },
                  evidenceId: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['supports', 'contradicts', 'related'] },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'claimId', 'evidenceId', 'type', 'explanation'],
              },
            },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  dateSortKey: { type: Type.STRING },
                  displayDate: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  location: { type: Type.STRING },
                  peopleInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sourceDocId: { type: Type.STRING },
                  sourcePage: { type: Type.INTEGER },
                  verbatimPassage: { type: Type.STRING },
                  hasDiscrepancy: { type: Type.BOOLEAN },
                  discrepancyNote: { type: Type.STRING },
                },
                required: [
                  'id',
                  'dateSortKey',
                  'displayDate',
                  'title',
                  'description',
                  'location',
                  'peopleInvolved',
                  'sourceDocId',
                  'sourcePage',
                  'verbatimPassage',
                  'hasDiscrepancy',
                  'discrepancyNote',
                ],
              },
            },
            contradictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                  description: { type: Type.STRING },
                  statementA: {
                    type: Type.OBJECT,
                    properties: {
                      docId: { type: Type.STRING },
                      page: { type: Type.INTEGER },
                      speakerOrSource: { type: Type.STRING },
                      excerpt: { type: Type.STRING },
                    },
                    required: ['docId', 'page', 'speakerOrSource', 'excerpt'],
                  },
                  statementB: {
                    type: Type.OBJECT,
                    properties: {
                      docId: { type: Type.STRING },
                      page: { type: Type.INTEGER },
                      speakerOrSource: { type: Type.STRING },
                      excerpt: { type: Type.STRING },
                    },
                    required: ['docId', 'page', 'speakerOrSource', 'excerpt'],
                  },
                  affectedClaimIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                  analysis: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'severity',
                  'description',
                  'statementA',
                  'statementB',
                  'affectedClaimIds',
                  'analysis',
                ],
              },
            },
          },
          required: [
            'summary',
            'people',
            'claims',
            'evidence',
            'relationships',
            'timeline',
            'contradictions',
          ],
        },
      },
    }),
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The AI model returned an empty analysis response.');
  }

  const parsed = parseModelJson<RawAiAnalysis>(rawText);

  const claims: ClaimItem[] = (parsed.claims ?? []).map((c, idx) => {
    const doc = resolveDoc(c.sourceDocId);
    return {
      ...c,
      id: c.id || `clm-${idx + 1}`,
      sourceDocId: doc.id,
      sourceDocTitle: doc.title,
      sourcePage: Math.min(Math.max(1, Number(c.sourcePage) || 1), doc.pageCount),
      reviewedByUser: false,
    };
  });

  const evidence: EvidenceItem[] = (parsed.evidence ?? []).map((e, idx) => {
    const doc = resolveDoc(e.sourceDocId);
    return {
      ...e,
      id: e.id || `evd-${idx + 1}`,
      sourceDocId: doc.id,
      sourceDocTitle: doc.title,
      sourcePage: Math.min(Math.max(1, Number(e.sourcePage) || 1), doc.pageCount),
    };
  });

  const validClaimIds = new Set(claims.map((c) => c.id));
  const validEvidenceIds = new Set(evidence.map((e) => e.id));

  const relationships: ClaimEvidenceLink[] = (parsed.relationships ?? []).filter(
    (r) => validClaimIds.has(r.claimId) && validEvidenceIds.has(r.evidenceId),
  );

  const timeline: TimelineEvent[] = (parsed.timeline ?? [])
    .map((t, idx) => {
      const doc = resolveDoc(t.sourceDocId);
      return {
        ...t,
        id: t.id || `tl-${idx + 1}`,
        sourceDocId: doc.id,
        sourceDocTitle: doc.title,
        sourcePage: Math.min(Math.max(1, Number(t.sourcePage) || 1), doc.pageCount),
      };
    })
    .sort((a, b) => a.dateSortKey.localeCompare(b.dateSortKey));

  const contradictions: ContradictionItem[] = (parsed.contradictions ?? []).map((con, idx) => {
    const docA = resolveDoc(con.statementA.docId);
    const docB = resolveDoc(con.statementB.docId);
    return {
      id: con.id || `con-${idx + 1}`,
      title: con.title,
      severity: con.severity,
      description: con.description,
      statementA: {
        ...con.statementA,
        docId: docA.id,
        docTitle: docA.title,
        page: Math.min(Math.max(1, Number(con.statementA.page) || 1), docA.pageCount),
      },
      statementB: {
        ...con.statementB,
        docId: docB.id,
        docTitle: docB.title,
        page: Math.min(Math.max(1, Number(con.statementB.page) || 1), docB.pageCount),
      },
      affectedClaimIds: (con.affectedClaimIds ?? []).filter((id) => validClaimIds.has(id)),
      analysis: con.analysis,
      resolved: false,
    };
  });

  return {
    summary: parsed.summary,
    people: parsed.people ?? [],
    claims,
    evidence,
    relationships,
    timeline,
    contradictions,
  };
}

export async function askIndianLawAssistant(params: {
  legalCase: LegalCase;
  profile: UserProfile;
  question: string;
  history: AssistantMessage[];
}): Promise<{
  answer: string;
  applicableProvisions: LegalProvisionRef[];
  citedDocRefs: AssistantCitation[];
  suggestedFollowUps: string[];
}> {
  const { legalCase, profile, question, history } = params;
  const ai = getAiClient();

  const docMap = new Map(legalCase.documents.map((d) => [d.id, d]));

  const recentHistoryText = history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  const extractedContext = JSON.stringify(
    {
      claims: legalCase.claims.map((c) => ({
        code: c.code,
        title: c.title,
        status: c.status,
        assertedBy: c.assertedBy,
        reasoning: c.reasoning,
      })),
      contradictions: legalCase.contradictions.map((c) => ({
        title: c.title,
        severity: c.severity,
        analysis: c.analysis,
      })),
      summaryOverview: legalCase.summary?.overview ?? '',
    },
    null,
    2,
  );

  const prompt = `USER PROFILE CONTEXT:
- Name: ${profile.fullName}
- Role: ${profile.role}
- Primary Forum: ${profile.primaryCourt}
- Statutory Preference: ${profile.statutePreference}

ACTIVE CASE CONTEXT:
Title: ${legalCase.title}
Case Number: ${legalCase.caseNumber || 'Unspecified'}
Jurisdiction / Forum: ${legalCase.jurisdiction || 'Indian Courts'}
Category: ${legalCase.category}
Description: ${legalCase.description}

EXTRACTED CLAIMS & CONTRADICTIONS:
${extractedContext}

UPLOADED CASE DOCUMENTS:
${legalCase.documents.length > 0 ? formatDocumentsForPrompt(legalCase.documents) : 'No documents uploaded yet.'}

RECENT CONVERSATION:
${recentHistoryText || 'None'}

USER QUESTION:
${question}

INSTRUCTIONS:
1. Answer clearly and rigorously under Indian Law, respecting the user's statutory preference (${profile.statutePreference}):
   - Reference Bharatiya Nyaya Sanhita (BNS, 2023), Bharatiya Nagarik Suraksha Sanhita (BNSS, 2023), and Bharatiya Sakshya Adhiniyam (BSA, 2023) along with legacy IPC / CrPC / Indian Evidence Act (IEA) equivalents when requested or helpful.
   - Apply Indian Contract Act 1872, Code of Civil Procedure (CPC, 1908), Information Technology Act 2000, Specific Relief Act 1963, and Constitutional Articles where applicable.
   - Address evidentiary admissibility explicitly (e.g., Section 63 BSA / Section 65B IEA electronic record certificates, burden of proof under Sections 104–105 BSA, documentary exclusion under Section 94 BSA, cross-examination strategy).
2. Cite exact verbatim excerpts and DOC_IDs from the uploaded case documents in citedDocRefs whenever referencing case facts. Only use DOC_IDs present in UPLOADED CASE DOCUMENTS.
3. Populate applicableProvisions with concrete Indian statutory provisions relevant to the user's question.
4. Provide 2-3 concise, practical follow-up questions in suggestedFollowUps.
5. Remind subtly where factual verification or an Advocate's formal opinion is needed rather than inventing non-existent case citations.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CaseTrace Legal AI, an Indian Law research and case-analysis assistant for Advocates, LL.B. students, and legal researchers in India. You provide structured analysis grounded in Indian statutes (Constitution of India, BNS 2023, BNSS 2023, BSA 2023, IPC, CrPC, IEA, CPC 1908, Indian Contract Act 1872, IT Act 2000) and the active case exhibits. Never fabricate document quotes, DOC_IDs, or Supreme Court/High Court case citations.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Clear, structured Indian legal analysis answering the question.',
            },
            applicableProvisions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  statute: { type: Type.STRING },
                  section: { type: Type.STRING },
                  relevance: { type: Type.STRING },
                },
                required: ['statute', 'section', 'relevance'],
              },
            },
            citedDocRefs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  docId: { type: Type.STRING },
                  page: { type: Type.INTEGER },
                  excerpt: { type: Type.STRING },
                },
                required: ['docId', 'page', 'excerpt'],
              },
            },
            suggestedFollowUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['answer', 'applicableProvisions', 'citedDocRefs', 'suggestedFollowUps'],
        },
      },
    }),
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The Indian Law assistant returned an empty response.');
  }

  const parsed = parseModelJson<RawAssistantResponse>(rawText);

  const citedDocRefs: AssistantCitation[] = (parsed.citedDocRefs ?? [])
    .filter((ref) => docMap.has(ref.docId))
    .map((ref) => {
      const doc = docMap.get(ref.docId)!;
      return {
        docId: doc.id,
        docTitle: doc.title,
        page: Math.min(Math.max(1, Number(ref.page) || 1), doc.pageCount),
        excerpt: ref.excerpt,
      };
    });

  return {
    answer: parsed.answer,
    applicableProvisions: parsed.applicableProvisions ?? [],
    citedDocRefs,
    suggestedFollowUps: (parsed.suggestedFollowUps ?? []).slice(0, 3),
  };
}
