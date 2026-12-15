import fs from 'fs';

/**
 * Security Rules Verification Spec for Sílaba Viva (Dirty Dozen Payloads).
 * Run with @firebase/rules-unit-testing in emulator environments.
 */
export const dirtyDozenPayloads = [
  {
    name: '1. Unauthenticated read on /users/user1',
    auth: null,
    operation: 'get',
    path: '/users/user1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified email user creating /users/user1',
    auth: { uid: 'user1', token: { email_verified: false } },
    operation: 'create',
    path: '/users/user1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Cross-user read by user2 on /users/user1',
    auth: { uid: 'user2', token: { email_verified: true } },
    operation: 'get',
    path: '/users/user1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Cross-user list query on /users',
    auth: { uid: 'user2', token: { email_verified: true } },
    operation: 'list',
    path: '/users',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Identity spoofing uid != auth.uid',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'create',
    path: '/users/user1',
    payload: {
      uid: 'user2',
      displayName: 'Ana',
      avatarColor: 'sky',
      totalStars: 0,
      wordsReadCount: 0,
      masteredLetters: [],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Shadow field injection (isAdmin: true)',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'create',
    path: '/users/user1',
    payload: {
      uid: 'user1',
      displayName: 'Ana',
      avatarColor: 'sky',
      totalStars: 0,
      wordsReadCount: 0,
      masteredLetters: [],
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Oversized displayName (> 80 chars)',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'create',
    path: '/users/user1',
    payload: {
      uid: 'user1',
      displayName: 'A'.repeat(81),
      avatarColor: 'sky',
      totalStars: 0,
      wordsReadCount: 0,
      masteredLetters: [],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Disallowed letter in masteredLetters',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'update',
    path: '/users/user1',
    payload: {
      masteredLetters: ['z'],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Client timestamp forgery (createdAt != request.time)',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'create',
    path: '/users/user1',
    payload: {
      uid: 'user1',
      displayName: 'Tiago',
      avatarColor: 'amber',
      totalStars: 0,
      wordsReadCount: 0,
      masteredLetters: [],
      createdAt: new Date('2020-01-01T00:00:00Z'),
      updatedAt: new Date('2020-01-01T00:00:00Z'),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Orphan subcollection write without parent profile',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'create',
    path: '/users/user1/letterProgress/p',
    payload: {
      ownerId: 'user1',
      letterId: 'p',
      syllablesPracticed: ['pa'],
      wordsCompleted: ['pato'],
      quizCorrect: 1,
      quizAttempts: 1,
      starsEarned: 1,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Value poisoning starsEarned > 3',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'update',
    path: '/users/user1/letterProgress/p',
    payload: {
      starsEarned: 99,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Immutable session deletion attempt',
    auth: { uid: 'user1', token: { email_verified: true } },
    operation: 'delete',
    path: '/users/user1/sessions/session1',
    expected: 'PERMISSION_DENIED',
  },
];

export function verifyRulesFilePresent(): boolean {
  return fs.existsSync('./firestore.rules');
}
