import { PT_SYLLABLE_PHONICS, PT_SYLLABLE_SPEECH_MAP } from '../data/ptPtCurriculum';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let activeAudioEl: HTMLAudioElement | null = null;
let playbackToken = 0;

type TtsKind = 'syllable' | 'phoneme' | 'word';

const clientAudioCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string | null>>();
const IS_STATIC_DEPLOY =
  import.meta.env.VITE_STATIC_DEPLOY === 'true' ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));
let ttsEndpointUnavailable = IS_STATIC_DEPLOY;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (!enabled) {
    stopAllSpeech();
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function stopAllSpeech(): void {
  playbackToken += 1;
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type ChimeType = 'tap' | 'blend' | 'success' | 'tryAgain' | 'star';

export function playChime(type: ChimeType): void {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const playNote = (freq: number, startTime: number, duration: number, gainPeak = 0.11) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    };

    if (type === 'tap') {
      playNote(523.25, now, 0.1, 0.07);
    } else if (type === 'blend') {
      playNote(440, now, 0.11, 0.08);
      playNote(587.33, now + 0.08, 0.14, 0.1);
    } else if (type === 'success') {
      playNote(523.25, now, 0.14, 0.09);
      playNote(659.25, now + 0.09, 0.14, 0.09);
      playNote(783.99, now + 0.18, 0.22, 0.11);
    } else if (type === 'star') {
      playNote(587.33, now, 0.12, 0.09);
      playNote(739.99, now + 0.08, 0.12, 0.09);
      playNote(880, now + 0.16, 0.16, 0.11);
      playNote(1174.66, now + 0.25, 0.28, 0.11);
    } else if (type === 'tryAgain') {
      playNote(311.13, now, 0.15, 0.07);
      playNote(277.18, now + 0.12, 0.18, 0.07);
    }
  } catch {
    // Ignorar restrições de áudio do navegador
  }
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

function selectPtPtVoice(): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  const isPtBr = (v: SpeechSynthesisVoice) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('pt-br') ||
    v.name.toLowerCase().includes('brasil') ||
    v.name.toLowerCase().includes('brazil');

  const ptPtVoiceNames = ['joana', 'raquel', 'duarte', 'inês', 'ines', 'cristiano', 'fernanda'];

  const exactPtPt = voices.find((v) => {
    const lang = v.lang.toLowerCase().replace('_', '-');
    return lang === 'pt-pt';
  });
  if (exactPtPt) return exactPtPt;

  const namedPtPt = voices.find((v) => {
    const name = v.name.toLowerCase();
    return (
      !isPtBr(v) &&
      (name.includes('portugal') || ptPtVoiceNames.some((ptName) => name.includes(ptName)))
    );
  });
  if (namedPtPt) return namedPtPt;

  const nonBrPt = voices.find(
    (v) => v.lang.toLowerCase().startsWith('pt') && !isPtBr(v),
  );
  if (nonBrPt) return nonBrPt;

  const anyPt = voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
  return anyPt || null;
}

function applyPtBrowserPronunciation(text: string): string {
  // As vozes pt-PT do navegador podem reduzir ou fechar vogais abertas:
  // - "tatu" -> "tá tu" (primeiro "a" aberto /ta/ com tónica em "tu")
  // - "pote" -> "póte" (primeira sílaba aberta /pɔ/, nunca fechada /po/)
  return text
    .replace(/\btatu\b/gi, 'tá tu')
    .replace(/\bpote\b/gi, 'póte');
}

function speakBrowserSequence(
  segments: string[],
  slow: boolean,
  token: number,
  onEnd?: () => void,
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const voice = selectPtPtVoice();

  const speakStep = (index: number) => {
    if (!soundEnabled || token !== playbackToken) return;
    if (index >= segments.length) {
      onEnd?.();
      return;
    }

    const spokenText = applyPtBrowserPronunciation(segments[index]);
    const utterance = new SpeechSynthesisUtterance(spokenText);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'pt-PT';
    }
    const isLast = index === segments.length - 1;
    utterance.rate = slow ? (isLast ? 0.72 : 0.6) : isLast ? 0.92 : 0.78;
    utterance.pitch = 1.05;

    utterance.onend = () => {
      if (token !== playbackToken) return;
      if (index + 1 < segments.length) {
        setTimeout(() => speakStep(index + 1), slow ? 220 : 120);
      } else {
        onEnd?.();
      }
    };
    utterance.onerror = () => {
      onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  speakStep(0);
}

async function fetchPtTtsDataUri(
  text: string,
  kind: TtsKind,
  slow: boolean,
): Promise<string | null> {
  if (ttsEndpointUnavailable) return null;
  const clean = text.trim();
  if (!clean) return null;
  const cacheKey = `${kind}|${slow ? '1' : '0'}|${clean}`;

  const cached = clientAudioCache.get(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, kind, slow }),
      });
      if (
        response.status === 403 ||
        response.status === 404 ||
        response.status === 405 ||
        response.status === 429 ||
        response.status === 503
      ) {
        ttsEndpointUnavailable = true;
        return null;
      }
      if (!response.ok) return null;
      const data = (await response.json()) as {
        audioBase64?: string | null;
        mimeType?: string;
        fallback?: string;
      };
      if (data.fallback === 'browser' || !data.audioBase64) {
        ttsEndpointUnavailable = true;
        return null;
      }
      const uri = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      clientAudioCache.set(cacheKey, uri);
      return uri;
    } catch {
      return null;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, promise);
  return promise;
}

async function playPtAudio(
  text: string,
  kind: TtsKind,
  slow: boolean,
  fallbackSegments?: string[],
  onEnd?: () => void,
): Promise<void> {
  if (!soundEnabled) {
    onEnd?.();
    return;
  }

  stopAllSpeech();
  const myToken = playbackToken;

  const dataUri = await fetchPtTtsDataUri(text, kind, slow);
  if (!soundEnabled || myToken !== playbackToken) {
    return;
  }

  if (dataUri && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(dataUri);
      activeAudioEl = audio;
      audio.onended = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
        onEnd?.();
      };
      audio.onerror = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
        speakBrowserSequence(fallbackSegments || [text], slow, myToken, onEnd);
      };
      await audio.play();
      return;
    } catch {
      // Fallback caso o autoplay seja restringido
    }
  }

  speakBrowserSequence(fallbackSegments || [text], slow, myToken, onEnd);
}

export function speakPt(
  text: string,
  options?: { slow?: boolean; kind?: TtsKind; onEnd?: () => void },
): void {
  void playPtAudio(text, options?.kind ?? 'word', Boolean(options?.slow), [text], options?.onEnd);
}

export function speakSyllablePt(
  syllable: string,
  slow = false,
  variant: 'open' | 'closed' = 'open',
  exactSpeechOverride?: string,
): void {
  const clean = syllable.toLowerCase().trim();
  const phonics = PT_SYLLABLE_PHONICS[clean];
  const spoken = exactSpeechOverride
    ? exactSpeechOverride.trim()
    : variant === 'closed' && phonics?.closedText
      ? phonics.closedText
      : (phonics?.openText ?? PT_SYLLABLE_SPEECH_MAP[clean] ?? clean);
  void playPtAudio(spoken, 'syllable', slow, [spoken]);
}

export function speakWordBySyllablesPt(
  syllables: string[],
  fullWord: string,
  slow = false,
  syllableSpeech?: string[],
): void {
  const mappedSyllables = syllables.map((s, idx) => {
    if (syllableSpeech && syllableSpeech[idx]) {
      return syllableSpeech[idx].trim();
    }
    const clean = s.toLowerCase().trim();
    return PT_SYLLABLE_SPEECH_MAP[clean] ?? clean;
  });

  const phrase =
    mappedSyllables.length > 1
      ? `${mappedSyllables.join('... ')}... ${fullWord}!`
      : `${fullWord}!`;

  const fallbackSegments =
    mappedSyllables.length > 1 ? [...mappedSyllables, fullWord] : [fullWord];

  void playPtAudio(phrase, 'word', slow, fallbackSegments);
}
