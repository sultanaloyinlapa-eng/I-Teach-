/**
 * Phase 0 Dirty Dozen Security Test Specification for I-Teach Firestore Rules.
 * Verifies the 12 adversarial payloads against the schema invariants defined in security_spec.md.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Cross-User Profile Read (PII Leak)',
    operation: 'get',
    path: '/users/student_a',
    auth: { uid: 'student_b', emailVerified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwner(userId) requires request.auth.uid == userId',
  },
  {
    id: 2,
    name: 'Users Collection Scraping',
    operation: 'list',
    path: '/users',
    auth: { uid: 'student_a', emailVerified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list: if false on /users/{userId}',
  },
  {
    id: 3,
    name: 'Identity Spoofing on Profile Create',
    operation: 'create',
    path: '/users/student_a',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { uid: 'student_b', trackId: 'medicine' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidUserProfile requires data.uid == request.auth.uid',
  },
  {
    id: 4,
    name: 'Ghost Field / Shadow Update',
    operation: 'update',
    path: '/users/student_a',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { isAdmin: true, dailyHours: 4 },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'hasOnly() and affectedKeys().hasOnly() reject ghost fields',
  },
  {
    id: 5,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/student_a',
    auth: { uid: 'student_a', emailVerified: false },
    payload: { uid: 'student_a', trackId: 'medicine' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwnerVerified requires request.auth.token.email_verified == true',
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/users/student_a',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { uid: 'student_a', createdAt: '1970-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time',
  },
  {
    id: 7,
    name: 'Immutable Field Mutation',
    operation: 'update',
    path: '/users/student_a',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { uid: 'student_b', createdAt: '2026-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().uid == existing().uid && incoming().createdAt == existing().createdAt',
  },
  {
    id: 8,
    name: 'ID Poisoning',
    operation: 'create',
    path: `/users/student_a/topicProgress/${'x'.repeat(200)}`,
    auth: { uid: 'student_a', emailVerified: true },
    payload: { topicId: 'x'.repeat(200) },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(topicId) restricts to <= 128 chars matching ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 9,
    name: 'Value / Type Poisoning on Subjects',
    operation: 'update',
    path: '/users/student_a',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { subjects: ['english', 'invalid_sub', 'physics', 'chemistry'] },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'data.subjects.size() == 4 && data.subjects.hasOnly([...])',
  },
  {
    id: 10,
    name: 'Orphaned Subcollection Write',
    operation: 'create',
    path: '/users/student_a/topicProgress/phy_01',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { topicId: 'phy_01', ownerId: 'student_a', status: 'mastered' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'existsAfter(/databases/$(database)/documents/users/$(userId))',
  },
  {
    id: 11,
    name: 'CBT Result Tampering (Terminal State Bypass)',
    operation: 'update',
    path: '/users/student_a/cbtResults/cbt_1001',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { correctCount: 40, scaledUtmeScore: 400 },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'allow update: if false on cbtResults/{resultId}',
  },
  {
    id: 12,
    name: 'Reporter Spoofing on Flagged Issues',
    operation: 'create',
    path: '/flaggedIssues/flag_1',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { issueId: 'flag_1', reporterId: 'student_b', questionId: 'q_phy_03_01' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidFlaggedIssue requires data.reporterId == request.auth.uid',
  },
  {
    id: 13,
    name: 'Challenge Question Tampering',
    operation: 'update',
    path: '/challenges/ch_demo_1',
    auth: { uid: 'student_a', emailVerified: true },
    payload: { title: 'Altered Quiz', questionCount: 1 },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'allow update: if false on /challenges/{challengeId}',
  },
  {
    id: 14,
    name: 'Challenge Attempt Spoofing',
    operation: 'create',
    path: '/challenges/ch_demo_1/attempts/student_b',
    auth: { uid: 'student_a', emailVerified: true },
    payload: {
      attemptId: 'student_b',
      challengeId: 'ch_demo_1',
      playerUid: 'student_b',
      correctCount: 25,
      totalQuestions: 10,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwnerVerified(attemptId) and correctCount <= totalQuestions',
  },
];
