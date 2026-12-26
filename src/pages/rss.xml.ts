import rss from '@astrojs/rss';
import { base, writing } from '../library';

export async function GET({ site }) {
  return rss({
    title: 'Wu Fei · Writing',
    description: 'AI agents and software engineering · 吴非的文章',
    site: new URL(base, site),
    items: (await writing()).map(({id, data}) => ({
      title: data.title, description: data.summary, pubDate: data.date,
      link: base + 'writing/' + id + '/',
    })),
  });
}
