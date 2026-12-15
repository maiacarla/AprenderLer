import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, Volume2, XCircle } from 'lucide-react';
import {
  ALL_LETTER_IDS,
  ALL_WORDS,
  LETTERS_CURRICULUM,
  SYLLABLE_BUILDER_WORDS,
} from '../data/ptPtCurriculum';
import { LetterId, PracticeMode, WordItem } from '../types/literacy';
import { playChime, speakPt, speakSyllablePt } from '../utils/soundEngine';
import { WordIllustration } from './WordIllustration';

interface ReadingGamesProps {
  slowMode: boolean;
  onRoundFinished: (
    mode: PracticeMode,
    letterId: LetterId | 'all',
    score: number,
    totalQuestions: number,
    correctLetters: LetterId[],
  ) => void;
}

type GameMode = 'listen_pick' | 'build_word';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ReadingGames: React.FC<ReadingGamesProps> = ({ slowMode, onRoundFinished }) => {
  const [gameMode, setGameMode] = useState<GameMode>('listen_pick');
  const [filterLetter, setFilterLetter] = useState<LetterId | 'all'>('all');
  const [roundSeed, setRoundSeed] = useState(0);

  // Estado comum das rondas (5 desafios por ronda)
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correctLetters, setCorrectLetters] = useState<LetterId[]>([]);
  const [feedback, setFeedback] = useState<{ status: 'correct' | 'wrong'; message: string } | null>(
    null,
  );
  const [roundComplete, setRoundComplete] = useState(false);

  // Estado específico para "Constrói a Palavra"
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);

  // Gerar os 5 desafios para "Ouve e Escolhe"
  const listenQuestions = useMemo(() => {
    const pool =
      filterLetter === 'all'
        ? ALL_WORDS
        : LETTERS_CURRICULUM[filterLetter].words;

    const selectedTargets = shuffleArray(pool).slice(0, 5);
    return selectedTargets.map((target) => {
      const distractors = shuffleArray(
        ALL_WORDS.filter((w) => w.id !== target.id),
      ).slice(0, 3);
      return {
        target,
        options: shuffleArray([target, ...distractors]),
      };
    });
  }, [filterLetter, roundSeed]);

  // Gerar os 5 desafios para "Constrói a Palavra"
  const builderQuestions = useMemo(() => {
    const pool =
      filterLetter === 'all'
        ? SYLLABLE_BUILDER_WORDS
        : SYLLABLE_BUILDER_WORDS.filter((w) => w.focusLetter === filterLetter);
    const effectivePool = pool.length >= 3 ? pool : SYLLABLE_BUILDER_WORDS;
    const selected = shuffleArray(effectivePool).slice(0, 5);

    const distractorSyllables = ['pa', 'ta', 'la', 'da', 'ma', 'pe', 'to', 'lu', 'do', 'me'];

    return selected.map((target) => {
      const extra = distractorSyllables.find((s) => !target.syllables.includes(s)) || 'pa';
      const tiles = shuffleArray([...target.syllables, extra]);
      return { target, tiles };
    });
  }, [filterLetter, roundSeed]);

  const startNewRound = (nextMode?: GameMode, nextFilter?: LetterId | 'all') => {
    if (nextMode) setGameMode(nextMode);
    if (nextFilter !== undefined) setFilterLetter(nextFilter);
    setRoundSeed((s) => s + 1);
    setCurrentIdx(0);
    setScore(0);
    setCorrectLetters([]);
    setFeedback(null);
    setRoundComplete(false);
    setPickedIndices([]);
  };

  const activeTotal =
    gameMode === 'listen_pick' ? listenQuestions.length : builderQuestions.length;

  const currentListen = listenQuestions[currentIdx];
  const currentBuilder = builderQuestions[currentIdx];

  const advanceOrFinish = (nextScore: number, nextCorrectLetters: LetterId[]) => {
    setTimeout(() => {
      setFeedback(null);
      setPickedIndices([]);
      if (currentIdx + 1 < activeTotal) {
        setCurrentIdx((idx) => idx + 1);
      } else {
        setRoundComplete(true);
        playChime('star');
        onRoundFinished(
          gameMode === 'listen_pick' ? 'quiz' : 'word_builder',
          filterLetter,
          nextScore,
          activeTotal,
          nextCorrectLetters,
        );
      }
    }, 1050);
  };

  const handleListenOptionClick = (option: WordItem) => {
    if (feedback || !currentListen) return;
    const isCorrect = option.id === currentListen.target.id;

    if (isCorrect) {
      playChime('success');
      speakPt(`Muito bem! ${option.speechText}!`, { slow: slowMode });
      const nextScore = score + 1;
      const nextLetters = [...correctLetters, currentListen.target.focusLetter];
      setScore(nextScore);
      setCorrectLetters(nextLetters);
      setFeedback({ status: 'correct', message: `Muito bem! Encontraste "${option.word}".` });
      advanceOrFinish(nextScore, nextLetters);
    } else {
      playChime('tryAgain');
      speakPt(`Esta palavra é ${option.speechText}. Tenta outra vez!`, { slow: slowMode });
      setFeedback({
        status: 'wrong',
        message: `Esta é "${option.word}". Ouve novamente a palavra certa.`,
      });
      setTimeout(() => {
        setFeedback(null);
      }, 1100);
    }
  };

  const handleTilePick = (tileIndex: number, syllable: string) => {
    if (feedback || !currentBuilder || pickedIndices.includes(tileIndex)) return;

    playChime('tap');
    speakSyllablePt(syllable, slowMode);

    const nextPicked = [...pickedIndices, tileIndex];
    setPickedIndices(nextPicked);

    if (nextPicked.length === currentBuilder.target.syllables.length) {
      const builtWord = nextPicked.map((i) => currentBuilder.tiles[i]).join('');
      const expectedWord = currentBuilder.target.syllables.join('');

      if (builtWord === expectedWord) {
        playChime('success');
        setTimeout(() => {
          speakPt(`Excelente! ${currentBuilder.target.speechText}!`, { slow: slowMode });
        }, 220);
        const nextScore = score + 1;
        const nextLetters = [...correctLetters, currentBuilder.target.focusLetter];
        setScore(nextScore);
        setCorrectLetters(nextLetters);
        setFeedback({
          status: 'correct',
          message: `Muito bem! Formaste "${currentBuilder.target.word}".`,
        });
        advanceOrFinish(nextScore, nextLetters);
      } else {
        playChime('tryAgain');
        setFeedback({
          status: 'wrong',
          message: 'Quase! Toca em "Limpar" e tenta juntar as sílabas pela ordem certa.',
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Barra de seleção do jogo e filtro de letra */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => startNewRound('listen_pick')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              gameMode === 'listen_pick'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ouve e Escolhe
          </button>
          <button
            type="button"
            onClick={() => startNewRound('build_word')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              gameMode === 'build_word'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Constrói a Palavra
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Treinar letra:</span>
          <button
            type="button"
            onClick={() => startNewRound(undefined, 'all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              filterLetter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Todas
          </button>
          {ALL_LETTER_IDS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => startNewRound(undefined, l)}
              className={`w-8 h-8 rounded-lg text-xs font-display font-bold border transition-colors cursor-pointer ${
                filterLetter === l
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Palco do Jogo */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        {roundComplete ? (
          <div className="max-w-lg mx-auto text-center py-6">
            <div className="flex items-center justify-center gap-2 mb-4">
              {[1, 2, 3].map((starIdx) => {
                const earned =
                  (starIdx === 1 && score >= 1) ||
                  (starIdx === 2 && score >= 3) ||
                  (starIdx === 3 && score >= 5);
                return (
                  <Star
                    key={starIdx}
                    className={`w-10 h-10 ${
                      earned ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                    }`}
                  />
                );
              })}
            </div>
            <h3 className="text-2xl font-bold text-slate-900">
              Parabéns! Ronda concluída
            </h3>
            <p className="text-base text-slate-600 mt-2">
              Acertaste{' '}
              <strong className="font-mono-num text-slate-900">
                {score} / {activeTotal}
              </strong>{' '}
              palavras nesta ronda.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startNewRound()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Jogar outra vez
              </button>
            </div>
          </div>
        ) : gameMode === 'listen_pick' && currentListen ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="text-sm text-slate-600 font-medium">
                <span>Desafio </span>
                <span className="font-mono-num font-bold text-slate-900">
                  {currentIdx + 1} / {activeTotal}
                </span>
                <span className="mx-2 text-slate-300">·</span>
                <span>Acertos: </span>
                <span className="font-mono-num font-bold text-emerald-700">{score}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  playChime('tap');
                  speakPt(currentListen.target.speechText, { slow: slowMode });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Ouvir a palavra
              </button>
            </div>

            <div className="mt-6 text-center">
              <h3 className="text-xl font-bold text-slate-900">
                Ouve a palavra e escolhe a imagem certa
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Clica em "Ouvir a palavra" e depois toca no cartão correspondente.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentListen.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleListenOptionClick(opt)}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 transition-all flex flex-col items-center text-center cursor-pointer"
                >
                  <div className="w-24 h-24 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-3">
                    <WordIllustration id={opt.svgId} className="w-20 h-20" />
                  </div>
                  <span className="font-display text-2xl font-bold text-slate-900">
                    {opt.word}
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    {opt.syllables.join(' · ')}
                  </span>
                </button>
              ))}
            </div>

            {feedback && (
              <div
                className={`mt-6 p-4 rounded-xl border flex items-center justify-center gap-2.5 text-sm font-semibold ${
                  feedback.status === 'correct'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {feedback.status === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>
        ) : currentBuilder ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="text-sm text-slate-600 font-medium">
                <span>Desafio </span>
                <span className="font-mono-num font-bold text-slate-900">
                  {currentIdx + 1} / {activeTotal}
                </span>
                <span className="mx-2 text-slate-300">·</span>
                <span>Acertos: </span>
                <span className="font-mono-num font-bold text-emerald-700">{score}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  playChime('tap');
                  speakPt(currentBuilder.target.speechText, { slow: slowMode });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Ouvir pista
              </button>
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              <div className="w-28 h-28 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                <WordIllustration id={currentBuilder.target.svgId} className="w-24 h-24" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Junta as sílabas para escrever esta palavra
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {currentBuilder.target.sentence}
              </p>

              {/* Espaços para as sílabas escolhidas */}
              <div className="mt-6 flex items-center justify-center gap-3">
                {currentBuilder.target.syllables.map((_, slotIdx) => {
                  const chosenIdx = pickedIndices[slotIdx];
                  const chosenSyl =
                    chosenIdx !== undefined ? currentBuilder.tiles[chosenIdx] : null;
                  return (
                    <div
                      key={slotIdx}
                      className={`w-24 h-16 rounded-xl border-2 flex items-center justify-center font-display text-2xl font-bold ${
                        chosenSyl
                          ? 'bg-sky-50 border-sky-600 text-sky-900'
                          : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                      }`}
                    >
                      {chosenSyl || '___'}
                    </div>
                  );
                })}
              </div>

              {/* Sílabas disponíveis para clicar */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {currentBuilder.tiles.map((syl, idx) => {
                  const used = pickedIndices.includes(idx);
                  return (
                    <button
                      key={`${syl}-${idx}`}
                      type="button"
                      disabled={used || Boolean(feedback && feedback.status === 'correct')}
                      onClick={() => handleTilePick(idx, syl)}
                      className={`min-w-[5.5rem] h-14 px-5 rounded-xl font-display text-2xl font-bold border transition-all cursor-pointer ${
                        used
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-white text-slate-900 border-slate-300 hover:bg-emerald-50 hover:border-emerald-500 shadow-sm'
                      }`}
                    >
                      {syl}
                    </button>
                  );
                })}
              </div>

              {pickedIndices.length > 0 && feedback?.status !== 'correct' && (
                <button
                  type="button"
                  onClick={() => {
                    setPickedIndices([]);
                    setFeedback(null);
                  }}
                  className="mt-4 text-sm font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer"
                >
                  Limpar sílabas
                </button>
              )}
            </div>

            {feedback && (
              <div
                className={`mt-6 p-4 rounded-xl border flex items-center justify-center gap-2.5 text-sm font-semibold ${
                  feedback.status === 'correct'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {feedback.status === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
