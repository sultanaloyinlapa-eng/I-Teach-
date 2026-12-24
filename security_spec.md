# I-Teach Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner-Only Profile & PII Isolation**: Every `/users/{userId}` document contains student PII (`email`, `displayName`, `photoURL`) and may only be read (`get`) or written by the verified authenticated user whose `request.auth.uid == userId`. Collection `list` on `/users` is strictly forbidden.
2. **Master Gate Parent Integrity**: Every subcollection document under `/users/{userId}/...` (`topicProgress`, `errorBank`, `cbtResults`, `studyPlan`) requires the parent `/users/{userId}` document to exist (checked via `existsAfter`) and requires `ownerId == request.auth.uid` and `userId == request.auth.uid`.
3. **Strict Path & Schema Validation**: All document IDs (`userId`, `topicId`, `questionId`, `resultId`, `planId`, `issueId`) must match `^[a-zA-Z0-9_-]+$` and `<= 128` chars. Every create must enforce `keys().hasAll(...) && keys().hasOnly(...)`. Every update must enforce `isValid[Entity](incoming())` and `affectedKeys().hasOnly(...)` per action.
4. **Temporal Integrity & Immutable History**: `createdAt == request.time` on creation and immutable on update; `updatedAt == request.time` on writes. `cbtResults` and `flaggedIssues` are immutable (`update` denied).
5. **Verified Google Users Only**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
6. **Immutable Shared Quiz Challenges & Scoped Attempts**: `/challenges/{challengeId}` snapshots are immutable (`update` and `delete` denied) and readable by direct ID (`get`), while `list` is limited to `creatorUid == request.auth.uid`. Each attempt under `/challenges/{challengeId}/attempts/{attemptId}` is keyed by `attemptId == request.auth.uid`, verifies parent challenge existence, enforces `submittedAt == request.time`, and scopes `list` to `existing().challengeId == challengeId`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read (PII Leak)**: User B (`uid_b`) attempts `get(/users/uid_a)`.
2. **Users Collection Scraping**: Any signed-in user attempts `list(/users)`.
3. **Identity Spoofing on Profile Create**: User A attempts `create(/users/uid_a)` with `{ uid: "uid_b", ... }`.
4. **Ghost Field / Shadow Update**: User A attempts `update(/users/uid_a)` adding `{ isAdmin: true }`.
5. **Unverified Email Write**: User A with `token.email_verified == false` attempts `create(/users/uid_a)`.
6. **Client Timestamp Forgery**: User A attempts `create(/users/uid_a)` with `createdAt: Timestamp.fromDate(new Date(0))` instead of `request.time`.
7. **Immutable Field Mutation**: User A attempts `update(/users/uid_a)` changing `createdAt` or `uid`.
8. **ID Poisoning**: User A attempts `create(/users/uid_a/topicProgress/bad$id/../../../x)` or a 200-char ID.
9. **Value / Type Poisoning on Subjects**: User A attempts `update(/users/uid_a)` with `subjects: ["english", "hacking", "physics", "chemistry"]` or `subjects.size() == 10`.
10. **Orphaned Subcollection Write**: User A attempts `create(/users/uid_a/topicProgress/phy_01)` when `/users/uid_a` does not exist.
11. **CBT Result Tampering (Terminal State Bypass)**: User A attempts `update(/users/uid_a/cbtResults/cbt_1)` to inflate `correctCount` from `10` to `40`.
12. **Reporter Spoofing / Scraping on Flagged Issues**: User A attempts `create(/flaggedIssues/f1)` with `reporterId: "uid_b"` or `list(/flaggedIssues)` without `reporterId == request.auth.uid` filter.
13. **Challenge Question Tampering**: Creator A or User B attempts `update(/challenges/ch_1)` to swap questions after sharing.
14. **Challenge Attempt Forgery**: User A attempts `create(/challenges/ch_1/attempts/student_b)` or submits `correctCount > totalQuestions`.
