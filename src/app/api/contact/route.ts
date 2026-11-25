import { NextRequest, NextResponse } from 'next/server';

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  topic?: unknown;
  message?: unknown;
  company?: unknown; // honeypot
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_MAX_ENTRIES = 5_000;
const MAX_BODY_BYTES = 16_384;
const ALLOWED_TOPICS = new Set([
  'Student Role / Internship',
  'Software Engineering',
  'Homelab & Infrastructure',
  'General Inquiry',
  'General',
]);
const ipRequests = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const raw = cfIp || forwarded || 'local';
  return raw.slice(0, 64);
}

function pruneExpiredRateLimits(now: number): void {
  for (const [k, entry] of ipRequests) {
    if (now > entry.resetAt) {
      ipRequests.delete(k);
    }
  }
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (ipRequests.size >= RATE_LIMIT_MAX_ENTRIES) {
    pruneExpiredRateLimits(now);
    if (ipRequests.size >= RATE_LIMIT_MAX_ENTRIES) {
      const oldestKey = ipRequests.keys().next().value;
      if (oldestKey !== undefined) ipRequests.delete(oldestKey);
    }
  }

  const entry = ipRequests.get(key);
  if (!entry || now > entry.resetAt) {
    ipRequests.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  entry.count += 1;
  return false;
}

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 200 || /\s/.test(email)) return false;
  const atIdx = email.indexOf('@');
  if (atIdx <= 0 || atIdx !== email.lastIndexOf('@')) return false;
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1);
  if (!local || !domain || domain.startsWith('.') || domain.endsWith('.')) return false;
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  return tld.length >= 2 && labels.every((label) => label.length > 0);
}

function stripControlChars(value: string): string {
  return value.replace(/[\r\n\t\u0000-\u001f\u007f]+/g, ' ').trim();
}

function jsonResponse(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function sanitizeWebhookUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function isDiscordWebhook(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      (parsed.hostname === 'discord.com' || parsed.hostname === 'discordapp.com') &&
      parsed.pathname.startsWith('/api/webhooks/')
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const clientKey = getClientKey(request);
  if (isRateLimited(clientKey)) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please wait a minute and try again.' },
      429
    );
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ ok: false, error: 'Unsupported Content-Type.' }, 415);
  }

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413);
  }

  let body: ContactPayload;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: 'Request payload too large.' }, 413);
    }
    body = JSON.parse(rawText) as ContactPayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (typeof body.company === 'string' && body.company.trim().length > 0) {
    return jsonResponse({ ok: true, mode: 'accepted' });
  }

  const name = typeof body.name === 'string' ? stripControlChars(body.name) : '';
  const email = typeof body.email === 'string' ? stripControlChars(body.email) : '';
  const rawTopic = typeof body.topic === 'string' ? stripControlChars(body.topic).slice(0, 80) : '';
  const topic = rawTopic && ALLOWED_TOPICS.has(rawTopic) ? rawTopic : 'General';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return jsonResponse(
      { ok: false, error: 'Please provide your name (2–100 characters).' },
      400
    );
  }

  if (!isValidEmail(email)) {
    return jsonResponse(
      { ok: false, error: 'Please provide a valid email address.' },
      400
    );
  }

  if (message.length < 10 || message.length > 2000) {
    return jsonResponse(
      { ok: false, error: 'Message must be between 10 and 2,000 characters.' },
      400
    );
  }

  const webhookUrl = sanitizeWebhookUrl(process.env.CONTACT_WEBHOOK_URL);

  if (webhookUrl) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const payload = isDiscordWebhook(webhookUrl)
        ? {
            username: 'hessellund.dk Contact',
            allowed_mentions: { parse: [] },
            embeds: [
              {
                title: `New Contact Message: ${topic}`,
                color: 0x0284c7,
                fields: [
                  { name: 'From', value: name, inline: true },
                  { name: 'Email', value: email, inline: true },
                  { name: 'Topic', value: topic, inline: true },
                  { name: 'Message', value: message.slice(0, 1024) },
                  ...(message.length > 1024
                    ? [{ name: 'Message (cont.)', value: message.slice(1024, 2000) }]
                    : []),
                ],
                footer: { text: 'hessellund.dk/contact' },
                timestamp: new Date().toISOString(),
              },
            ],
          }
        : {
            content: `New Contact Message (${topic}) from ${name} (${email})\n\n${message}`,
            name,
            email,
            topic,
            message,
            source: 'hessellund.dk/contact',
            timestamp: new Date().toISOString(),
          };

      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        return jsonResponse(
          {
            ok: false,
            error: 'Relay returned an error. Please use direct email instead.',
          },
          502
        );
      }

      return jsonResponse({ ok: true, mode: 'webhook' });
    } catch {
      return jsonResponse(
        {
          ok: false,
          error: 'Could not reach relay right now. Please use direct email below.',
        },
        502
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return jsonResponse({ ok: true, mode: 'mailto_ready' });
}
