import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  CheckCircle2,
  Ear,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALL_LETTER_IDS,
  CONSONANT_IDS,
  LETTERS_CURRICULUM,
  PT_CONSONANT_PHONICS,
  VOWEL_IDS,
} from './data/ptPtCurriculum';
import { auth } from './firebase';
import {
  ensureStudentProfile,
  loadStudentProgress,
  logPracticeSession,
  saveLetterProgressDoc,
  signInWithGoogle,
  signOutStudent,
  syncStudentTotals,
  updateProfileIdentity,
} from './services/progressService';
import {
  AvatarColor,
  ConsonantId,
  LetterId,
  LetterProgress,
  PracticeMode,
  PracticeSession,
  StudentProfile,
} from './types/literacy';
import {
  playChime,
  setSoundEnabled,
  speakPt,
  speakSyllablePt,
  speakWordBySyllablesPt,
} from './utils/soundEngine';
import { InteractiveScene } from './components/InteractiveScene';
import { ProgressPanel } from './components/ProgressPanel';
import { ReadingGames } from './components/ReadingGames';
import { SyllableFactory } from './components/SyllableFactory';
import { WordIllustration } from './components/WordIllustration';

type ActiveSection = 'explore' | 'syllables' | 'games' | 'progress';

const LOCAL_STORAGE_KEY = 'silaba_viva_local_v1';

interface LocalProgressState {
  stars: number;
  wordsCount: number;
  letterProgress: Record<string, LetterProgress>;
}

function loadLocalProgress(): LocalProgressState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { stars: 0, wordsCount: 0, letterProgress: {} };
    const parsed = JSON.parse(raw) as LocalProgressState;
    const rawMap = parsed.letterProgress || {};
    const sanitizedMap: Record<string, LetterProgress> = {};
    for (const id of ALL_LETTER_IDS) {
      const entry = rawMap[id];
      if (!entry) continue;
      const validWordIds = new Set(LETTERS_CURRICULUM[id].words.map((w) => w.id));
      sanitizedMap[id] = {
        ...entry,
        wordsCompleted: Array.isArray(entry.wordsCompleted)
          ? entry.wordsCompleted.filter((wId) => validWordIds.has(wId)).slice(0, 20)
          : [],
        syllablesPracticed: Array.isArray(entry.syllablesPracticed)
          ? entry.syllablesPracticed.slice(0, 10)
          : [],
      };
    }
    return {
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      wordsCount: typeof parsed.wordsCount === 'number' ? parsed.wordsCount : 0,
      letterProgress: sanitizedMap,
    };
  } catch {
    return { stars: 0, wordsCount: 0, letterProgress: {} };
  }
}

function saveLocalProgress(state: LocalProgressState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar erros de armazenamento local
  }
}

export default function App() {
  const [section, setSection] = useState<ActiveSection>('explore');
  const [selectedLetterId, setSelectedLetterId] = useState<LetterId>('p');
  const [soundOn, setSoundOn] = useState(true);
  const [slowMode, setSlowMode] = useState(false);

  // Estado Firebase Auth & Firestore
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [remoteLettersPresent, setRemoteLettersPresent] = useState<Record<string, boolean>>({});
  const remoteLettersPresentRef = useRef<Record<string, boolean>>({});
  const [letterProgress, setLetterProgress] = useState<Record<string, LetterProgress>>(
    () => loadLocalProgress().letterProgress,
  );
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [localStars, setLocalStars] = useState<number>(() => loadLocalProgress().stars);
  const [localWordsCount, setLocalWordsCount] = useState<number>(
    () => loadLocalProgress().wordsCount,
  );
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setProfile(null);
        setSessions([]);
        remoteLettersPresentRef.current = {};
        setRemoteLettersPresent({});
        return;
      }

      try {
        const local = loadLocalProgress();
        const masteredFromLocal = ALL_LETTER_IDS.filter(
          (id) => (local.letterProgress[id]?.starsEarned ?? 0) >= 2,
        );
        const ensured = await ensureStudentProfile(firebaseUser, {
          totalStars: local.stars,
          wordsReadCount: local.wordsCount,
          masteredLetters: masteredFromLocal,
        });
        setProfile(ensured);

        const loaded = await loadStudentProgress(firebaseUser.uid);
        const presentMap: Record<string, boolean> = {};
        Object.keys(loaded.letterProgress).forEach((k) => {
          presentMap[k] = true;
        });
        remoteLettersPresentRef.current = presentMap;
        setRemoteLettersPresent(presentMap);

        // Combinar progresso local com remoto se o remoto estiver vazio numa letra
        const merged: Record<string, LetterProgress> = { ...loaded.letterProgress };
        for (const id of ALL_LETTER_IDS) {
          if (!merged[id] && local.letterProgress[id]) {
            merged[id] = {
              ...local.letterProgress[id],
              ownerId: firebaseUser.uid,
            };
            await saveLetterProgressDoc(firebaseUser.uid, merged[id], false);
            presentMap[id] = true;
          }
        }
        remoteLettersPresentRef.current = { ...presentMap };
        setRemoteLettersPresent({ ...presentMap });
        setLetterProgress(merged);
        setSessions(loaded.sessions);
      } catch (err) {
        console.error(err);
        setAuthNotice('Não foi possível sincronizar o perfil neste momento.');
      }
    });

    return () => unsubscribe();
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleSignIn = async () => {
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string } | undefined)?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setAuthNotice(
          'Este domínio ainda não está autorizado no Firebase Authentication (adiciona o domínio em Authentication > Settings > Authorized domains).',
        );
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice('O início de sessão foi cancelado.');
      } else {
        setAuthNotice('O início de sessão foi cancelado ou bloqueado pelo navegador.');
      }
    }
  };

  const handleSignOut = async () => {
    setAuthNotice(null);
    await signOutStudent();
  };

  const computeMastered = (lpMap: Record<string, LetterProgress>): LetterId[] =>
    ALL_LETTER_IDS.filter((id) => (lpMap[id]?.starsEarned ?? 0) >= 2);

  const persistProgressUpdate = useCallback(
    async (
      updatedMap: Record<string, LetterProgress>,
      deltaStars: number,
      deltaWords: number,
      changedLetterId?: LetterId,
    ) => {
      const nextLocalStars = localStars + deltaStars;
      const nextLocalWords = localWordsCount + deltaWords;
      setLocalStars(nextLocalStars);
      setLocalWordsCount(nextLocalWords);
      setLetterProgress(updatedMap);
      saveLocalProgress({
        stars: nextLocalStars,
        wordsCount: nextLocalWords,
        letterProgress: updatedMap,
      });

      if (!authReady || !user || !profile) return;

      const nextProfileStars = profile.totalStars + deltaStars;
      const nextProfileWords = profile.wordsReadCount + deltaWords;
      const nextMastered = computeMastered(updatedMap);

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              totalStars: nextProfileStars,
              wordsReadCount: nextProfileWords,
              masteredLetters: nextMastered,
            }
          : prev,
      );

      try {
        if (changedLetterId && updatedMap[changedLetterId]) {
          const existsRemote = Boolean(
            remoteLettersPresentRef.current[changedLetterId] ||
              remoteLettersPresent[changedLetterId],
          );
          remoteLettersPresentRef.current[changedLetterId] = true;
          await saveLetterProgressDoc(user.uid, updatedMap[changedLetterId], existsRemote);
          if (!existsRemote) {
            setRemoteLettersPresent((prev) => ({ ...prev, [changedLetterId]: true }));
          }
        }
        if (deltaStars > 0 || deltaWords > 0) {
          await syncStudentTotals(
            user.uid,
            nextProfileStars,
            nextProfileWords,
            nextMastered,
          );
        }
      } catch (err) {
        console.error(err);
      }
    },
    [authReady, localStars, localWordsCount, profile, remoteLettersPresent, user],
  );

  const handleWordExplored = useCallback(
    (letterId: LetterId, wordId: string, syllable: string) => {
      const current: LetterProgress = letterProgress[letterId] || {
        ownerId: user?.uid || 'local',
        letterId,
        syllablesPracticed: [],
        wordsCompleted: [],
        quizCorrect: 0,
        quizAttempts: 0,
        starsEarned: 0,
      };

      const isNewWord = !current.wordsCompleted.includes(wordId);
      const nextWords = isNewWord
        ? [...current.wordsCompleted, wordId].slice(0, 20)
        : current.wordsCompleted;
      const nextSyllables = current.syllablesPracticed.includes(syllable)
        ? current.syllablesPracticed
        : [...current.syllablesPracticed, syllable].slice(0, 10);

      const targetWordCount = LETTERS_CURRICULUM[letterId].words.length;
      const minStarsFromExplore =
        nextWords.length >= targetWordCount ? 2 : nextWords.length >= 1 ? 1 : 0;
      const nextStarsEarned = Math.min(3, Math.max(current.starsEarned, minStarsFromExplore));
      const starDelta = Math.max(0, nextStarsEarned - current.starsEarned) + (isNewWord ? 1 : 0);

      const updatedDoc: LetterProgress = {
        ...current,
        ownerId: user?.uid || 'local',
        syllablesPracticed: nextSyllables,
        wordsCompleted: nextWords,
        starsEarned: nextStarsEarned,
      };

      const updatedMap = { ...letterProgress, [letterId]: updatedDoc };
      void persistProgressUpdate(updatedMap, starDelta, isNewWord ? 1 : 0, letterId);
    },
    [letterProgress, persistProgressUpdate, user],
  );

  const handleSyllablePracticed = useCallback(
    (consonant: ConsonantId, syllable: string) => {
      const current: LetterProgress = letterProgress[consonant] || {
        ownerId: user?.uid || 'local',
        letterId: consonant,
        syllablesPracticed: [],
        wordsCompleted: [],
        quizCorrect: 0,
        quizAttempts: 0,
        starsEarned: 0,
      };

      const isNew = !current.syllablesPracticed.includes(syllable);
      if (!isNew) return;

      const nextSyllables = [...current.syllablesPracticed, syllable].slice(0, 10);
      const nextStars = Math.min(3, Math.max(current.starsEarned, nextSyllables.length >= 5 ? 2 : 1));
      const starDelta = Math.max(0, nextStars - current.starsEarned);

      const updatedDoc: LetterProgress = {
        ...current,
        ownerId: user?.uid || 'local',
        syllablesPracticed: nextSyllables,
        starsEarned: nextStars,
      };

      const updatedMap = { ...letterProgress, [consonant]: updatedDoc };
      void persistProgressUpdate(updatedMap, starDelta, 0, consonant);
    },
    [letterProgress, persistProgressUpdate, user],
  );

  const handleRoundFinished = useCallback(
    async (
      mode: PracticeMode,
      letterId: LetterId | 'all',
      score: number,
      totalQuestions: number,
      correctLetters: LetterId[],
    ) => {
      const starsAwarded = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;
      const targetLetter: LetterId | undefined =
        letterId !== 'all' ? letterId : correctLetters[0];

      let updatedMap = { ...letterProgress };
      if (targetLetter) {
        const current: LetterProgress = updatedMap[targetLetter] || {
          ownerId: user?.uid || 'local',
          letterId: targetLetter,
          syllablesPracticed: [],
          wordsCompleted: [],
          quizCorrect: 0,
          quizAttempts: 0,
          starsEarned: 0,
        };
        updatedMap = {
          ...updatedMap,
          [targetLetter]: {
            ...current,
            ownerId: user?.uid || 'local',
            quizCorrect: current.quizCorrect + score,
            quizAttempts: current.quizAttempts + totalQuestions,
            starsEarned: Math.min(3, Math.max(current.starsEarned, starsAwarded)),
          },
        };
      }

      await persistProgressUpdate(updatedMap, starsAwarded, score, targetLetter);

      if (authReady && user && profile) {
        try {
          const newSession = await logPracticeSession(
            user.uid,
            mode,
            letterId,
            score,
            totalQuestions,
          );
          setSessions((prev) => [newSession, ...prev].slice(0, 10));
        } catch (err) {
          console.error(err);
        }
      }
    },
    [authReady, letterProgress, persistProgressUpdate, profile, user],
  );

  const handleSelectLetter = (id: LetterId) => {
    setSelectedLetterId(id);
    const data = LETTERS_CURRICULUM[id];
    playChime('tap');
    speakPt(`${data.kind === 'vowel' ? 'Vogal' : 'Letra'} ${data.speechNamePt || data.namePt}`, {
      slow: slowMode,
      kind: 'phoneme',
    });
  };

  const activeLetter = LETTERS_CURRICULUM[selectedLetterId];
  const activeLetterProgress = letterProgress[selectedLetterId];
  const displayedStars = profile ? profile.totalStars : localStars;

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'explore', label: 'Explorar' },
    { id: 'syllables', label: 'Sílabas' },
    { id: 'games', label: 'Jogos' },
    { id: 'progress', label: 'Progresso' },
  ];

  return (
    <div id="topo" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: exatamente 3 zonas separadas por gap-8 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Wordmark de texto único */}
          <a
            href="#topo"
            onClick={(e) => {
              e.preventDefault();
              setSection('explore');
            }}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Sílaba Viva
          </a>

          {/* Zona 2: 4 links de navegação em tipografia limpa */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-semibold"
          >
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: 1 ação primária */}
          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => setSection('progress')}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[160px] truncate"
              >
                {profile?.displayName || 'O Meu Perfil'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Guardar Progresso
              </button>
            )}
          </div>
        </div>

        {/* Navegação compacta apenas para ecrãs móveis */}
        <nav
          aria-label="Navegação móvel"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around gap-2"
        >
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-sky-50 text-sky-700' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        {/* Barra de ferramentas de som e contexto (fora do cabeçalho principal) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Português de Portugal</span>
            <span aria-hidden="true">·</span>
            <span>1.º Ano</span>
            <span aria-hidden="true">·</span>
            <span>Vogais e Consoantes P, T, L, D, M</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 mr-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span className="font-mono-num">{displayedStars}</span>
              <span className="text-slate-500 font-normal">estrelas</span>
            </div>

            <button
              type="button"
              onClick={() => setSlowMode((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                slowMode
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Ear className="w-3.5 h-3.5" />
              {slowMode ? 'Voz: Devagar' : 'Voz: Normal'}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                soundOn
                  ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  : 'bg-slate-200 border-slate-300 text-slate-700'
              }`}
            >
              {soundOn ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                  Som ligado
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  Som desligado
                </>
              )}
            </button>
          </div>
        </div>

        {authNotice && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4 text-sm text-amber-900">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="text-xs font-semibold underline cursor-pointer shrink-0"
            >
              Fechar
            </button>
          </div>
        )}

        {section === 'explore' && (
          <div className="space-y-8">
            {/* Cabeçalho de introdução e seleção das 10 letras */}
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-xl">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 text-balance">
                  Aprende a ler com sons e imagens interativas
                </h1>
                <p className="mt-2.5 text-base text-slate-600">
                  Escolhe uma vogal ou uma das cinco consoantes iniciais para ouvir o seu som, explorar a ilustração e ler as primeiras palavras.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                <div>
                  <span className="block text-xs font-semibold text-sky-700 mb-1.5">
                    Vogais
                  </span>
                  <div className="flex items-center gap-1.5">
                    {VOWEL_IDS.map((v) => {
                      const active = selectedLetterId === v;
                      const stars = letterProgress[v]?.starsEarned ?? 0;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => handleSelectLetter(v)}
                          className={`relative w-12 h-12 rounded-xl font-display text-xl font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-sky-600 text-white border-sky-600 shadow-sm scale-105'
                              : 'bg-white text-slate-900 border-slate-200 hover:border-sky-400 hover:bg-sky-50'
                          }`}
                        >
                          {v.toUpperCase()}
                          {stars >= 2 && (
                            <span
                              aria-label="Dominada"
                              className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]"
                            >
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-emerald-700 mb-1.5">
                    Consoantes P, T, L, D, M
                  </span>
                  <div className="flex items-center gap-1.5">
                    {CONSONANT_IDS.map((c) => {
                      const active = selectedLetterId === c;
                      const stars = letterProgress[c]?.starsEarned ?? 0;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleSelectLetter(c)}
                          className={`relative w-12 h-12 rounded-xl font-display text-xl font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm scale-105'
                              : 'bg-white text-slate-900 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50'
                          }`}
                        >
                          {c.toUpperCase()}
                          {stars >= 2 && (
                            <span
                              aria-label="Dominada"
                              className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]"
                            >
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Palco de Duas Zonas: Imagem Interativa + Cartão da Letra e Sílabas */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <InteractiveScene
                  letter={activeLetter}
                  slowMode={slowMode}
                  exploredWords={activeLetterProgress?.wordsCompleted ?? []}
                  onWordExplored={(wordId, syl) =>
                    handleWordExplored(activeLetter.id, wordId, syl)
                  }
                />
              </div>

              <div className="lg:col-span-5 space-y-6">
                {/* Cartão principal da letra */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-500">
                        {activeLetter.kind === 'vowel' ? 'Vogal' : 'Consoante'} · Letra{' '}
                        {activeLetter.namePt}
                      </span>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span
                          className="font-display text-6xl font-extrabold tracking-tight"
                          style={{ color: activeLetter.accentHex }}
                        >
                          {activeLetter.upper} {activeLetter.lower}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playChime('tap');
                        if (activeLetter.kind === 'consonant') {
                          speakPt(
                            PT_CONSONANT_PHONICS[activeLetter.id as ConsonantId].phonemePrompt,
                            { slow: slowMode, kind: 'phoneme' },
                          );
                        } else {
                          speakSyllablePt(activeLetter.id, slowMode);
                        }
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      Ouvir som
                    </button>
                  </div>

                  <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                    {activeLetter.articulationTip}
                  </p>

                  {/* Família silábica para consoantes ou ligação para vogais */}
                  {activeLetter.kind === 'consonant' ? (
                    <div className="mt-5 pt-5 border-t border-slate-200">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <p className="text-xs font-semibold text-slate-600">
                          Sílabas da letra {activeLetter.upper} — toca para ouvir
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            playChime('blend');
                            speakPt(
                              PT_CONSONANT_PHONICS[activeLetter.id as ConsonantId].familyReadout,
                              { slow: slowMode, kind: 'syllable' },
                            );
                          }}
                          className="text-xs font-semibold text-sky-700 hover:text-sky-800 underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Ouvir todas
                        </button>
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {activeLetter.syllables.map((syl) => {
                          const practiced =
                            activeLetterProgress?.syllablesPracticed.includes(syl);
                          return (
                            <button
                              key={syl}
                              type="button"
                              onClick={() => {
                                playChime('blend');
                                speakSyllablePt(syl, slowMode);
                                handleSyllablePracticed(
                                  activeLetter.id as ConsonantId,
                                  syl,
                                );
                              }}
                              className={`h-12 rounded-xl font-display text-lg font-bold border transition-colors cursor-pointer ${
                                practiced
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                                  : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-sky-50 hover:border-sky-300'
                              }`}
                            >
                              {syl}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-600">
                        Queres juntar esta vogal com consoantes?
                      </span>
                      <button
                        type="button"
                        onClick={() => setSection('syllables')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 underline cursor-pointer shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Ir para Sílabas
                      </button>
                    </div>
                  )}
                </div>

                {/* Lista de palavras da letra selecionada */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900">
                      Palavras com {activeLetter.upper}
                    </h3>
                    <span className="text-xs font-mono-num text-slate-500">
                      {activeLetterProgress?.wordsCompleted.length ?? 0} /{' '}
                      {activeLetter.words.length} lidas
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {activeLetter.words.map((item) => {
                      const isDone =
                        activeLetterProgress?.wordsCompleted.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            playChime('tap');
                            speakWordBySyllablesPt(
                              item.syllables,
                              item.speechText,
                              slowMode,
                              item.syllableSpeech,
                            );
                            handleWordExplored(
                              activeLetter.id,
                              item.id,
                              item.syllables[0]?.toLowerCase() || activeLetter.id,
                            );
                          }}
                          className="w-full text-left p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                              <WordIllustration id={item.svgId} className="w-9 h-9" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-display text-lg font-bold text-slate-900">
                                  {item.syllables.join(' · ')}
                                </span>
                                {isDone && (
                                  <CheckCircle2
                                    className="w-4 h-4 text-emerald-600"
                                    aria-label="Palavra lida"
                                  />
                                )}
                              </div>
                              <p className="text-xs text-slate-500">{item.sentence}</p>
                            </div>
                          </div>
                          <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {section === 'syllables' && (
          <SyllableFactory
            slowMode={slowMode}
            onSyllablePracticed={handleSyllablePracticed}
          />
        )}

        {section === 'games' && (
          <ReadingGames
            slowMode={slowMode}
            onRoundFinished={handleRoundFinished}
          />
        )}

        {section === 'progress' && (
          <ProgressPanel
            user={user}
            profile={profile}
            letterProgress={letterProgress}
            sessions={sessions}
            localStars={localStars}
            localWordsCount={localWordsCount}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdateProfile={async (name, color) => {
              if (!user) return;
              await updateProfileIdentity(user.uid, name, color);
              setProfile((prev) =>
                prev ? { ...prev, displayName: name, avatarColor: color } : prev,
              );
            }}
            onSelectLetter={(id) => {
              setSelectedLetterId(id);
              setSection('explore');
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>Sílaba Viva · Leitura inicial em Português de Portugal (1.º Ano)</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSection('explore')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Vogais e Consoantes
            </button>
            <button
              type="button"
              onClick={() => setSection('syllables')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Fábrica de Sílabas
            </button>
            <button
              type="button"
              onClick={() => setSection('games')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Jogos de Leitura
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
