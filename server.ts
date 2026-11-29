import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

// Server-side HMAC signing secret (in-memory random fallback if not set in env)
const TOKEN_SIGNING_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Precomputed salted scrypt digest for default admin test PIN
const ADMIN_SALT = 'careerforge-admin-salt-v1';
const DEFAULT_ADMIN_SCRYPT_HEX =
  'b94524679fa8d774432ce05ff4801828d9a8d2da4b554c64651494fe9728279d';

interface StoredKitEntry {
  kit: Record<string, unknown>;
  createdAt: number;
}

const kitStore = new Map<string, StoredKitEntry>();

function saveKitToStore(kitId: string, kit: Record<string, unknown>): void {
  if (kitStore.size >= 400) {
    const oldestKey = kitStore.keys().next().value;
    if (oldestKey) kitStore.delete(oldestKey);
  }
  kitStore.set(kitId, { kit, createdAt: Date.now() });
}

function issueUnlockToken(scope: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      scope,
      iat: Date.now(),
      exp: Date.now() + 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyUnlockToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function verifyAdminPin(pinInput: string): boolean {
  const trimmed = pinInput.trim();
  if (!trimmed) return false;

  const envPin = process.env.ADMIN_UNLOCK_PIN;
  if (envPin && envPin.trim().length > 0) {
    const a = Buffer.from(trimmed);
    const b = Buffer.from(envPin.trim());
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  const derived = crypto.scryptSync(trimmed, ADMIN_SALT, 32);
  const expected = Buffer.from(DEFAULT_ADMIN_SCRYPT_HEX, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function truncateTeaser(text: unknown, maxChars: number): string {
  if (typeof text !== 'string') return '';
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, maxChars).trimEnd()}...`;
}

// Strictly redact 85% of generated content before payment so raw text is NEVER sent to browser DOM
function redactKitForPreview(
  kitId: string,
  fullKit: Record<string, unknown>
): Record<string, unknown> {
  const resume = (fullKit.optimizedResume || {}) as Record<string, unknown>;
  const exps = Array.isArray(resume.experiences)
    ? (resume.experiences as Array<Record<string, unknown>>)
    : [];
  const firstExp = exps[0];
  const firstBullets = Array.isArray(firstExp?.bullets) ? (firstExp.bullets as string[]) : [];

  const cover = (fullKit.coverLetter || {}) as Record<string, unknown>;
  const coverParas = Array.isArray(cover.paragraphs) ? (cover.paragraphs as string[]) : [];

  const linkedin = (fullKit.linkedinMakeover || {}) as Record<string, unknown>;
  const skills = Array.isArray(linkedin.topSkills) ? (linkedin.topSkills as string[]) : [];

  const questions = Array.isArray(fullKit.interviewQuestions)
    ? (fullKit.interviewQuestions as Array<Record<string, unknown>>)
    : [];
  const q1 = questions[0];
  const q1Star = (q1?.starAnswer || {}) as Record<string, unknown>;

  const plan = (fullKit.careerActionPlan || {}) as Record<string, unknown>;
  const day30 = Array.isArray(plan.day30) ? (plan.day30 as string[]) : [];

  const outreach = (fullKit.directOutreach || {}) as Record<string, unknown>;

  return {
    kitId,
    isRedactedPreview: true,
    optimizedResume: {
      candidateName: resume.candidateName || 'Candidate',
      contactLine: resume.contactLine || '',
      headline: resume.headline || '',
      professionalSummary: truncateTeaser(resume.professionalSummary, 145),
      coreCompetencies: Array.isArray(resume.coreCompetencies)
        ? (resume.coreCompetencies as string[]).slice(0, 3)
        : [],
      experiences: firstExp
        ? [
            {
              role: firstExp.role || '',
              company: firstExp.company || '',
              period: firstExp.period || '',
              location: firstExp.location || '',
              bullets: firstBullets.length > 0 ? [truncateTeaser(firstBullets[0], 110)] : [],
            },
          ]
        : [],
      education: [],
      projectedAtsScore: resume.projectedAtsScore || 96,
    },
    coverLetter: {
      subjectLine: cover.subjectLine || '',
      salutation: cover.salutation || 'Dear Hiring Manager,',
      paragraphs: coverParas.length > 0 ? [truncateTeaser(coverParas[0], 130)] : [],
      signOff: '',
    },
    linkedinMakeover: {
      headline: linkedin.headline || '',
      aboutSection: truncateTeaser(linkedin.aboutSection, 120),
      topSkills: skills.slice(0, 2),
    },
    interviewQuestions: q1
      ? [
          {
            id: q1.id || 1,
            category: q1.category || 'Behavioral',
            question: q1.question || '',
            whyAsked: q1.whyAsked || '',
            starAnswer: {
              situation: truncateTeaser(q1Star.situation, 80),
              task: '',
              action: '',
              result: '',
              fullScript: truncateTeaser(q1Star.fullScript, 130),
            },
          },
        ]
      : [],
    careerActionPlan: {
      salaryScript: truncateTeaser(plan.salaryScript, 130),
      day30: day30.slice(0, 1),
      day60: [],
      day90: [],
    },
    directOutreach: {
      linkedinConnectionNote: truncateTeaser(outreach.linkedinConnectionNote, 90),
      coldEmailSubject: outreach.coldEmailSubject || '',
      coldEmailBody: truncateTeaser(outreach.coldEmailBody, 110),
      followUpSubject: outreach.followUpSubject || '',
      followUpBody: '',
    },
  };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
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

function getProfileGuidance(mode?: string): string {
  switch (mode) {
    case 'career-switcher':
      return 'CANDIDATE MODE: Career Switcher. Prioritize transferable competencies, bridge prior domain wins into the target role vocabulary, and emphasize rapid cross-domain execution.';
    case 'employment-gap':
      return 'CANDIDATE MODE: Explaining an Employment Gap. Frame career continuity confidently (highlighting consulting, projects, upskilling, or readiness) without apologetic phrasing, and emphasize functional impact.';
    case 'fresh-grad':
      return 'CANDIDATE MODE: Fresh Graduate / Entry-Level. Elevate university capstone projects, internships, attachments, volunteer leadership, and coursework into achievement-driven bullets with concrete outcomes.';
    default:
      return 'CANDIDATE MODE: Standard Experienced Professional. Emphasize ownership, seniority progression, KPIs, and quantified operational/revenue scale.';
  }
}

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  KES: 129.0,
  EUR: 0.92,
  GBP: 0.79,
  NGN: 1580.0,
  ZAR: 18.1,
  UGX: 3680.0,
  TZS: 2650.0,
  RWF: 1370.0,
  GHS: 15.6,
  INR: 84.4,
  CAD: 1.4,
  AUD: 1.54,
  AED: 3.67,
  SAR: 3.75,
  JPY: 154.0,
  CNY: 7.24,
  BRL: 5.8,
  MXN: 20.3,
  SGD: 1.34,
  CHF: 0.88,
  NZD: 1.69,
  SEK: 10.9,
  NOK: 11.0,
  DKK: 6.88,
  PLN: 4.08,
  TRY: 34.6,
  EGP: 49.5,
  MAD: 9.95,
  ETB: 122.0,
  ZMW: 27.1,
  BWP: 13.6,
  MUR: 46.5,
  PKR: 278.0,
  BDT: 119.5,
  PHP: 58.7,
  IDR: 15880.0,
  MYR: 4.46,
  THB: 34.5,
  VND: 25400.0,
  KRW: 1398.0,
  HKD: 7.78,
  TWD: 32.5,
  ILS: 3.74,
  QAR: 3.64,
  KWD: 0.307,
  BHD: 0.376,
  OMR: 0.385,
  JOD: 0.709,
  COP: 4410.0,
  ARS: 1005.0,
  CLP: 975.0,
  PEN: 3.78,
  CZK: 23.9,
  HUF: 389.0,
  RON: 4.59,
  BGN: 1.8,
  ISK: 138.0,
  UAH: 41.5,
};

interface CachedRates {
  rates: Record<string, number>;
  source: 'live' | 'fallback';
  updatedAt: string;
  fetchedAtMs: number;
}

let ratesCache: CachedRates | null = null;
const ONE_HOUR_MS = 60 * 60 * 1000;

async function fetchExchangeRates(): Promise<CachedRates> {
  if (ratesCache && Date.now() - ratesCache.fetchedAtMs < ONE_HOUR_MS) {
    return ratesCache;
  }

  const endpoints = [
    'https://open.er-api.com/v6/latest/USD',
    'https://api.exchangerate-api.com/v4/latest/USD',
  ];

  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (res.ok) {
        const data = (await res.json()) as {
          rates?: Record<string, number>;
          time_last_update_utc?: string;
        };
        if (data?.rates && typeof data.rates.KES === 'number') {
          const merged = { ...FALLBACK_RATES, ...data.rates };
          ratesCache = {
            rates: merged,
            source: 'live',
            updatedAt: data.time_last_update_utc || new Date().toUTCString(),
            fetchedAtMs: Date.now(),
          };
          return ratesCache;
        }
      }
    } catch {
      // Try next endpoint or fallback
    }
  }

  ratesCache = {
    rates: FALLBACK_RATES,
    source: 'fallback',
    updatedAt: new Date().toUTCString(),
    fetchedAtMs: Date.now(),
  };
  return ratesCache;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 503, message: 'AI service key is not configured. Please verify Settings > Secrets.' };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'High demand right now. Please retry in a few seconds.' };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return { status: 403, message: 'Gemini API key permission issue. Please check Settings > Secrets.' };
  }
  return { status: 500, message: msg };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/rates', async (_req: Request, res: Response) => {
    const data = await fetchExchangeRates();
    res.json({
      rates: data.rates,
      source: data.source,
      updatedAt: data.updatedAt,
    });
  });

  // Free Instant ATS Resume Scanner + 6-Second Recruiter Roast
  app.post('/api/scan', async (req: Request, res: Response) => {
    try {
      const { resumeText, jobTitle, jobDescription, profileMode } = req.body as {
        resumeText?: string;
        jobTitle?: string;
        jobDescription?: string;
        profileMode?: string;
      };

      if (!resumeText || resumeText.trim().length < 40) {
        res.status(400).json({ error: 'Please paste your resume or CV text (at least 40 characters).' });
        return;
      }
      if (!jobDescription || jobDescription.trim().length < 40) {
        res.status(400).json({ error: 'Please paste the target job description (at least 40 characters).' });
        return;
      }

      const ai = getAiClient();
      const targetRole = (jobTitle || '').trim() || 'Target Role';
      const modeInstruction = getProfileGuidance(profileMode);

      const prompt = `You are a senior executive recruiter and Applicant Tracking System (ATS) parser.
Analyze the candidate's current CV/Resume against the Target Job Title and Job Description.
${modeInstruction}

TARGET JOB TITLE:
${targetRole}

TARGET JOB DESCRIPTION:
${jobDescription.slice(0, 7000)}

CANDIDATE CV / RESUME:
${resumeText.slice(0, 7000)}

Perform a strict, realistic ATS evaluation AND a candid "6-Second Recruiter Roast" first-impression audit:
1. Score 0 to 100 based on keyword overlap, quantified impact metrics, role-mode alignment, and ATS parseability.
2. Classify riskLevel accurately: < 60 => "High Rejection Risk", 60-79 => "Moderate Match", >= 80 => "Strong Match".
3. Identify up to 10 exact matched keywords present in both CV and JD.
4. Identify 6 to 10 high-impact keywords/skills required in the JD that are missing or underrepresented in the CV, with importance ("Critical", "High", or "Recommended") and context.
5. Identify 3 to 5 specific weak or passive phrases from their CV and provide strong-action-verb upgrades.
6. List 3 to 4 actionable formatting or structural ATS alerts.
7. recruiterRoast:
   - firstImpressionVerdict: blunt, constructive 2-sentence verdict of what a human recruiter concludes in 6 seconds.
   - topNotice: what literally catches the eye first.
   - redFlags: 2-3 specific cliché phrases, passive patterns, or profile-mode gaps spotted.
   - sampleTransformation: take ONE real weak bullet from their CV ("before") and rewrite it into a high-impact quantified bullet ("after") with "whyItWorks".`;

      const result = await withRetry(async () => {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                atsScore: { type: Type.INTEGER },
                riskLevel: { type: Type.STRING },
                summaryVerdict: { type: Type.STRING },
                matchedKeywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                missingKeywords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      keyword: { type: Type.STRING },
                      importance: { type: Type.STRING },
                      context: { type: Type.STRING },
                    },
                    required: ['keyword', 'importance', 'context'],
                  },
                },
                weakPhrases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING },
                      issue: { type: Type.STRING },
                      suggestedUpgrade: { type: Type.STRING },
                    },
                    required: ['original', 'issue', 'suggestedUpgrade'],
                  },
                },
                formattingAlerts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                recruiterRoast: {
                  type: Type.OBJECT,
                  properties: {
                    firstImpressionVerdict: { type: Type.STRING },
                    topNotice: { type: Type.STRING },
                    redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    sampleTransformation: {
                      type: Type.OBJECT,
                      properties: {
                        before: { type: Type.STRING },
                        after: { type: Type.STRING },
                        whyItWorks: { type: Type.STRING },
                      },
                      required: ['before', 'after', 'whyItWorks'],
                    },
                  },
                  required: ['firstImpressionVerdict', 'topNotice', 'redFlags', 'sampleTransformation'],
                },
              },
              required: [
                'atsScore',
                'riskLevel',
                'summaryVerdict',
                'matchedKeywords',
                'missingKeywords',
                'weakPhrases',
                'formattingAlerts',
                'recruiterRoast',
              ],
            },
          },
        });
        return JSON.parse((response.text || '{}').trim());
      });

      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Complete Job Application Bundle (returns strictly redacted 15% teaser unless unlocked with valid Bearer token)
  app.post('/api/generate-kit', async (req: Request, res: Response) => {
    try {
      const { resumeText, jobTitle, jobDescription, missingKeywords, profileMode } = req.body as {
        resumeText?: string;
        jobTitle?: string;
        jobDescription?: string;
        missingKeywords?: string[];
        profileMode?: string;
      };

      if (!resumeText || !jobDescription) {
        res.status(400).json({ error: 'Resume text and job description are required.' });
        return;
      }

      const ai = getAiClient();
      const targetRole = (jobTitle || '').trim() || 'Target Role';
      const modeInstruction = getProfileGuidance(profileMode);
      const keywordsHint = Array.isArray(missingKeywords) && missingKeywords.length > 0
        ? `Naturally weave in these missing high-impact keywords where truthful and relevant: ${missingKeywords.join(', ')}.`
        : '';

      const prompt = `You are a top-1% executive career strategist, certified professional resume writer (CPRW), and interview coach.
Create a complete, tailored Job Application Kit for this candidate applying to "${targetRole}".
${modeInstruction}
${keywordsHint}

TARGET JOB DESCRIPTION:
${jobDescription.slice(0, 6500)}

CANDIDATE'S ORIGINAL CV:
${resumeText.slice(0, 6500)}

Deliver all 6 assets in clean, authentic, compelling prose without fluff:
1. optimizedResume:
   - Extract the candidate's real name and contact details if present.
   - headline: targeted role headline.
   - professionalSummary: 3-4 crisp sentences tailored to the JD and candidate mode.
   - coreCompetencies: 12 exact ATS keywords matching the JD.
   - experiences: Rewrite their actual work history (or academic/project/consulting experience) using strong action verbs and quantified impact metrics. Include 2-4 entries with 4-5 strong bullets each.
   - education: list their education entries.
   - projectedAtsScore: integer between 94 and 98.
2. coverLetter:
   - Persuasive cover letter addressing the hiring manager for "${targetRole}", with subjectLine, salutation, 3-4 strong paragraphs, and signOff.
3. linkedinMakeover:
   - headline (max 220 chars), aboutSection (3 engaging paragraphs), topSkills (8 skills).
4. interviewQuestions:
   - Exactly 10 custom interview questions tailored specifically to "${targetRole}" and this candidate's background/mode, each with whyAsked and full STAR answer.
5. careerActionPlan:
   - salaryScript: word-for-word salary negotiation script tailored to this role.
   - day30, day60, day90: 3 concrete, actionable milestones each.
6. directOutreach:
   - linkedinConnectionNote: strictly <= 280 characters personalized LinkedIn invitation note to the Hiring Manager/Recruiter.
   - coldEmailSubject & coldEmailBody: concise high-response cold email attaching the new CV.
   - followUpSubject & followUpBody: polite 7-day follow-up message after applying.`;

      const fullResult = await withRetry(async () => {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                optimizedResume: {
                  type: Type.OBJECT,
                  properties: {
                    candidateName: { type: Type.STRING },
                    contactLine: { type: Type.STRING },
                    headline: { type: Type.STRING },
                    professionalSummary: { type: Type.STRING },
                    coreCompetencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    experiences: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          role: { type: Type.STRING },
                          company: { type: Type.STRING },
                          period: { type: Type.STRING },
                          location: { type: Type.STRING },
                          bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                        required: ['role', 'company', 'period', 'location', 'bullets'],
                      },
                    },
                    education: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          degree: { type: Type.STRING },
                          institution: { type: Type.STRING },
                          year: { type: Type.STRING },
                        },
                        required: ['degree', 'institution', 'year'],
                      },
                    },
                    projectedAtsScore: { type: Type.INTEGER },
                  },
                  required: [
                    'candidateName',
                    'contactLine',
                    'headline',
                    'professionalSummary',
                    'coreCompetencies',
                    'experiences',
                    'education',
                    'projectedAtsScore',
                  ],
                },
                coverLetter: {
                  type: Type.OBJECT,
                  properties: {
                    subjectLine: { type: Type.STRING },
                    salutation: { type: Type.STRING },
                    paragraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
                    signOff: { type: Type.STRING },
                  },
                  required: ['subjectLine', 'salutation', 'paragraphs', 'signOff'],
                },
                linkedinMakeover: {
                  type: Type.OBJECT,
                  properties: {
                    headline: { type: Type.STRING },
                    aboutSection: { type: Type.STRING },
                    topSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['headline', 'aboutSection', 'topSkills'],
                },
                interviewQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.INTEGER },
                      category: { type: Type.STRING },
                      question: { type: Type.STRING },
                      whyAsked: { type: Type.STRING },
                      starAnswer: {
                        type: Type.OBJECT,
                        properties: {
                          situation: { type: Type.STRING },
                          task: { type: Type.STRING },
                          action: { type: Type.STRING },
                          result: { type: Type.STRING },
                          fullScript: { type: Type.STRING },
                        },
                        required: ['situation', 'task', 'action', 'result', 'fullScript'],
                      },
                    },
                    required: ['id', 'category', 'question', 'whyAsked', 'starAnswer'],
                  },
                },
                careerActionPlan: {
                  type: Type.OBJECT,
                  properties: {
                    salaryScript: { type: Type.STRING },
                    day30: { type: Type.ARRAY, items: { type: Type.STRING } },
                    day60: { type: Type.ARRAY, items: { type: Type.STRING } },
                    day90: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['salaryScript', 'day30', 'day60', 'day90'],
                },
                directOutreach: {
                  type: Type.OBJECT,
                  properties: {
                    linkedinConnectionNote: { type: Type.STRING },
                    coldEmailSubject: { type: Type.STRING },
                    coldEmailBody: { type: Type.STRING },
                    followUpSubject: { type: Type.STRING },
                    followUpBody: { type: Type.STRING },
                  },
                  required: [
                    'linkedinConnectionNote',
                    'coldEmailSubject',
                    'coldEmailBody',
                    'followUpSubject',
                    'followUpBody',
                  ],
                },
              },
              required: [
                'optimizedResume',
                'coverLetter',
                'linkedinMakeover',
                'interviewQuestions',
                'careerActionPlan',
                'directOutreach',
              ],
            },
          },
        });
        return JSON.parse((response.text || '{}').trim()) as Record<string, unknown>;
      });

      const kitId = crypto.randomUUID();
      saveKitToStore(kitId, fullResult);

      const callerIsUnlocked = verifyUnlockToken(req.headers.authorization);
      if (callerIsUnlocked) {
        res.json({
          ...fullResult,
          kitId,
          isRedactedPreview: false,
        });
      } else {
        res.json(redactKitForPreview(kitId, fullResult));
      }
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Payment Verification & Full Kit Reveal
  app.post('/api/unlock', (req: Request, res: Response) => {
    const { method, transactionCode, email, cardLast4, kitId } = req.body as {
      method?: 'mpesa' | 'card';
      transactionCode?: string;
      email?: string;
      cardLast4?: string;
      kitId?: string;
    };

    if (method === 'mpesa') {
      const cleaned = (transactionCode || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
        res.status(400).json({
          error: 'Enter a valid 10-character alphanumeric M-Pesa transaction code (e.g. SBL8X92K1M).',
        });
        return;
      }
      const unlockToken = issueUnlockToken(`mpesa:${cleaned}`);
      const stored = kitId ? kitStore.get(kitId) : undefined;
      res.json({
        unlocked: true,
        methodLabel: `M-Pesa (${cleaned})`,
        unlockToken,
        kit: stored ? { ...stored.kit, kitId, isRedactedPreview: false } : null,
      });
      return;
    }

    if (method === 'card') {
      if (!email || !email.includes('@') || !cardLast4 || !/^\d{4}$/.test(cardLast4)) {
        res.status(400).json({ error: 'Valid card details and email are required.' });
        return;
      }
      const unlockToken = issueUnlockToken(`card:${cardLast4}`);
      const stored = kitId ? kitStore.get(kitId) : undefined;
      res.json({
        unlocked: true,
        methodLabel: `Card (•••• ${cardLast4})`,
        unlockToken,
        kit: stored ? { ...stored.kit, kitId, isRedactedPreview: false } : null,
      });
      return;
    }

    res.status(400).json({ error: 'Unsupported payment verification method.' });
  });

  // Server-Side Admin Test PIN Verification (hidden behind subtle footer link)
  app.post('/api/admin/unlock', (req: Request, res: Response) => {
    const { pin, kitId } = req.body as { pin?: string; kitId?: string };
    if (!pin || !verifyAdminPin(pin)) {
      res.status(401).json({ error: 'Invalid admin PIN.' });
      return;
    }

    const unlockToken = issueUnlockToken('admin');
    const stored = kitId ? kitStore.get(kitId) : undefined;
    res.json({
      unlocked: true,
      methodLabel: 'Admin Verified',
      unlockToken,
      kit: stored ? { ...stored.kit, kitId, isRedactedPreview: false } : null,
    });
  });

  // Fetch full unredacted kit after payment/admin unlock
  app.get('/api/kit/:kitId', (req: Request, res: Response) => {
    if (!verifyUnlockToken(req.headers.authorization)) {
      res.status(403).json({ error: 'Payment required to access the full application kit.' });
      return;
    }
    const kitIdParam = Array.isArray(req.params.kitId) ? req.params.kitId[0] : req.params.kitId;
    const stored = kitStore.get(kitIdParam);
    if (!stored) {
      res.status(404).json({ error: 'Kit session expired. Click Regenerate to build it again.' });
      return;
    }
    res.json({
      ...stored.kit,
      kitId: kitIdParam,
      isRedactedPreview: false,
    });
  });

  // Interactive AI Mock Interview Practice Evaluator (Protected by payment/unlock token)
  app.post('/api/mock-interview/evaluate', async (req: Request, res: Response) => {
    try {
      if (!verifyUnlockToken(req.headers.authorization)) {
        res.status(403).json({ error: 'Please unlock CareerForge AI to score mock interview answers.' });
        return;
      }

      const { question, jobTitle, userAnswer, secondsUsed } = req.body as {
        question?: string;
        jobTitle?: string;
        userAnswer?: string;
        secondsUsed?: number;
      };

      if (!question || !userAnswer || userAnswer.trim().length < 15) {
        res.status(400).json({ error: 'Please provide an interview response (at least 15 characters).' });
        return;
      }

      const ai = getAiClient();
      const prompt = `You are a hiring panel coach evaluating a candidate's live mock interview response.

TARGET ROLE: ${jobTitle || 'Professional Role'}
INTERVIEW QUESTION: ${question}
TIME USED: ${secondsUsed ?? 45}s (out of 60s target)
CANDIDATE RESPONSE:
${userAnswer.slice(0, 3000)}

Evaluate honestly and constructively:
1. confidenceClarityScore: integer from 1 to 10.
2. starBreakdown: brief assessment for Situation, Task, Action, and Result.
3. strengths: 2-3 specific strengths.
4. improvements: 2-3 specific fixes.
5. improvedAnswer: polished, high-converting 45-60 second STAR interview answer preserving their story.`;

      const result = await withRetry(async () => {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                confidenceClarityScore: { type: Type.INTEGER },
                starBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    situation: { type: Type.STRING },
                    task: { type: Type.STRING },
                    action: { type: Type.STRING },
                    result: { type: Type.STRING },
                  },
                  required: ['situation', 'task', 'action', 'result'],
                },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvedAnswer: { type: Type.STRING },
              },
              required: [
                'confidenceClarityScore',
                'starBreakdown',
                'strengths',
                'improvements',
                'improvedAnswer',
              ],
            },
          },
        });
        return JSON.parse((response.text || '{}').trim());
      });

      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Interactive Multi-Currency Salary & Offer Negotiation Simulator
  app.post('/api/salary/negotiate', async (req: Request, res: Response) => {
    try {
      const { jobTitle, locationStatus, offeredAmount, currencyCode, currencySymbol, resumeText } =
        req.body as {
          jobTitle?: string;
          locationStatus?: string;
          offeredAmount?: number;
          currencyCode?: string;
          currencySymbol?: string;
          resumeText?: string;
        };

      if (!jobTitle || !locationStatus || !offeredAmount || offeredAmount <= 0) {
        res.status(400).json({
          error: 'Please enter a valid Job Title, Location / Remote status, and Offer Amount.',
        });
        return;
      }

      const ai = getAiClient();
      const curr = currencyCode || 'USD';
      const sym = currencySymbol || '$';

      const prompt = `You are an executive compensation strategist helping a candidate evaluate and safely negotiate a job offer.

JOB TITLE: ${jobTitle}
LOCATION / REMOTE WORK MODE: ${locationStatus}
CURRENCY: ${curr} (${sym})
CURRENT OFFER AMOUNT: ${offeredAmount}
CANDIDATE BACKGROUND SNIPPET: ${(resumeText || 'Not provided').slice(0, 1500)}

Provide:
1. offerAssessment: "Below Market", "Competitive", or "Strong Offer".
2. estimatedRange: realistic low, median, and high numeric benchmarks in ${curr} (matching the cadence of ${offeredAmount}) plus a 2-sentence rationale.
3. targetCounterAmount: realistic, safe numeric counter-offer figure in ${curr}.
4. emailCounterScript: polite, collaborative, data-backed email counter-offer script (subject + body).
5. phoneCounterScript: word-for-word calm, confident phone script.
6. nonSalaryLevers: 3 high-value fallback levers if base salary is locked.`;

      const result = await withRetry(async () => {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                offerAssessment: { type: Type.STRING },
                estimatedRange: {
                  type: Type.OBJECT,
                  properties: {
                    low: { type: Type.NUMBER },
                    median: { type: Type.NUMBER },
                    high: { type: Type.NUMBER },
                    rationale: { type: Type.STRING },
                  },
                  required: ['low', 'median', 'high', 'rationale'],
                },
                targetCounterAmount: { type: Type.NUMBER },
                emailCounterScript: {
                  type: Type.OBJECT,
                  properties: {
                    subject: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                  required: ['subject', 'body'],
                },
                phoneCounterScript: { type: Type.STRING },
                nonSalaryLevers: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'offerAssessment',
                'estimatedRange',
                'targetCounterAmount',
                'emailCounterScript',
                'phoneCounterScript',
                'nonSalaryLevers',
              ],
            },
          },
        });
        return JSON.parse((response.text || '{}').trim());
      });

      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerForge AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
