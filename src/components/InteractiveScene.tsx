import React, { useState } from 'react';
import { CheckCircle2, ImageOff, MousePointerClick, Volume2 } from 'lucide-react';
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

export const InteractiveScene: React.FC<InteractiveSceneProps> = ({
  letter,
  slowMode,
  exploredWords,
  onWordExplored,
}) => {
  const [activeHotspot, setActiveHotspot] = useState<SceneHotspot | null>(
    letter.hotspots[0] ?? null,
  );
  const [imageError, setImageError] = useState(false);

  React.useEffect(() => {
    setActiveHotspot(letter.hotspots[0] ?? null);
    setImageError(false);
  }, [letter]);

  const handleHotspotClick = (spot: SceneHotspot) => {
    setActiveHotspot(spot);
    playChime('tap');
    speakPt(spot.speechText, { slow: slowMode });
    onWordExplored(spot.wordId, spot.syllableHighlight.toLowerCase());
  };

  const matchedWord: WordItem | undefined = activeHotspot
    ? letter.words.find((w) => w.id === activeHotspot.wordId)
    : undefined;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Imagem Interativa da Letra {letter.upper}
          </h3>
          <p className="text-sm text-slate-600">
            Toca nos botões da imagem para ouvir as palavras e descobrir as sílabas.
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
          <MousePointerClick className="w-4 h-4 text-sky-600" />
          Toca para ouvir
        </span>
      </div>

      <div className="p-6">
        <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
          {!imageError ? (
            <img
              src={letter.sceneImage}
              alt={letter.sceneAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover select-none"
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

          {/* Hotspots interativos posicionados sobre os objetos ilustrados */}
          {letter.hotspots.map((spot, idx) => {
            const isSelected = activeHotspot?.id === spot.id;
            const isDone = exploredWords.includes(spot.wordId);
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleHotspotClick(spot)}
                aria-label={`Ouvir ${spot.label}`}
                style={{
                  left: `${spot.xPercent}%`,
                  top: `${spot.yPercent}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[44px] px-3 py-1.5 rounded-xl font-display font-bold text-sm transition-transform duration-150 cursor-pointer flex items-center gap-1.5 shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isSelected
                    ? 'bg-sky-600 text-white scale-110 ring-4 ring-white'
                    : isDone
                      ? 'bg-emerald-600 text-white hover:scale-105 ring-2 ring-white'
                      : 'bg-white text-slate-900 hover:bg-sky-50 hover:scale-105 ring-2 ring-sky-600'
                }`}
              >
                <span className="font-mono-num text-xs opacity-80">{idx + 1}.</span>
                <span className="whitespace-nowrap">{spot.label}</span>
              </button>
            );
          })}
        </div>

        {/* Painel de leitura detalhada do objeto selecionado */}
        {activeHotspot && (
          <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {matchedWord ? (
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <WordIllustration id={matchedWord.svgId} className="w-14 h-14" />
                </div>
              ) : null}
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Palavra selecionada</span>
                  <span aria-hidden="true">·</span>
                  <span>Sílaba em destaque: {activeHotspot.syllableHighlight}</span>
                  {exploredWords.includes(activeHotspot.wordId) && (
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
                    matchedWord.syllables.map((syl, index) => (
                      <button
                        key={`${matchedWord.id}-${index}`}
                        type="button"
                        onClick={() => {
                          playChime('tap');
                          speakSyllablePt(syl, slowMode);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-lg font-display font-bold border transition-colors cursor-pointer ${
                          index === 0
                            ? 'bg-sky-600 text-white border-sky-600 hover:bg-sky-700'
                            : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {syl}
                      </button>
                    ))
                  ) : (
                    <span className="text-xl font-display font-bold text-slate-900">
                      {activeHotspot.label}
                    </span>
                  )}
                </div>
                {matchedWord && (
                  <p className="text-sm text-slate-600 mt-1.5">{matchedWord.sentence}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playChime('tap');
                if (matchedWord) {
                  speakWordBySyllablesPt(matchedWord.syllables, matchedWord.speechText, slowMode);
                } else {
                  speakPt(activeHotspot.speechText, { slow: slowMode });
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              Ouvir por sílabas
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
