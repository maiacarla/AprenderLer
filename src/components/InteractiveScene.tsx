import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  GripVertical,
  ImageOff,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { normalizeSyllable } from '../data/ptPtCurriculum';
import { LetterData, SceneHotspot, WordItem } from '../types/literacy';
import {
  playChime,
  speakPt,
  speakSyllablePt,
  speakWordBySyllablesPt,
} from '../utils/soundEngine';
import { WordIllustration } from './WordIllustration';

interface InteractiveSceneProps {
  letter: LetterData;
  slowMode: boolean;
  exploredWords: string[];
  onWordExplored: (wordId: string, syllable: string) => void;
}

interface ActiveDragState {
  spot: SceneHotspot;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  dragging: boolean;
}

const DROP_RADIUS_PERCENT = 17;
const DRAG_THRESHOLD_PX = 8;

export const InteractiveScene: React.FC<InteractiveSceneProps> = ({
  letter,
  slowMode,
  exploredWords,
  onWordExplored,
}) => {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const [activeHotspot, setActiveHotspot] = useState<SceneHotspot | null>(
    letter.hotspots[0] ?? null,
  );
  const [imageError, setImageError] = useState(false);
  const [readWordIds, setReadWordIds] = useState<string[]>([]);
  const [placedWordIds, setPlacedWordIds] = useState<string[]>([]);
  const [dragState, setDragState] = useState<ActiveDragState | null>(null);
  const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'success' | 'warn';
    text: string;
  } | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    setActiveHotspot(letter.hotspots[0] ?? null);
    setImageError(false);
    setPlacedWordIds([]);
    setDragState(null);
    setHoveredSpotId(null);
    setFeedback(null);
  }, [letter]);

  const isWordRead = (wordId: string) =>
    readWordIds.includes(wordId) || exploredWords.includes(wordId);

  const findWordForSpot = (spot: SceneHotspot): WordItem | undefined =>
    letter.words.find((w) => w.id === spot.wordId);

  const markWordAsRead = (spot: SceneHotspot) => {
    setReadWordIds((prev) => (prev.includes(spot.wordId) ? prev : [...prev, spot.wordId]));
    onWordExplored(spot.wordId, spot.syllableHighlight.toLowerCase());
  };

  const playWordReading = (spot: SceneHotspot) => {
    const wordObj = findWordForSpot(spot);
    if (wordObj) {
      speakWordBySyllablesPt(
        wordObj.syllables,
        wordObj.speechText,
        slowMode,
        wordObj.syllableSpeech,
      );
    } else {
      speakPt(spot.speechText, { slow: slowMode });
    }
  };

  const handleReadWord = (spot: SceneHotspot) => {
    setActiveHotspot(spot);
    playChime('tap');
    playWordReading(spot);
    markWordAsRead(spot);

    if (!placedWordIds.includes(spot.wordId)) {
      setFeedback({
        tone: 'info',
        text: `Agora arrasta "${spot.label}" para cima do objeto certo na imagem (ou toca diretamente nele).`,
      });
    } else {
      setFeedback(null);
    }
  };

  const attemptPlaceWord = (wordSpot: SceneHotspot, targetSpot: SceneHotspot) => {
    if (wordSpot.wordId === targetSpot.wordId) {
      setPlacedWordIds((prev) =>
        prev.includes(wordSpot.wordId) ? prev : [...prev, wordSpot.wordId],
      );
      setActiveHotspot(wordSpot);
      playChime('success');
      speakPt(wordSpot.speechText, { slow: slowMode });
      setFeedback({
        tone: 'success',
        text: `"${wordSpot.label}" colocada no sítio certo.`,
      });
      return true;
    }

    playChime('tryAgain');
    setFeedback({
      tone: 'warn',
      text: `Quase! Procura onde está "${wordSpot.label}" na imagem.`,
    });
    return false;
  };

  const findNearestSpotAtClientPoint = (clientX: number, clientY: number): SceneHotspot | null => {
    const el = sceneRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const px = ((clientX - rect.left) / rect.width) * 100;
    const py = ((clientY - rect.top) / rect.height) * 100;

    let closest: SceneHotspot | null = null;
    let closestDist = Infinity;
    for (const spot of letter.hotspots) {
      if (placedWordIds.includes(spot.wordId)) continue;
      const radius = spot.dropRadiusPercent ?? DROP_RADIUS_PERCENT;
      const dist = Math.hypot(spot.xPercent - px, spot.yPercent - py);
      if (dist <= radius && dist < closestDist) {
        closestDist = dist;
        closest = spot;
      }
    }
    return closest;
  };

  const handleWordPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    spot: SceneHotspot,
  ) => {
    if (placedWordIds.includes(spot.wordId)) return;
    if (!isWordRead(spot.wordId)) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      spot,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      dragging: false,
    });
  };

  const handleWordPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || dragState.pointerId !== e.pointerId) return;
    const moved = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    const isNowDragging = dragState.dragging || moved >= DRAG_THRESHOLD_PX;
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            dragging: isNowDragging,
          }
        : null,
    );
    if (isNowDragging) {
      const target = findNearestSpotAtClientPoint(e.clientX, e.clientY);
      setHoveredSpotId(target?.id ?? null);
    }
  };

  const handleWordPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || dragState.pointerId !== e.pointerId) return;
    const currentDrag = dragState;
    setDragState(null);
    setHoveredSpotId(null);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (currentDrag.dragging) {
      suppressClickRef.current = true;
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);

      const target = findNearestSpotAtClientPoint(e.clientX, e.clientY);
      if (target) {
        attemptPlaceWord(currentDrag.spot, target);
      } else {
        setFeedback({
          tone: 'info',
          text: `Arrasta "${currentDrag.spot.label}" até um dos círculos na imagem.`,
        });
      }
    }
  };

  const handleWordButtonClick = (spot: SceneHotspot) => {
    if (suppressClickRef.current) return;
    handleReadWord(spot);
  };

  const handleSceneHotspotClick = (spot: SceneHotspot) => {
    // Se a palavra já está colocada, volta a lê-la
    if (placedWordIds.includes(spot.wordId)) {
      handleReadWord(spot);
      return;
    }

    // Se o aluno já leu a palavra selecionada e ainda não a colocou, permite clicar no objeto para a deslocar
    if (
      activeHotspot &&
      isWordRead(activeHotspot.wordId) &&
      !placedWordIds.includes(activeHotspot.wordId)
    ) {
      attemptPlaceWord(activeHotspot, spot);
      return;
    }

    // Caso contrário, lê a palavra do objeto clicado
    handleReadWord(spot);
  };

  const matchedWord: WordItem | undefined = activeHotspot
    ? findWordForSpot(activeHotspot)
    : undefined;

  const isDraggingActive = Boolean(dragState?.dragging);
  const allPlaced =
    letter.hotspots.length > 0 &&
    letter.hotspots.every((s) => placedWordIds.includes(s.wordId));

  const getHighlightedSyllableIndex = (word: WordItem, spot: SceneHotspot): number => {
    const normalizedTarget = normalizeSyllable(spot.syllableHighlight);
    const exactMatch = word.syllables.findIndex(
      (s) => normalizeSyllable(s) === normalizedTarget,
    );
    if (exactMatch >= 0) return exactMatch;

    const startsMatch = word.syllables.findIndex((s) =>
      normalizeSyllable(s).startsWith(normalizedTarget),
    );
    if (startsMatch >= 0) return startsMatch;

    return word.stressIndex ?? 0;
  };

  const highlightIdx =
    matchedWord && activeHotspot
      ? getHighlightedSyllableIndex(matchedWord, activeHotspot)
      : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-4 sm:p-6">
        <div
          ref={sceneRef}
          className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 select-none"
        >
          {!imageError ? (
            <img
              src={letter.sceneImage}
              alt={letter.sceneAlt}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-sky-50 to-slate-100">
              <ImageOff className="w-10 h-10 text-slate-400 mb-3" />
              <p className="text-base font-semibold text-slate-800">
                Cenário da Letra {letter.upper}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Explora os botões interativos abaixo para ouvir cada palavra.
              </p>
            </div>
          )}

          {/* Áreas de toque sobre os objetos: invisíveis em repouso; mostram alvo suave ao arrastar */}
          {letter.hotspots.map((spot) => {
            const isPlaced = placedWordIds.includes(spot.wordId);
            const isHovered = hoveredSpotId === spot.id;

            if (isPlaced) {
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSceneHotspotClick(spot)}
                  aria-label={`Ouvir ${spot.label}`}
                  style={{
                    left: `${spot.xPercent}%`,
                    top: `${spot.yPercent}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl font-display font-bold text-sm shadow-md ring-2 ring-white transition-transform hover:scale-105 cursor-pointer inline-flex items-center gap-1 ${
                    activeHotspot?.id === spot.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{spot.label}</span>
                </button>
              );
            }

            const radius = spot.dropRadiusPercent ?? DROP_RADIUS_PERCENT;
            const sizePercent = Math.min(44, Math.max(18, radius * 1.45));

            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleSceneHotspotClick(spot)}
                aria-label={`Objeto ${spot.label}`}
                style={{
                  left: `${spot.xPercent}%`,
                  top: `${spot.yPercent}%`,
                  width: `${sizePercent}%`,
                  height: `${Math.min(48, Math.max(20, sizePercent * 1.15))}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isDraggingActive
                    ? isHovered
                      ? 'bg-sky-500/30 border-2 border-dashed border-sky-700 ring-2 ring-white/80 scale-105'
                      : 'bg-white/45 border-2 border-dashed border-sky-600 shadow-sm'
                    : 'bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* Botões das palavras por baixo da imagem (podem ser arrastados após a leitura) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {letter.hotspots.map((spot, idx) => {
              const isSelected = activeHotspot?.id === spot.id;
              const isRead = isWordRead(spot.wordId);
              const isPlaced = placedWordIds.includes(spot.wordId);
              const isBeingDragged = dragState?.dragging && dragState.spot.id === spot.id;

              return (
                <button
                  key={spot.id}
                  type="button"
                  onPointerDown={(e) => handleWordPointerDown(e, spot)}
                  onPointerMove={handleWordPointerMove}
                  onPointerUp={handleWordPointerUp}
                  onPointerCancel={handleWordPointerUp}
                  onClick={() => handleWordButtonClick(spot)}
                  aria-label={
                    isPlaced
                      ? `Ouvir ${spot.label} (colocada na imagem)`
                      : isRead
                        ? `Ouvir ou arrastar ${spot.label} para a imagem`
                        : `Ouvir ${spot.label}`
                  }
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl font-display font-bold text-sm border transition-all inline-flex items-center gap-1.5 touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    isBeingDragged
                      ? 'opacity-40 scale-95 bg-sky-100 border-sky-400 text-sky-900 cursor-grabbing'
                      : isPlaced
                        ? 'bg-emerald-600 text-white border-emerald-600 cursor-pointer'
                        : isSelected
                          ? isRead
                            ? 'bg-sky-600 text-white border-sky-600 shadow-sm cursor-grab active:cursor-grabbing'
                            : 'bg-sky-600 text-white border-sky-600 shadow-sm cursor-pointer'
                          : isRead
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100 cursor-grab active:cursor-grabbing'
                            : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-sky-50 hover:border-sky-300 cursor-pointer'
                  }`}
                >
                  {isPlaced ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : isRead ? (
                    <GripVertical className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  ) : (
                    <span className="font-mono-num text-xs opacity-75">{idx + 1}.</span>
                  )}
                  <span className="whitespace-nowrap">{spot.label}</span>
                </button>
              );
            })}
          </div>

          {placedWordIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPlacedWordIds([]);
                setFeedback({
                  tone: 'info',
                  text: 'Palavras repostas. Podes arrastá-las novamente para a imagem.',
                });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Repor palavras
            </button>
          )}
        </div>

        {/* Mensagem simples de orientação / validação */}
        <p
          className={`mt-2.5 text-xs font-medium ${
            allPlaced || feedback?.tone === 'success'
              ? 'text-emerald-700'
              : feedback?.tone === 'warn'
                ? 'text-amber-700'
                : 'text-slate-500'
          }`}
        >
          {allPlaced
            ? 'Todas as palavras estão no lugar certo na imagem.'
            : feedback
              ? feedback.text
              : '1. Toca numa palavra para a ouvir. 2. Depois arrasta-a para cima do objeto na imagem.'}
        </p>

        {/* Painel de leitura detalhada do objeto selecionado */}
        {activeHotspot && (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {matchedWord ? (
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <WordIllustration id={matchedWord.svgId} className="w-14 h-14" />
                </div>
              ) : null}
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Palavra selecionada</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Sílaba em destaque:{' '}
                    <strong className="text-slate-800">{activeHotspot.syllableHighlight}</strong>
                  </span>
                  {matchedWord && matchedWord.syllables.length > 1 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Sílaba tónica:{' '}
                        <strong className="text-slate-800">
                          {matchedWord.syllables[matchedWord.stressIndex ?? 0]}
                        </strong>
                      </span>
                    </>
                  )}
                  {isWordRead(activeHotspot.wordId) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ouvida
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {matchedWord ? (
                    matchedWord.syllables.map((syl, index) => {
                      const isHighlighted = index === highlightIdx;
                      const isStressed =
                        matchedWord.syllables.length > 1 &&
                        index === (matchedWord.stressIndex ?? 0);
                      const spokenSyl = matchedWord.syllableSpeech?.[index];

                      return (
                        <button
                          key={`${matchedWord.id}-${index}`}
                          type="button"
                          onClick={() => {
                            playChime('tap');
                            speakSyllablePt(syl, slowMode, 'open', spokenSyl);
                          }}
                          title={
                            isStressed
                              ? `Sílaba tónica (lê-se "${spokenSyl || syl}")`
                              : `Ouvir sílaba (lê-se "${spokenSyl || syl}")`
                          }
                          className={`relative px-3 py-1.5 rounded-lg text-lg font-display font-bold border transition-colors cursor-pointer ${
                            isHighlighted
                              ? 'bg-sky-600 text-white border-sky-600 hover:bg-sky-700'
                              : isStressed
                                ? 'bg-amber-50 text-slate-900 border-amber-400 hover:bg-amber-100'
                                : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {syl}
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-xl font-display font-bold text-slate-900">
                      {activeHotspot.label}
                    </span>
                  )}
                </div>
                {matchedWord && matchedWord.syllableSpeech && matchedWord.syllableSpeech.length > 1 && (
                  <p className="text-xs font-medium text-slate-500 mt-1.5">
                    Leitura:{' '}
                    {matchedWord.syllableSpeech.map((spoken, idx) => (
                      <span key={idx}>
                        <span
                          className={
                            idx === (matchedWord.stressIndex ?? 0)
                              ? 'font-bold text-slate-800 underline underline-offset-2'
                              : 'text-slate-600'
                          }
                        >
                          {spoken}
                        </span>
                        {idx < matchedWord.syllableSpeech!.length - 1 && ' · '}
                      </span>
                    ))}
                  </p>
                )}
                {matchedWord && (
                  <p className="text-sm text-slate-600 mt-1">{matchedWord.sentence}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleReadWord(activeHotspot)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              Ouvir por sílabas
            </button>
          </div>
        )}
      </div>

      {/* Etiqueta flutuante que acompanha o dedo/rato durante o arrastamento */}
      {dragState?.dragging && (
        <div
          style={{
            left: dragState.x,
            top: dragState.y,
          }}
          className="fixed -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none px-4 py-2 rounded-xl bg-sky-600 text-white font-display font-bold text-base shadow-xl ring-2 ring-white"
        >
          {dragState.spot.label}
        </div>
      )}
    </div>
  );
};
