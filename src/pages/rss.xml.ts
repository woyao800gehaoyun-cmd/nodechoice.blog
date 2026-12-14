import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const articles = (await getCollection('articles')).sort((a, b) =>
    b.data.updatedAt.localeCompare(a.data.updatedAt)
  );

  return rss({
    title: '节点精选｜2026机场推荐与网络节点图鉴',
    description:
      '节点精选（nodechoice.blog）持续更新机场品牌资料核验、中转与BGP线路图鉴、原生IP、代理协议百科及全平台客户端使用指南。',
    site: context.site || 'https://nodechoice.blog',
    items: articles.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.updatedAt),
      description: post.data.description,
      link: `/articles/${post.id}/`,
      categories: [post.data.category, post.data.cluster],
    })),
    customData: '<language>zh-cn</language>',
  });
}
