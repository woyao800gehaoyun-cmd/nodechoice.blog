#!/usr/bin/env node
/**
 * Bing / IndexNow URL 提交通知脚本
 * 说明：IndexNow 仅通知搜索引擎发现新建、修改或删除的 URL，不代表保证收录或排名。
 * 安全要求：INDEXNOW_KEY 必须通过环境变量注入，严禁写入代码仓库。
 *
 * 用法示例：
 *   INDEXNOW_KEY=<your-key> node scripts/seo/submit-indexnow.mjs
 *   INDEXNOW_KEY=<your-key> node scripts/seo/submit-indexnow.mjs https://nodechoice.blog/articles/2026-airport-recommendation-guide/
 */

import fs from 'node:fs';
import path from 'node:path';

const host = process.env.INDEXNOW_HOST || 'nodechoice.blog';
const key = process.env.INDEXNOW_KEY || '';
const keyLocation = `https://${host}/${key}.txt`;

if (!key || key.length < 8) {
  console.error('[IndexNow] 未检测到有效的环境变量 INDEXNOW_KEY。');
  console.error('[IndexNow] 请先在本地生成 32 位十六进制密钥，并在部署环境中配置对应的 /<key>.txt 验证文件。');
  process.exit(1);
}

let urlList = process.argv.slice(2).filter((u) => u.startsWith(`https://${host}/`));

if (urlList.length === 0) {
  const sitemapPath = path.resolve('dist/sitemap-0.xml');
  if (!fs.existsSync(sitemapPath)) {
    console.error('[IndexNow] 未找到 dist/sitemap-0.xml，请先运行 npm run build 或在命令行传入 URL。');
    process.exit(1);
  }
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  urlList = matches.filter((u) => u.startsWith(`https://${host}/`));
}

if (urlList.length === 0) {
  console.error('[IndexNow] 没有可提交的 URL。');
  process.exit(1);
}

const payload = {
  host,
  key,
  keyLocation,
  urlList,
};

console.log(`[IndexNow] 准备向 api.indexnow.org 提交 ${urlList.length} 个 URL...`);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`[IndexNow] 响应状态: ${response.status} ${response.statusText}`);
if (!response.ok) {
  const body = await response.text();
  console.error('[IndexNow] 提交失败详情:', body);
  process.exit(1);
}
console.log('[IndexNow] 提交通知已完成（仅代表通知发现，收录状态请在 Bing Webmaster Tools 中观察）。');
