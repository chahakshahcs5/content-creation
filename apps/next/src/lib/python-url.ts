/**
 * Normalizes the Python API URL to ensure valid protocol and clean endpoints.
 * Handles inputs like:
 * - content-creation-api.vercel.app -> https://content-creation-api.vercel.app
 * - https://content-creation-api.vercel.app/ -> https://content-creation-api.vercel.app
 * - localhost:8000 -> http://localhost:8000
 */
export function getPythonApiUrl(endpoint: string = ''): string {
  let base = (process.env.PYTHON_API_URL || 'http://localhost:8000').trim();

  // If protocol is missing, add https:// (or http:// for localhost)
  if (!base.startsWith('http://') && !base.startsWith('https://')) {
    if (base.includes('localhost') || base.includes('127.0.0.1')) {
      base = `http://${base}`;
    } else {
      base = `https://${base}`;
    }
  }

  // Remove trailing slashes
  base = base.replace(/\/+$/, '');

  // Ensure endpoint starts with single slash if provided
  if (!endpoint) return base;
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${cleanEndpoint}`;
}
