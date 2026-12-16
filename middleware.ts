import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Detects the visitor's language (Accept-Language + NEXT_LOCALE cookie) and redirects / → /fr or /en.
export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
