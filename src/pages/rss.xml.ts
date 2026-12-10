import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '@/data/site';

export async function GET() {
  const articles = await getCollection('articles', ({ data }) => data.status === 'ready');
  return rss({
    title: `${SITE.name} (${SITE.enName})`,
    description: SITE.description,
    site: SITE.url,
    items: articles.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.publishedAt),
      description: post.data.description,
      link: post.data.permalink,
    })),
    customData: '<language>zh-CN</language>',
  });
}
