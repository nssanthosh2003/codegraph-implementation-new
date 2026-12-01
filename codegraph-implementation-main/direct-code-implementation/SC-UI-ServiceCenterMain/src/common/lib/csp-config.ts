/**
 * Runtime CSP Configuration
 * Read from environment variables - can be changed in Azure without rebuild
 * 
 * Environment Variables:
 * - CSP_SCRIPT_SRC: Controls script loading sources
 * - CSP_CONNECT_SRC: Controls where data can be fetched from
 * - CSP_FORM_ACTION: Controls form submission targets
 * - CSP_STYLE_SRC: Controls stylesheet sources
 * - CSP_IMG_SRC: Controls image sources
 * - CSP_FONT_SRC: Controls font sources
 */

export const getCSPDirectives = (): Record<string, string> => {
  const isProduction = process.env.NODE_ENV === 'production';

  const normalizeCspSourceList = (rawValue: string): string => {
    return rawValue
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((token) => {
        const cleanedToken = token.replace(/^'+|'+$/g, '');
        if (!cleanedToken) {
          return '';
        }

        // CSP keywords must be single-quoted; other sources must not be quoted.
        if (cleanedToken === 'self' || cleanedToken === 'none' || cleanedToken.startsWith('unsafe-')) {
          return `'${cleanedToken}'`;
        }

        return cleanedToken;
      })
      .filter(Boolean)
      .join(' ');
  };

  const fromEnvOrDefault = (envValue: string | undefined, fallback: string): string => {
    const value = envValue?.trim() ? envValue : fallback;
    return normalizeCspSourceList(value);
  };

  const ensureSourceToken = (sourceList: string, token: string): string => {
    const normalizedToken = normalizeCspSourceList(token);
    const normalizedList = normalizeCspSourceList(sourceList);
    const tokens = normalizedList.split(/\s+/).filter(Boolean);

    if (!tokens.includes(normalizedToken)) {
      tokens.push(normalizedToken);
    }

    return tokens.join(' ');
  };

  // Read from env or use defaults
  const scriptSrc = fromEnvOrDefault(
    process.env.CSP_SCRIPT_SRC,
    isProduction ? "'self' 'unsafe-inline'" : "'self' 'unsafe-inline' 'unsafe-eval'"
  );

  // Next.js dev tooling (React Refresh/SWC) requires eval in development.
  const runtimeScriptSrc = isProduction ? scriptSrc : ensureSourceToken(scriptSrc, "'unsafe-eval'");

  const connectSrc = fromEnvOrDefault(
    process.env.CSP_CONNECT_SRC,
    isProduction ? "'self' https:" : "'self' http: https: ws: wss:"
  );

  const formAction = fromEnvOrDefault(
    process.env.CSP_FORM_ACTION,
    "'self' https://*.accounts.amadeus.com https://login.microsoftonline.com"
  );

  const styleSrc = fromEnvOrDefault(
    process.env.CSP_STYLE_SRC,
    "'self' 'unsafe-inline' https://fonts.googleapis.com"
  );

  const imgSrc = fromEnvOrDefault(process.env.CSP_IMG_SRC, "'self' data: blob:");

  const fontSrc = fromEnvOrDefault(
    process.env.CSP_FONT_SRC,
    "'self' data: https://fonts.gstatic.com"
  );

  return {
    'default-src': normalizeCspSourceList("'self'"),
    'script-src': runtimeScriptSrc,
    'style-src': styleSrc,
    'img-src': imgSrc,
    'font-src': fontSrc,
    'object-src': normalizeCspSourceList("'none'"),
    'frame-ancestors': normalizeCspSourceList("'none'"),
    'base-uri': normalizeCspSourceList("'self'"),
    'form-action': formAction,
    'connect-src': connectSrc,
  };
};

export const buildCSPHeader = (directives: Record<string, string>): string => {
  return Object.entries(directives)
    .map(([key, value]) => `${key} ${value}`)
    .join('; ');
};
