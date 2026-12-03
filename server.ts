import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildSystemInstruction,
  detectSeriousDistress,
  isValidCompanionMode,
} from './src/lib/companionConfig.ts';
import type {
  EducationLevel,
  LanguageHint,
  OnboardingReasonId,
  SessionUserContext,
} from './src/lib/types.ts';

const VALID_EDUCATIONS = new Set<EducationLevel>(['ug', 'pg', 'post_pg']);
const VALID_REASONS = new Set<OnboardingReasonId>([
  'academic_stress',
  'anxiety_worry',
  'family_issues',
  'friendship_issues',
  'overthinking',
  'low_confidence',
  'feeling_low',
  'loneliness',
  'personal_challenges',
  'just_exploring',
  'something_else',
]);

function sanitizeSessionContext(raw: unknown): SessionUserContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const education =
    typeof obj.education === 'string' && VALID_EDUCATIONS.has(obj.education as EducationLevel)
      ? (obj.education as EducationLevel)
      : null;
  const preferredName =
    typeof obj.preferredName === 'string'
      ? obj.preferredName.replace(/\s+/g, ' ').trim().slice(0, 48)
      : '';
  const reasons = Array.isArray(obj.reasons)
    ? Array.from(
        new Set(
          obj.reasons.filter(
            (r): r is OnboardingReasonId =>
              typeof r === 'string' && VALID_REASONS.has(r as OnboardingReasonId)
          )
        )
      )
    : [];
  const customReason =
    reasons.includes('something_else') && typeof obj.customReason === 'string'
      ? obj.customReason.trim().slice(0, 160)
      : '';

  if (!education && !preferredName && reasons.length === 0) {
    return null;
  }

  return { education, preferredName, reasons, customReason };
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PRIMARY_MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_MODEL_NAME = 'gemini-3.1-flash-lite';

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

let cachedApiKey: string | null = null;
let cachedAiClient: GoogleGenAI | null = null;

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 25000,
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAiClient;
}

function isValidLanguageHint(value: unknown): value is LanguageHint {
  return value === 'auto' || value === 'en' || value === 'hi' || value === 'te';
}

function extractReplyText(response: {
  text?: string;
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string; thought?: boolean }>;
    };
  }>;
}): string | null {
  try {
    const direct = response.text?.trim();
    if (direct) return direct;
  } catch {
    // Fallback to scanning parts if response.text getter fails
  }

  const parts = response.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;

  const fallbackText = parts
    .filter((part) => !part?.thought && typeof part?.text === 'string')
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  return fallbackText || null;
}

function isTransientGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  const status = (err as { status?: number })?.status;

  // Never retry hard client configuration / auth errors
  if (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED')
  ) {
    return false;
  }

  return (
    status === 404 ||
    status === 408 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    name === 'AbortError' ||
    name === 'TimeoutError' ||
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('404') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('INTERNAL') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('EAI_AGAIN') ||
    msg.includes('UND_ERR_') ||
    msg.includes('AbortError') ||
    msg.includes('socket hang up') ||
    msg.includes('fetch failed') ||
    msg.toLowerCase().includes('timeout')
  );
}

async function generateReplyWithFallback(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string
): Promise<string> {
  // Plan: try primary model first, fall back to flash-lite if primary is overloaded/busy/slow,
  // then try primary one more time only if needed. Never hammer one busy endpoint repeatedly.
  const attemptPlan: Array<{
    model: string;
    thinkingConfig?: { thinkingLevel: ThinkingLevel };
  }> = [
    { model: PRIMARY_MODEL_NAME, thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    { model: FALLBACK_MODEL_NAME },
    { model: FALLBACK_MODEL_NAME },
  ];

  let lastError: unknown;
  for (let i = 0; i < attemptPlan.length; i += 1) {
    const plan = attemptPlan[i];
    const attemptStart = Date.now();
    try {
      const response = await ai.models.generateContent({
        model: plan.model,
        contents,
        config: {
          systemInstruction,
          ...(plan.thinkingConfig ? { thinkingConfig: plan.thinkingConfig } : {}),
        },
      });
      const replyText = extractReplyText(response);
      if (replyText) {
        return replyText;
      }
      lastError = new Error('EMPTY_MODEL_RESPONSE');
      console.warn(
        `[HeartSync /api/companion/chat] ${plan.model} attempt ${i + 1}/${attemptPlan.length} returned empty text in ${Date.now() - attemptStart}ms`
      );
      if (i === attemptPlan.length - 1) {
        throw lastError;
      }
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const errStatus = (err as { status?: number })?.status;
      console.warn(
        `[HeartSync /api/companion/chat] ${plan.model} attempt ${i + 1}/${attemptPlan.length} failed in ${Date.now() - attemptStart}ms (status=${errStatus ?? 'unknown'}): ${errMsg.slice(0, 240)}`
      );
      if (!isTransientGeminiError(err) || i === attemptPlan.length - 1) {
        throw err;
      }
    }
    const backoffMs = i === 0 ? 350 : 800;
    await new Promise((resolve) => setTimeout(resolve, backoffMs));
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/companion/chat', async (req: Request, res: Response) => {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(503).json({
        errorCode: 'API_KEY_NOT_CONFIGURED',
        message:
          'GEMINI_API_KEY is not configured yet. Add GEMINI_API_KEY in your AI Studio Secrets panel (or .env file locally) and restart to chat with HeartSync AI.',
      });
      return;
    }

    const { mode, messages, languageHint, sessionContext } = req.body ?? {};
    const sanitizedContext = sanitizeSessionContext(sessionContext);

    if (!isValidCompanionMode(mode)) {
      res.status(400).json({
        errorCode: 'INVALID_MODE',
        message: 'Please select a valid companion mode (normal, friend, sibling, or mentor).',
      });
      return;
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({
        errorCode: 'EMPTY_MESSAGES',
        message: 'Please enter a message before sending.',
      });
      return;
    }

    const sanitizedHistory: IncomingMessage[] = messages
      .slice(-20)
      .filter(
        (m): m is IncomingMessage =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 4000),
      }));

    if (sanitizedHistory.length === 0 || sanitizedHistory[sanitizedHistory.length - 1].role !== 'user') {
      res.status(400).json({
        errorCode: 'INVALID_HISTORY',
        message: 'Your latest message could not be read. Please try typing it again.',
      });
      return;
    }

    const latestUserText = sanitizedHistory[sanitizedHistory.length - 1].text;
    const distressDetected = detectSeriousDistress(latestUserText);
    const resolvedLanguage: LanguageHint = isValidLanguageHint(languageHint) ? languageHint : 'auto';

    try {
      const ai = getGeminiClient(apiKey);
      const systemInstruction = buildSystemInstruction(
        mode,
        resolvedLanguage,
        sanitizedContext,
        sanitizedHistory
      );
      const contents = sanitizedHistory.map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

      const replyText = await generateReplyWithFallback(ai, contents, systemInstruction);

      res.json({
        reply: replyText,
        mode,
        distressSupport: distressDetected,
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Unexpected error calling Gemini API';
      if (rawMessage === 'EMPTY_MODEL_RESPONSE') {
        res.status(502).json({
          errorCode: 'EMPTY_RESPONSE',
          message: 'HeartSync AI received an empty response. Please tap Retry to send your thought again.',
        });
        return;
      }
      console.error('[HeartSync /api/companion/chat error]:', rawMessage);
      let status = 500;
      let errorCode = 'GEMINI_ERROR';
      let userMessage = 'Unable to reach the AI companion right now. Please try again in a moment.';

      if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('400')) {
        status = 400;
        errorCode = 'API_KEY_INVALID';
        userMessage =
          'The configured GEMINI_API_KEY appears invalid. Please check your key in the Settings > Secrets panel.';
      } else if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
        status = 403;
        errorCode = 'PERMISSION_DENIED';
        userMessage =
          'Access to the Gemini API was denied. Please check your GEMINI_API_KEY permissions in the Settings > Secrets panel.';
      } else if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
        status = 429;
        errorCode = 'RATE_LIMITED';
        userMessage =
          'The Gemini API quota is temporarily busy. Please wait a few seconds and try sending your message again.';
      } else if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
        status = 502;
        errorCode = 'MODEL_NOT_FOUND';
        userMessage = 'The configured Gemini model could not be found. Please check server configuration.';
      } else if (
        rawMessage.includes('503') ||
        rawMessage.includes('UNAVAILABLE') ||
        rawMessage.includes('DEADLINE_EXCEEDED') ||
        rawMessage.includes('AbortError') ||
        rawMessage.toLowerCase().includes('timeout')
      ) {
        status = 503;
        errorCode = 'AI_SERVICE_BUSY';
        userMessage =
          'The AI companion is temporarily busy or taking longer than usual. Please tap Retry in a moment.';
      }

      res.status(status).json({
        errorCode,
        message: userMessage,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HeartSync AI server listening on http://localhost:${PORT}`);
  });
}

void startServer();
