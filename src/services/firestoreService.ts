import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase.ts';
import { DEFAULT_USER_PROFILE, SEED_CASES } from '../server/seedData.ts';
import type {
  AssistantMessage,
  CaseDocument,
  ClaimItem,
  ContradictionItem,
  LegalCase,
  UserProfile,
} from '../types/case.ts';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val) {
    return val;
  }
  return new Date().toISOString();
}

function clampString(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        barOrRollNumber: data.barOrRollNumber ?? '',
        organization: data.organization ?? '',
        primaryCourt: data.primaryCourt ?? '',
        statutePreference: data.statutePreference,
        bio: data.bio ?? '',
        updatedAt: tsToIso(data.updatedAt),
      };
    }

    const isShowcaseAccount =
      (user.email || '').trim().toLowerCase() === SHOWCASE_ACCOUNT_EMAIL;

    const initialProfile = {
      uid: user.uid,
      fullName: clampString(user.displayName || user.email?.split('@')[0] || 'Counsel', 120),
      email: clampString(user.email || DEFAULT_USER_PROFILE.email, 160),
      role: DEFAULT_USER_PROFILE.role,
      barOrRollNumber: isShowcaseAccount ? DEFAULT_USER_PROFILE.barOrRollNumber : '',
      organization: isShowcaseAccount ? DEFAULT_USER_PROFILE.organization : '',
      primaryCourt: DEFAULT_USER_PROFILE.primaryCourt,
      statutePreference: DEFAULT_USER_PROFILE.statutePreference,
      bio: isShowcaseAccount ? DEFAULT_USER_PROFILE.bio : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, initialProfile);
    return {
      fullName: initialProfile.fullName,
      email: initialProfile.email,
      role: initialProfile.role,
      barOrRollNumber: initialProfile.barOrRollNumber,
      organization: initialProfile.organization,
      primaryCourt: initialProfile.primaryCourt,
      statutePreference: initialProfile.statutePreference,
      bio: initialProfile.bio,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfile(
  uid: string,
  next: Omit<UserProfile, 'updatedAt'>,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const payload = {
      fullName: clampString(next.fullName, 120) || 'Counsel',
      email: clampString(next.email, 160) || DEFAULT_USER_PROFILE.email,
      role: next.role,
      barOrRollNumber: clampString(next.barOrRollNumber, 80),
      organization: clampString(next.organization, 140),
      primaryCourt: clampString(next.primaryCourt, 140),
      statutePreference: next.statutePreference,
      bio: clampString(next.bio, 500),
      updatedAt: serverTimestamp(),
    };
    await updateDoc(ref, payload);
    return {
      ...next,
      fullName: payload.fullName,
      email: payload.email,
      barOrRollNumber: payload.barOrRollNumber,
      organization: payload.organization,
      primaryCourt: payload.primaryCourt,
      bio: payload.bio,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

const SHOWCASE_ACCOUNT_EMAIL = 'khushibhure05@gmail.com';
const seedPromiseByUid = new Map<string, Promise<void>>();

export async function seedInitialCasesIfEmpty(
  uid: string,
  email?: string | null,
): Promise<void> {
  if ((email || '').trim().toLowerCase() !== SHOWCASE_ACCOUNT_EMAIL) {
    return;
  }

  const inFlight = seedPromiseByUid.get(uid);
  if (inFlight) return inFlight;

  const task = (async () => {
    const casesPath = 'cases';
    try {
      const q = query(collection(db, casesPath), where('ownerId', '==', uid));
      const existing = await getDocs(q);
      if (!existing.empty) return;

      for (const seed of SEED_CASES) {
        const caseId = `${seed.id}-${uid.slice(0, 6)}`;
        const batch = writeBatch(db);
        const caseRef = doc(db, 'cases', caseId);

        batch.set(caseRef, {
          ownerId: uid,
          title: clampString(seed.title, 180),
          caseNumber: clampString(seed.caseNumber, 80),
          jurisdiction: clampString(seed.jurisdiction, 160),
          category: clampString(seed.category, 100),
          description: clampString(seed.description, 2500),
          lastAnalyzedAt: seed.lastAnalyzedAt ? serverTimestamp() : null,
          people: seed.people.slice(0, 50),
          claims: seed.claims.slice(0, 100),
          evidence: seed.evidence.slice(0, 100),
          relationships: seed.relationships.slice(0, 200),
          timeline: seed.timeline.slice(0, 100),
          contradictions: seed.contradictions.slice(0, 50),
          summary: seed.summary,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        for (const docItem of seed.documents) {
          const docRef = doc(db, 'cases', caseId, 'documents', docItem.id);
          batch.set(docRef, {
            ownerId: uid,
            caseId,
            title: clampString(docItem.title, 180),
            docType: docItem.docType,
            fileName: clampString(docItem.fileName, 200),
            pageCount: Math.max(1, Math.min(200, docItem.pageCount)),
            pages: docItem.pages.slice(0, 200),
            fullText: clampString(docItem.fullText, 350000),
            uploadedAt: serverTimestamp(),
          });
        }

        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, casesPath);
    } finally {
      seedPromiseByUid.delete(uid);
    }
  })();

  seedPromiseByUid.set(uid, task);
  return task;
}

export async function fetchCaseDetails(uid: string, rawCase: LegalCase): Promise<LegalCase> {
  const docsPath = `cases/${rawCase.id}/documents`;
  const msgsPath = `cases/${rawCase.id}/messages`;
  try {
    const [docsSnap, msgsSnap] = await Promise.all([
      getDocs(query(collection(db, docsPath), where('ownerId', '==', uid))),
      getDocs(query(collection(db, msgsPath), where('ownerId', '==', uid))),
    ]);

    const documents: CaseDocument[] = docsSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          docType: data.docType,
          fileName: data.fileName,
          uploadedAt: tsToIso(data.uploadedAt),
          pageCount: data.pageCount,
          pages: data.pages ?? [],
          fullText: data.fullText ?? '',
        };
      })
      .sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt));

    const assistantMessages: AssistantMessage[] = msgsSnap.docs
      .map((m) => {
        const data = m.data();
        return {
          id: m.id,
          role: data.role,
          content: data.content,
          createdAt: tsToIso(data.createdAt),
          applicableProvisions: data.applicableProvisions ?? [],
          citedDocRefs: data.citedDocRefs ?? [],
          suggestedFollowUps: data.suggestedFollowUps ?? [],
        };
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    return {
      ...rawCase,
      documents,
      assistantMessages,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, docsPath);
  }
}

export function subscribeUserCases(
  uid: string,
  onUpdate: (cases: LegalCase[]) => void,
  onError: (err: Error) => void,
): () => void {
  const casesPath = 'cases';
  const q = query(collection(db, casesPath), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        const baseCases: LegalCase[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            title: data.title,
            caseNumber: data.caseNumber ?? '',
            jurisdiction: data.jurisdiction ?? '',
            category: data.category,
            description: data.description ?? '',
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
            lastAnalyzedAt: data.lastAnalyzedAt ? tsToIso(data.lastAnalyzedAt) : null,
            documents: [],
            people: data.people ?? [],
            claims: data.claims ?? [],
            evidence: data.evidence ?? [],
            relationships: data.relationships ?? [],
            timeline: data.timeline ?? [],
            contradictions: data.contradictions ?? [],
            summary: data.summary ?? null,
            assistantMessages: [],
          };
        });

        const hydrated = await Promise.all(
          baseCases.map((c) => fetchCaseDetails(uid, c)),
        );

        hydrated.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        onUpdate(hydrated);
      } catch (err) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, casesPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createCaseInFirestore(
  uid: string,
  payload: {
    title: string;
    caseNumber: string;
    jurisdiction: string;
    category: string;
    description: string;
  },
): Promise<string> {
  const caseId = `case-${crypto.randomUUID().slice(0, 12)}`;
  const path = `cases/${caseId}`;
  try {
    await setDoc(doc(db, 'cases', caseId), {
      ownerId: uid,
      title: clampString(payload.title, 180),
      caseNumber: clampString(payload.caseNumber, 80),
      jurisdiction: clampString(payload.jurisdiction, 160),
      category: clampString(payload.category, 100) || 'Civil Suit (CPC / Contract Act)',
      description: clampString(payload.description, 2500),
      lastAnalyzedAt: null,
      people: [],
      claims: [],
      evidence: [],
      relationships: [],
      timeline: [],
      contradictions: [],
      summary: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return caseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCaseFromFirestore(uid: string, caseId: string): Promise<void> {
  const path = `cases/${caseId}`;
  try {
    const [docsSnap, msgsSnap] = await Promise.all([
      getDocs(query(collection(db, `cases/${caseId}/documents`), where('ownerId', '==', uid))),
      getDocs(query(collection(db, `cases/${caseId}/messages`), where('ownerId', '==', uid))),
    ]);

    const batch = writeBatch(db);
    docsSnap.docs.forEach((d) => batch.delete(d.ref));
    msgsSnap.docs.forEach((m) => batch.delete(m.ref));
    batch.delete(doc(db, 'cases', caseId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addDocumentToFirestore(
  uid: string,
  caseId: string,
  docPayload: Omit<CaseDocument, 'id' | 'uploadedAt'>,
): Promise<void> {
  const docId = `doc-${crypto.randomUUID().slice(0, 12)}`;
  const path = `cases/${caseId}/documents/${docId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'cases', caseId, 'documents', docId), {
      ownerId: uid,
      caseId,
      title: clampString(docPayload.title, 180),
      docType: docPayload.docType,
      fileName: clampString(docPayload.fileName, 200),
      pageCount: Math.max(1, Math.min(200, docPayload.pageCount)),
      pages: docPayload.pages.slice(0, 200),
      fullText: clampString(docPayload.fullText, 350000),
      uploadedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'cases', caseId), {
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteDocumentFromFirestore(
  caseId: string,
  docId: string,
): Promise<void> {
  const path = `cases/${caseId}/documents/${docId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'cases', caseId, 'documents', docId));
    batch.update(doc(db, 'cases', caseId), {
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCaseAnalysisToFirestore(
  caseId: string,
  analysis: Pick<
    LegalCase,
    'people' | 'claims' | 'evidence' | 'relationships' | 'timeline' | 'contradictions' | 'summary'
  >,
): Promise<void> {
  const path = `cases/${caseId}`;
  try {
    await updateDoc(doc(db, 'cases', caseId), {
      people: (analysis.people ?? []).slice(0, 50),
      claims: (analysis.claims ?? []).slice(0, 100),
      evidence: (analysis.evidence ?? []).slice(0, 100),
      relationships: (analysis.relationships ?? []).slice(0, 200),
      timeline: (analysis.timeline ?? []).slice(0, 100),
      contradictions: (analysis.contradictions ?? []).slice(0, 50),
      summary: analysis.summary ?? null,
      lastAnalyzedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveClaimsToFirestore(
  caseId: string,
  claims: ClaimItem[],
): Promise<void> {
  const path = `cases/${caseId}`;
  try {
    await updateDoc(doc(db, 'cases', caseId), {
      claims: claims.slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveContradictionsToFirestore(
  caseId: string,
  contradictions: ContradictionItem[],
): Promise<void> {
  const path = `cases/${caseId}`;
  try {
    await updateDoc(doc(db, 'cases', caseId), {
      contradictions: contradictions.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function appendAssistantExchangeToFirestore(
  uid: string,
  caseId: string,
  userQuestion: string,
  reply: Omit<AssistantMessage, 'id' | 'role' | 'createdAt'>,
): Promise<void> {
  const userMsgId = `msg-${crypto.randomUUID().slice(0, 12)}`;
  const aiMsgId = `msg-${crypto.randomUUID().slice(0, 12)}`;
  const path = `cases/${caseId}/messages`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'cases', caseId, 'messages', userMsgId), {
      ownerId: uid,
      caseId,
      role: 'user',
      content: clampString(userQuestion, 20000),
      applicableProvisions: [],
      citedDocRefs: [],
      suggestedFollowUps: [],
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'cases', caseId, 'messages', aiMsgId), {
      ownerId: uid,
      caseId,
      role: 'assistant',
      content: clampString(reply.content, 20000),
      applicableProvisions: (reply.applicableProvisions ?? []).slice(0, 20),
      citedDocRefs: (reply.citedDocRefs ?? []).slice(0, 20),
      suggestedFollowUps: (reply.suggestedFollowUps ?? []).slice(0, 10),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'cases', caseId), {
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function clearAssistantMessagesInFirestore(
  uid: string,
  caseId: string,
): Promise<void> {
  const path = `cases/${caseId}/messages`;
  try {
    const snap = await getDocs(
      query(collection(db, path), where('ownerId', '==', uid)),
    );
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.update(doc(db, 'cases', caseId), {
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
