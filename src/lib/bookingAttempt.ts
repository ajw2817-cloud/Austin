const KEY = 'twofold-reviewed-attempt';
const UNKNOWN = 'Your request outcome is unknown. Please do not send another request, even with changed details. Call or text us to check whether it arrived before arranging another visit.';
const UNAVAILABLE = 'We cannot safely save your request attempt on this device. Please call or text us to arrange your visit.';

interface Attempt {
  reference: string;
  fingerprint: string;
  status: 'pending' | 'rejected' | 'sent';
  sentFingerprints: string[];
}

export function bookingAttemptNotice(): string {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return '';
    const attempt = JSON.parse(raw) as Attempt;
    return attempt.status === 'pending' ? UNKNOWN : '';
  } catch {
    return UNAVAILABLE;
  }
}

export async function submitReviewedRequest(
  payload: Record<string, unknown>,
  actor: string | null,
  insert: (row: Record<string, unknown>) => PromiseLike<{ error: { code?: string } | null }>,
  review: unknown,
): Promise<{ reference: string } | { error: string }> {
  if (!navigator.locks) return { error: UNAVAILABLE };
  return navigator.locks.request('twofold-reviewed-attempt', async () => {
    let attempt: Attempt;
    try {
      const raw = localStorage.getItem(KEY);
      const previous: Attempt | null = raw ? JSON.parse(raw) : null;
      if (previous && (!/^TF-[A-Z0-9]{6}$/.test(previous.reference) || !/^[a-f0-9]{64}$/.test(previous.fingerprint) || !['pending', 'rejected', 'sent'].includes(previous.status) || !Array.isArray(previous.sentFingerprints) || previous.sentFingerprints.some((value) => !/^[a-f0-9]{64}$/.test(value)))) {
        return { error: UNAVAILABLE };
      }
      if (previous?.status === 'pending') return { error: UNKNOWN };
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({ actor, payload, review })));
      const fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      if (previous?.sentFingerprints.includes(fingerprint)) {
        return { error: 'This reviewed request was already sent. Please check your existing request or contact us; it has not been sent again.' };
      }
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const reference = previous?.fingerprint === fingerprint ? previous.reference : `TF-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) => chars[byte % chars.length]).join('')}`;
      attempt = { reference, fingerprint, status: 'pending', sentFingerprints: previous?.sentFingerprints ?? [] };
      localStorage.setItem(KEY, JSON.stringify(attempt));
      if (localStorage.getItem(KEY) !== JSON.stringify(attempt)) return { error: UNAVAILABLE };
    } catch {
      return { error: UNAVAILABLE };
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        Promise.resolve(insert({ ...payload, reference: attempt.reference })),
        new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Uncertain request outcome')), 30000); }),
      ]);
      if (result.error) {
        // These database rejections prove the insert did not commit; conflicts and transport errors do not.
        if (['23514', '23502', '42501', '22P02'].includes(result.error.code ?? '')) {
          localStorage.setItem(KEY, JSON.stringify({ ...attempt, status: 'rejected' }));
          return { error: 'Your request was rejected and was not saved. Please review your details or contact us before retrying.' };
        }
        return { error: UNKNOWN };
      }
      localStorage.setItem(KEY, JSON.stringify({ ...attempt, status: 'sent', sentFingerprints: [...attempt.sentFingerprints, attempt.fingerprint] }));
      return { reference: attempt.reference };
    } catch {
      return { error: UNKNOWN };
    } finally {
      if (timer) clearTimeout(timer);
    }
  });
}
