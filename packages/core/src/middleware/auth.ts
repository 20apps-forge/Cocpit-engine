import type { AuthOptions } from '@cocpit/types';

/**
 * Verify the request carries a valid auth token.
 * Returns a 401 Response when unauthorized, or null when allowed.
 */
export async function checkAuth(
  request: Request,
  auth: AuthOptions,
): Promise<Response | null> {
  const header = (auth.header ?? 'authorization').toLowerCase();
  const provided = request.headers.get(header);
  if (!provided) {
    return new Response('Unauthorized', { status: 401 });
  }

  const token = provided.replace(/^bearer\s+/i, '');

  if (typeof auth.token === 'string') {
    if (token !== auth.token) {
      return new Response('Unauthorized', { status: 401 });
    }
    return null;
  }

  if (typeof auth.token === 'function') {
    const ok = await auth.token(token);
    if (!ok) {
      return new Response('Unauthorized', { status: 401 });
    }
    return null;
  }

  // auth enabled but no token configured — allow through
  return null;
}
