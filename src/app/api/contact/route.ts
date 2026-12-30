import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { generateEmailTemplate } from '@/templates/email-template';

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePayload(body: unknown): { ok: true; value: ContactPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body' };
  }
  const { name, email, subject, message } = body as Record<string, unknown>;
  if (typeof name !== 'string' || name.trim().length < 2) {
    return { ok: false, error: 'Name is required (min 2 characters)' };
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    return { ok: false, error: 'Valid email is required' };
  }
  if (typeof subject !== 'string' || subject.trim().length < 3) {
    return { ok: false, error: 'Subject is required (min 3 characters)' };
  }
  if (typeof message !== 'string' || message.trim().length < 10) {
    return { ok: false, error: 'Message is required (min 10 characters)' };
  }
  return {
    ok: true,
    value: {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    },
  };
}

type ContactEnv = Partial<CloudflareEnv> & {
  BREVO_API_KEY?: string;
  CONTACT_RECIPIENT_EMAIL?: string;
  CONTACT_SENDER_EMAIL?: string;
};

async function getContactConfig() {
  let apiKey: string | undefined = process.env.BREVO_API_KEY?.trim();
  let recipient: string | undefined = process.env.CONTACT_RECIPIENT_EMAIL?.trim();
  let sender: string | undefined = process.env.CONTACT_SENDER_EMAIL?.trim();

  if (!apiKey || !recipient || !sender) {
    try {
      const { env } = await getCloudflareContext({ async: true });
      const cfEnv = env as ContactEnv;
      apiKey = apiKey || cfEnv.BREVO_API_KEY?.trim();
      recipient = recipient || cfEnv.CONTACT_RECIPIENT_EMAIL?.trim();
      sender = sender || cfEnv.CONTACT_SENDER_EMAIL?.trim();
    } catch {
      // Fallback to process.env outside Cloudflare runtime
    }
  }

  return { apiKey, recipient, sender };
}

export async function POST(request: Request) {
  const { apiKey, recipient, sender } = await getContactConfig();

  const missing: string[] = [];
  if (!apiKey) missing.push('BREVO_API_KEY');
  if (!recipient) missing.push('CONTACT_RECIPIENT_EMAIL');
  if (!sender) missing.push('CONTACT_SENDER_EMAIL');

  if (!apiKey || !recipient || !sender) {
    console.error('Contact form missing server config:', missing.join(', '));
    return NextResponse.json(
      { error: 'Contact form is not configured on the server' },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const validation = validatePayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const formData = validation.value;

  try {
    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: {
          name: 'Aliya Sayed - Contact Form',
          email: sender,
        },
        replyTo: {
          email: formData.email,
          name: formData.name,
        },
        to: [{ email: recipient, name: 'Aliya Sayed' }],
        subject: `Contact Form: ${formData.subject}`,
        htmlContent: generateEmailTemplate(formData),
      }),
    });

    if (!response.ok) {
      const rawBody = await response.text().catch(() => '');
      let errorBody: unknown = rawBody;
      try {
        errorBody = rawBody ? JSON.parse(rawBody) : null;
      } catch {
        // Keep raw text when response body is not valid JSON
      }
      console.error('Brevo API error:', response.status, errorBody);
      const message =
        typeof errorBody === 'object' && errorBody !== null && 'message' in errorBody
          ? String((errorBody as { message?: unknown }).message)
          : null;
      return NextResponse.json(
        { error: message || 'Failed to send email' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ error: 'Unexpected error sending email' }, { status: 500 });
  }
}
