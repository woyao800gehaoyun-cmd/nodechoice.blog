#!/usr/bin/env node
/**
 * 构建期安全生成 IndexNow 验证文件 dist/<INDEXNOW_KEY>.txt
 * 说明：密钥仅通过环境变量（Cloudflare Pages 环境变量或本地 .env）注入，绝不写入 Git 仓库。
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

const key = (process.env.INDEXNOW_KEY || '').trim();
if (!key) {
  console.log('[IndexNow] 未设置 INDEXNOW_KEY 环境变量，跳过生成验证文件（可在 Cloudflare Pages 环境变量中配置）。');
  process.exit(0);
}

if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error('[IndexNow] INDEXNOW_KEY 格式不合法（需为 8–128 位字母、数字或连字符）。');
  process.exit(1);
}

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  console.error('[IndexNow] dist 目录不存在，请先运行 astro build。');
  process.exit(1);
}

fs.writeFileSync(path.join(distDir, `${key}.txt`), key, 'utf8');
console.log('[IndexNow] 已在 dist/ 安全生成 IndexNow 密钥验证文件（密钥值未输出到日志）。');
