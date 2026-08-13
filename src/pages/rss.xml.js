import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
export async function GET(context) {
  const postDate = (post) => post.data.publishedAt ?? post.data.published ?? new Date(0);
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort((a, b) => postDate(b).valueOf() - postDate(a).valueOf());
  return rss({ title: 'EchoSpace', description: 'Echo HaoRan 的技术博客。', site: context.site, items: posts.map(post => ({ title: post.data.title, description: post.data.description, pubDate: postDate(post), link: `/posts/${post.id.replace(/\.md$/, '')}/` })) });
}
