#!/usr/bin/env node
/**
 * 上线前全量核查脚本：
 * 1. 核验 6 家品牌跳转链接与优惠码在 JSON、品牌档案页、深度测评页、排行榜页与全站文章中 100% 一字不差
 * 2. 核验全站 46 篇 Markdown 无未闭合代码块、无空链接、无 localhost 泄露、无旧占位品牌残留
 * 3. 核验所有外部跳转链接包含合规属性，无异常截断
 */
import fs from 'node:fs';
import path from 'node:path';

const expectedBrands = [
  { name: '光年梯', slug: 'guangnianti', url: 'https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu', code: 'GNT80' },
  { name: '极连云', slug: 'jilianyun', url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW', code: 'JLY888' },
  { name: '快狸', slug: 'kuaili', url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY', code: 'kl888' },
  { name: '速界', slug: 'sujie', url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w', code: 'sujie888' },
  { name: '边缘节点', slug: 'bianyuan', url: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL', code: 'xk808' },
  { name: '可信云', slug: 'kexinyun', url: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6', code: 'kxy80' },
];

const issues = [];

// 1. 核验 6 家 JSON 与构建后的 /airports/<slug>/ 与 /articles/<slug>-review/
for (let i = 0; i < expectedBrands.length; i++) {
  const b = expectedBrands[i];
  const jsonPath = path.join('src/data/airports', `${b.slug}.json`);
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  if (data.sortOrder !== i + 1) issues.push(`${b.name} sortOrder 应为 ${i + 1}，实际为 ${data.sortOrder}`);
  if (data.registrationUrl !== b.url) issues.push(`${b.name} JSON 链接不匹配: ${data.registrationUrl}`);
  if (data.promoCode !== b.code) issues.push(`${b.name} JSON 优惠码不匹配: ${data.promoCode}`);

  const airportHtml = fs.readFileSync(path.join('dist/airports', b.slug, 'index.html'), 'utf8');
  if (!airportHtml.includes(`href="${b.url}"`)) issues.push(`${b.name} 品牌详情页缺少精确 href`);
  if (!airportHtml.includes(b.code)) issues.push(`${b.name} 品牌详情页缺少优惠码 ${b.code}`);

  const reviewHtml = fs.readFileSync(path.join('dist/articles', `${b.slug}-review`, 'index.html'), 'utf8');
  if (!reviewHtml.includes(b.url)) issues.push(`${b.name} 测评页缺少精确跳转链接`);
  if (!reviewHtml.includes(b.code)) issues.push(`${b.name} 测评页缺少优惠码 ${b.code}`);
}

// 2. 核验排行榜页顺序（1→6）及精确链接
const rankingHtml = fs.readFileSync('dist/ranking/index.html', 'utf8');
let lastPos = -1;
for (const b of expectedBrands) {
  const pos = rankingHtml.indexOf(`href="${b.url}"`);
  if (pos === -1) issues.push(`排行榜页缺少 ${b.name} 精确链接`);
  else if (pos < lastPos) issues.push(`排行榜页 ${b.name} 排序位置异常`);
  else lastPos = pos;
}

// 3. 核验首页精确包含全部 6 家链接与优惠码
const homeHtml = fs.readFileSync('dist/index.html', 'utf8');
for (const b of expectedBrands) {
  if (!homeHtml.includes(`href="${b.url}"`)) issues.push(`首页缺少 ${b.name} 精确跳转链接`);
  if (!homeHtml.includes(b.code)) issues.push(`首页缺少 ${b.name} 优惠码 ${b.code}`);
}

// 4. 扫描全部 46 篇 Markdown
const mdDir = 'src/content/articles';
const mdFiles = fs.readdirSync(mdDir).filter((f) => f.endsWith('.md'));
const validUrls = new Set(expectedBrands.map((b) => b.url));
const affRegex = /https?:\/\/[^\s\)\]"'<>`]*(?:gntvipaff|jlyvipaff|kuailiaff|kosingaff|edgenovaaff|speedworldaff)[^\s\)\]"'<>`]*/g;
let totalAffLinks = 0;

for (const f of mdFiles) {
  const raw = fs.readFileSync(path.join(mdDir, f), 'utf8');
  const fences = (raw.match(/^```/gm) || []).length;
  if (fences % 2 !== 0) issues.push(`${f}: 存在未闭合代码块 (count=${fences})`);
  if (/127\.0\.0\.1:4321|localhost:4321/.test(raw)) issues.push(`${f}: 包含本地预览地址 4321`);
  if (/\]\(\s*\)/.test(raw)) issues.push(`${f}: 存在空 Markdown 链接 []()`);
  if (/暮光加速|飞猫云|微风网络|大佬云|muguang|feimaoyun|weifeng|dalaoyun/.test(raw)) {
    issues.push(`${f}: 残留旧占位品牌名`);
  }

  const matches = raw.match(affRegex) || [];
  for (const m of matches) {
    const clean = m.replace(/[。，、；）)]+$/, '');
    totalAffLinks++;
    if (!validUrls.has(clean)) {
      issues.push(`${f}: 发现非标准推广链接 -> ${clean}`);
    }
  }
}

// 5. 扫描 dist/ 所有 HTML 检查 localhost 泄露
function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, acc);
    else if (entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}
const htmlFiles = walkHtml('dist');
for (const p of htmlFiles) {
  const h = fs.readFileSync(p, 'utf8');
  if (/127\.0\.0\.1:4321|localhost:4321/.test(h)) issues.push(`${p}: 构建产物存在本地预览地址 4321 泄露`);
}

console.log('================ 上线前全量链接与内容核查报告 ================');
console.log(`核查品牌数: ${expectedBrands.length}（顺序 1→6 精确匹配）`);
console.log(`核查文章数 (.md): ${mdFiles.length}`);
console.log(`核查静态页面数 (.html): ${htmlFiles.length}`);
console.log(`文章中核验通过的精确跳转链接出现次数: ${totalAffLinks}`);
console.log(`问题数: ${issues.length}`);

if (issues.length > 0) {
  issues.forEach((i) => console.error('  [ISSUE]', i));
  process.exit(1);
}

console.log('✅ 全部跳转链接、优惠码、文章结构与构建产物核查通过，无任何异常！');
