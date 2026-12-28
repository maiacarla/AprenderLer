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

export function normalizeSyllable(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Em Português de Portugal, as letras L e M chamam-se "éle" e "éme" (vogal aberta /ɛ/).
export const PT_CONSONANT_PHONICS: Record<
  ConsonantId,
  { letterName: string; phonemePrompt: string; familyReadout: string }
> = {
  p: {
    letterName: 'pê',
    phonemePrompt: 'Pê. Som de pá.',
    familyReadout: 'pá, pé, pi, pó, pu',
  },
  t: {
    letterName: 'tê',
    phonemePrompt: 'Tê. Som de tá.',
    familyReadout: 'tá, té, ti, tó, tu',
  },
  l: {
    letterName: 'éle',
    phonemePrompt: 'Éle. Som de lá.',
    familyReadout: 'lá, lé, li, ló, lu',
  },
  d: {
    letterName: 'dê',
    phonemePrompt: 'Dê. Som de dá.',
    familyReadout: 'dá, dé, di, dó, du',
  },
  m: {
    letterName: 'éme',
    phonemePrompt: 'Éme. Som de má.',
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
  pê: 'pê',
  pó: 'pó',
  pô: 'pô',
  té: 'té',
  tê: 'tê',
  dé: 'dé',
  dê: 'dê',
  mé: 'mé',
  mê: 'mê',
  lé: 'lé',
  lê: 'lê',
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
  { id: 'hs-mapa', label: 'mapa', syllableHighlight: 'ma', wordId: 'mapa', xPercent: 66, yPercent: 80, dropRadiusPercent: 18, speechText: 'mapa' },
  { id: 'hs-ela', label: 'ela', syllableHighlight: 'e', wordId: 'ela', xPercent: 38, yPercent: 48, dropRadiusPercent: 22, speechText: 'ela' },
  { id: 'hs-pipa', label: 'pipa', syllableHighlight: 'pi', wordId: 'pipa', xPercent: 55, yPercent: 64, dropRadiusPercent: 16, speechText: 'pipa' },
  { id: 'hs-oito', label: 'oito', syllableHighlight: 'oi', wordId: 'oito', xPercent: 80, yPercent: 76, dropRadiusPercent: 16, speechText: 'oito' },
  { id: 'hs-lua', label: 'lua', syllableHighlight: 'lu', wordId: 'lua', xPercent: 79, yPercent: 31, dropRadiusPercent: 18, speechText: 'lua' },
];

export const LETTERS_CURRICULUM: Record<LetterId, LetterData> = {
  a: {
    id: 'a',
    kind: 'vowel',
    upper: 'A',
    lower: 'a',
    namePt: 'Á',
    speechNamePt: 'á',
    phoneticSound: 'A',
    articulationTip: 'Abre bem a boca e diz um á bem claro e forte.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Jardim colorido com mapa, menina, pipa, bloco oito e lua para ler as vogais.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['a'],
    words: [
      { id: 'mapa', word: 'mapa', syllables: ['ma', 'pa'], syllableSpeech: ['má', 'pa'], stressIndex: 0, speechText: 'mapa', svgId: 'mapa', sentence: 'O mapa é do papá.', focusLetter: 'a' },
      { id: 'ai', word: 'ai', syllables: ['ai'], syllableSpeech: ['ai'], stressIndex: 0, speechText: 'ai', svgId: 'ai', sentence: 'Ai, o dedo dói.', focusLetter: 'a' },
      { id: 'ela', word: 'ela', syllables: ['e', 'la'], syllableSpeech: ['é', 'la'], stressIndex: 0, speechText: 'ela', svgId: 'ela', sentence: 'Ela dá a lupa.', focusLetter: 'a' },
    ],
  },
  e: {
    id: 'e',
    kind: 'vowel',
    upper: 'E',
    lower: 'e',
    namePt: 'É / Ê',
    speechNamePt: 'é, ê',
    phoneticSound: 'E',
    articulationTip: 'Sorri um bocadinho e solta o som é ou ê.',
    accentHex: '#0284C7',
    sceneImage: VOWELS_SCENE_IMAGE,
    sceneAlt: 'Jardim colorido com menina, mapa, pipa, bloco oito e lua.',
    hotspots: VOWELS_HOTSPOTS,
    syllables: ['e'],
    words: [
      { id: 'ela', word: 'ela', syllables: ['e', 'la'], syllableSpeech: ['é', 'la'], stressIndex: 0, speechText: 'ela', svgId: 'ela', sentence: 'Ela pede o mapa.', focusLetter: 'e' },
      { id: 'ele', word: 'ele', syllables: ['e', 'le'], syllableSpeech: ['ê', 'le'], stressIndex: 0, speechText: 'ele', svgId: 'ele', sentence: 'Ele dá o dado.', focusLetter: 'e' },
      { id: 'eu', word: 'eu', syllables: ['eu'], syllableSpeech: ['eu'], stressIndex: 0, speechText: 'eu', svgId: 'eu', sentence: 'Eu e o meu pato.', focusLetter: 'e' },
    ],
  },
  i: {
    id: 'i',
    kind: 'vowel',
    upper: 'I',
    lower: 'i',
    namePt: 'I',
    speechNamePt: 'i',
    phoneticSound: 'I',
    articulationTip: 'Estica os lábios num sorriso e diz i bem fininho.',
    accentHex: '#0284C7',
    sceneImage: assetUrl('src/assets/images/vogal_i_cenario_1798471842835.jpg'),
    sceneAlt: 'Um tio a acenar junto a uma pipa de madeira, duas limas verdes e um sol brilhante a representar o dia.',
    hotspots: [
      { id: 'hs-i-tio', label: 'tio', syllableHighlight: 'ti', wordId: 'tio', xPercent: 20, yPercent: 45, dropRadiusPercent: 24, speechText: 'tio' },
      { id: 'hs-i-pipa', label: 'pipa', syllableHighlight: 'pi', wordId: 'pipa', xPercent: 47, yPercent: 74, dropRadiusPercent: 18, speechText: 'pipa' },
      { id: 'hs-i-lima', label: 'lima', syllableHighlight: 'li', wordId: 'lima', xPercent: 79, yPercent: 78, dropRadiusPercent: 18, speechText: 'lima' },
      { id: 'hs-i-dia', label: 'dia', syllableHighlight: 'di', wordId: 'dia', xPercent: 77, yPercent: 26, dropRadiusPercent: 18, speechText: 'dia' },
    ],
    syllables: ['i'],
    words: [
      { id: 'pipa', word: 'pipa', syllables: ['pi', 'pa'], syllableSpeech: ['pi', 'pa'], stressIndex: 0, speechText: 'pipa', svgId: 'pipa', sentence: 'A pipa é do tio.', focusLetter: 'i' },
      { id: 'tio', word: 'tio', syllables: ['ti', 'o'], syllableSpeech: ['ti', 'u'], stressIndex: 0, speechText: 'tio', svgId: 'tio', sentence: 'O tio dá a mota.', focusLetter: 'i' },
      { id: 'lima', word: 'lima', syllables: ['li', 'ma'], syllableSpeech: ['li', 'ma'], stressIndex: 0, speechText: 'lima', svgId: 'lima', sentence: 'A lima é da tia.', focusLetter: 'i' },
      { id: 'dia', word: 'dia', syllables: ['di', 'a'], syllableSpeech: ['di', 'a'], stressIndex: 0, speechText: 'dia', svgId: 'dia', sentence: 'É dia de loto.', focusLetter: 'i' },
    ],
  },
  o: {
    id: 'o',
    kind: 'vowel',
    upper: 'O',
    lower: 'o',
    namePt: 'Ó / Ô',
    speechNamePt: 'ó, ô',
    phoneticSound: 'O',
    articulationTip: 'Faz uma rodinha com a boca e diz ó ou ô.',
    accentHex: '#0284C7',
    sceneImage: assetUrl('src/assets/images/vogal_o_cenario_1798472034197.jpg'),
    sceneAlt: 'Pátio português com pato branco, pote de barro com flores, cubo com o número oito e mota amarela.',
    hotspots: [
      { id: 'hs-o-pato', label: 'pato', syllableHighlight: 'to', wordId: 'pato', xPercent: 21, yPercent: 43, speechText: 'pato' },
      { id: 'hs-o-pote', label: 'pote', syllableHighlight: 'po', wordId: 'pote', xPercent: 41, yPercent: 77, speechText: 'pote' },
      { id: 'hs-o-oito', label: 'oito', syllableHighlight: 'oi', wordId: 'oito', xPercent: 67, yPercent: 45, speechText: 'oito' },
      { id: 'hs-o-mota', label: 'mota', syllableHighlight: 'mo', wordId: 'mota', xPercent: 78, yPercent: 78, speechText: 'mota' },
    ],
    syllables: ['o'],
    words: [
      { id: 'pato', word: 'pato', syllables: ['pa', 'to'], syllableSpeech: ['pá', 'tu'], stressIndex: 0, speechText: 'pato', svgId: 'pato', sentence: 'O pato pula ao lado do pote.', focusLetter: 'o' },
      { id: 'pote', word: 'pote', syllables: ['po', 'te'], syllableSpeech: ['pó', 'te'], stressIndex: 0, speechText: 'pote', svgId: 'pote', sentence: 'O pote é da tia.', focusLetter: 'o' },
      { id: 'oito', word: 'oito', syllables: ['oi', 'to'], syllableSpeech: ['oi', 'tu'], stressIndex: 0, speechText: 'oito', svgId: 'oito', sentence: 'O dado deu oito.', focusLetter: 'o' },
      { id: 'mota', word: 'mota', syllables: ['mo', 'ta'], syllableSpeech: ['mó', 'ta'], stressIndex: 0, speechText: 'mota', svgId: 'mota', sentence: 'O tio pede a mota.', focusLetter: 'o' },
    ],
  },
  u: {
    id: 'u',
    kind: 'vowel',
    upper: 'U',
    lower: 'u',
    namePt: 'U',
    speechNamePt: 'u',
    phoneticSound: 'U',
    articulationTip: 'Faz um biquinho pequeno com os lábios e diz u.',
    accentHex: '#0284C7',
    sceneImage: assetUrl('src/assets/images/vogal_u_cenario_1798472033285.jpg'),
    sceneAlt: 'Prado ao entardecer com mula castanha, tatu simpático, lupa e lua amarela no céu.',
    hotspots: [
      { id: 'hs-u-mula', label: 'mula', syllableHighlight: 'mu', wordId: 'mula', xPercent: 24, yPercent: 52, dropRadiusPercent: 24, speechText: 'mula' },
      { id: 'hs-u-tatu', label: 'tatu', syllableHighlight: 'tu', wordId: 'tatu', xPercent: 51, yPercent: 77, dropRadiusPercent: 18, speechText: 'tatu' },
      { id: 'hs-u-lupa', label: 'lupa', syllableHighlight: 'lu', wordId: 'lupa', xPercent: 78, yPercent: 72, dropRadiusPercent: 18, speechText: 'lupa' },
      { id: 'hs-u-lua', label: 'lua', syllableHighlight: 'lu', wordId: 'lua', xPercent: 78, yPercent: 25, dropRadiusPercent: 18, speechText: 'lua' },
    ],
    syllables: ['u'],
    words: [
      { id: 'mula', word: 'mula', syllables: ['mu', 'la'], syllableSpeech: ['mu', 'la'], stressIndex: 0, speechText: 'mula', svgId: 'mula', sentence: 'A mula ama o mato.', focusLetter: 'u' },
      { id: 'tatu', word: 'tatu', syllables: ['ta', 'tu'], syllableSpeech: ['tá', 'tu'], stressIndex: 1, speechText: 'tatu', svgId: 'tatu', sentence: 'O tatu tapa o tapete.', focusLetter: 'u' },
      { id: 'lupa', word: 'lupa', syllables: ['lu', 'pa'], syllableSpeech: ['lu', 'pa'], stressIndex: 0, speechText: 'lupa', svgId: 'lupa', sentence: 'A lupa é do papá.', focusLetter: 'u' },
      { id: 'lua', word: 'lua', syllables: ['lu', 'a'], syllableSpeech: ['lu', 'a'], stressIndex: 0, speechText: 'lua', svgId: 'lua', sentence: 'A lua e o dia.', focusLetter: 'u' },
    ],
  },
  p: {
    id: 'p',
    kind: 'consonant',
    upper: 'P',
    lower: 'p',
    namePt: 'Pê',
    speechNamePt: 'pê',
    phoneticSound: 'p',
    articulationTip: 'Junta os dois lábios e abre de repente como uma pipoca: p!',
    accentHex: '#059669',
    sceneImage: assetUrl('src/assets/images/consoante_p_cenario_1797354282933.jpg'),
    sceneAlt: 'O papá junto ao pato branco, ao pote de barro e à pipa de madeira.',
    hotspots: [
      { id: 'hs-papa', label: 'papá', syllableHighlight: 'pá', wordId: 'papa', xPercent: 32, yPercent: 45, dropRadiusPercent: 24, speechText: 'papá' },
      { id: 'hs-pato', label: 'pato', syllableHighlight: 'pa', wordId: 'pato', xPercent: 48, yPercent: 72, dropRadiusPercent: 16, speechText: 'pato' },
      { id: 'hs-pote', label: 'pote', syllableHighlight: 'po', wordId: 'pote', xPercent: 63, yPercent: 66, dropRadiusPercent: 16, speechText: 'pote' },
      { id: 'hs-pipa', label: 'pipa', syllableHighlight: 'pi', wordId: 'pipa', xPercent: 80, yPercent: 71, dropRadiusPercent: 16, speechText: 'pipa' },
    ],
    syllables: ['pa', 'pe', 'pi', 'po', 'pu'],
    words: [
      { id: 'pato', word: 'pato', syllables: ['pa', 'to'], syllableSpeech: ['pá', 'tu'], stressIndex: 0, speechText: 'pato', svgId: 'pato', sentence: 'O pato pula ao lado do pote.', focusLetter: 'p' },
      { id: 'pote', word: 'pote', syllables: ['po', 'te'], syllableSpeech: ['pó', 'te'], stressIndex: 0, speechText: 'pote', svgId: 'pote', sentence: 'O pote é do papá.', focusLetter: 'p' },
      { id: 'pipa', word: 'pipa', syllables: ['pi', 'pa'], syllableSpeech: ['pi', 'pa'], stressIndex: 0, speechText: 'pipa', svgId: 'pipa', sentence: 'A pipa é do tio.', focusLetter: 'p' },
      { id: 'papa', word: 'papá', syllables: ['pa', 'pá'], syllableSpeech: ['pa', 'pá'], stressIndex: 1, speechText: 'papá', svgId: 'papa', sentence: 'O papá dá a lupa ao pato.', focusLetter: 'p' },
      { id: 'pe', word: 'pé', syllables: ['pé'], syllableSpeech: ['pé'], stressIndex: 0, speechText: 'pé', svgId: 'pe', sentence: 'O pé do pato tapa o tapete.', focusLetter: 'p' },
    ],
  },
  t: {
    id: 't',
    kind: 'consonant',
    upper: 'T',
    lower: 't',
    namePt: 'Tê',
    speechNamePt: 'tê',
    phoneticSound: 't',
    articulationTip: 'Encosta a ponta da língua atrás dos dentes de cima e solta: t!',
    accentHex: '#D97706',
    sceneImage: assetUrl('src/assets/images/consoante_t_cenario_1797354282605.jpg'),
    sceneAlt: 'Tatu simpático sentado num tapete a segurar um tomate junto a uma tela e uma teia.',
    hotspots: [
      { id: 'hs-tatu', label: 'tatu', syllableHighlight: 'ta', wordId: 'tatu', xPercent: 32, yPercent: 47, speechText: 'tatu' },
      { id: 'hs-tomate', label: 'tomate', syllableHighlight: 'to', wordId: 'tomate', xPercent: 42, yPercent: 66, speechText: 'tomate' },
      { id: 'hs-tela', label: 'tela', syllableHighlight: 'te', wordId: 'tela', xPercent: 67, yPercent: 44, speechText: 'tela' },
      { id: 'hs-teia', label: 'teia', syllableHighlight: 'tei', wordId: 'teia', xPercent: 87, yPercent: 44, speechText: 'teia' },
      { id: 'hs-tapete', label: 'tapete', syllableHighlight: 'ta', wordId: 'tapete', xPercent: 52, yPercent: 86, speechText: 'tapete' },
    ],
    syllables: ['ta', 'te', 'ti', 'to', 'tu'],
    words: [
      { id: 'tatu', word: 'tatu', syllables: ['ta', 'tu'], syllableSpeech: ['tá', 'tu'], stressIndex: 1, speechText: 'tatu', svgId: 'tatu', sentence: 'O tatu tapa o tapete.', focusLetter: 't' },
      { id: 'tomate', word: 'tomate', syllables: ['to', 'ma', 'te'], syllableSpeech: ['tu', 'má', 'te'], stressIndex: 1, speechText: 'tomate', svgId: 'tomate', sentence: 'O tomate é do tio.', focusLetter: 't' },
      { id: 'tapete', word: 'tapete', syllables: ['ta', 'pe', 'te'], syllableSpeech: ['ta', 'pê', 'te'], stressIndex: 1, speechText: 'tapete', svgId: 'tapete', sentence: 'A tela e o tapete.', focusLetter: 't' },
      { id: 'tela', word: 'tela', syllables: ['te', 'la'], syllableSpeech: ['té', 'la'], stressIndex: 0, speechText: 'tela', svgId: 'tela', sentence: 'A tela é da tia.', focusLetter: 't' },
      { id: 'teia', word: 'teia', syllables: ['tei', 'a'], syllableSpeech: ['tei', 'a'], stressIndex: 0, speechText: 'teia', svgId: 'teia', sentence: 'A teia é do tatu.', focusLetter: 't' },
    ],
  },
  l: {
    id: 'l',
    kind: 'consonant',
    upper: 'L',
    lower: 'l',
    namePt: 'Ele',
    speechNamePt: 'éle',
    phoneticSound: 'l',
    articulationTip: 'Encosta a ponta da língua ao céu da boca e deixa o som passar: l!',
    accentHex: '#4F46E5',
    sceneImage: assetUrl('src/assets/images/consoante_l_cenario_1797354282951.jpg'),
    sceneAlt: 'Lua amarela sobre uma lata pintada, uma lupa e limas verdes.',
    hotspots: [
      { id: 'hs-lua', label: 'lua', syllableHighlight: 'lu', wordId: 'lua', xPercent: 42, yPercent: 26, speechText: 'lua' },
      { id: 'hs-lupa', label: 'lupa', syllableHighlight: 'lu', wordId: 'lupa', xPercent: 34, yPercent: 72, speechText: 'lupa' },
      { id: 'hs-lata', label: 'lata', syllableHighlight: 'la', wordId: 'lata', xPercent: 53, yPercent: 60, speechText: 'lata' },
      { id: 'hs-lima', label: 'lima', syllableHighlight: 'li', wordId: 'lima', xPercent: 71, yPercent: 72, speechText: 'lima' },
    ],
    syllables: ['la', 'le', 'li', 'lo', 'lu'],
    words: [
      { id: 'lua', word: 'lua', syllables: ['lu', 'a'], syllableSpeech: ['lu', 'a'], stressIndex: 0, speechText: 'lua', svgId: 'lua', sentence: 'A lua é da dama.', focusLetter: 'l' },
      { id: 'lupa', word: 'lupa', syllables: ['lu', 'pa'], syllableSpeech: ['lu', 'pa'], stressIndex: 0, speechText: 'lupa', svgId: 'lupa', sentence: 'A lupa é do papá.', focusLetter: 'l' },
      { id: 'lata', word: 'lata', syllables: ['la', 'ta'], syllableSpeech: ['lá', 'ta'], stressIndex: 0, speechText: 'lata', svgId: 'lata', sentence: 'A lata e a lima.', focusLetter: 'l' },
      { id: 'lima', word: 'lima', syllables: ['li', 'ma'], syllableSpeech: ['li', 'ma'], stressIndex: 0, speechText: 'lima', svgId: 'lima', sentence: 'A tia dá a lima.', focusLetter: 'l' },
      { id: 'lado', word: 'lado', syllables: ['la', 'do'], syllableSpeech: ['lá', 'du'], stressIndex: 0, speechText: 'lado', svgId: 'lado', sentence: 'A lupa ao lado da lata.', focusLetter: 'l' },
    ],
  },
  d: {
    id: 'd',
    kind: 'consonant',
    upper: 'D',
    lower: 'd',
    namePt: 'Dê',
    speechNamePt: 'dê',
    phoneticSound: 'd',
    articulationTip: 'Põe a língua nos dentes de cima e faz vibrar a voz: d!',
    accentHex: '#0F766E',
    sceneImage: assetUrl('src/assets/images/consoante_d_cenario_1797354282503.jpg'),
    sceneAlt: 'Uma dama sorridente com coroa num dia de sol a apontar com o dedo para dois dados.',
    hotspots: [
      { id: 'hs-dama', label: 'dama', syllableHighlight: 'da', wordId: 'dama', xPercent: 29, yPercent: 56, dropRadiusPercent: 26, speechText: 'dama' },
      { id: 'hs-dia', label: 'dia', syllableHighlight: 'di', wordId: 'dia', xPercent: 73, yPercent: 22, dropRadiusPercent: 18, speechText: 'dia' },
      { id: 'hs-dedo', label: 'dedo', syllableHighlight: 'de', wordId: 'dedo', xPercent: 52, yPercent: 71, dropRadiusPercent: 15, speechText: 'dedo' },
      { id: 'hs-dado', label: 'dado', syllableHighlight: 'da', wordId: 'dado', xPercent: 68, yPercent: 80, dropRadiusPercent: 16, speechText: 'dado' },
    ],
    syllables: ['da', 'de', 'di', 'do', 'du'],
    words: [
      { id: 'dado', word: 'dado', syllables: ['da', 'do'], syllableSpeech: ['dá', 'du'], stressIndex: 0, speechText: 'dado', svgId: 'dado', sentence: 'O dado é da dama.', focusLetter: 'd' },
      { id: 'dedo', word: 'dedo', syllables: ['de', 'do'], syllableSpeech: ['dê', 'du'], stressIndex: 0, speechText: 'dedo', svgId: 'dedo', sentence: 'O dedo tapa o dado.', focusLetter: 'd' },
      { id: 'dama', word: 'dama', syllables: ['da', 'ma'], syllableSpeech: ['dá', 'ma'], stressIndex: 0, speechText: 'dama', svgId: 'dama', sentence: 'A dama ama o dia.', focusLetter: 'd' },
      { id: 'dia', word: 'dia', syllables: ['di', 'a'], syllableSpeech: ['di', 'a'], stressIndex: 0, speechText: 'dia', svgId: 'dia', sentence: 'O dia é da dama.', focusLetter: 'd' },
      { id: 'doi', word: 'dói', syllables: ['dói'], syllableSpeech: ['dói'], stressIndex: 0, speechText: 'dói', svgId: 'doi', sentence: 'Ai! O dedo dói.', focusLetter: 'd' },
    ],
  },
  m: {
    id: 'm',
    kind: 'consonant',
    upper: 'M',
    lower: 'm',
    namePt: 'Eme',
    speechNamePt: 'éme',
    phoneticSound: 'm',
    articulationTip: 'Fecha os lábios suavemente e faz o som pelo nariz: mmm!',
    accentHex: '#B45309',
    sceneImage: assetUrl('src/assets/images/consoante_m_cenario_1797354282881.jpg'),
    sceneAlt: 'Mula simpática no prado junto a uma mala vermelha, uma mota amarela, um mapa e uma mola.',
    hotspots: [
      { id: 'hs-mula', label: 'mula', syllableHighlight: 'mu', wordId: 'mula', xPercent: 35, yPercent: 48, speechText: 'mula' },
      { id: 'hs-mala', label: 'mala', syllableHighlight: 'ma', wordId: 'mala', xPercent: 54, yPercent: 69, speechText: 'mala' },
      { id: 'hs-mota', label: 'mota', syllableHighlight: 'mo', wordId: 'mota', xPercent: 68, yPercent: 72, speechText: 'mota' },
      { id: 'hs-mola', label: 'mola', syllableHighlight: 'mo', wordId: 'mola', xPercent: 68, yPercent: 87, speechText: 'mola' },
      { id: 'hs-mapa', label: 'mapa', syllableHighlight: 'ma', wordId: 'mapa', xPercent: 82, yPercent: 77, speechText: 'mapa' },
    ],
    syllables: ['ma', 'me', 'mi', 'mo', 'mu'],
    words: [
      { id: 'mala', word: 'mala', syllables: ['ma', 'la'], syllableSpeech: ['má', 'la'], stressIndex: 0, speechText: 'mala', svgId: 'mala', sentence: 'A mala é da tia.', focusLetter: 'm' },
      { id: 'mota', word: 'mota', syllables: ['mo', 'ta'], syllableSpeech: ['mó', 'ta'], stressIndex: 0, speechText: 'mota', svgId: 'mota', sentence: 'A mota é do tio.', focusLetter: 'm' },
      { id: 'mula', word: 'mula', syllables: ['mu', 'la'], syllableSpeech: ['mu', 'la'], stressIndex: 0, speechText: 'mula', svgId: 'mula', sentence: 'A mula pula ao lado da mala.', focusLetter: 'm' },
      { id: 'mola', word: 'mola', syllables: ['mo', 'la'], syllableSpeech: ['mó', 'la'], stressIndex: 0, speechText: 'mola', svgId: 'mola', sentence: 'A mola tapa o mapa.', focusLetter: 'm' },
      { id: 'mimo', word: 'mimo', syllables: ['mi', 'mo'], syllableSpeech: ['mi', 'mu'], stressIndex: 0, speechText: 'mimo', svgId: 'mimo', sentence: 'O papá dá um mimo.', focusLetter: 'm' },
    ],
  },
};

export const ALL_WORDS: WordItem[] = Array.from(
  new Map(
    Object.values(LETTERS_CURRICULUM)
      .flatMap((l) => l.words)
      .map((w) => [w.id, w]),
  ).values(),
);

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
  pe: [LETTERS_CURRICULUM.p.words[4], LETTERS_CURRICULUM.t.words[2]],
  pi: [LETTERS_CURRICULUM.p.words[2]],
  po: [LETTERS_CURRICULUM.p.words[1]],
  pu: [{ id: 'pula', word: 'pula', syllables: ['pu', 'la'], syllableSpeech: ['pu', 'la'], stressIndex: 0, speechText: 'pula', svgId: 'pula', sentence: 'O pato pula.', focusLetter: 'p' }],
  ta: [LETTERS_CURRICULUM.t.words[0], LETTERS_CURRICULUM.t.words[2], LETTERS_CURRICULUM.l.words[2]],
  te: [LETTERS_CURRICULUM.t.words[3], LETTERS_CURRICULUM.t.words[2], LETTERS_CURRICULUM.t.words[1]],
  ti: [LETTERS_CURRICULUM.i.words[1]],
  to: [LETTERS_CURRICULUM.t.words[1], LETTERS_CURRICULUM.p.words[0], LETTERS_CURRICULUM.o.words[0]],
  tu: [LETTERS_CURRICULUM.t.words[0]],
  la: [LETTERS_CURRICULUM.l.words[2], LETTERS_CURRICULUM.l.words[4], LETTERS_CURRICULUM.m.words[0]],
  le: [LETTERS_CURRICULUM.e.words[1]],
  li: [LETTERS_CURRICULUM.l.words[3]],
  lo: [{ id: 'loto', word: 'loto', syllables: ['lo', 'to'], syllableSpeech: ['ló', 'tu'], stressIndex: 0, speechText: 'loto', svgId: 'dado', sentence: 'O dado de loto.', focusLetter: 'l' }],
  lu: [LETTERS_CURRICULUM.l.words[0], LETTERS_CURRICULUM.l.words[1]],
  da: [LETTERS_CURRICULUM.d.words[0], LETTERS_CURRICULUM.d.words[2]],
  de: [LETTERS_CURRICULUM.d.words[1]],
  di: [LETTERS_CURRICULUM.d.words[3]],
  do: [LETTERS_CURRICULUM.d.words[0], LETTERS_CURRICULUM.l.words[4], LETTERS_CURRICULUM.d.words[1]],
  du: [{ id: 'duda', word: 'Duda', syllables: ['Du', 'da'], syllableSpeech: ['du', 'da'], stressIndex: 0, speechText: 'Duda', svgId: 'ela', sentence: 'A Duda dá o dado.', focusLetter: 'd' }],
  ma: [LETTERS_CURRICULUM.m.words[0], LETTERS_CURRICULUM.a.words[0], LETTERS_CURRICULUM.t.words[1]],
  me: [{ id: 'medo', word: 'medo', syllables: ['me', 'do'], syllableSpeech: ['mê', 'du'], stressIndex: 0, speechText: 'medo', svgId: 'tatu', sentence: 'O tatu tem medo.', focusLetter: 'm' }],
  mi: [LETTERS_CURRICULUM.m.words[4]],
  mo: [LETTERS_CURRICULUM.m.words[1], LETTERS_CURRICULUM.m.words[3], LETTERS_CURRICULUM.m.words[4]],
  mu: [LETTERS_CURRICULUM.m.words[2]],
};
