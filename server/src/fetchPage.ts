/**
 * Only Wikipedia pages are allowed. Accepting any URL would let anyone use
 * this server to make requests to arbitrary hosts (SSRF).
 */
export function isWikipediaUrl(input: string): boolean {
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && /(^|\.)wikipedia\.org$/.test(url.hostname);
  } catch {
    return false;
  }
}

/** Downloads the page HTML. Wikipedia asks API clients to send a descriptive User-Agent. */
export async function fetchPage(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'wiki-table-plotter/1.0 (coding challenge)' },
  });
  if (!response.ok) {
    throw new Error(`Could not load page (HTTP ${response.status})`);
  }
  return response.text();
}
