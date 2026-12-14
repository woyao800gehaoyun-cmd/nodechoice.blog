#!/usr/bin/env node
/**
 * 在本地未入库的 .env 中生成随机 32 位十六进制 IndexNow Key（如尚未存在）
 * 严禁将 .env 或生成的密钥提交至 GitHub 仓库。
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve('.env');
let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

if (/^INDEXNOW_KEY=[a-zA-Z0-9-]{8,128}/m.test(content)) {
  console.log('[IndexNow] 本地 .env 已存在 INDEXNOW_KEY，未覆盖。');
  process.exit(0);
}

const key = crypto.randomBytes(16).toString('hex');
if (/^INDEXNOW_KEY=/m.test(content)) {
  content = content.replace(/^INDEXNOW_KEY=.*$/m, `INDEXNOW_KEY=${key}`);
} else {
  content = `${content.trimEnd()}\nINDEXNOW_KEY=${key}\nINDEXNOW_HOST=nodechoice.blog\n`.trimStart();
}

fs.writeFileSync(envPath, content, 'utf8');
console.log('[IndexNow] 已在本地 .env（已加入 .gitignore）中生成 32 位随机 INDEXNOW_KEY。');
console.log('[IndexNow] 下一步：请将 .env 中的 INDEXNOW_KEY 复制到 Cloudflare Pages 环境变量，重新部署后即可运行 npm run indexnow。');
