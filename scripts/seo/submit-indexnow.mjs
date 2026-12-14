#!/usr/bin/env node
/**
 * Bing / IndexNow URL 提交通知脚本
 * 说明：IndexNow 仅通知搜索引擎发现新建、修改或删除的 URL，不代表保证收录或排名。
 * 安全要求：INDEXNOW_KEY 仅通过环境变量或本地未入库的 .env 读取，严禁写入代码仓库。
 *
 * 用法示例：
 *   npm run indexnow                                                  (自动提交 dist/sitemap-0.xml 全部正式 URL)
 *   npm run indexnow -- https://nodechoice.blog/articles/guangnianti-review/   (提交指定更新的 URL)
 */

import fs from 'node:fs';
import path from 'node:path';

function loadDotEnv() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (k && !(k in process.env)) process.env[k] = v;
  }
}

loadDotEnv();

const host = process.env.INDEXNOW_HOST || 'nodechoice.blog';
const key = (process.env.INDEXNOW_KEY || '').trim();

if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error('[IndexNow] 未检测到有效的 INDEXNOW_KEY。');
  console.error('[IndexNow] 请先在本地 .env（不会被 Git 提交）或环境变量中配置 INDEXNOW_KEY，并在 Cloudflare Pages 环境变量中同步设置同名变量。');
  process.exit(1);
}

const keyLocation = `https://${host}/${key}.txt`;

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

console.log(`[IndexNow] 准备向 Bing / IndexNow 提交 ${urlList.length} 个正式 URL...`);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`[IndexNow] api.indexnow.org 响应状态: ${response.status} ${response.statusText}`);
if (!response.ok) {
  const body = await response.text();
  console.error('[IndexNow] 提交失败详情:', body);
  process.exit(1);
}

console.log('[IndexNow] 提交通知已完成（仅代表通知发现 URL，实际抓取与收录状态请在 Bing Webmaster Tools 中查看）。');
