import { PT_SYLLABLE_PHONICS, PT_SYLLABLE_SPEECH_MAP } from '../data/ptPtCurriculum';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let activeAudioEl: HTMLAudioElement | null = null;
let playbackToken = 0;

type TtsKind = 'syllable' | 'phoneme' | 'word';

const clientAudioCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string | null>>();
let ttsEndpointUnavailable = false;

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

  const exactPtPt = voices.find(
    (v) => v.lang.toLowerCase() === 'pt-pt' || v.lang.toLowerCase() === 'pt_pt',
  );
  if (exactPtPt) return exactPtPt;

  const namedPortugal = voices.find(
    (v) => v.name.toLowerCase().includes('portugal') && v.lang.toLowerCase().startsWith('pt'),
  );
  if (namedPortugal) return namedPortugal;

  const anyPt = voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
  return anyPt || null;
}

function speakBrowserFallback(text: string, slow: boolean, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = selectPtPtVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = 'pt-PT';
  }
  utterance.rate = slow ? 0.65 : 0.88;
  utterance.pitch = 1.04;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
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
      if (response.status === 404 || response.status === 405) {
        ttsEndpointUnavailable = true;
        return null;
      }
      if (!response.ok) return null;
      const data = (await response.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) return null;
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
        speakBrowserFallback(text, slow, onEnd);
      };
      await audio.play();
      return;
    } catch {
      // Fallback caso o autoplay seja restringido
    }
  }

  speakBrowserFallback(text, slow, onEnd);
}

export function prefetchPtSyllables(syllables: string[], slow = false): void {
  if (!soundEnabled) return;
  syllables.forEach((syl) => {
    const clean = syl.toLowerCase().trim();
    const phonics = PT_SYLLABLE_PHONICS[clean];
    const spoken = phonics?.openText ?? PT_SYLLABLE_SPEECH_MAP[clean] ?? clean;
    void fetchPtTtsDataUri(spoken, 'syllable', slow);
  });
}

export function speakPt(
  text: string,
  options?: { slow?: boolean; kind?: TtsKind; onEnd?: () => void },
): void {
  void playPtAudio(text, options?.kind ?? 'word', Boolean(options?.slow), options?.onEnd);
}

export function speakSyllablePt(
  syllable: string,
  slow = false,
  variant: 'open' | 'closed' = 'open',
): void {
  const clean = syllable.toLowerCase().trim();
  const phonics = PT_SYLLABLE_PHONICS[clean];
  const spoken =
    variant === 'closed' && phonics?.closedText
      ? phonics.closedText
      : (phonics?.openText ?? PT_SYLLABLE_SPEECH_MAP[clean] ?? clean);
  void playPtAudio(spoken, 'syllable', slow);
}

export function speakWordBySyllablesPt(
  syllables: string[],
  fullWord: string,
  slow = false,
): void {
  const mappedSyllables = syllables.map((s) => {
    const clean = s.toLowerCase().trim();
    return PT_SYLLABLE_SPEECH_MAP[clean] ?? clean;
  });

  // Formata em Português de Portugal como frase cadenciada: "pá... to... pato!"
  const phrase =
    mappedSyllables.length > 1
      ? `${mappedSyllables.join('... ')}... ${fullWord}!`
      : `${fullWord}!`;

  void playPtAudio(phrase, 'word', slow);
}
