import React, { useEffect, useState } from 'react';
import { Volume2, Plus, Equal } from 'lucide-react';
import {
  CONSONANT_IDS,
  LETTERS_CURRICULUM,
  PT_CONSONANT_PHONICS,
  PT_SYLLABLE_PHONICS,
  SYLLABLE_EXAMPLES,
  VOWEL_IDS,
} from '../data/ptPtCurriculum';
import { ConsonantId, VowelId } from '../types/literacy';
import {
  playChime,
  prefetchPtSyllables,
  speakPt,
  speakSyllablePt,
  speakWordBySyllablesPt,
} from '../utils/soundEngine';
import { WordIllustration } from './WordIllustration';

interface SyllableFactoryProps {
  slowMode: boolean;
  onSyllablePracticed: (consonant: ConsonantId, syllable: string) => void;
}

export const SyllableFactory: React.FC<SyllableFactoryProps> = ({
  slowMode,
  onSyllablePracticed,
}) => {
  const [consonant, setConsonant] = useState<ConsonantId>('p');
  const [vowel, setVowel] = useState<VowelId>('a');

  const combined = `${consonant}${vowel}`;
  const phonics = PT_SYLLABLE_PHONICS[combined];
  const examples = SYLLABLE_EXAMPLES[combined] || [];

  useEffect(() => {
    prefetchPtSyllables(LETTERS_CURRICULUM[consonant].syllables, slowMode);
  }, [consonant, slowMode]);

  const handleSelectConsonant = (c: ConsonantId) => {
    setConsonant(c);
    const nextSyllable = `${c}${vowel}`;
    playChime('blend');
    speakSyllablePt(nextSyllable, slowMode);
    onSyllablePracticed(c, nextSyllable);
  };

  const handleSelectVowel = (v: VowelId) => {
    setVowel(v);
    const nextSyllable = `${consonant}${v}`;
    playChime('blend');
    speakSyllablePt(nextSyllable, slowMode);
    onSyllablePracticed(consonant, nextSyllable);
  };

  const handleSelectPair = (c: ConsonantId, v: VowelId) => {
    setConsonant(c);
    setVowel(v);
    const nextSyllable = `${c}${v}`;
    playChime('blend');
    speakSyllablePt(nextSyllable, slowMode);
    onSyllablePracticed(c, nextSyllable);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Zona Esquerda: Misturador Interativo de Consoante + Vogal */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Fábrica de Sílabas
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Escolhe uma consoante e junta-a com uma vogal para ouvir a fonia em Português de Portugal.
            </p>

            {/* Equação Visual Interativa */}
            <div className="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-center gap-4">
              <div className="flex flex-col items-center">
                <span className="text-xs font-medium text-slate-500 mb-1.5">Consoante</span>
                <button
                  type="button"
                  onClick={() => {
                    playChime('tap');
                    speakPt(PT_CONSONANT_PHONICS[consonant].phonemePrompt, {
                      slow: slowMode,
                      kind: 'phoneme',
                    });
                  }}
                  className="w-20 h-20 rounded-2xl bg-emerald-600 text-white font-display text-4xl font-extrabold flex items-center justify-center shadow-sm hover:bg-emerald-700 transition-transform active:scale-95 cursor-pointer"
                >
                  {consonant}
                </button>
              </div>

              <Plus className="w-6 h-6 text-slate-400 mt-5 shrink-0" aria-hidden="true" />

              <div className="flex flex-col items-center">
                <span className="text-xs font-medium text-slate-500 mb-1.5">Vogal</span>
                <button
                  type="button"
                  onClick={() => {
                    playChime('tap');
                    speakSyllablePt(vowel, slowMode);
                  }}
                  className="w-20 h-20 rounded-2xl bg-sky-600 text-white font-display text-4xl font-extrabold flex items-center justify-center shadow-sm hover:bg-sky-700 transition-transform active:scale-95 cursor-pointer"
                >
                  {vowel}
                </button>
              </div>

              <Equal className="w-6 h-6 text-slate-400 mt-5 shrink-0" aria-hidden="true" />

              <div className="flex flex-col items-center">
                <span className="text-xs font-medium text-slate-500 mb-1.5">Sílaba</span>
                <button
                  type="button"
                  onClick={() => {
                    playChime('blend');
                    speakSyllablePt(combined, slowMode);
                    onSyllablePracticed(consonant, combined);
                  }}
                  className="min-w-[6.5rem] h-20 px-5 rounded-2xl bg-slate-900 text-white font-display text-4xl font-extrabold flex items-center justify-center gap-2 shadow-sm hover:bg-slate-800 transition-transform active:scale-95 cursor-pointer"
                >
                  <span>{combined}</span>
                  <Volume2 className="w-5 h-5 text-sky-300" />
                </button>
              </div>
            </div>

            {/* Sons aberto e fechado para vogais E e O em Português de Portugal */}
            {phonics && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-sky-50 border border-sky-200">
                <div className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Leitura fónica:</span>{' '}
                  <span className="font-mono-num text-sky-800">{phonics.ipa}</span>
                  {phonics.closedIpa && (
                    <>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span>fechado:</span>{' '}
                      <span className="font-mono-num text-sky-800">{phonics.closedIpa}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playChime('tap');
                      speakSyllablePt(combined, slowMode, 'open');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-sky-300 text-xs font-semibold text-sky-900 hover:bg-sky-100 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                    Som aberto: {phonics.openText}
                  </button>
                  {phonics.closedText && (
                    <button
                      type="button"
                      onClick={() => {
                        playChime('tap');
                        speakSyllablePt(combined, slowMode, 'closed');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-slate-600" />
                      Som fechado: {phonics.closedText}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Seletores de Consoantes e Vogais */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2.5">
                  1. Escolhe a consoante
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {CONSONANT_IDS.map((c) => {
                    const active = consonant === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleSelectConsonant(c)}
                        className={`h-12 rounded-xl font-display text-xl font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-800 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2.5">
                  2. Escolhe a vogal
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {VOWEL_IDS.map((v) => {
                    const active = vowel === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => handleSelectVowel(v)}
                        className={`h-12 rounded-xl font-display text-xl font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-800 border-slate-200 hover:bg-sky-50 hover:border-sky-300'
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <span className="text-sm text-slate-600">
              Maiúscula: <strong className="font-display text-slate-900">{combined.toUpperCase()}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                playChime('blend');
                speakSyllablePt(combined, slowMode);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              Ouvir "{combined}"
            </button>
          </div>
        </div>

        {/* Zona Direita: Palavras que usam esta sílaba */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-bold text-slate-900">
            Palavras com "{combined}"
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Toca em cada cartão para ouvir a palavra dividida em sílabas.
          </p>

          <div className="mt-5 space-y-3 flex-1">
            {examples.length > 0 ? (
              examples.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playChime('tap');
                    speakWordBySyllablesPt(item.syllables, item.speechText, slowMode);
                  }}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <WordIllustration id={item.svgId} className="w-10 h-10" />
                    </div>
                    <div>
                      <div className="font-display text-xl font-bold text-slate-900">
                        {item.syllables.map((s, idx) => (
                          <span key={idx}>
                            <span
                              className={
                                s.toLowerCase().startsWith(combined)
                                  ? 'text-sky-700 underline decoration-2 underline-offset-4'
                                  : ''
                              }
                            >
                              {s}
                            </span>
                            {idx < item.syllables.length - 1 && (
                              <span className="text-slate-400 mx-1">·</span>
                            )}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{item.sentence}</p>
                    </div>
                  </div>
                  <Volume2 className="w-5 h-5 text-sky-600 shrink-0" />
                </button>
              ))
            ) : (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <p className="text-sm text-slate-600">
                  Treina o som da sílaba <strong>{combined}</strong> e experimenta outra combinação no painel ao lado.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quadro Completo de Sílabas (Teclado Silábico) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Quadro de Sílabas (P, T, L, D, M)
            </h3>
            <p className="text-sm text-slate-600">
              Toca em qualquer sílaba da tabela para a ouvir e praticar a leitura.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            25 sílabas essenciais do 1.º ano
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-2 min-w-[480px]">
            <thead>
              <tr>
                <th className="w-16 text-left text-xs font-semibold text-slate-500 px-2">
                  Letra
                </th>
                {VOWEL_IDS.map((v) => (
                  <th
                    key={v}
                    className="text-center text-sm font-display font-bold text-sky-700 pb-1"
                  >
                    + {v}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONSONANT_IDS.map((c) => (
                <tr key={c}>
                  <td className="px-2 font-display text-lg font-bold text-emerald-700">
                    {c.toUpperCase()} / {c}
                  </td>
                  {VOWEL_IDS.map((v) => {
                    const syl = `${c}${v}`;
                    const isActive = consonant === c && vowel === v;
                    return (
                      <td key={syl}>
                        <button
                          type="button"
                          onClick={() => handleSelectPair(c, v)}
                          className={`w-full h-12 rounded-xl font-display text-lg font-bold border transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-sky-50 hover:border-sky-300'
                          }`}
                        >
                          {syl}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
