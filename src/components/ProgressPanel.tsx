import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Cloud, LogOut, Star } from 'lucide-react';
import { User } from 'firebase/auth';
import { ALL_LETTER_IDS, LETTERS_CURRICULUM } from '../data/ptPtCurriculum';
import {
  AvatarColor,
  LetterId,
  LetterProgress,
  PracticeSession,
  StudentProfile,
} from '../types/literacy';

interface ProgressPanelProps {
  user: User | null;
  profile: StudentProfile | null;
  letterProgress: Record<string, LetterProgress>;
  sessions: PracticeSession[];
  localStars: number;
  localWordsCount: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateProfile: (displayName: string, avatarColor: AvatarColor) => Promise<void>;
  onSelectLetter: (letterId: LetterId) => void;
}

const AVATAR_COLORS: { id: AvatarColor; label: string; bg: string }[] = [
  { id: 'sky', label: 'Azul', bg: 'bg-sky-600' },
  { id: 'emerald', label: 'Verde', bg: 'bg-emerald-600' },
  { id: 'amber', label: 'Âmbar', bg: 'bg-amber-500' },
  { id: 'rose', label: 'Rosa', bg: 'bg-rose-600' },
  { id: 'indigo', label: 'Índigo', bg: 'bg-indigo-600' },
];

const MODE_LABELS: Record<string, string> = {
  explore: 'Exploração',
  syllables: 'Sílabas',
  quiz: 'Ouve e Escolhe',
  word_builder: 'Constrói a Palavra',
};

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  user,
  profile,
  letterProgress,
  sessions,
  localStars,
  localWordsCount,
  onSignIn,
  onSignOut,
  onUpdateProfile,
  onSelectLetter,
}) => {
  const [nameInput, setNameInput] = useState(profile?.displayName || '');
  const [colorInput, setColorInput] = useState<AvatarColor>(profile?.avatarColor || 'sky');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  React.useEffect(() => {
    if (profile) {
      setNameInput(profile.displayName);
      setColorInput(profile.avatarColor);
    }
  }, [profile]);

  const totalStars = profile ? profile.totalStars : localStars;
  const totalWords = profile ? profile.wordsReadCount : localWordsCount;
  const masteredCount = ALL_LETTER_IDS.filter(
    (id) => (letterProgress[id]?.starsEarned ?? 0) >= 2,
  ).length;

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !nameInput.trim()) return;
    setSaving(true);
    setSavedMsg(false);
    try {
      await onUpdateProfile(nameInput.trim(), colorInput);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Resumo de Progresso */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Estrelas Conquistadas</span>
            <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-slate-900 font-mono-num">
            {totalStars}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ganha estrelas ao explorar palavras e acertar nos jogos.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Palavras Exploradas</span>
            <BookOpen className="w-5 h-5 text-sky-600" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-slate-900 font-mono-num">
            {totalWords}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cada palavra ouvida reforça a leitura silábica.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Letras Dominadas</span>
            <Award className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-slate-900 font-mono-num">
            {masteredCount} / 10
          </p>
          <p className="mt-1 text-xs text-slate-500">
            5 vogais e 5 consoantes iniciais (p, t, l, d, m).
          </p>
        </div>
      </div>

      {/* Ligação ao Firebase */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        {!user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Guardar progresso na base de dados Firebase
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Inicia sessão com uma conta Google para guardar as estrelas, letras dominadas e histórico do aluno em qualquer dispositivo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Entrar com Google
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveIdentity} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl text-white font-display font-bold text-lg flex items-center justify-center ${
                    AVATAR_COLORS.find((c) => c.id === colorInput)?.bg || 'bg-sky-600'
                  }`}
                >
                  {(nameInput || 'A').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Perfil do Aluno</h3>
                  <p className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Progresso sincronizado com o Firebase
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Terminar sessão
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nome do aluno ou aluna
                </label>
                <input
                  id="student-name"
                  type="text"
                  maxLength={80}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
                  placeholder="Ex.: Martim ou Leonor"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Cor do avatar
                </span>
                <div className="flex items-center gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColorInput(c.id)}
                      aria-label={c.label}
                      className={`w-9 h-9 rounded-xl ${c.bg} cursor-pointer transition-transform ${
                        colorInput === c.id ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : ''
                      }`}
                    />
                  ))}
                  <button
                    type="submit"
                    disabled={saving}
                    className="ml-auto px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {saving ? 'A guardar...' : 'Guardar perfil'}
                  </button>
                </div>
              </div>
            </div>
            {savedMsg && (
              <p className="text-xs font-semibold text-emerald-700">
                Perfil atualizado no Firebase.
              </p>
            )}
          </form>
        )}
      </div>

      {/* Progresso por Letra */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-slate-900">
          Progresso por Letra
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Toca numa letra para voltar a praticar as palavras e sílabas.
        </p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-4">
          {ALL_LETTER_IDS.map((id) => {
            const letter = LETTERS_CURRICULUM[id];
            const lp = letterProgress[id];
            const stars = lp?.starsEarned ?? 0;
            const wordsDone = lp?.wordsCompleted.length ?? 0;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectLetter(id)}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold text-slate-900">
                    {letter.upper} {letter.lower}
                  </span>
                  <span className="text-xs text-slate-500">
                    {letter.kind === 'vowel' ? 'Vogal' : 'Consoante'}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1">
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-xs text-slate-600 font-mono-num">
                  {wordsDone} / {letter.words.length} palavras
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Histórico de Sessões no Firebase */}
      {user && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-slate-900">
            Últimas Atividades Registadas
          </h3>
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-500 mt-3">
              Ainda não existem jogos concluídos nesta conta. Experimenta o separador "Jogos".
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-200">
              {sessions.map((s, idx) => (
                <div
                  key={s.id || idx}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900">
                      {MODE_LABELS[s.mode] || s.mode}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">
                      {s.letterId === 'all'
                        ? 'Todas as letras'
                        : `Letra ${s.letterId.toUpperCase()}`}
                    </span>
                  </div>
                  <span className="font-mono-num font-semibold text-emerald-700">
                    {s.score} / {s.totalQuestions}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
