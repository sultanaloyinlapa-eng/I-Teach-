import { collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { CBTResult, UserProfile } from '../types';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL?: string;
  trackLabel: string;
  targetUniversity?: string;
  streakDays: number;
  bestUtmeScore: number;
  questionsAnswered: number;
  updatedAt?: unknown;
}

export function resolveStudentDisplayName(
  profile?: UserProfile,
  authUserDisplayName?: string | null,
  authUserEmail?: string | null,
): string {
  if (profile?.display_name && profile.display_name.trim().length > 0) {
    return profile.display_name.trim().slice(0, 100);
  }
  if (authUserDisplayName && authUserDisplayName.trim().length > 0 && !authUserDisplayName.includes('@')) {
    return authUserDisplayName.trim().slice(0, 100);
  }
  if (authUserEmail && authUserEmail.includes('@')) {
    const localPart = authUserEmail.split('@')[0];
    const cleaned = localPart.replace(/[._-]+/g, ' ').trim();
    if (cleaned.length > 0) {
      return cleaned
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
        .slice(0, 100);
    }
  }
  return 'I-Teach Scholar';
}

export function computeHonestBestUtmeScore(cbtResults: CBTResult[]): number {
  return cbtResults.reduce((max, r) => {
    if (typeof r.scaled_utme_score === 'number' && Number.isFinite(r.scaled_utme_score)) {
      return Math.max(max, Math.min(400, Math.max(0, Math.round(r.scaled_utme_score))));
    }
    if (r.total_questions > 0) {
      const pctScaled = Math.round((r.correct_count / r.total_questions) * 400);
      return Math.max(max, Math.min(400, Math.max(0, pctScaled)));
    }
    return max;
  }, 0);
}

export async function upsertLeaderboardEntry(
  uid: string,
  profile: UserProfile,
  cbtResults: CBTResult[],
  authUserDisplayName?: string | null,
  authUserEmail?: string | null,
  authUserPhotoURL?: string | null,
): Promise<void> {
  const bestUtme = computeHonestBestUtmeScore(cbtResults);
  const resultsAnswered = cbtResults.reduce((sum, r) => sum + Math.max(0, Math.trunc(r.total_questions || 0)), 0);
  const totalAnswered = Math.max(resultsAnswered, Math.trunc(profile.questions_answered_today || 0));
  const realName = resolveStudentDisplayName(profile, authUserDisplayName, authUserEmail);

  const payload: Record<string, unknown> = {
    uid,
    displayName: realName,
    photoURL: authUserPhotoURL ? authUserPhotoURL.slice(0, 500) : '',
    trackLabel: (profile.track_label || 'Medicine & Sciences').trim().slice(0, 120),
    streakDays: Math.max(0, Math.min(3650, Math.trunc(profile.streak_days || 1))),
    bestUtmeScore: Math.min(400, Math.max(0, Math.trunc(bestUtme))),
    questionsAnswered: Math.min(50000, Math.max(0, Math.trunc(totalAnswered))),
    updatedAt: serverTimestamp(),
  };

  if (profile.target_university && profile.target_university.trim()) {
    payload.targetUniversity = profile.target_university.trim().slice(0, 120);
  }

  try {
    await setDoc(doc(db, 'leaderboard', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leaderboard/${uid}`);
  }
}

export function subscribeToLeaderboard(
  callback: (entries: LeaderboardEntry[]) => void,
  onError?: (message: string) => void,
): () => void {
  const q = query(collection(db, 'leaderboard'), orderBy('bestUtmeScore', 'desc'), limit(50));

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const realPeers: LeaderboardEntry[] = snapshot.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const rawName = typeof raw.displayName === 'string' ? raw.displayName.trim() : '';
        return {
          uid: String(raw.uid || d.id),
          displayName: rawName || 'I-Teach Scholar',
          photoURL: typeof raw.photoURL === 'string' && raw.photoURL.trim() ? raw.photoURL.trim() : undefined,
          trackLabel: typeof raw.trackLabel === 'string' && raw.trackLabel.trim() ? raw.trackLabel.trim() : 'JAMB Science',
          targetUniversity:
            typeof raw.targetUniversity === 'string' && raw.targetUniversity.trim()
              ? raw.targetUniversity.trim()
              : undefined,
          streakDays: typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays) ? Math.max(0, Math.trunc(raw.streakDays)) : 0,
          bestUtmeScore:
            typeof raw.bestUtmeScore === 'number' && Number.isFinite(raw.bestUtmeScore)
              ? Math.min(400, Math.max(0, Math.trunc(raw.bestUtmeScore)))
              : 0,
          questionsAnswered:
            typeof raw.questionsAnswered === 'number' && Number.isFinite(raw.questionsAnswered)
              ? Math.max(0, Math.trunc(raw.questionsAnswered))
              : 0,
          updatedAt: raw.updatedAt,
        };
      });
      callback(realPeers);
    },
    (error) => {
      console.warn('Leaderboard snapshot error:', error);
      if (onError) {
        onError('Could not load live peer standings right now. Check your connection and try again.');
      }
      callback([]);
    },
  );

  return unsubscribe;
}
