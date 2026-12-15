import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '16kb' }));

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const MAX_CACHE_ENTRIES = 350;
const ttsCache = new Map<string, string>();
let rateLimitedUntil = 0;

function setCache(key: string, base64Audio: string): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, base64Audio);
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number } | undefined)?.status;
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('Rate limit') ||
    msg.includes('too_many_requests') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

function buildStylePrompt(kind: string, slow: boolean): string {
  const speedPart = slow
    ? 'Fala devagar e de forma bem pausada, articulando cada som com muita clareza.'
    : 'Fala com ritmo natural, claro e pausado para alunos do 1.º ano.';

  if (kind === 'syllable') {
    return (
      'Professora portuguesa do 1.º ano de Lisboa, Portugal (Português Europeu, pt-PT). ' +
      'Pronuncia apenas a sílaba isolada com dicção fónica perfeita de Portugal: ' +
      'consoantes T e D dentais puros (nunca pronuncies tchi nem dji como no Brasil), ' +
      'vogal clara e bem aberta conforme acentuada, sem acrescentar palavras extra. ' +
      speedPart
    );
  }

  if (kind === 'phoneme') {
    return (
      'Professora portuguesa do 1.º ano de Lisboa, Portugal (Português Europeu, pt-PT). ' +
      'Pronuncia o nome e o som da letra de forma doce, nítida e infantil. ' +
      speedPart
    );
  }

  return (
    'Professora portuguesa do 1.º ano de Lisboa, Portugal (Português Europeu, pt-PT). ' +
    'Voz calorosa, alegre e clara para crianças, com sotaque autêntico de Portugal (nunca brasileiro). ' +
    speedPart
  );
}

app.post('/api/tts', async (req, res) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const slow = Boolean(req.body?.slow);
    const kind =
      req.body?.kind === 'syllable' || req.body?.kind === 'phoneme' || req.body?.kind === 'word'
        ? req.body.kind
        : 'word';

    if (!rawText || rawText.length > 220) {
      res.status(400).json({ error: 'Texto inválido para síntese de voz.' });
      return;
    }

    const cacheKey = `${kind}|${slow ? '1' : '0'}|${rawText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Serviço de voz não configurado.' });
      return;
    }

    if (Date.now() < rateLimitedUntil) {
      res.status(429).json({ error: 'Limite diário de síntese atingido. A usar voz do navegador.' });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: rawText,
          annotations: [
            {
              type: 'speech_metadata',
              style: buildStylePrompt(kind, slow),
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'pt-PT',
            voice: 'Kore',
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      res.status(502).json({ error: 'Não foi possível gerar o áudio.' });
      return;
    }

    setCache(cacheKey, audioData);
    res.json({ audioBase64: audioData, mimeType: 'audio/wav', cached: false });
  } catch (err) {
    if (isRateLimitError(err)) {
      rateLimitedUntil = Date.now() + 30 * 60 * 1000;
      res.status(429).json({ error: 'Limite diário atingido. A usar voz do navegador.' });
      return;
    }
    res.status(502).json({ error: 'Erro ao sintetizar voz em Português de Portugal.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sílaba Viva server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
