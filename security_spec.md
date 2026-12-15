# Security Specification — Sílaba Viva

## 1. Data Invariants
1. **Default Deny**: All Firestore paths not explicitly matched are denied for reads and writes.
2. **Strict Ownership**: Only the authenticated, email-verified user whose `request.auth.uid` matches `{userId}` may read or write `/users/{userId}` and its subcollections (`letterProgress`, `sessions`). No cross-user listing or reading is permitted.
3. **Master Gate**: Subcollection documents under `/users/{userId}/letterProgress/{letterId}` and `/users/{userId}/sessions/{sessionId}` cannot be created or updated unless the parent `/users/{userId}` document exists.
4. **Immutability & Temporal Integrity**: `uid`, `ownerId`, `letterId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Bounded Payloads**: `displayName` is bounded to 1–80 chars; `masteredLetters` is bounded to `<= 10` allowed letters; `syllablesPracticed` `<= 10`; `wordsCompleted` `<= 20`; numeric counters are bounded integers; IDs match `^[a-zA-Z0-9_\-]+$` up to 128 chars.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/user1`.
2. Unverified email user (`email_verified: false`) creating `/users/user1`.
3. Cross-user read: `user2` reading `/users/user1` or `/users/user1/letterProgress/p`.
4. Cross-user list: `user2` querying `/users` or `/users/user1/sessions`.
5. Identity spoofing on create: `user1` writing `uid: "user2"` inside `/users/user1`.
6. Shadow field injection: `user1` creating `/users/user1` with extra key `isAdmin: true`.
7. Oversized `displayName` (> 80 chars) or empty `displayName` on `/users/user1`.
8. Unbounded array poisoning: `masteredLetters` containing 11 elements or disallowed letter `"z"`.
9. Client timestamp forgery: `createdAt` set to a past client timestamp instead of `request.time`.
10. Orphan subcollection write: creating `/users/user1/letterProgress/p` when `/users/user1` does not exist.
11. Score/progress tampering beyond bounds: `starsEarned: 99` or `quizCorrect > quizAttempts` on `letterProgress`.
12. Immutable field mutation: updating `createdAt` or `uid` on `/users/user1`, or attempting to update/delete an immutable `/users/user1/sessions/{sessionId}` record.
