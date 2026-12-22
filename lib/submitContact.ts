import { trackEvent } from '@/lib/analytics';

export type TContactKind = 'contact' | 'demo' | 'newsletter';

export interface IContactPayload {
  kind: TContactKind;
  email: string;
  name?: string;
  organization?: string;
  phone?: string;
  service?: string;
  message?: string;
  website?: string;
  startedAt?: number;
}

/** Posts to /api/contact. Returns null on success, or an error message to show. */
export async function submitContact(payload: IContactPayload): Promise<string | null> {
  try {
    const res = await fetch('/api/contact/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      trackEvent(payload.kind === 'newsletter' ? 'newsletter_signup' : 'generate_lead', {
        form_type: payload.kind,
        service: payload.service || undefined,
      });
      return null;
    }
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return data.error ?? 'Your message could not be sent.';
  } catch {
    return 'Your message could not be sent. Check your connection and try again.';
  }
}
