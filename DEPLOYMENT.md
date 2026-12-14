# nodechoice.blog 部署与搜索引擎接入指南

## 1. Cloudflare Pages 正式构建配置（勿混用 Workers 配置）

在 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** 中连接本项目 GitHub 仓库：

| 配置项 | 推荐值 |
| :--- | :--- |
| 生产分支 | `main` |
| 构建命令（Build command） | `npm run build` |
| 构建输出目录（Build output directory） | `dist` |
| 根目录（Root directory） | `/` |
| Node.js 版本环境变量 | `NODE_VERSION=22` |
| 正式自定义域名 | `nodechoice.blog`（HTTPS 强制开启） |

> `npm run build` 会顺序执行 `astro build` 与 `npx pagefind --site dist --output-subdir pagefind`，构建完成后 `dist/` 中已包含 `index.html`、`sitemap-index.xml`、`robots.txt`、`rss.xml` 与完整中文搜索索引 `pagefind/`。

## 2. Bing Webmaster Tools 与 IndexNow 接入

1. 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters) 添加站点 `https://nodechoice.blog/` 并完成验证。
2. 提交 Sitemap：`https://nodechoice.blog/sitemap-index.xml`。
3. 如需启用 IndexNow 自动通知：
   - 在本地生成一个 32 位十六进制随机密钥（例如使用 `node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"`）。
   - **不要将密钥提交到公开仓库**；在安全部署流程中生成 `dist/<KEY>.txt`（内容为 `<KEY>`）并注入环境变量 `INDEXNOW_KEY`。
   - 发布或修改文章后执行：`INDEXNOW_KEY=<你的密钥> npm run indexnow`。
   - 注意：IndexNow 仅通知搜索引擎发现新 URL，不代表保证收录或排名。

## 3. Google Search Console 接入

1. 登录 [Google Search Console](https://search.google.com/search-console) 添加域资源 `nodechoice.blog`。
2. 提交 Sitemap：`https://nodechoice.blog/sitemap-index.xml`。
3. 使用「网址检查」确认首页与核心文章移动端可用性及抓取状态。
