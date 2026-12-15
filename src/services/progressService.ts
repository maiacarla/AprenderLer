import {
  GoogleAuthProvider,
  User,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ALL_LETTER_IDS } from '../data/ptPtCurriculum';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  AvatarColor,
  LetterId,
  LetterProgress,
  PracticeMode,
  PracticeSession,
  StudentProfile,
} from '../types/literacy';

const ALLOWED_AVATAR_COLORS: AvatarColor[] = ['sky', 'amber', 'emerald', 'rose', 'indigo'];

function sanitizeDisplayName(rawName: string | null | undefined): string {
  const trimmed = (rawName || 'Pequeno Leitor').trim().slice(0, 80);
  return trimmed.length > 0 ? trimmed : 'Pequeno Leitor';
}

function sanitizeAvatarColor(color: string): AvatarColor {
  return ALLOWED_AVATAR_COLORS.includes(color as AvatarColor) ? (color as AvatarColor) : 'sky';
}

function sanitizeMasteredLetters(letters: string[]): LetterId[] {
  const unique = Array.from(new Set(letters)).filter((l): l is LetterId =>
    ALL_LETTER_IDS.includes(l as LetterId),
  );
  return unique.slice(0, 10);
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutStudent(): Promise<void> {
  await signOut(auth);
}

export async function ensureStudentProfile(
  user: User,
  localSeed?: {
    totalStars: number;
    wordsReadCount: number;
    masteredLetters: LetterId[];
  },
): Promise<StudentProfile> {
  const profilePath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (snap.exists()) {
    const data = snap.data() as StudentProfile;
    return {
      ...data,
      masteredLetters: sanitizeMasteredLetters(data.masteredLetters || []),
    };
  }

  const newProfile: StudentProfile = {
    uid: user.uid,
    displayName: sanitizeDisplayName(user.displayName),
    avatarColor: 'sky',
    totalStars: Math.max(0, Math.min(100000, Math.floor(localSeed?.totalStars ?? 0))),
    wordsReadCount: Math.max(0, Math.min(100000, Math.floor(localSeed?.wordsReadCount ?? 0))),
    masteredLetters: sanitizeMasteredLetters(localSeed?.masteredLetters ?? []),
  };

  try {
    await setDoc(ref, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, profilePath);
  }

  return newProfile;
}

export async function loadStudentProgress(uid: string): Promise<{
  letterProgress: Record<string, LetterProgress>;
  sessions: PracticeSession[];
}> {
  const lpPath = `users/${uid}/letterProgress`;
  const sessionsPath = `users/${uid}/sessions`;

  const letterProgress: Record<string, LetterProgress> = {};
  const sessions: PracticeSession[] = [];

  try {
    const lpQuery = query(
      collection(db, 'users', uid, 'letterProgress'),
      where('ownerId', '==', uid),
      limit(20),
    );
    const lpSnap = await getDocs(lpQuery);
    lpSnap.forEach((docSnap) => {
      const data = docSnap.data() as LetterProgress;
      letterProgress[data.letterId] = data;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, lpPath);
  }

  try {
    const sQuery = query(
      collection(db, 'users', uid, 'sessions'),
      where('ownerId', '==', uid),
      limit(20),
    );
    const sSnap = await getDocs(sQuery);
    sSnap.forEach((docSnap) => {
      const data = docSnap.data() as PracticeSession;
      sessions.push({ ...data, id: docSnap.id });
    });
    sessions.sort((a, b) => {
      const aSec = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const bSec = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, sessionsPath);
  }

  return { letterProgress, sessions: sessions.slice(0, 10) };
}

export async function updateProfileIdentity(
  uid: string,
  displayName: string,
  avatarColor: AvatarColor,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      displayName: sanitizeDisplayName(displayName),
      avatarColor: sanitizeAvatarColor(avatarColor),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncStudentTotals(
  uid: string,
  totalStars: number,
  wordsReadCount: number,
  masteredLetters: LetterId[],
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      totalStars: Math.max(0, Math.min(100000, Math.floor(totalStars))),
      wordsReadCount: Math.max(0, Math.min(100000, Math.floor(wordsReadCount))),
      masteredLetters: sanitizeMasteredLetters(masteredLetters),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveLetterProgressDoc(
  uid: string,
  progress: LetterProgress,
  existsInRemote: boolean,
): Promise<void> {
  const path = `users/${uid}/letterProgress/${progress.letterId}`;
  const ref = doc(db, 'users', uid, 'letterProgress', progress.letterId);

  const boundedSyllables = Array.from(new Set(progress.syllablesPracticed)).slice(0, 10);
  const boundedWords = Array.from(new Set(progress.wordsCompleted)).slice(0, 20);
  const boundedAttempts = Math.max(0, Math.min(10000, Math.floor(progress.quizAttempts)));
  const boundedCorrect = Math.max(0, Math.min(boundedAttempts, Math.floor(progress.quizCorrect)));
  const boundedStars = Math.max(0, Math.min(3, Math.floor(progress.starsEarned)));

  try {
    if (!existsInRemote) {
      await setDoc(ref, {
        ownerId: uid,
        letterId: progress.letterId,
        syllablesPracticed: boundedSyllables,
        wordsCompleted: boundedWords,
        quizCorrect: boundedCorrect,
        quizAttempts: boundedAttempts,
        starsEarned: boundedStars,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        syllablesPracticed: boundedSyllables,
        wordsCompleted: boundedWords,
        quizCorrect: boundedCorrect,
        quizAttempts: boundedAttempts,
        starsEarned: boundedStars,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsInRemote ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function logPracticeSession(
  uid: string,
  mode: PracticeMode,
  letterId: LetterId | 'all',
  score: number,
  totalQuestions: number,
): Promise<PracticeSession> {
  const path = `users/${uid}/sessions`;
  const safeTotal = Math.max(1, Math.min(50, Math.floor(totalQuestions)));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.floor(score)));

  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'sessions'), {
      ownerId: uid,
      mode,
      letterId,
      score: safeScore,
      totalQuestions: safeTotal,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      ownerId: uid,
      mode,
      letterId,
      score: safeScore,
      totalQuestions: safeTotal,
      createdAt: { seconds: Math.floor(Date.now() / 1000) },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
