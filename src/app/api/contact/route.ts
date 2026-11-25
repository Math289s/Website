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
const ipRequests = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return cfIp || forwarded || 'local';
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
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

export async function POST(request: NextRequest) {
  const clientKey = getClientKey(request);
  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  // Silent honeypot for automated form bots
  if (typeof body.company === 'string' && body.company.trim().length > 0) {
    return NextResponse.json({ ok: true, mode: 'accepted' });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : 'General';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: 'Please provide your name (2–100 characters).' },
      { status: 400 }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 200) {
    return NextResponse.json(
      { ok: false, error: 'Please provide a valid email address.' },
      { status: 400 }
    );
  }

  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json(
      { ok: false, error: 'Message must be between 10 and 2,000 characters.' },
      { status: 400 }
    );
  }

  const webhookUrl = sanitizeWebhookUrl(process.env.CONTACT_WEBHOOK_URL);

  if (webhookUrl) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          content: `**New Contact Message (${topic})**\n**From:** ${name} (${email})\n\n${message}`,
          name,
          email,
          topic,
          message,
          source: 'hessellund.dk/contact',
          timestamp: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Relay returned an error. Please use direct email instead.',
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true, mode: 'webhook' });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: 'Could not reach relay right now. Please use direct email below.',
        },
        { status: 502 }
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // No server relay configured yet: acknowledge validation and let client open mailto/copy
  return NextResponse.json({ ok: true, mode: 'mailto_ready' });
}
