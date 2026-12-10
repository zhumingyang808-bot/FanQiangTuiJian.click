import type { APIRoute } from 'astro';
import { SITE } from '@/data/site';

export const GET: APIRoute = () => {
  const body = SITE.isIndexable
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /search/',
        '',
        `Sitemap: ${SITE.url}/sitemap-index.xml`,
      ].join('\n')
    : [
        'User-agent: *',
        'Disallow: /',
        '',
        `# Preview / non-indexable build (PUBLIC_INDEXABLE=${SITE.isIndexable})`,
      ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
