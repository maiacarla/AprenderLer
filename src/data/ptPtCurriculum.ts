import { ConsonantId, LetterData, LetterId, VowelId, WordItem } from '../types/literacy';

export const VOWEL_IDS: VowelId[] = ['a', 'e', 'i', 'o', 'u'];
export const CONSONANT_IDS: ConsonantId[] = ['p', 't', 'l', 'd', 'm'];
export const ALL_LETTER_IDS: LetterId[] = [...VOWEL_IDS, ...CONSONANT_IDS];

export interface SyllablePhonics {
  openText: string;
  closedText?: string;
  ipa: string;
  closedIpa?: string;
}

export const PT_CONSONANT_PHONICS: Record<
  ConsonantId,
  { letterName: string; phonemePrompt: string; familyReadout: string }
> = {
  p: {
    letterName: 'pê',
    phonemePrompt: 'Letra pê. Som: p, p, pá.',
    familyReadout: 'pá, pé, pi, pó, pu',
  },
  t: {
    letterName: 'tê',
    phonemePrompt: 'Letra tê. Som: t, t, tá.',
    familyReadout: 'tá, té, ti, tó, tu',
  },
  l: {
    letterName: 'ele',
    phonemePrompt: 'Letra ele. Som: l, l, lá.',
    familyReadout: 'lá, lé, li, ló, lu',
  },
  d: {
    letterName: 'dê',
    phonemePrompt: 'Letra dê. Som: d, d, dá.',
    familyReadout: 'dá, dé, di, dó, du',
  },
  m: {
    letterName: 'eme',
    phonemePrompt: 'Letra eme. Som: mmm, má.',
    familyReadout: 'má, mé, mi, mó, mu',
  },
};

export const PT_SYLLABLE_PHONICS: Record<string, SyllablePhonics> = {
  // Vogais
  a: { openText: 'á', ipa: '/a/' },
  e: { openText: 'é', closedText: 'ê', ipa: '/ɛ/', closedIpa: '/e/' },
  i: { openText: 'i', ipa: '/i/' },
  o: { openText: 'ó', closedText: 'ô', ipa: '/ɔ/', closedIpa: '/o/' },
  u: { openText: 'u', ipa: '/u/' },
  // Família do P
  pa: { openText: 'pá', ipa: '/pa/' },
  pe: { openText: 'pé', closedText: 'pê', ipa: '/pɛ/', closedIpa: '/pe/' },
  pi: { openText: 'pi', ipa: '/pi/' },
  po: { openText: 'pó', closedText: 'pô', ipa: '/pɔ/', closedIpa: '/po/' },
  pu: { openText: 'pu', ipa: '/pu/' },
  // Família do T
  ta: { openText: 'tá', ipa: '/ta/' },
  te: { openText: 'té', closedText: 'tê', ipa: '/tɛ/', closedIpa: '/te/' },
  ti: { openText: 'ti', ipa: '/ti/' },
  to: { openText: 'tó', closedText: 'tô', ipa: '/tɔ/', closedIpa: '/to/' },
  tu: { openText: 'tu', ipa: '/tu/' },
  // Família do L
  la: { openText: 'lá', ipa: '/la/' },
  le: { openText: 'lé', closedText: 'lê', ipa: '/lɛ/', closedIpa: '/le/' },
  li: { openText: 'li', ipa: '/li/' },
  lo: { openText: 'ló', closedText: 'lô', ipa: '/lɔ/', closedIpa: '/lo/' },
  lu: { openText: 'lu', ipa: '/lu/' },
  // Família do D
  da: { openText: 'dá', ipa: '/da/' },
  de: { openText: 'dé', closedText: 'dê', ipa: '/dɛ/', closedIpa: '/de/' },
  di: { openText: 'di', ipa: '/di/' },
  do: { openText: 'dó', closedText: 'dô', ipa: '/dɔ/', closedIpa: '/do/' },
  du: { openText: 'du', ipa: '/du/' },
  // Família do M
  ma: { openText: 'má', ipa: '/ma/' },
  me: { openText: 'mé', closedText: 'mê', ipa: '/mɛ/', closedIpa: '/me/' },
  mi: { openText: 'mi', ipa: '/mi/' },
  mo: { openText: 'mó', closedText: 'mô', ipa: '/mɔ/', closedIpa: '/mo/' },
  mu: { openText: 'mu', ipa: '/mu/' },
};

export const PT_SYLLABLE_SPEECH_MAP: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(PT_SYLLABLE_PHONICS).map(([k, v]) => [k, v.openText]),
  ),
  pá: 'pá',
  pé: 'pé',
  tei: 'tei',
  oi: 'oi',
  eu: 'eu',
  ai: 'ai',
  dói: 'dói',
};

const ASSET_BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;
const assetUrl = (relativePath: string) => `${ASSET_BASE}${relativePath}`;

const VOWELS_SCENE_IMAGE = assetUrl('src/assets/images/vogais_cenario_1797354281554.jpg');
const VOWELS_HOTSPOTS = [
  { id: 'hs-mapa', label: 'mapa', syllableHighlight: 'a', wordId: 'mapa', xPercent: 67, yPercent: 80, speechText: 'Má-pa! Mapa!' },
  { id: 'hs-ela', label: 'ela', syllableHighlight: 'e', wordId: 'ela', xPercent: 38, yPercent: 48, speechText: 'É-la! Ela!' },
  { id: 'hs-pipa', label: 'pipa', syllableHighlight: 'i', wordId: 'pipa', xPercent: 54, yPercent: 63, speechText: 'Pi-pa! Pipa!' },
  { id: 'hs-oito', label: 'oito', syllableHighlight: 'o', wordId: 'oito', xPercent: 82, yPercent: 74, speechText: 'Oi-to! Oito!' },
  { id: 'hs-lua', label: 'lua', syllableHighlight: 'u', wordId: 'lua', xPercent: 78, yPercent: 31, speechText: 'Lu-a! Lua!' },
];

export const LETTERS_CURRICULUM: Record<LetterId, LetterData> = {
  a: {
    id: 'a',
    kind: 'vowel',
    upper: 'A',
    lower: 'a',
    namePt: 'Á',
    phoneticSound: 'A',
    articulationTip: 'Abre bem a boca e diz um á bem claro e forte.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Jardim colorido com mapa, menina, pipa, bloco oito e lua para ler as vogais.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['a'],
    words: [
      { id: 'mapa', word: 'mapa', syllables: ['ma', 'pa'], speechText: 'mapa', svgId: 'mapa', sentence: 'O mapa é do papá.', focusLetter: 'a' },
      { id: 'ai', word: 'ai', syllables: ['ai'], speechText: 'ai', svgId: 'ai', sentence: 'Ai, o dedo dói.', focusLetter: 'a' },
      { id: 'ela', word: 'ela', syllables: ['e', 'la'], speechText: 'ela', svgId: 'ela', sentence: 'Ela dá a lupa.', focusLetter: 'a' },
    ],
  },
  e: {
    id: 'e',
    kind: 'vowel',
    upper: 'E',
    lower: 'e',
    namePt: 'É / Ê',
    phoneticSound: 'E',
    articulationTip: 'Sorri um bocadinho e solta o som é ou ê.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Jardim colorido com menina, mapa, pipa, bloco oito e lua.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['e'],
    words: [
      { id: 'ela', word: 'ela', syllables: ['e', 'la'], speechText: 'ela', svgId: 'ela', sentence: 'Ela pede o mapa.', focusLetter: 'e' },
      { id: 'ele', word: 'ele', syllables: ['e', 'le'], speechText: 'ele', svgId: 'ele', sentence: 'Ele dá o dado.', focusLetter: 'e' },
      { id: 'eu', word: 'eu', syllables: ['eu'], speechText: 'eu', svgId: 'eu', sentence: 'Eu e o meu pato.', focusLetter: 'e' },
    ],
  },
  i: {
    id: 'i',
    kind: 'vowel',
    upper: 'I',
    lower: 'i',
    namePt: 'I',
    phoneticSound: 'I',
    articulationTip: 'Estica os lábios num sorriso e diz i bem fininho.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Pipa de madeira e amigos das vogais no jardim.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['i'],
    words: [
      { id: 'pipa', word: 'pipa', syllables: ['pi', 'pa'], speechText: 'pipa', svgId: 'pipa', sentence: 'A pipa é do tio.', focusLetter: 'i' },
      { id: 'tio', word: 'tio', syllables: ['ti', 'o'], speechText: 'tio', svgId: 'tio', sentence: 'O tio dá a mota.', focusLetter: 'i' },
      { id: 'dia', word: 'dia', syllables: ['di', 'a'], speechText: 'dia', svgId: 'dia', sentence: 'É dia de loto.', focusLetter: 'i' },
    ],
  },
  o: {
    id: 'o',
    kind: 'vowel',
    upper: 'O',
    lower: 'o',
    namePt: 'Ó / Ô',
    phoneticSound: 'O',
    articulationTip: 'Faz uma rodinha com a boca e diz ó.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Bloco com o número oito no jardim das vogais.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['o'],
    words: [
      { id: 'oito', word: 'oito', syllables: ['oi', 'to'], speechText: 'oito', svgId: 'oito', sentence: 'O dado deu oito.', focusLetter: 'o' },
      { id: 'pote', word: 'pote', syllables: ['po', 'te'], speechText: 'pote', svgId: 'pote', sentence: 'O pote é da tia.', focusLetter: 'o' },
      { id: 'mota', word: 'mota', syllables: ['mo', 'ta'], speechText: 'mota', svgId: 'mota', sentence: 'O tio pede a mota.', focusLetter: 'o' },
    ],
  },
  u: {
    id: 'u',
    kind: 'vowel',
    upper: 'U',
    lower: 'u',
    namePt: 'U',
    phoneticSound: 'U',
    articulationTip: 'Faz um biquinho pequeno com os lábios e diz u.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Lua amarela a brilhar sobre as colinas no jardim das vogais.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['u'],
    words: [
      { id: 'lua', word: 'lua', syllables: ['lu', 'a'], speechText: 'lua', svgId: 'lua', sentence: 'A lua e o dia.', focusLetter: 'u' },
      { id: 'tatu', word: 'tatu', syllables: ['ta', 'tu'], speechText: 'tatu', svgId: 'tatu', sentence: 'O tatu tapa o tapete.', focusLetter: 'u' },
      { id: 'mula', word: 'mula', syllables: ['mu', 'la'], speechText: 'mula', svgId: 'mula', sentence: 'A mula ama o mato.', focusLetter: 'u' },
    ],
  },
  p: {
    id: 'p',
    kind: 'consonant',
    upper: 'P',
    lower: 'p',
    namePt: 'Pê',
    phoneticSound: 'p',
    articulationTip: 'Junta os dois lábios e abre de repente como uma pipoca: p!',
    accentHex: '#059669',
    sceneImage: assetUrl('src/assets/images/consoante_p_cenario_1797354282933.jpg'),
    sceneAlt: 'O papá junto ao pato branco, ao pote de barro e à pipa de madeira.',
    hotspots: [
      { id: 'hs-papa', label: 'papá', syllableHighlight: 'pa', wordId: 'papa', xPercent: 36, yPercent: 38, speechText: 'Pá-pá! Papá!' },
      { id: 'hs-pato', label: 'pato', syllableHighlight: 'pa', wordId: 'pato', xPercent: 47, yPercent: 73, speechText: 'Pá-to! Pato!' },
      { id: 'hs-pote', label: 'pote', syllableHighlight: 'po', wordId: 'pote', xPercent: 65, yPercent: 65, speechText: 'Pó-te! Pote!' },
      { id: 'hs-pipa', label: 'pipa', syllableHighlight: 'pi', wordId: 'pipa', xPercent: 79, yPercent: 69, speechText: 'Pi-pa! Pipa!' },
    ],
    syllables: ['pa', 'pe', 'pi', 'po', 'pu'],
    words: [
      { id: 'pato', word: 'pato', syllables: ['pa', 'to'], speechText: 'pato', svgId: 'pato', sentence: 'O pato pula ao lado do pote.', focusLetter: 'p' },
      { id: 'pote', word: 'pote', syllables: ['po', 'te'], speechText: 'pote', svgId: 'pote', sentence: 'O pote é do papá.', focusLetter: 'p' },
      { id: 'pipa', word: 'pipa', syllables: ['pi', 'pa'], speechText: 'pipa', svgId: 'pipa', sentence: 'A pipa é do tio.', focusLetter: 'p' },
      { id: 'papa', word: 'papá', syllables: ['pa', 'pá'], speechText: 'papá', svgId: 'papa', sentence: 'O papá dá a lupa ao pato.', focusLetter: 'p' },
      { id: 'pe', word: 'pé', syllables: ['pé'], speechText: 'pé', svgId: 'pe', sentence: 'O pé do pato tapa o tapete.', focusLetter: 'p' },
    ],
  },
  t: {
    id: 't',
    kind: 'consonant',
    upper: 'T',
    lower: 't',
    namePt: 'Tê',
    phoneticSound: 't',
    articulationTip: 'Encosta a ponta da língua atrás dos dentes de cima e solta: t!',
    accentHex: '#D97706',
    sceneImage: assetUrl('src/assets/images/consoante_t_cenario_1797354282605.jpg'),
    sceneAlt: 'Tatu simpático sentado num tapete a segurar um tomate junto a uma tela e uma teia.',
    hotspots: [
      { id: 'hs-tatu', label: 'tatu', syllableHighlight: 'ta', wordId: 'tatu', xPercent: 34, yPercent: 50, speechText: 'Tá-tu! Tatu!' },
      { id: 'hs-tomate', label: 'tomate', syllableHighlight: 'to', wordId: 'tomate', xPercent: 43, yPercent: 64, speechText: 'To-má-te! Tomate!' },
      { id: 'hs-tela', label: 'tela', syllableHighlight: 'te', wordId: 'tela', xPercent: 66, yPercent: 43, speechText: 'Té-la! Tela!' },
      { id: 'hs-teia', label: 'teia', syllableHighlight: 'te', wordId: 'teia', xPercent: 85, yPercent: 45, speechText: 'Tei-a! Teia!' },
      { id: 'hs-tapete', label: 'tapete', syllableHighlight: 'ta', wordId: 'tapete', xPercent: 50, yPercent: 83, speechText: 'Tá-pe-te! Tapete!' },
    ],
    syllables: ['ta', 'te', 'ti', 'to', 'tu'],
    words: [
      { id: 'tatu', word: 'tatu', syllables: ['ta', 'tu'], speechText: 'tatu', svgId: 'tatu', sentence: 'O tatu tapa o tapete.', focusLetter: 't' },
      { id: 'tomate', word: 'tomate', syllables: ['to', 'ma', 'te'], speechText: 'tomate', svgId: 'tomate', sentence: 'O tomate é do tio.', focusLetter: 't' },
      { id: 'tapete', word: 'tapete', syllables: ['ta', 'pe', 'te'], speechText: 'tapete', svgId: 'tapete', sentence: 'A tela e o tapete.', focusLetter: 't' },
      { id: 'tela', word: 'tela', syllables: ['te', 'la'], speechText: 'tela', svgId: 'tela', sentence: 'A tela é da tia.', focusLetter: 't' },
      { id: 'teia', word: 'teia', syllables: ['tei', 'a'], speechText: 'teia', svgId: 'teia', sentence: 'A teia é do tatu.', focusLetter: 't' },
    ],
  },
  l: {
    id: 'l',
    kind: 'consonant',
    upper: 'L',
    lower: 'l',
    namePt: 'Ele',
    phoneticSound: 'l',
    articulationTip: 'Encosta a ponta da língua ao céu da boca e deixa o som passar: l!',
    accentHex: '#4F46E5',
    sceneImage: assetUrl('src/assets/images/consoante_l_cenario_1797354282951.jpg'),
    sceneAlt: 'Lua amarela sobre uma lata pintada, uma lupa e limas verdes.',
    hotspots: [
      { id: 'hs-lua', label: 'lua', syllableHighlight: 'lu', wordId: 'lua', xPercent: 41, yPercent: 26, speechText: 'Lu-a! Lua!' },
      { id: 'hs-lupa', label: 'lupa', syllableHighlight: 'lu', wordId: 'lupa', xPercent: 32, yPercent: 70, speechText: 'Lu-pa! Lupa!' },
      { id: 'hs-lata', label: 'lata', syllableHighlight: 'la', wordId: 'lata', xPercent: 54, yPercent: 58, speechText: 'Lá-ta! Lata!' },
      { id: 'hs-lima', label: 'lima', syllableHighlight: 'li', wordId: 'lima', xPercent: 71, yPercent: 72, speechText: 'Li-ma! Lima!' },
    ],
    syllables: ['la', 'le', 'li', 'lo', 'lu'],
    words: [
      { id: 'lua', word: 'lua', syllables: ['lu', 'a'], speechText: 'lua', svgId: 'lua', sentence: 'A lua é da dama.', focusLetter: 'l' },
      { id: 'lupa', word: 'lupa', syllables: ['lu', 'pa'], speechText: 'lupa', svgId: 'lupa', sentence: 'A lupa é do papá.', focusLetter: 'l' },
      { id: 'lata', word: 'lata', syllables: ['la', 'ta'], speechText: 'lata', svgId: 'lata', sentence: 'A lata e a lima.', focusLetter: 'l' },
      { id: 'lima', word: 'lima', syllables: ['li', 'ma'], speechText: 'lima', svgId: 'lima', sentence: 'A tia dá a lima.', focusLetter: 'l' },
      { id: 'lado', word: 'lado', syllables: ['la', 'do'], speechText: 'lado', svgId: 'lado', sentence: 'A lupa ao lado da lata.', focusLetter: 'l' },
    ],
  },
  d: {
    id: 'd',
    kind: 'consonant',
    upper: 'D',
    lower: 'd',
    namePt: 'Dê',
    phoneticSound: 'd',
    articulationTip: 'Põe a língua nos dentes de cima e faz vibrar a voz: d!',
    accentHex: '#0F766E',
    sceneImage: assetUrl('src/assets/images/consoante_d_cenario_1797354282503.jpg'),
    sceneAlt: 'Uma dama sorridente com coroa num dia de sol a apontar com o dedo para dois dados.',
    hotspots: [
      { id: 'hs-dama', label: 'dama', syllableHighlight: 'da', wordId: 'dama', xPercent: 28, yPercent: 40, speechText: 'Dá-ma! Dama!' },
      { id: 'hs-dia', label: 'dia', syllableHighlight: 'di', wordId: 'dia', xPercent: 75, yPercent: 24, speechText: 'Di-a! Dia!' },
      { id: 'hs-dedo', label: 'dedo', syllableHighlight: 'de', wordId: 'dedo', xPercent: 54, yPercent: 73, speechText: 'Dê-do! Dedo!' },
      { id: 'hs-dado', label: 'dado', syllableHighlight: 'da', wordId: 'dado', xPercent: 68, yPercent: 80, speechText: 'Dá-do! Dado!' },
    ],
    syllables: ['da', 'de', 'di', 'do', 'du'],
    words: [
      { id: 'dado', word: 'dado', syllables: ['da', 'do'], speechText: 'dado', svgId: 'dado', sentence: 'O dado é da dama.', focusLetter: 'd' },
      { id: 'dedo', word: 'dedo', syllables: ['de', 'do'], speechText: 'dedo', svgId: 'dedo', sentence: 'O dedo tapa o dado.', focusLetter: 'd' },
      { id: 'dama', word: 'dama', syllables: ['da', 'ma'], speechText: 'dama', svgId: 'dama', sentence: 'A dama ama o dia.', focusLetter: 'd' },
      { id: 'dia', word: 'dia', syllables: ['di', 'a'], speechText: 'dia', svgId: 'dia', sentence: 'O dia é da dama.', focusLetter: 'd' },
      { id: 'doi', word: 'dói', syllables: ['dói'], speechText: 'dói', svgId: 'doi', sentence: 'Ai! O dedo dói.', focusLetter: 'd' },
    ],
  },
  m: {
    id: 'm',
    kind: 'consonant',
    upper: 'M',
    lower: 'm',
    namePt: 'Eme',
    phoneticSound: 'm',
    articulationTip: 'Fecha os lábios suavemente e faz o som pelo nariz: mmm!',
    accentHex: '#B45309',
    sceneImage: assetUrl('src/assets/images/consoante_m_cenario_1797354282881.jpg'),
    sceneAlt: 'Mula simpática no prado junto a uma mala vermelha, uma mota amarela, um mapa e uma mola.',
    hotspots: [
      { id: 'hs-mula', label: 'mula', syllableHighlight: 'mu', wordId: 'mula', xPercent: 35, yPercent: 48, speechText: 'Mu-la! Mula!' },
      { id: 'hs-mala', label: 'mala', syllableHighlight: 'ma', wordId: 'mala', xPercent: 55, yPercent: 69, speechText: 'Má-la! Mala!' },
      { id: 'hs-mota', label: 'mota', syllableHighlight: 'mo', wordId: 'mota', xPercent: 71, yPercent: 65, speechText: 'Mó-ta! Mota!' },
      { id: 'hs-mola', label: 'mola', syllableHighlight: 'mo', wordId: 'mola', xPercent: 68, yPercent: 84, speechText: 'Mó-la! Mola!' },
      { id: 'hs-mapa', label: 'mapa', syllableHighlight: 'ma', wordId: 'mapa', xPercent: 82, yPercent: 76, speechText: 'Má-pa! Mapa!' },
    ],
    syllables: ['ma', 'me', 'mi', 'mo', 'mu'],
    words: [
      { id: 'mala', word: 'mala', syllables: ['ma', 'la'], speechText: 'mala', svgId: 'mala', sentence: 'A mala é da tia.', focusLetter: 'm' },
      { id: 'mota', word: 'mota', syllables: ['mo', 'ta'], speechText: 'mota', svgId: 'mota', sentence: 'A mota é do tio.', focusLetter: 'm' },
      { id: 'mula', word: 'mula', syllables: ['mu', 'la'], speechText: 'mula', svgId: 'mula', sentence: 'A mula pula ao lado da mala.', focusLetter: 'm' },
      { id: 'mola', word: 'mola', syllables: ['mo', 'la'], speechText: 'mola', svgId: 'mola', sentence: 'A mola tapa o mapa.', focusLetter: 'm' },
      { id: 'mimo', word: 'mimo', syllables: ['mi', 'mo'], speechText: 'mimo', svgId: 'mimo', sentence: 'O papá dá um mimo.', focusLetter: 'm' },
    ],
  },
};

export const ALL_WORDS: WordItem[] = Object.values(LETTERS_CURRICULUM).flatMap((l) => l.words);

// Todas as palavras formadas estritamente apenas com P, T, L, D, M e vogais A, E, I, O, U
export const SYLLABLE_BUILDER_WORDS: WordItem[] = [
  LETTERS_CURRICULUM.p.words[0], // pato
  LETTERS_CURRICULUM.p.words[1], // pote
  LETTERS_CURRICULUM.p.words[2], // pipa
  LETTERS_CURRICULUM.p.words[3], // papá
  LETTERS_CURRICULUM.t.words[0], // tatu
  LETTERS_CURRICULUM.t.words[1], // tomate
  LETTERS_CURRICULUM.t.words[2], // tapete
  LETTERS_CURRICULUM.t.words[3], // tela
  LETTERS_CURRICULUM.l.words[0], // lua
  LETTERS_CURRICULUM.l.words[1], // lupa
  LETTERS_CURRICULUM.l.words[2], // lata
  LETTERS_CURRICULUM.l.words[3], // lima
  LETTERS_CURRICULUM.l.words[4], // lado
  LETTERS_CURRICULUM.d.words[0], // dado
  LETTERS_CURRICULUM.d.words[1], // dedo
  LETTERS_CURRICULUM.d.words[2], // dama
  LETTERS_CURRICULUM.d.words[3], // dia
  LETTERS_CURRICULUM.m.words[0], // mala
  LETTERS_CURRICULUM.m.words[1], // mota
  LETTERS_CURRICULUM.m.words[2], // mula
  LETTERS_CURRICULUM.m.words[3], // mola
  LETTERS_CURRICULUM.m.words[4], // mimo
  LETTERS_CURRICULUM.a.words[0], // mapa
  LETTERS_CURRICULUM.o.words[0], // oito
];

// Exemplos na Fábrica de Sílabas (100% apenas P, T, L, D, M + vogais)
export const SYLLABLE_EXAMPLES: Record<string, WordItem[]> = {
  pa: [LETTERS_CURRICULUM.p.words[0], LETTERS_CURRICULUM.p.words[3], LETTERS_CURRICULUM.a.words[0]],
  pe: [LETTERS_CURRICULUM.t.words[2]],
  pi: [LETTERS_CURRICULUM.p.words[2]],
  po: [LETTERS_CURRICULUM.p.words[1]],
  pu: [{ id: 'pula', word: 'pula', syllables: ['pu', 'la'], speechText: 'pula', svgId: 'pula', sentence: 'O pato pula.', focusLetter: 'p' }],
  ta: [LETTERS_CURRICULUM.t.words[0], LETTERS_CURRICULUM.t.words[2], LETTERS_CURRICULUM.l.words[2]],
  te: [LETTERS_CURRICULUM.t.words[3], LETTERS_CURRICULUM.t.words[2]],
  ti: [{ id: 'tio', word: 'tio', syllables: ['ti', 'o'], speechText: 'tio', svgId: 'tio', sentence: 'O tio dá a mota.', focusLetter: 't' }],
  to: [LETTERS_CURRICULUM.t.words[1], LETTERS_CURRICULUM.p.words[0]],
  tu: [LETTERS_CURRICULUM.t.words[0]],
  la: [LETTERS_CURRICULUM.l.words[2], LETTERS_CURRICULUM.l.words[4], LETTERS_CURRICULUM.m.words[0]],
  le: [LETTERS_CURRICULUM.e.words[1]],
  li: [LETTERS_CURRICULUM.l.words[3]],
  lo: [{ id: 'loto', word: 'loto', syllables: ['lo', 'to'], speechText: 'loto', svgId: 'dado', sentence: 'O dado de loto.', focusLetter: 'l' }],
  lu: [LETTERS_CURRICULUM.l.words[0], LETTERS_CURRICULUM.l.words[1]],
  da: [LETTERS_CURRICULUM.d.words[0], LETTERS_CURRICULUM.d.words[2]],
  de: [LETTERS_CURRICULUM.d.words[1]],
  di: [LETTERS_CURRICULUM.d.words[3]],
  do: [LETTERS_CURRICULUM.d.words[0], LETTERS_CURRICULUM.l.words[4]],
  du: [{ id: 'duda', word: 'tudo', syllables: ['tu', 'do'], speechText: 'tudo', svgId: 'pote', sentence: 'Tudo é do pato.', focusLetter: 'd' }],
  ma: [LETTERS_CURRICULUM.m.words[0], LETTERS_CURRICULUM.a.words[0], LETTERS_CURRICULUM.t.words[1]],
  me: [{ id: 'medo', word: 'medo', syllables: ['me', 'do'], speechText: 'medo', svgId: 'tatu', sentence: 'O tatu tem medo.', focusLetter: 'm' }],
  mi: [LETTERS_CURRICULUM.m.words[4]],
  mo: [LETTERS_CURRICULUM.m.words[1], LETTERS_CURRICULUM.m.words[3]],
  mu: [LETTERS_CURRICULUM.m.words[2]],
};
