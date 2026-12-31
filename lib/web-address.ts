// Keep all canonical, share and sitemap URLs on the same verified origin.
// Update this once if the public launch uses a custom domain.
export const siteOrigin = 'https://paircade-date-night.arbszn.chatgpt.site';
export const absolute = (path: string) => siteOrigin + path;

export function protectPrivateResponses(url: URL, response: Response) {
  const privatePath =
    url.pathname === '/api' ||
    url.pathname.startsWith('/api/') ||
    url.searchParams.has('room') ||
    url.pathname === '/callback' ||
    url.pathname === '/signin-with-chatgpt' ||
    url.pathname === '/signout-with-chatgpt';
  if (!privatePath && !response.headers.get('Content-Type')?.startsWith('text/html')) return response;
  const result = new Response(response.body, response);
  // Calls can enter a room without reloading the page.
  result.headers.set('Referrer-Policy', 'no-referrer');
  if (privatePath) {
    result.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    result.headers.set('Cache-Control', 'private, no-store');
  }
  return result;
}
