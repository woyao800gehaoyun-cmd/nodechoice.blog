#!/usr/bin/env node
/**
 * nodechoice.blog 全站构建后质量与 SEO 自动化审计脚本
 * 检查项：首页产物、Pagefind、robots.txt、Sitemap、RSS、Title/Description 唯一性、
 *         单 H1 规范、Canonical、Robots meta、JSON-LD 合法性、全站内链死链检测、文章字数统计。
 */

import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const articlesDir = path.resolve('src/content/articles');

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const errors = [];
const warnings = [];

// 1. 关键产物检查
const requiredFiles = [
  'index.html',
  'robots.txt',
  'sitemap-index.xml',
  'rss.xml',
  '404.html',
  'pagefind/pagefind.js',
];

for (const rel of requiredFiles) {
  if (!fs.existsSync(path.join(distDir, rel))) {
    errors.push(`缺失核心构建产物: dist/${rel}`);
  }
}

// 2. robots.txt 安全检查
const robotsPath = path.join(distDir, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  if (/Disallow:\s*\/\s*$/m.test(robotsTxt)) {
    errors.push('robots.txt 存在危险的 Disallow: / 规则');
  }
  if (!robotsTxt.includes('https://nodechoice.blog/sitemap-index.xml')) {
    warnings.push('robots.txt 未包含正式域名 sitemap-index.xml 地址');
  }
}

// 3. 遍历所有 HTML 页面做 SEO / JSON-LD / 内链审计
const htmlFiles = walkHtml(distDir);
const titleMap = new Map();
const descMap = new Map();
let jsonLdCount = 0;
let brokenLinks = [];

for (const file of htmlFiles) {
  const relPath = '/' + path.relative(distDir, file).replace(/\\/g, '/');
  const routePath = relPath === '/index.html' ? '/' : relPath.replace(/\/index\.html$/, '/');
  const is404 = routePath === '/404.html' || routePath === '/404/';
  const html = fs.readFileSync(file, 'utf8');

  // Title
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) {
    errors.push(`${routePath}: 缺少 <title>`);
  } else {
    const t = titleMatch[1].trim();
    if (!is404) {
      if (titleMap.has(t)) {
        errors.push(`重复 Title: "${t}" 同时出现在 ${titleMap.get(t)} 与 ${routePath}`);
      } else {
        titleMap.set(t, routePath);
      }
    }
  }

  // Meta description
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || !descMatch[1].trim()) {
    errors.push(`${routePath}: 缺少有效的 meta description`);
  } else if (!is404) {
    const d = descMatch[1].trim();
    if (descMap.has(d)) {
      errors.push(`重复 Description: ${descMap.get(d)} 与 ${routePath}`);
    } else {
      descMap.set(d, routePath);
    }
  }

  // Robots meta
  const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  if (!is404 && (!robotsMeta || robotsMeta[1] !== 'index, follow')) {
    errors.push(`${routePath}: 非404页面 robots meta 异常 (${robotsMeta?.[1] || '缺失'})`);
  }

  // Canonical
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!canonMatch || !canonMatch[1].startsWith('https://nodechoice.blog/')) {
    errors.push(`${routePath}: Canonical 缺失或域名错误 (${canonMatch?.[1] || '缺失'})`);
  }

  // H1 数量检查
  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`${routePath}: 应有且仅有 1 个 <h1>，实际为 ${h1Matches.length}`);
  }

  // JSON-LD 语法检查
  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (!parsed['@type']) {
        errors.push(`${routePath}: JSON-LD 缺少 @type`);
      }
      jsonLdCount++;
    } catch (e) {
      errors.push(`${routePath}: JSON-LD 解析失败 (${e.message})`);
    }
  }

  // 站内链接存在性检查
  const hrefs = [...html.matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith('/_astro/') || href.startsWith('/pagefind/') || href.startsWith('/icons/')) continue;
    if (href === '/') continue;
    const clean = href.replace(/\/$/, '');
    const candidateFile = path.join(distDir, clean);
    const candidateIndex = path.join(distDir, clean, 'index.html');
    if (!fs.existsSync(candidateFile) && !fs.existsSync(candidateIndex)) {
      brokenLinks.push(`${routePath} -> ${href}`);
    }
  }
}

if (brokenLinks.length > 0) {
  const uniqueBroken = [...new Set(brokenLinks)];
  errors.push(`发现 ${uniqueBroken.length} 处站内死链:\n  - ` + uniqueBroken.slice(0, 20).join('\n  - '));
}

// 4. 文章数量与中文字数统计
const mdFiles = fs.existsSync(articlesDir)
  ? fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'))
  : [];
let totalChars = 0;
let minChars = Infinity;
let maxChars = 0;

for (const f of mdFiles) {
  const raw = fs.readFileSync(path.join(articlesDir, f), 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '');
  const zhCount = (body.match(/[\u4e00-\u9fa5]/g) || []).length;
  totalChars += zhCount;
  if (zhCount < minChars) minChars = zhCount;
  if (zhCount > maxChars) maxChars = zhCount;
}

console.log('================ nodechoice.blog 全站质量审计报告 ================');
console.log(`生成 HTML 页面总数: ${htmlFiles.length}`);
console.log(`独立文章总数 (.md): ${mdFiles.length}`);
console.log(`文章中文字数总计: ${totalChars.toLocaleString()} 字（单篇范围: ${minChars === Infinity ? 0 : minChars} ~ ${maxChars} 字）`);
console.log(`JSON-LD 结构化数据块总数: ${jsonLdCount}`);
console.log(`站内死链数: ${brokenLinks.length}`);
console.log(`警告数: ${warnings.length}`);
console.log(`错误数: ${errors.length}`);

if (warnings.length > 0) {
  console.log('\n[警告]');
  warnings.forEach((w) => console.log(' -', w));
}

if (errors.length > 0) {
  console.error('\n[错误]');
  errors.forEach((e) => console.error(' -', e));
  process.exit(1);
}

console.log('\n✅ 全站 SEO、结构化数据、内链与构建产物审计全部通过！');
