import {
  MAX_TEXT_LENGTH,
  MAX_URL_LENGTH,
  sanitizeUserText,
  validateAnalysisResult,
} from '../lib/schema.mjs';
import { analyzeWithDemoRules } from '../lib/demoAnalyzer.mjs';
import { inspectLinkLocally } from '../lib/linkInspector.mjs';
import { analyzeWithConfiguredAi, getAiConfig } from '../lib/aiProvider.mjs';
import { SAMPLES } from '../lib/samples.mjs';

const MAX_BODY_BYTES = 32 * 1024;

function sendJson(res, status, payload) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(payload);
}

function readBody(req) {
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    throw Object.assign(new Error('Request is too large.'), { statusCode: 413 });
  }
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body || '');
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    throw Object.assign(new Error('Request is too large.'), { statusCode: 413 });
  }
  if (!raw.trim()) throw Object.assign(new Error('Request body is empty.'), { statusCode: 400 });
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('Invalid JSON request.'), { statusCode: 400 });
  }
}

export default async function handler(req, res) {
  const pathname = new URL(req.url || '/', 'https://vercel.local').pathname;
  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      const ai = getAiConfig();
      return sendJson(res, 200, {
        ok: true,
        mode: ai.configured ? 'ai' : 'demo',
        provider: ai.configured ? ai.provider : 'demo-rules',
        link_reputation_configured: false,
      });
    }

    if (req.method === 'GET' && pathname === '/api/samples') {
      return sendJson(res, 200, { samples: SAMPLES });
    }

    if (req.method === 'POST' && pathname === '/api/analyze') {
      const body = readBody(req);
      const mode = body.mode === 'call' ? 'call' : 'message';
      const lang = body.lang === 'hi' ? 'hi' : 'en';
      const text = sanitizeUserText(body.text, MAX_TEXT_LENGTH);
      if (!text) {
        return sendJson(res, 400, {
          error: lang === 'hi'
            ? mode === 'call' ? 'कृपया फ़ोन कॉल या ऑफ़र का छोटा विवरण लिखें।' : 'कृपया जाँचने के लिए कोई संदेश पेस्ट करें।'
            : mode === 'call' ? 'Please write a short description of the phone call or offer first.' : 'Please paste a message or text to check first.',
        });
      }

      if (getAiConfig().configured) {
        try {
          const aiResult = await analyzeWithConfiguredAi(text, mode, lang);
          if (aiResult) return sendJson(res, 200, { ...aiResult, fallback_used: false });
        } catch {
          const fallback = validateAnalysisResult(analyzeWithDemoRules(text, mode, lang));
          return sendJson(res, 200, {
            ...fallback,
            analysis_source: 'demo-rules',
            fallback_used: true,
            fallback_notice: lang === 'hi'
              ? 'कॉन्फ़िगर की गई AI सेवा से संपर्क नहीं हो सका, इसलिए ScamSathi ने स्थानीय डेमो विश्लेषण दिखाया है।'
              : 'The configured AI service could not be reached, so ScamSathi showed a local Demo analysis instead.',
          });
        }
      }
      return sendJson(res, 200, { ...analyzeWithDemoRules(text, mode, lang), fallback_used: false });
    }

    if (req.method === 'POST' && pathname === '/api/inspect-link') {
      const body = readBody(req);
      const lang = body.lang === 'hi' ? 'hi' : 'en';
      const urlText = sanitizeUserText(body.url, MAX_URL_LENGTH);
      if (!urlText) {
        return sendJson(res, 400, {
          error: lang === 'hi' ? 'कृपया जाँचने के लिए कोई वेबसाइट लिंक (URL) पेस्ट करें।' : 'Please paste a web address (URL) to inspect first.',
        });
      }
      return sendJson(res, 200, inspectLinkLocally(urlText, lang));
    }

    return sendJson(res, 404, { error: 'Endpoint not found.' });
  } catch (err) {
    const status = err?.statusCode || 500;
    const message = status < 500 ? err.message : 'Something went wrong while checking that input.';
    return sendJson(res, status, { error: message });
  }
}
