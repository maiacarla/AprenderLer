export type VowelId = 'a' | 'e' | 'i' | 'o' | 'u';
export type ConsonantId = 'p' | 't' | 'l' | 'd' | 'm';
export type LetterId = VowelId | ConsonantId;
export type LetterKind = 'vowel' | 'consonant';
export type AvatarColor = 'sky' | 'amber' | 'emerald' | 'rose' | 'indigo';
export type PracticeMode = 'explore' | 'syllables' | 'quiz' | 'word_builder';

export type SvgIllustrationId =
  | 'mapa'
  | 'ela'
  | 'ele'
  | 'pipa'
  | 'oito'
  | 'lua'
  | 'eu'
  | 'ai'
  | 'pato'
  | 'pote'
  | 'papa'
  | 'pe'
  | 'pula'
  | 'tatu'
  | 'tomate'
  | 'tapete'
  | 'tela'
  | 'teia'
  | 'tio'
  | 'lupa'
  | 'lata'
  | 'lima'
  | 'lado'
  | 'dado'
  | 'dedo'
  | 'dama'
  | 'dia'
  | 'doi'
  | 'mala'
  | 'mota'
  | 'mula'
  | 'mola'
  | 'mimo';

export interface WordItem {
  id: string;
  word: string;
  syllables: string[];
  syllableSpeech?: string[];
  stressIndex?: number;
  speechText: string;
  svgId: SvgIllustrationId;
  sentence: string;
  focusLetter: LetterId;
}

export interface SceneHotspot {
  id: string;
  label: string;
  syllableHighlight: string;
  wordId: string;
  xPercent: number;
  yPercent: number;
  dropRadiusPercent?: number;
  speechText: string;
}

export interface LetterData {
  id: LetterId;
  kind: LetterKind;
  upper: string;
  lower: string;
  namePt: string;
  speechNamePt?: string;
  phoneticSound: string;
  articulationTip: string;
  accentHex: string;
  sceneImage: string;
  sceneAlt: string;
  hotspots: SceneHotspot[];
  syllables: string[];
  words: WordItem[];
}

export interface StudentProfile {
  uid: string;
  displayName: string;
  avatarColor: AvatarColor;
  totalStars: number;
  wordsReadCount: number;
  masteredLetters: LetterId[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LetterProgress {
  ownerId: string;
  letterId: LetterId;
  syllablesPracticed: string[];
  wordsCompleted: string[];
  quizCorrect: number;
  quizAttempts: number;
  starsEarned: number;
  updatedAt?: unknown;
}

export interface PracticeSession {
  id?: string;
  ownerId: string;
  mode: PracticeMode;
  letterId: LetterId | 'all';
  score: number;
  totalQuestions: number;
  createdAt?: unknown;
}
