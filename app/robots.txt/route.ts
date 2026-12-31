import { absolute } from '@/lib/web-address';
export function GET() {
  return new Response(
    ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', 'Sitemap: ' + absolute('/sitemap.xml'), ''].join(
      '\n',
    ),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } },
  );
}
