// Calls to the backend. The browser talks to /api, which Next.js forwards (next.config.mjs).

/** Same shape as RegisterRequest in backend/app/schemas/auth.py. */
export type Registration = {
  account: { first_name: string; last_name: string | null; email: string; password: string };
  organization: { name: string; size: string; industry: string | null };
  site: { name: string; address: string | null; assets: string[]; annual_spend: string | null };
  accept_terms: boolean;
};

export type RegistrationResult =
  | { status: 'created' }
  | { status: 'email-used' }
  /** The API refused these fields, such as "account.email". */
  | { status: 'invalid'; fields: string[] }
  /** No usable answer: API down, network cut, unexpected error. */
  | { status: 'unavailable' };

export async function register(data: Registration): Promise<RegistrationResult> {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(20_000),
    });
    if (response.ok) return { status: 'created' };
    const error: { code?: string; fields?: { field: string }[] } = await response.json();
    if (error.code === 'email_already_used') return { status: 'email-used' };
    if (error.code === 'invalid_request') return { status: 'invalid', fields: (error.fields ?? []).map((f) => f.field) };
  } catch {
    // Falls through: whatever the cause, the visitor can only try again.
  }
  return { status: 'unavailable' };
}
