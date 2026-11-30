/**
 * CaseTrace Firestore Rules Security Specification Tests
 * Covers the 12 adversarial payloads ("Dirty Dozen") from security_spec.md.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Unauthenticated read/write on /cases/{caseId}',
    operation: 'get',
    path: '/cases/case-1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified email token writing /users/{uid}',
    operation: 'create',
    path: '/users/userA',
    auth: { uid: 'userA', token: { email_verified: false } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Cross-user PII read on /users/{otherUid}',
    operation: 'get',
    path: '/users/userB',
    auth: { uid: 'userA', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Cross-user blanket list on /cases without ownerId filter',
    operation: 'list',
    path: '/cases',
    auth: { uid: 'userA', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Owner spoofing on case create',
    operation: 'create',
    path: '/cases/case-spoof',
    auth: { uid: 'attacker', token: { email_verified: true } },
    payload: { ownerId: 'victim', title: 'Spoofed Case', category: 'Civil' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Shadow ghost field injection (isAdmin: true) on /users/{uid}',
    operation: 'create',
    path: '/users/userA',
    auth: { uid: 'userA', token: { email_verified: true } },
    payload: { uid: 'userA', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Immutable ownerId tampering on case update',
    operation: 'update',
    path: '/cases/case-1',
    auth: { uid: 'userA', token: { email_verified: true } },
    payload: { ownerId: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Client-forged timestamp (createdAt != request.time)',
    operation: 'create',
    path: '/cases/case-ts',
    auth: { uid: 'userA', token: { email_verified: true } },
    payload: { ownerId: 'userA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Path ID poisoning with invalid characters',
    operation: 'create',
    path: '/cases/invalid$id!',
    auth: { uid: 'userA', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Orphan subcollection document write without parent case',
    operation: 'create',
    path: '/cases/nonexistent-case/documents/doc-1',
    auth: { uid: 'userA', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Cross-owner subcollection write on victim case',
    operation: 'create',
    path: '/cases/victim-case/documents/doc-1',
    auth: { uid: 'attacker', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Oversized claims array (>100 items) / string poisoning',
    operation: 'create',
    path: '/cases/case-dos',
    auth: { uid: 'userA', token: { email_verified: true } },
    payload: { ownerId: 'userA', title: 'A'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
];
