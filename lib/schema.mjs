/**
 * Input validation, sanitization, PII masking, and response schema checks.
 */

export const VALID_RISK_LEVELS = new Set([
  'Needs caution',
  'High risk signs',
  'Unable to assess',
]);

export const MAX_TEXT_LENGTH = 5000;
export const MAX_URL_LENGTH = 2048;

/**
 * Strip ASCII control characters (except newlines and tabs) and trim outer whitespace.
 */
export function sanitizeUserText(raw, maxLen = MAX_TEXT_LENGTH) {
  if (typeof raw !== 'string') {
    return '';
  }
  const cleaned = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return cleaned.slice(0, maxLen);
}

/**
 * Mask obvious personal details (phone numbers, email addresses, long account/card/ID digits,
 * and 4-8 digit OTP-like codes) for safer copy/download report previews.
 */
export function maskSensitiveDetails(text) {
  if (typeof text !== 'string' || !text) {
    return '';
  }

  let masked = text;

  masked = masked.replace(
    /\b([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g,
    (_, first, domain) => `${first}***@${domain}`
  );

  masked = masked.replace(
    /\b([A-Za-z0-9._-]{2})[A-Za-z0-9._-]*@([A-Za-z0-9.-]{2,})\b/g,
    (_, prefix, handle) => `${prefix}***@${handle}`
  );

  masked = masked.replace(
    /(?:\+?\d[\d\s\-().]{7,18}\d)/g,
    (match) => {
      const digits = match.replace(/\D/g, '');
      if (digits.length < 8) {
        return match;
      }
      const lastTwo = digits.slice(-2);
      return `[REDACTED-NUMBER-${lastTwo}]`;
    }
  );

  masked = masked.replace(
    /\b(otp|pin|cvv|code)\b(\s*(?:is|:|-)?\s*)(\d{3,8})\b/gi,
    (_, label, sep) => `${label}${sep}[REDACTED]`
  );

  masked = masked.replace(
    /\b(\d{4,8})(\s+(?:is\s+(?:your\s+)?|for\s+)?(?:otp|pin|cvv|verification code|code)\b)/gi,
    (_, _digits, tail) => `[REDACTED]${tail}`
  );

  return masked;
}

/**
 * Validate structured analysis result from either Demo analyzer or external AI provider.
 * Returns normalized object or null if invalid.
 */
export function validateAnalysisResult(candidate) {
  if (!candidate || typeof candidate !== 'object') {
    return null;
  }

  const riskLevel = VALID_RISK_LEVELS.has(candidate.risk_level)
    ? candidate.risk_level
    : null;

  if (!riskLevel) {
    return null;
  }

  const summary =
    typeof candidate.summary === 'string' && candidate.summary.trim()
      ? candidate.summary.trim().slice(0, 700)
      : null;

  if (!summary) {
    return null;
  }

  const normalizeWarningSigns = (list) => {
    if (!Array.isArray(list)) return [];
    return list
      .filter((item) => item && typeof item === 'object')
      .map((item) => {
        const clue = String(item.clue ?? '').trim().slice(0, 220);
        const explanation = String(item.explanation ?? '').trim().slice(0, 420);
        const match_text =
          typeof item.match_text === 'string' && item.match_text.trim()
            ? item.match_text.trim().slice(0, 120)
            : undefined;
        return match_text ? { clue, explanation, match_text } : { clue, explanation };
      })
      .filter((item) => item.clue && item.explanation)
      .slice(0, 8);
  };

  const normalizeStringList = (list, maxItems = 6) => {
    if (!Array.isArray(list)) return [];
    return list
      .map((item) => (typeof item === 'string' ? item.trim().slice(0, 380) : ''))
      .filter(Boolean)
      .slice(0, maxItems);
  };

  const warningSigns = normalizeWarningSigns(candidate.warning_signs);
  const recommendedActions = normalizeStringList(candidate.recommended_actions, 7);
  const uncertainties = normalizeStringList(candidate.uncertainties, 6);

  if (recommendedActions.length === 0 || uncertainties.length === 0) {
    return null;
  }

  const contentType =
    typeof candidate.content_type === 'string' && candidate.content_type.trim()
      ? candidate.content_type.trim().slice(0, 80)
      : 'message';

  const result = {
    risk_level: riskLevel,
    summary,
    warning_signs: warningSigns,
    recommended_actions: recommendedActions,
    uncertainties,
    content_type: contentType,
  };

  if (candidate.approach_and_hook && typeof candidate.approach_and_hook === 'object') {
    const approach = String(candidate.approach_and_hook.approach ?? '').trim().slice(0, 280);
    const hook = String(candidate.approach_and_hook.hook ?? '').trim().slice(0, 280);
    if (approach || hook) {
      result.approach_and_hook = { approach, hook };
    }
  }

  if (candidate.parsed_parts && typeof candidate.parsed_parts === 'object') {
    result.parsed_parts = candidate.parsed_parts;
  }

  return result;
}
