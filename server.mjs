/**
 * ScamSathi HTTP server (zero external dependencies).
 * Serves static UI files and stateless, non-logging analysis API endpoints.
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MAX_TEXT_LENGTH,
  MAX_URL_LENGTH,
  sanitizeUserText,
  validateAnalysisResult,
} from './lib/schema.mjs';
import { analyzeWithDemoRules } from './lib/demoAnalyzer.mjs';
import { inspectLinkLocally } from './lib/linkInspector.mjs';
import { analyzeWithConfiguredAi, getAiConfig } from './lib/aiProvider.mjs';
import { SAMPLES } from './lib/samples.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const ENV_PATH = path.join(__dirname, '.env');

if (existsSync(ENV_PATH) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(ENV_PATH);
  } catch {
    // Ignore unreadable .env; continue safely
  }
}

const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 32 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, statusCode, payload) {
  setSecurityHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;

  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw Object.assign(new Error('Request is too large.'), { statusCode: 413 });
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) {
    throw Object.assign(new Error('Request body is empty.'), { statusCode: 400 });
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('Invalid JSON request.'), { statusCode: 400 });
  }
}

async function handleApi(req, res, pathname) {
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
    const body = await readJsonBody(req);
    const mode = body.mode === 'call' ? 'call' : 'message';
    const lang = body.lang === 'hi' ? 'hi' : 'en';
    const text = sanitizeUserText(body.text, MAX_TEXT_LENGTH);

    if (!text) {
      return sendJson(res, 400, {
        error:
          lang === 'hi'
            ? mode === 'call'
              ? 'कृपया फ़ोन कॉल या ऑफ़र का छोटा विवरण लिखें।'
              : 'कृपया जाँचने के लिए कोई संदेश पेस्ट करें।'
            : mode === 'call'
              ? 'Please write a short description of the phone call or offer first.'
              : 'Please paste a message or text to check first.',
      });
    }

    const aiConfig = getAiConfig();
    if (aiConfig.configured) {
      try {
        const aiResult = await analyzeWithConfiguredAi(text, mode, lang);
        if (aiResult) {
          return sendJson(res, 200, {
            ...aiResult,
            fallback_used: false,
          });
        }
      } catch {
        const fallback = validateAnalysisResult(analyzeWithDemoRules(text, mode, lang));
        return sendJson(res, 200, {
          ...fallback,
          analysis_source: 'demo-rules',
          fallback_used: true,
          fallback_notice:
            lang === 'hi'
              ? 'कॉन्फ़िगर की गई AI सेवा से संपर्क नहीं हो सका, इसलिए ScamSathi ने स्थानीय डेमो विश्लेषण दिखाया है।'
              : 'The configured AI service could not be reached, so ScamSathi showed a local Demo analysis instead.',
        });
      }
    }

    const demoResult = analyzeWithDemoRules(text, mode, lang);
    return sendJson(res, 200, {
      ...demoResult,
      fallback_used: false,
    });
  }

  if (req.method === 'POST' && pathname === '/api/inspect-link') {
    const body = await readJsonBody(req);
    const lang = body.lang === 'hi' ? 'hi' : 'en';
    const urlText = sanitizeUserText(body.url, MAX_URL_LENGTH);

    if (!urlText) {
      return sendJson(res, 400, {
        error:
          lang === 'hi'
            ? 'कृपया जाँचने के लिए कोई वेबसाइट लिंक (URL) पेस्ट करें।'
            : 'Please paste a web address (URL) to inspect first.',
      });
    }

    const inspection = inspectLinkLocally(urlText, lang);
    return sendJson(res, 200, inspection);
  }

  return sendJson(res, 404, { error: 'Endpoint not found.' });
}

async function serveStatic(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.normalize(path.join(PUBLIC_DIR, safePath));

  if (!resolved.startsWith(PUBLIC_DIR)) {
    setSecurityHeaders(res);
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(resolved);
    if (!stat.isFile()) {
      throw new Error('Not a file');
    }
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const content = await fs.readFile(resolved);
    setSecurityHeaders(res);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch {
    setSecurityHeaders(res);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;

    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname);
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      setSecurityHeaders(res);
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method not allowed');
      return;
    }

    await serveStatic(res, pathname);
  } catch (err) {
    const status = err?.statusCode || 500;
    const message = status < 500 ? err.message : 'Something went wrong while checking that input.';
    sendJson(res, status, { error: message });
  }
});

server.listen(PORT, () => {
  const ai = getAiConfig();
  const modeLabel = ai.configured ? `AI (${ai.provider})` : 'Demo analysis (no external AI key set)';
  console.log(`ScamSathi running at http://localhost:${PORT} [${modeLabel}]`);
});
