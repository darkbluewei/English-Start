import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ALLOWED_GOALS = new Set(['旅行', '日常交流', '职场', '考试', '兴趣']);
const ALLOWED_THEMES = new Set([
  '坚持成长与开口自信',
  '勇敢开口不怕犯错',
  '每日微习惯与自律',
  '职场沟通与自我突破',
  '好奇心与终身学习',
]);

interface SpeechCatalogMeta {
  speaker: string;
  titleEn: string;
  yearAndPlace: string;
  contextHint: string;
}

const ALLOWED_SPEECH_CATALOG: Record<string, SpeechCatalogMeta> = {
  speech_jobs_stanford: {
    speaker: 'Steve Jobs',
    titleEn: '2005 Stanford University Commencement Address ("You\'ve got to find what you love")',
    yearAndPlace: 'June 12, 2005, Stanford University',
    contextHint:
      'Include the complete address from the opening greeting ("I am honored to be with you today at your commencement...") through all three stories (connecting the dots, love and loss, death) to the closing ("Stay Hungry. Stay Foolish. Thank you all very much.").',
  },
  speech_mlk_dream: {
    speaker: 'Martin Luther King Jr.',
    titleEn: 'I Have a Dream',
    yearAndPlace: 'August 28, 1963, Lincoln Memorial, Washington, D.C.',
    contextHint:
      'Include the complete historical speech from "I am happy to join with you today in what will go down in history..." through the end ("Free at last! Free at last! Thank God Almighty, we are free at last!").',
  },
  speech_emma_heforshe: {
    speaker: 'Emma Watson',
    titleEn: 'Gender equality is your issue too (HeForShe UN Address)',
    yearAndPlace: 'September 20, 2014, United Nations Headquarters, New York',
    contextHint:
      'Include the complete HeForShe launch speech from the opening ("Today we are launching a campaign called \'HeForShe\'...") through the closing ("If not me, who? If not now, when? Thank you.").',
  },
  speech_obama_yeswecan: {
    speaker: 'Barack Obama',
    titleEn: '2008 New Hampshire Primary Night Remarks ("Yes We Can")',
    yearAndPlace: 'January 8, 2008, Nashua, New Hampshire',
    contextHint:
      'Include the complete New Hampshire primary night speech from the opening remarks congratulating Hillary Clinton through the closing "Yes we can" refrain.',
  },
  speech_malala_un: {
    speaker: 'Malala Yousafzai',
    titleEn: 'Speech to the United Nations Youth Assembly',
    yearAndPlace: 'July 12, 2013, United Nations Headquarters, New York',
    contextHint:
      'Include the complete UN Youth Assembly speech from the opening greetings ("In the name of God, the most merciful, the most beneficent...") through the closing ("One child, one teacher, one book, one pen can change the world. Education is the only solution. Education First. Thank you.").',
  },
  speech_lincoln_gettysburg: {
    speaker: 'Abraham Lincoln',
    titleEn: 'The Gettysburg Address',
    yearAndPlace: 'November 19, 1863, Gettysburg, Pennsylvania',
    contextHint:
      'Include the complete Gettysburg Address from "Four score and seven years ago..." to "...shall not perish from the earth."',
  },
  speech_chief_joseph_1877: {
    speaker: 'Chief Joseph (Hin-mah-too-yah-lat-kekt)',
    titleEn: 'I Will Fight No More Forever',
    yearAndPlace: 'October 5, 1877, Bear Paw Mountains, Montana',
    contextHint:
      'Include the complete surrender speech from "Tell General Howard I know his heart..." to "From where the sun now stands I will fight no more forever."',
  },
  speech_sojourner_truth_1851: {
    speaker: 'Sojourner Truth',
    titleEn: '1851 Akron Women\'s Rights Convention Speech ("Ain\'t I a Woman?")',
    yearAndPlace: 'May 29, 1851, Akron, Ohio',
    contextHint:
      'Include the complete speech as recorded at the 1851 Women\'s Rights Convention in Akron.',
  },
  speech_elizabeth_tilbury_1588: {
    speaker: 'Queen Elizabeth I',
    titleEn: 'Speech to the Troops at Tilbury',
    yearAndPlace: 'August 1588, Tilbury, Essex, England',
    contextHint:
      'Include the complete address from "My loving people..." to "...we shall shortly have a famous victory over those enemies of my God, of my kingdom, and of my people."',
  },
  speech_washington_resignation_1783: {
    speaker: 'George Washington',
    titleEn: 'Resignation Address to Congress',
    yearAndPlace: 'December 23, 1783, Annapolis, Maryland',
    contextHint:
      'Include the complete resignation address from "Mr. President: The great events on which my resignation depended..." to "...I here offer my Commission, and take my leave of all the employments of public life."',
  },
};

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const rateBucket = new Map<string, number[]>();
const SPEECH_RATE_MAX_REQUESTS = 20;
const speechRateBucket = new Map<string, number[]>();

function checkBucketRateLimit(
  bucket: Map<string, number[]>,
  maxRequests: number,
  clientKey: string
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const history = (bucket.get(clientKey) || []).filter((ts) => ts > cutoff);
  if (history.length >= maxRequests) {
    const oldest = history[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    bucket.set(clientKey, history);
    return { allowed: false, retryAfterSec };
  }
  history.push(now);
  bucket.set(clientKey, history);
  // Periodically prune stale entries so memory stays bounded
  if (bucket.size > 500) {
    for (const [key, list] of bucket.entries()) {
      const fresh = list.filter((ts) => ts > cutoff);
      if (fresh.length === 0) bucket.delete(key);
      else bucket.set(key, fresh);
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  return checkBucketRateLimit(rateBucket, RATE_MAX_REQUESTS, clientKey);
}

function checkSpeechRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  return checkBucketRateLimit(speechRateBucket, SPEECH_RATE_MAX_REQUESTS, clientKey);
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function sanitizePlainInput(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t\x00-\x1f\x7f]/g, ' ').replace(/["`]/g, "'").trim().slice(0, maxLen);
}

function validateGeneratedFullSpeech(raw: unknown): raw is {
  titleEn: string;
  fullNoticeZh: string;
  paragraphs: { sectionLabel: string; en: string; zh: string }[];
} {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.titleEn !== 'string' ||
    !obj.titleEn.trim() ||
    typeof obj.fullNoticeZh !== 'string' ||
    !Array.isArray(obj.paragraphs) ||
    obj.paragraphs.length === 0
  ) {
    return false;
  }
  return obj.paragraphs.every((p) => {
    if (!p || typeof p !== 'object') return false;
    const item = p as Record<string, unknown>;
    return (
      typeof item.sectionLabel === 'string' &&
      typeof item.en === 'string' &&
      item.en.trim().length > 0 &&
      typeof item.zh === 'string' &&
      item.zh.trim().length > 0
    );
  });
}

function validateGeneratedQuote(raw: unknown): raw is {
  quoteEn: string;
  quoteZh: string;
  author: string;
  themeTag: string;
  breakdown: { phrase: string; ipaOrNote: string; meaningZh: string }[];
  grammarHighlight: { pattern: string; explanationZh: string };
  dailyChallengePrompt: string;
} {
  if (!raw || typeof raw !== 'object') return false;
  const q = raw as Record<string, unknown>;
  if (
    typeof q.quoteEn !== 'string' ||
    !q.quoteEn.trim() ||
    typeof q.quoteZh !== 'string' ||
    !q.quoteZh.trim() ||
    typeof q.author !== 'string' ||
    typeof q.themeTag !== 'string' ||
    typeof q.dailyChallengePrompt !== 'string' ||
    !Array.isArray(q.breakdown) ||
    !q.grammarHighlight ||
    typeof q.grammarHighlight !== 'object'
  ) {
    return false;
  }
  const gh = q.grammarHighlight as Record<string, unknown>;
  if (typeof gh.pattern !== 'string' || typeof gh.explanationZh !== 'string') return false;
  return q.breakdown.every(
    (b) =>
      b &&
      typeof b === 'object' &&
      typeof (b as Record<string, unknown>).phrase === 'string' &&
      typeof (b as Record<string, unknown>).ipaOrNote === 'string' &&
      typeof (b as Record<string, unknown>).meaningZh === 'string'
  );
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/daily-quote', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rl = checkRateLimit(clientIp);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: `请求过于频繁，请在 ${rl.retryAfterSec} 秒后再试，或先阅读已缓存/内置金句。`,
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY_MISSING',
        message: '尚未配置 GEMINI_API_KEY。请在 AI Studio 的 Settings > Secrets 面板中添加有效的 Gemini API Key。',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      date?: unknown;
      theme?: unknown;
      goal?: unknown;
      foundationLevel?: unknown;
      previousQuote?: unknown;
    };

    const rawDate = sanitizePlainInput(body.date, 16);
    const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : new Date().toISOString().slice(0, 10);

    const rawTheme = sanitizePlainInput(body.theme, 40);
    const theme = ALLOWED_THEMES.has(rawTheme)
      ? rawTheme
      : rawTheme || '坚持成长与开口自信';

    const rawGoal = sanitizePlainInput(body.goal, 20);
    const goal = ALLOWED_GOALS.has(rawGoal) ? rawGoal : '日常交流';

    const level =
      body.foundationLevel === 'intermediate'
        ? '中级进阶（CEFR B1 左右）'
        : body.foundationLevel === 'some_foundation'
        ? '初级有基础（CEFR A2）'
        : '零基础入门（CEFR A1-A2，句子简短清晰）';

    const prevClean = sanitizePlainInput(body.previousQuote, 160);
    const avoidPrevious = prevClean ? `请不要重复这句："${prevClean}"。` : '';

    const prompt = [
      `今天是 ${dateStr}。请为一位正在学习英语的中文母语者生成 1 条「每日励志英语金句」学习卡片。`,
      `主题方向：${theme}`,
      `学习者目标：${goal}`,
      `英语水平：${level}`,
      avoidPrevious,
      '要求：',
      '1. quoteEn：地道、有感染力、适合朗读记忆的英文励志金句（10–25 词为宜，不要过于晦涩）。',
      '2. quoteZh：准确且富有文采的中文翻译。',
      '3. author：如引用真实名言请写明真实作者英文名；如果是你原创的鼓励语，请诚实填写 "Daily English Inspiration (AI 原创)"，不要张冠李戴编造名人名字。',
      '4. breakdown：从该金句中挑选 2–4 个值得学习的关键词或短语，给出 phrase、ipaOrNote（音标或词性简注，不确定音标时标注词性用法即可）和 meaningZh。',
      '5. grammarHighlight：提炼金句中最实用的 1 个句型或语法点（pattern 与 explanationZh）。',
      '6. dailyChallengePrompt：给学习者一句 20 秒小挑战提示（中文引导 + 一句可直接模仿开口的英文开头）。',
    ]
      .filter(Boolean)
      .join('\n');

    const runGenerateWithRetry = async () => {
      const delays = [0, 700];
      let lastErr: unknown;
      for (let attempt = 0; attempt < delays.length; attempt++) {
        if (delays[attempt] > 0) {
          await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
        }
        try {
          return await withTimeout(
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: prompt,
              config: {
                systemInstruction:
                  'You are a warm, accurate bilingual English coach for Chinese learners. Output strictly valid JSON matching the schema. Never fabricate attributions for quotes.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    quoteEn: { type: Type.STRING, description: 'Motivational English quote.' },
                    quoteZh: { type: Type.STRING, description: 'Natural Chinese translation.' },
                    author: { type: Type.STRING, description: 'Verified author or "Daily English Inspiration (AI 原创)".' },
                    themeTag: { type: Type.STRING, description: 'Short Chinese theme label.' },
                    breakdown: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          phrase: { type: Type.STRING },
                          ipaOrNote: { type: Type.STRING },
                          meaningZh: { type: Type.STRING },
                        },
                        required: ['phrase', 'ipaOrNote', 'meaningZh'],
                      },
                    },
                    grammarHighlight: {
                      type: Type.OBJECT,
                      properties: {
                        pattern: { type: Type.STRING },
                        explanationZh: { type: Type.STRING },
                      },
                      required: ['pattern', 'explanationZh'],
                    },
                    dailyChallengePrompt: { type: Type.STRING },
                  },
                  required: [
                    'quoteEn',
                    'quoteZh',
                    'author',
                    'themeTag',
                    'breakdown',
                    'grammarHighlight',
                    'dailyChallengePrompt',
                  ],
                },
              },
            }),
            10000
          );
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
          if (!isTransient || attempt === delays.length - 1) {
            throw err;
          }
        }
      }
      throw lastErr;
    };

    try {
      const response = await runGenerateWithRetry();

      const rawText = (response?.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'AI 服务返回了空内容，请稍后重试。',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as unknown;
      if (!validateGeneratedQuote(parsed)) {
        res.status(502).json({
          error: 'INVALID_RESPONSE_SCHEMA',
          message: 'AI 返回的数据结构不完整，已拦截，请点击重试。',
        });
        return;
      }

      res.json({
        quote: {
          quoteEn: parsed.quoteEn.trim().slice(0, 400),
          quoteZh: parsed.quoteZh.trim().slice(0, 400),
          author: parsed.author.trim().slice(0, 120),
          themeTag: parsed.themeTag.trim().slice(0, 40),
          breakdown: parsed.breakdown.slice(0, 6),
          grammarHighlight: {
            pattern: parsed.grammarHighlight.pattern.trim().slice(0, 120),
            explanationZh: parsed.grammarHighlight.explanationZh.trim().slice(0, 300),
          },
          dailyChallengePrompt: parsed.dailyChallengePrompt.trim().slice(0, 260),
          date: dateStr,
          theme,
          generatedAt: Date.now(),
        },
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const isTimeout = errMsg.includes('REQUEST_TIMEOUT');
      const isAuthErr =
        errMsg.includes('PERMISSION_DENIED') ||
        errMsg.includes('API_KEY_INVALID') ||
        errMsg.includes('403') ||
        errMsg.includes('401');
      const isQuotaErr = errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429');
      const isUnavailable = errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('high demand');

      res.status(isTimeout ? 504 : isAuthErr ? 403 : isQuotaErr ? 429 : isUnavailable ? 503 : 500).json({
        error: isTimeout
          ? 'TIMEOUT'
          : isAuthErr
          ? 'AUTH_ERROR'
          : isQuotaErr
          ? 'QUOTA_ERROR'
          : isUnavailable
          ? 'SERVICE_BUSY'
          : 'GEMINI_ERROR',
        message: isTimeout
          ? 'AI 金句服务响应超时，已为您保留内置励志短句，请稍后再试。'
          : isAuthErr
          ? 'Gemini API Key 无效或权限不足，请在 Settings > Secrets 中检查您的 API Key。'
          : isQuotaErr
          ? '当前 API 配额已达上限，请稍后再试或检查账单配额设置。'
          : isUnavailable
          ? 'AI 模型当前请求高峰繁忙，请点击「重试生成」稍后再试。'
          : '生成每日金句时出现网络或服务异常，请稍后重试。',
      });
    }
  });

  app.post('/api/speech-full-text', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rl = checkSpeechRateLimit(clientIp);
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: `获取演讲全文请求过于频繁，请在 ${rl.retryAfterSec} 秒后再试。`,
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      speechId?: unknown;
    };
    const speechId = sanitizePlainInput(body.speechId, 64);
    const meta = ALLOWED_SPEECH_CATALOG[speechId];
    if (!meta) {
      res.status(400).json({
        error: 'INVALID_SPEECH_ID',
        message: '未识别的演讲编号，请选择页面中列出的演讲篇目。',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY_MISSING',
        message: '尚未配置 GEMINI_API_KEY。请在 AI Studio 的 Settings > Secrets 面板中添加有效的 Gemini API Key。',
      });
      return;
    }

    const prompt = [
      `请提供以下著名英文演讲的完整原文（Full Unabridged Text）与逐段中文对照译文：`,
      `演讲者：${meta.speaker}`,
      `演讲标题：${meta.titleEn}`,
      `时间地点：${meta.yearAndPlace}`,
      `完整性要求：${meta.contextHint}`,
      '严格要求：',
      '1. 必须输出完整演讲内容，从第一句到最后一句，不要节选、不要省略、不要用 "..." 或 "[...]" 替代中间段落，也不要只给摘要。',
      '2. 请按自然段落拆分为 paragraphs 数组。每段包含：',
      '   - sectionLabel：简短中文段落标签（例如「第 01 段 · 开场致辞」「第 02 段 · 第一个故事：连接人生的点滴」）；',
      '   - en：该段完整英文原文；',
      '   - zh：该段准确通顺的中文翻译。',
      '3. fullNoticeZh：用一句简短中文说明本次获取的是该演讲的完整文本及段落数。',
    ].join('\n');

    const runSpeechGenerateWithRetry = async () => {
      const delays = [0, 800];
      let lastErr: unknown;
      for (let attempt = 0; attempt < delays.length; attempt++) {
        if (delays[attempt] > 0) {
          await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
        }
        try {
          return await withTimeout(
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: prompt,
              config: {
                systemInstruction:
                  'You are a careful literary archivist and bilingual English educator. Return the complete, unabridged English text of the requested speech split cleanly into natural paragraphs with accurate Chinese translations. Never abbreviate, summarize, or omit sections.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    titleEn: { type: Type.STRING, description: 'Full English title of the speech.' },
                    fullNoticeZh: { type: Type.STRING, description: 'Brief Chinese note confirming full speech text.' },
                    paragraphs: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          sectionLabel: { type: Type.STRING },
                          en: { type: Type.STRING },
                          zh: { type: Type.STRING },
                        },
                        required: ['sectionLabel', 'en', 'zh'],
                      },
                    },
                  },
                  required: ['titleEn', 'fullNoticeZh', 'paragraphs'],
                },
              },
            }),
            45000
          );
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
          if (!isTransient || attempt === delays.length - 1) {
            throw err;
          }
        }
      }
      throw lastErr;
    };

    try {
      const response = await runSpeechGenerateWithRetry();
      const rawText = (response?.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'Gemini API 返回了空内容，请点击重试。',
        });
        return;
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleanedJson) as unknown;

      if (!validateGeneratedFullSpeech(parsed)) {
        res.status(502).json({
          error: 'INVALID_RESPONSE_SCHEMA',
          message: '返回的数据格式不符合全文段落要求，请点击重试。',
        });
        return;
      }

      res.json({
        speech: {
          speechId,
          titleEn: parsed.titleEn.trim().slice(0, 200),
          fullNoticeZh: parsed.fullNoticeZh.trim().slice(0, 240),
          paragraphs: parsed.paragraphs.slice(0, 80).map((p, idx) => ({
            id: `${speechId}_full_p${idx + 1}`,
            sectionLabel: p.sectionLabel.trim().slice(0, 80) || `第 ${idx + 1} 段`,
            en: p.en.trim(),
            zh: p.zh.trim(),
          })),
          generatedAt: Date.now(),
        },
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const isTimeout = errMsg.includes('REQUEST_TIMEOUT');
      const isAuthErr =
        errMsg.includes('PERMISSION_DENIED') ||
        errMsg.includes('API_KEY_INVALID') ||
        errMsg.includes('403') ||
        errMsg.includes('401');
      const isQuotaErr = errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429');
      const isUnavailable = errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('high demand');

      res.status(isTimeout ? 504 : isAuthErr ? 403 : isQuotaErr ? 429 : isUnavailable ? 503 : 500).json({
        error: isTimeout
          ? 'TIMEOUT'
          : isAuthErr
          ? 'AUTH_ERROR'
          : isQuotaErr
          ? 'QUOTA_ERROR'
          : isUnavailable
          ? 'SERVICE_BUSY'
          : 'GEMINI_ERROR',
        message: isTimeout
          ? '获取完整演讲超时（演讲篇幅较长），请点击「重试获取全文」。'
          : isAuthErr
          ? 'Gemini API Key 无效或权限不足，请在 Settings > Secrets 中检查您的 API Key。'
          : isQuotaErr
          ? '当前 Gemini API 配额已达上限，请稍后再试或检查账单配额设置。'
          : isUnavailable
          ? 'AI 模型当前请求高峰繁忙，请稍后重试。'
          : '获取演讲全文时出现网络或解析异常，请点击重试。',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
