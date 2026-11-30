# CaseTrace Firestore Security Specification

## 1. Data Invariants
- Every `users/{userId}` document belongs exclusively to `request.auth.uid == userId` and requires `email_verified == true`. No signed-in user may read or list another lawyer's profile/PII.
- Every `cases/{caseId}` document must have an immutable `ownerId == request.auth.uid`, valid `title`, valid `category`, server-validated `createdAt == request.time` and `updatedAt == request.time`, and strictly bounded arrays (`people`, `claims`, `evidence`, `relationships`, `timeline`, `contradictions`).
- Every `cases/{caseId}/documents/{docId}` and `cases/{caseId}/messages/{msgId}` subcollection document must have an immutable `ownerId == request.auth.uid`, `caseId == caseId`, and pass a Master Gate check verifying the parent `cases/{caseId}` exists and is owned by `request.auth.uid`.
- Every `list` rule strictly enforces `resource.data.ownerId == request.auth.uid` without `get()` or `exists()`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated read/write** on `/cases/{caseId}` -> `PERMISSION_DENIED`.
2. **Unverified email token** (`email_verified: false`) writing `/users/{uid}` -> `PERMISSION_DENIED`.
3. **Cross-user PII read** (`get /users/otherUid` as `userA`) -> `PERMISSION_DENIED`.
4. **Cross-user case read/list** (`list /cases` without `where('ownerId', '==', uid)`) -> `PERMISSION_DENIED`.
5. **Owner spoofing on create** (`ownerId: 'victimUid'` when `auth.uid == 'attackerUid'`) -> `PERMISSION_DENIED`.
6. **Shadow/ghost field injection** (`isAdmin: true` or extra undocumented keys in `/users/{uid}` or `/cases/{caseId}`) -> `PERMISSION_DENIED`.
7. **Immutable field tampering** (changing `ownerId` or `createdAt` during `update`) -> `PERMISSION_DENIED`.
8. **Client-forged timestamp** (`createdAt != request.time` or `updatedAt != request.time`) -> `PERMISSION_DENIED`.
9. **Path ID poisoning** (creating `/cases/invalid$id!` or 200-char ID) -> `PERMISSION_DENIED`.
10. **Subcollection orphan write** (creating `/cases/nonexistent/documents/doc1`) -> `PERMISSION_DENIED`.
11. **Cross-owner subcollection write** (writing `/cases/victimCase/documents/doc1` as `attackerUid`) -> `PERMISSION_DENIED`.
12. **Array/string DoS poisoning** (oversized `title > 180` chars or `claims.size() > 100`) -> `PERMISSION_DENIED`.
