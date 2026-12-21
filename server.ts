import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MODEL_NAME = 'gemini-helium';

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_TEXT_LENGTH = 6000;
const MAX_IMAGE_BASE64_LENGTH = 11_000_000; // ~8MB binary

interface UserPersonalization {
  writingStyle?: string;
  defaultLanguage?: string;
  preferredTones?: string[];
  memoryItems?: string[];
  personalizationEnabled?: boolean;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

// Simple per-IP sliding window rate limiter (60 requests / minute)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 60;

function rateLimit(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const prev = (rateBuckets.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many requests. Please wait a moment and try again.',
    });
    return;
  }
  prev.push(now);
  rateBuckets.set(key, prev);
  next();
}

function cleanString(value: unknown, maxLen = MAX_TEXT_LENGTH): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildPersonalizationBlock(prefs?: UserPersonalization): string {
  if (!prefs || prefs.personalizationEnabled === false) {
    return 'No personalization preferences applied.';
  }
  const lines: string[] = [];
  const style = cleanString(prefs.writingStyle, 120);
  if (style) lines.push(`Preferred writing style: ${style}`);
  const lang = cleanString(prefs.defaultLanguage, 60);
  if (lang) lines.push(`User default language: ${lang}`);
  if (Array.isArray(prefs.preferredTones) && prefs.preferredTones.length > 0) {
    const safeTones = prefs.preferredTones
      .map((t) => cleanString(t, 40))
      .filter(Boolean)
      .slice(0, 6);
    if (safeTones.length > 0) {
      lines.push(`Frequently preferred tones: ${safeTones.join(', ')}`);
    }
  }
  if (Array.isArray(prefs.memoryItems) && prefs.memoryItems.length > 0) {
    const safeMemories = prefs.memoryItems
      .map((m) => cleanString(m, 240))
      .filter(Boolean)
      .slice(0, 12);
    if (safeMemories.length > 0) {
      lines.push('User-approved writing guidance:');
      for (const m of safeMemories) {
        lines.push(`- ${m}`);
      }
    }
  }
  return lines.length > 0 ? lines.join('\n') : 'No personalization preferences applied.';
}

const BASE_SYSTEM_RULES = [
  'You are AI Message Maker, an expert human-centered communication assistant.',
  'Write natural, authentic, ready-to-send messages without robotic filler or clichés.',
  'CRITICAL: Never invent personal facts, dates, amounts, names, or promises that the user did not provide. Use clean bracketed placeholders like [Date] or [Name] only when strictly required.',
  'Preserve the user\'s original intent and emotional nuance.',
  'Output strictly valid JSON matching the requested schema.',
].join('\n');

function extractErrorMessage(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; code?: number };
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : '';
  const status = typeof anyErr?.status === 'number' ? anyErr.status : 500;

  if (
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('API key not valid') ||
    !process.env.GEMINI_API_KEY
  ) {
    return {
      status: 400,
      message: 'The AI service key is missing or invalid. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI usage limit reached temporarily. Please wait a moment or check your billing quota in Settings > Secrets.',
    };
  }
  if (status === 400) {
    return {
      status: 400,
      message: 'Could not process that request. Please review your input and try again.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI service right now. Please try again in a moment.',
  };
}

async function runStructuredJson<T>(
  input: string | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }>,
  systemInstruction: string,
  schema: Record<string, unknown>,
  maxRetries = 1
): Promise<T> {
  if (!process.env.GEMINI_API_KEY) {
    const missingErr = new Error('GEMINI_API_KEY missing') as Error & { status?: number };
    missingErr.status = 403;
    throw missingErr;
  }

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input,
        system_instruction: `${BASE_SYSTEM_RULES}\n\n${systemInstruction}`,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        throw new Error('Empty response from AI model');
      }
      return JSON.parse(text) as T;
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

// Health check
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// 1. Smart Reply (text + optional screenshot multimodal understanding)
app.post('/api/v1/messages/smart-reply', rateLimit, async (req: Request, res: Response) => {
  try {
    const incomingMessage = cleanString(req.body?.incomingMessage);
    const context = cleanString(req.body?.context, 2000);
    const relationship = cleanString(req.body?.relationship, 80) || 'Professional contacts';
    const tone = cleanString(req.body?.tone, 60) || 'Friendly';
    const language = cleanString(req.body?.language, 60) || 'English';
    const screenshotConsent = Boolean(req.body?.screenshotConsent);
    const screenshotBase64 = cleanString(req.body?.screenshotBase64, MAX_IMAGE_BASE64_LENGTH);
    const screenshotMime = cleanString(req.body?.screenshotMime, 40);
    const preferences = req.body?.preferences as UserPersonalization | undefined;

    const hasScreenshot = Boolean(screenshotBase64 && screenshotMime);
    if (hasScreenshot && !screenshotConsent) {
      res.status(400).json({ error: 'Please grant permission before analyzing a conversation screenshot.' });
      return;
    }
    if (hasScreenshot && !ALLOWED_IMAGE_MIME.has(screenshotMime)) {
      res.status(400).json({ error: 'Unsupported image format. Please upload a PNG, JPEG, or WebP screenshot.' });
      return;
    }
    if (!incomingMessage && !hasScreenshot) {
      res.status(400).json({ error: 'Paste an incoming message or upload a conversation screenshot to generate replies.' });
      return;
    }

    const promptText = [
      `Relationship / context category: ${relationship}`,
      `Desired primary tone: ${tone}`,
      `Output language: ${language}`,
      incomingMessage ? `Incoming message:\n"""${incomingMessage}"""` : 'Incoming message: Read from the attached conversation screenshot.',
      context ? `Additional conversation context:\n"""${context}"""` : 'Additional conversation context: None provided.',
      '',
      'Task:',
      '1. If an image is attached, accurately extract the latest incoming message text and briefly summarize the conversation context without inventing details.',
      '2. Generate 4 distinct, ready-to-send reply options tailored to this exact relationship and situation:',
      '   - One aligned closely with the desired tone.',
      '   - One slightly warmer or more empathetic.',
      '   - One concise and direct.',
      '   - One thoughtful alternative tone suited to the relationship.',
      '',
      `Personalization:\n${buildPersonalizationBlock(preferences)}`,
    ].join('\n');

    const input: string | Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }> = hasScreenshot
      ? [
          { type: 'image', mime_type: screenshotMime, data: screenshotBase64 },
          { type: 'text', text: promptText },
        ]
      : promptText;

    const data = await runStructuredJson(
      input,
      'You specialize in thoughtful, context-aware conversational replies.',
      {
        type: 'object',
        properties: {
          detectedMessage: {
            type: 'string',
            description: 'Extracted message text from the screenshot or concise echo of the incoming message.',
          },
          contextSummary: {
            type: 'string',
            description: 'One concise sentence summarizing the detected intent or conversation dynamic.',
          },
          replies: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string', description: 'Short descriptive label such as Warm and balanced' },
                tone: { type: 'string', description: 'Exact tone of this option' },
                text: { type: 'string', description: 'Ready-to-send reply message' },
                note: { type: 'string', description: 'Brief 1-sentence reason why this option fits' },
              },
              required: ['label', 'tone', 'text', 'note'],
            },
          },
        },
        required: ['detectedMessage', 'contextSummary', 'replies'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 2. AI Message Generator
app.post('/api/v1/messages/generate', rateLimit, async (req: Request, res: Response) => {
  try {
    const goal = cleanString(req.body?.goal);
    const category = cleanString(req.body?.category, 80) || 'General';
    const tone = cleanString(req.body?.tone, 60) || 'Professional';
    const length = cleanString(req.body?.length, 40) || 'Medium';
    const language = cleanString(req.body?.language, 60) || 'English';
    const context = cleanString(req.body?.context, 2000);
    const preferences = req.body?.preferences as UserPersonalization | undefined;

    if (!goal) {
      res.status(400).json({ error: 'Please describe the message you want to create.' });
      return;
    }

    const prompt = [
      `Goal / what the user wants to communicate:\n"""${goal}"""`,
      `Category: ${category}`,
      `Desired tone: ${tone}`,
      `Target length: ${length} (Short = 1-2 sentences, Medium = 3-5 sentences, Detailed = well-structured paragraph or short sections)`,
      `Output language: ${language}`,
      context ? `Additional context:\n"""${context}"""` : 'Additional context: None.',
      '',
      'Generate 3 distinct, natural, ready-to-send message variations matching the target length and language.',
      '',
      `Personalization:\n${buildPersonalizationBlock(preferences)}`,
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You write crisp, natural messages tailored to the user\'s exact situation and length.',
      {
        type: 'object',
        properties: {
          versions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string', description: 'Short label for this version' },
                tone: { type: 'string', description: 'Tone descriptor' },
                text: { type: 'string', description: 'Ready-to-send message' },
                note: { type: 'string', description: 'When to use this version' },
              },
              required: ['label', 'tone', 'text', 'note'],
            },
          },
        },
        required: ['versions'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 3. Tone Changer
app.post('/api/v1/messages/tone-change', rateLimit, async (req: Request, res: Response) => {
  try {
    const originalMessage = cleanString(req.body?.message);
    const targetTone = cleanString(req.body?.tone, 60) || 'Professional';
    const language = cleanString(req.body?.language, 60) || 'English';
    const preferences = req.body?.preferences as UserPersonalization | undefined;

    if (!originalMessage) {
      res.status(400).json({ error: 'Please enter the message you want to rewrite.' });
      return;
    }

    const prompt = [
      `Original message:\n"""${originalMessage}"""`,
      `Target tone: ${targetTone}`,
      `Output language: ${language}`,
      '',
      'Task: Rewrite the original message in the target tone while strictly preserving its core meaning, facts, and requests.',
      'Provide 3 variations ranging from subtle adjustment to expressive rewrite.',
      '',
      `Personalization:\n${buildPersonalizationBlock(preferences)}`,
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You are a master editor specializing in tonal shifts that preserve exact meaning.',
      {
        type: 'object',
        properties: {
          versions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string', description: 'Variation style such as Balanced, Subtle, or Strong' },
                tone: { type: 'string', description: 'Target tone label' },
                text: { type: 'string', description: 'Rewritten message' },
                note: { type: 'string', description: 'Brief explanation of how the tone shifted' },
              },
              required: ['label', 'tone', 'text', 'note'],
            },
          },
        },
        required: ['versions'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 4. Email Writer
app.post('/api/v1/messages/email', rateLimit, async (req: Request, res: Response) => {
  try {
    const category = cleanString(req.body?.category, 80) || 'General email';
    const recipient = cleanString(req.body?.recipient, 160);
    const keyPoints = cleanString(req.body?.keyPoints);
    const tone = cleanString(req.body?.tone, 60) || 'Professional';
    const language = cleanString(req.body?.language, 60) || 'English';
    const senderName = cleanString(req.body?.senderName, 100);
    const preferences = req.body?.preferences as UserPersonalization | undefined;

    if (!keyPoints) {
      res.status(400).json({ error: 'Please describe the purpose or key points of your email.' });
      return;
    }

    const prompt = [
      `Email category: ${category}`,
      `Recipient: ${recipient || '[Recipient]'}`,
      `Sender name: ${senderName || '[Your Name]'}`,
      `Desired tone: ${tone}`,
      `Output language: ${language}`,
      `Key points / instructions:\n"""${keyPoints}"""`,
      '',
      'Task: Compose a clean, polished email with a compelling subject line, structured body, and professional closing. Also include a concise shorter subject + body alternative.',
      '',
      `Personalization:\n${buildPersonalizationBlock(preferences)}`,
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You compose clear, persuasive, clutter-free emails suitable for real workplace and client correspondence.',
      {
        type: 'object',
        properties: {
          subject: { type: 'string', description: 'Primary clear subject line' },
          body: { type: 'string', description: 'Main email body including greeting and clean paragraphs (without closing sign-off)' },
          closing: { type: 'string', description: 'Professional closing and sign-off block' },
          alternativeSubject: { type: 'string', description: 'Shorter alternative subject line' },
          shortBody: { type: 'string', description: 'Concise shorter email version including greeting and closing' },
        },
        required: ['subject', 'body', 'closing', 'alternativeSubject', 'shortBody'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 5. Grammar Fix
app.post('/api/v1/messages/grammar-fix', rateLimit, async (req: Request, res: Response) => {
  try {
    const text = cleanString(req.body?.text);
    const clarityMode = cleanString(req.body?.clarityMode, 60) || 'Balanced';
    const language = cleanString(req.body?.language, 60) || 'English';

    if (!text) {
      res.status(400).json({ error: 'Please paste the text you want to proofread and improve.' });
      return;
    }

    const prompt = [
      `Original text:\n"""${text}"""`,
      `Clarity preference: ${clarityMode} (Strict = minimal grammar/spelling edits only, Balanced = grammar + punctuation + light flow, Enhanced = restructure for maximum clarity while preserving exact meaning)`,
      `Language: ${language}`,
      '',
      'Task: Correct grammar, spelling, punctuation, and clarity without changing the user\'s intended meaning. List up to 8 specific edits explaining the change.',
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You are a careful copy editor who fixes errors faithfully without altering the writer\'s voice or meaning.',
      {
        type: 'object',
        properties: {
          correctedText: { type: 'string', description: 'The full corrected text' },
          summary: { type: 'string', description: 'One-sentence summary of the improvements made' },
          changes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                original: { type: 'string', description: 'Original phrase or snippet' },
                fixed: { type: 'string', description: 'Corrected phrase or snippet' },
                reason: { type: 'string', description: 'Short category and reason (e.g., Verb tense, Punctuation, Clarity)' },
              },
              required: ['original', 'fixed', 'reason'],
            },
          },
        },
        required: ['correctedText', 'summary', 'changes'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 6. Translation
app.post('/api/v1/messages/translate', rateLimit, async (req: Request, res: Response) => {
  try {
    const text = cleanString(req.body?.text);
    const sourceLanguage = cleanString(req.body?.sourceLanguage, 60) || 'Auto-detect';
    const targetLanguage = cleanString(req.body?.targetLanguage, 60) || 'Tamil';
    const tone = cleanString(req.body?.tone, 60) || 'Natural';

    if (!text) {
      res.status(400).json({ error: 'Please enter the text you want to translate.' });
      return;
    }

    const prompt = [
      `Source language: ${sourceLanguage}`,
      `Target language: ${targetLanguage}`,
      `Desired tone: ${tone}`,
      `Text to translate:\n"""${text}"""`,
      '',
      'Task: Translate accurately while preserving context, cultural appropriateness, tone, and intended meaning.',
      'If the target language uses a non-Latin script (Tamil, Hindi, Telugu, Kannada, Malayalam, Arabic), include a clean phonetic transliteration so users can pronounce it.',
      'Also offer one alternative phrasing (for example, slightly more formal or more conversational).',
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You are a native-level multilingual translator who preserves natural tone and cultural nuance.',
      {
        type: 'object',
        properties: {
          detectedSource: { type: 'string', description: 'Detected or confirmed source language' },
          translatedText: { type: 'string', description: 'Primary natural translation' },
          transliteration: { type: 'string', description: 'Phonetic Latin transliteration for non-Latin scripts, or empty string if Latin script' },
          alternativeTranslation: { type: 'string', description: 'A second natural phrasing option' },
          toneNote: { type: 'string', description: 'Brief note on politeness register or cultural nuance preserved' },
        },
        required: ['detectedSource', 'translatedText', 'transliteration', 'alternativeTranslation', 'toneNote'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 7. Social Media Messages
app.post('/api/v1/messages/social', rateLimit, async (req: Request, res: Response) => {
  try {
    const platform = cleanString(req.body?.platform, 80) || 'WhatsApp messages';
    const topic = cleanString(req.body?.topic);
    const tone = cleanString(req.body?.tone, 60) || 'Friendly';
    const language = cleanString(req.body?.language, 60) || 'English';
    const preferences = req.body?.preferences as UserPersonalization | undefined;

    if (!topic) {
      res.status(400).json({ error: 'Please share what you want to post or send.' });
      return;
    }

    const prompt = [
      `Platform / message format: ${platform}`,
      `Occasion / topic:\n"""${topic}"""`,
      `Desired tone: ${tone}`,
      `Output language: ${language}`,
      '',
      'Task: Create 3 tailored, authentic options formatted specifically for this platform (appropriate length, rhythm, and tasteful emoji usage only where natural). For captions/posts include subtle relevant hashtags only if fitting.',
      '',
      `Personalization:\n${buildPersonalizationBlock(preferences)}`,
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You craft engaging, warm, non-cringe social media messages, wishes, and captions tailored to each platform.',
      {
        type: 'object',
        properties: {
          versions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string', description: 'Short label for this option' },
                tone: { type: 'string', description: 'Tone description' },
                text: { type: 'string', description: 'Ready-to-post or send message' },
                note: { type: 'string', description: 'Brief platform fit note' },
              },
              required: ['label', 'tone', 'text', 'note'],
            },
          },
        },
        required: ['versions'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 8. Professional Communication
app.post('/api/v1/messages/professional', rateLimit, async (req: Request, res: Response) => {
  try {
    const scenario = cleanString(req.body?.scenario, 120) || 'Team update';
    const details = cleanString(req.body?.details);
    const audience = cleanString(req.body?.audience, 120) || 'Manager / Stakeholder';
    const tone = cleanString(req.body?.tone, 60) || 'Confident';
    const language = cleanString(req.body?.language, 60) || 'English';
    const preferences = req.body?.preferences as UserPersonalization | undefined;

    if (!details) {
      res.status(400).json({ error: 'Please enter the situation or key points you want to communicate.' });
      return;
    }

    const prompt = [
      `Workplace scenario: ${scenario}`,
      `Audience: ${audience}`,
      `Desired tone: ${tone}`,
      `Output language: ${language}`,
      `Situation & key points:\n"""${details}"""`,
      '',
      'Task: Write 3 clear, diplomatic, high-impact workplace communication options (e.g., Executive Brief, Collaborative, Assertive & Clear).',
      '',
      `Personalization:\n${buildPersonalizationBlock(preferences)}`,
    ].join('\n');

    const data = await runStructuredJson(
      prompt,
      'You advise executives and professionals on clear, diplomatic, high-trust workplace writing.',
      {
        type: 'object',
        properties: {
          versions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string', description: 'Communication style label' },
                tone: { type: 'string', description: 'Tone label' },
                text: { type: 'string', description: 'Ready-to-send professional communication' },
                note: { type: 'string', description: 'Strategic note on why this phrasing works' },
              },
              required: ['label', 'tone', 'text', 'note'],
            },
          },
        },
        required: ['versions'],
      }
    );

    res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// JSON error guard for oversized payloads
app.use((err: Error & { type?: string }, _req: Request, res: Response, next: NextFunction) => {
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Uploaded content is too large. Please keep screenshots under 8 MB.' });
    return;
  }
  next(err);
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mozhiva server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
