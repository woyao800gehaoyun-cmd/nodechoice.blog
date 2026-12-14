---
title: "sing-box 客户端完整使用教程（2026）：跨平台安装、JSON 订阅配置与分流实战"
seoTitle: "sing-box客户端完整使用教程（2026）：全平台部署、订阅导入与排错｜节点精选"
description: "2026 年 sing-box 客户端全平台实战指南，涵盖 Linux、Windows、macOS、Android 与 iOS 官方客户端部署，详解原生 JSON 订阅获取、新版 rule-set 配置结构、TUN 虚拟网卡防失联与 systemd 守护运行。"
category: "客户端指南"
cluster: "Linux专题"
primaryKeyword: "sing-box客户端教程"
secondaryKeywords:
  - "sing-box使用教程"
  - "sing-box配置"
  - "sing-box导入机场订阅"
  - "Linux sing-box"
  - "sing-box TUN模式"
tags:
  - "sing-box客户端教程"
  - "sing-box"
  - "Linux机场客户端"
  - "代理协议"
publishedAt: "2026-12-14"
updatedAt: "2026-12-14"
featured: false
popular: false
relatedSlugs:
  - "linux-airport-clients-guide"
  - "ios-airport-clients-guide"
  - "airport-subscription-import-tutorial"
  - "airport-connection-failed-troubleshooting"
  - "airport-subscription-failed-troubleshooting"
  - "2026-airport-recommendation-guide"
faqs:
  - q: "sing-box 和 Clash（Mihomo）相比有什么优势和门槛？"
    a: "sing-box 是从零设计的现代化通用代理平台，架构统一、内存占用低、对 VLESS Reality / Hysteria2 / TUIC / ShadowTLS 等新协议原生支持极佳，且提供免费开源的官方全平台客户端（含 iOS、Android、macOS）。主要门槛在于它使用严格的 JSON 配置格式，且并非所有老牌机场都原生提供 sing-box 订阅链接。"
  - q: "机场后台没有 sing-box 订阅选项，怎么把普通订阅导入 sing-box？"
    a: "优先联系或查看机场文档是否支持在订阅 URL 后拼接参数返回 sing-box 格式；如果机场仅提供 Clash YAML 或 Base64 通用订阅，可以通过支持 sing-box 模板的可信订阅转换工具（或自建转换服务）生成远程 JSON 订阅链接再导入。"
  - q: "sing-box 升级大版本后，为什么旧的配置文件突然报错无法启动？"
    a: "sing-box 迭代节奏较快，部分大版本（如 1.11 / 1.12 及之后版本）会弃用或重构旧版字段（例如 geoip/geosite 全面转向 rule-set 规则集、部分 inbound 嗅探字段迁移到路由规则中）。升级前务必用 sing-box check -c config.json 校验语法，并同步更新订阅模板。"
  - q: "在 Linux 上运行 sing-box 必须用 root 权限吗？"
    a: "如果只监听 1024 以上的本地混合代理端口（如 127.0.0.1:7890），普通用户权限即可运行；如果需要开启 TUN 虚拟网卡接管全局流量，则需要 CAP_NET_ADMIN 权限，推荐通过官方 systemd 单元文件托管运行，既安全又稳定。"
howToSteps:
  - "根据设备平台选择对应官方客户端（Linux/Server CLI、SFA、SFI、SFM 等）"
  - "从机场后台获取原生 sing-box JSON 订阅，或使用适配当前版本的转换模板生成"
  - "使用 sing-box check 命令校验配置文件合法性，确认不存在已弃用字段"
  - "配置本地 mixed 入站端口或 TUN 虚拟网卡，启用规则集（rule-set）实现分流"
  - "通过 systemd（Linux）或官方图形开关启动服务，并检查日志与实际连通性"
---

> **核心结论（快速回答）：** **sing-box** 是 2026 年最具代表性的新一代开源通用代理内核，一套核心能力横跨 **Linux、Windows、macOS、Android（SFA）与 iOS（SFI）**。它的核心优势是**免费开源、内存占用极低、对 VLESS Reality / Hysteria2 / TUIC 等现代协议原生支持度拉满**；唯一需要跨过的门槛是 **严格的 JSON 配置文件语法与版本字段对齐**。如果你还在对比 Linux 下的其他方案，可以先看[2026 Linux 机场客户端完整指南](/articles/linux-airport-clients-guide/)，或到[全平台客户端总览](/clients/)做横向筛选。

说句实在话，几年前大家一提代理客户端，默认条件反射就是 Windows 上装 Clash、iOS 上花 2.99 美元买小火箭、安卓上装 v2rayNG。但从 2024 年底到 2026 年，越来越多折腾 Linux 桌面、软路由、甚至追求「全设备一套配置逻辑」的人，开始认真转向 **sing-box**。

原因其实非常现实：一方面，老牌 Clash 原版停更之后，生态分化成了 Mihomo（原 Clash Meta）和 sing-box 两条主力路线；另一方面，sing-box 的作者从一开始就把多平台官方客户端（Apple 全家桶 + Android + Linux 二进制）都纳入了统一架构。你在 iPhone 上免费装一个官方 SFI，在 Ubuntu 笔记本上跑同一个内核的 systemd 服务，两边的分流规则集（`.srs`）甚至可以共用一套逻辑，不用再为不同端维护三四套互相打架的规则。

不过我也必须把丑话说在前面：**sing-box 不是那种「闭着眼睛点两下就永远不用管」的傻瓜软件。** 它对配置文件的语法要求近乎洁癖，升级大版本时经常会把旧字段直接判死刑。我自己就经历过一次半夜 `apt upgrade` 顺手把服务器上的 sing-box 从旧版本升上去，结果第二天早上终端代理全挂，查日志才发现旧版 `geosite` 字段已经被彻底移除。

这篇文章就是把我自己在 Linux、macOS、iOS、Android 和 Windows 上折腾 sing-box 的完整实操经验、踩过的坑和排错套路全部摊开来讲，照着做能帮你省下至少半天查报错的时间。

---

## 一、先搞清楚 sing-box 的全平台家族：别下错客户端

新手接触 sing-box 的第一个困惑通常是：去 GitHub 或应用商店一搜，冒出来一堆叫 SFA、SFI、SFM、GUI.for.SingBox、Hiddify、NekoBox 的东西，到底哪个才是正主？

简单划分一下，sing-box 的生态分为「**官方直出全家桶**」和「**第三方图形壳**」两大阵营。

| 运行平台 | 推荐形态 / 客户端名称 | 获取途径 | 适合人群与核心特点 |
| :--- | :--- | :--- | :--- |
| **Linux（服务器 / 桌面 CLI）** | `sing-box` 官方二进制 / 官方软件源 | 官方 APT/RPM 仓库、AUR、GitHub Release | 开发者、运维、Linux 桌面老手；内存占用常年 15–30MB，原生 systemd 托管最稳 |
| **iOS / iPadOS / tvOS** | **sing-box VT（简称 SFI）** | 海外区 App Store 免费下载 | 苹果生态里少见的免费开源全协议客户端，支持 Apple TV，省去付费门槛 |
| **macOS** | **sing-box（简称 SFM）** | 海外区 App Store 或官方独立版 DMG | 原生 Swift 界面，比 Electron 壳子省电得多，同时支持系统代理与 TUN |
| **Android** | **sing-box（简称 SFA）** | Google Play / GitHub Release APK | 轻量省电，原生支持远程 JSON 订阅自动更新，后台存活率高 |
| **Windows / Linux 桌面 GUI** | **v2rayN（切 sing-box 内核）** 或 **GUI.for.SingBox** | 各项目官方 GitHub Release | 不想手写 JSON 的桌面用户，可视化切换节点、看延迟、管订阅 |

这里有几个选型上的大实话，提前帮你避坑：

1. **苹果端（iOS / macOS）优先用官方 SFI / SFM**：很多人习惯了 iOS 付费买 [Shadowrocket](/articles/shadowrocket-tutorial/) 或 [Stash](/articles/stash-tutorial/)，但如果你手里正好没有外区礼品卡，或者你本来就习惯 sing-box 的规则体系，官方免费开源的 SFI 绝对够用。需要注意的是，macOS 上有两个版本——App Store 版和官方独立分发版（Standalone）。**如果你需要开启 TUN 虚拟网卡接管终端和全局流量，建议看清独立版与商店版的权限说明**，独立版在本地脚本和权限管理上往往更顺手。
2. **Windows 用户没必要硬啃纯命令行**：虽然官方也发 Windows 版的 `sing-box.exe`，但你在 Windows 上既要配开机自启服务、又要手动改系统代理开关，平时切个日本节点还得打开网页控制面板，体验实在太反人类。Windows 桌面直接用 [v2rayN](/articles/v2rayn-tutorial/) 并把核心切换为 sing-box，或者直接用 [Clash Verge Rev](/articles/clash-verge-tutorial/) 跑 Mihomo 内核，日常幸福感高得多。
3. **Linux 桌面用户看习惯分流**：如果你平时就常驻终端、习惯用 `systemctl` 和 `journalctl` 管一切，原生 `sing-box` 二进制 + 本地轻量 Web 面板（如 MetacubeXD / Yacd）是最干净优雅的组合；如果你更喜欢托盘图标点一点就切节点，可以参考[Linux 机场客户端完整指南](/articles/linux-airport-clients-guide/)搭配图形客户端。

---

## 二、入手前的核心门槛：sing-box 订阅从哪来？

装完客户端之后，90% 的新手会卡在第二步：**机场后台给的订阅链接导不进去，或者导进去直接报 JSON 解析错误。**

这并不是你操作有问题，而是格式天生不兼容。Clash 系列吃的是 YAML，小火箭和 v2rayNG 吃的是 Base64 节点列表，而 **sing-box 官方客户端只认符合它自身 Schema 规范的 JSON 配置文件**。想要拿到能用的 sing-box 订阅，目前只有三条路：

### 路径一：直接获取机场原生 sing-box 订阅（最省心，强烈首选）
2026 年越来越多跟进新协议的机场，已经在用户面板里单独放了「复制 sing-box 订阅」按钮，或者支持「智能 User-Agent 识别」——也就是后台只给一条统一订阅地址，当你用 SFI / SFA / SFM 去拉取时，机场后端识别到请求头里的 `SFI` / `SFA` / `sing-box` 标识，自动下发一份适配好的 JSON 配置。

如果你正在挑机场、又打算长期拿 sing-box 当主力客户端，下单前最好确认清楚对方是否原生支持（选型方法可以看[2026 机场推荐完整指南](/articles/2026-airport-recommendation-guide/)，或去[品牌数据库](/brands/)核对各家公开资料）。

### 路径二：检查机场是否支持 URL 拼接参数
有些机场的后台页面虽然只写了「Clash 订阅」和「通用订阅」，但它们底层的面板（比如较新版本的 V2Board、Xboard、SSPanel 魔改版）其实已经内置了 sing-box 输出接口，只是前端没画按钮。你可以翻一下机场的帮助文档或工单问客服，看看在原订阅链接后面加上 `&flag=sing-box` 或类似参数，能不能直接吐出 JSON。

### 路径三：通过开源订阅转换工具生成远程 JSON（折中方案）
如果老牌机场确实只给 Clash YAML 或 Base64 订阅，就必须经过一层转换，把节点信息塞进一份适配当前 sing-box 版本的 JSON 模板里。

这里必须划一条**安全红线**：**千万别随便在搜索引擎里找一个来历不明的「免费在线 sing-box 订阅转换网站」，把自己的机场订阅链接直接贴进去。**

为什么？因为你的机场订阅链接里带着你的个人认证 Token，对方服务器在帮你拉取和转换配置的那一瞬间，就能明文看到你账号下所有服务器的 IP、端口、UUID 和密码。行业里隔三差五就有免费公共转换站记录日志、拿用户订阅去跑爬虫甚至转卖流量的事。关于订阅防泄露的更多规矩，强烈建议读一遍[机场订阅导入完整教程](/articles/airport-subscription-import-tutorial/)里的安全章节。

更稳妥的做法是：
- 优先使用机场官方自己提供的转换后端；
- 如果你手里有闲置 VPS 或本地 Linux 机器，自己用 Docker 跑一个开源的 `sub-store` 或 `sing-box-subscribe` 转换服务，只在内网或带鉴权的环境给自己用；
- 转换时**务必核对模板对应的 sing-box 版本号**。拿 1.8 时代的旧模板生成出来的 JSON，喂给 2026 年的 1.12+ 客户端，十有八九会当场报错罢工。

---

## 三、Linux 环境生产级部署实战（CLI + systemd）

Linux 是 sing-box 发挥实力最舒服的主场。无论你是 Ubuntu / Debian 桌面开发者，还是在旁路由、开发机上挂代理加速 `git clone`、`docker pull`、`pip` 和 `npm`，下面这套标准流程都能一次跑通。

### 第一步：用官方软件源安装（别随便用过时的发行版默认源）
很多发行版自带仓库里的版本落后半年以上，直接用 sing-box 官方维护的包源或官方安装方式最稳妥。以最常见的 Debian / Ubuntu 为例，配置好官方 APT 源并安装 `sing-box` 后，第一件事是检查版本号和编译特性标签：

```bash
sing-box version
```

你会看到类似下面这样的输出（重点看 `Tags:` 那一行）：
- `with_gvisor`：支持用户态协议栈，跑 TUN 模式必备；
- `with_quic`：支持 Hysteria2 / TUIC / QUIC 传输，没这个标签碰到 Hysteria2 节点直接报错；
- `with_utls`：支持 TLS 指纹伪装，跑 VLESS Reality 必备；
- `with_clash_api`：支持本地开启 Clash 兼容控制面板，方便你在浏览器里可视化切节点和测延迟；
- `with_dhcp` / `with_wireguard`：按需使用的扩展能力。

官方预编译包默认都把这些核心标签打齐了。但如果你是在某些冷门架构设备上自己从源码编译，或者装了第三方精简包，一旦缺了 `with_quic` 或 `with_utls`，导入现代机场订阅就会提示不支持对应协议。

### 第二步：把配置文件放进标准目录，先做语法体检
官方 systemd 服务默认读取 `/etc/sing-box/config.json`。当你从机场下载好 JSON 配置并放到这个路径后，**千万别急着 `systemctl start`，先跑一遍官方自带的检查命令**：

```bash
sing-box check -c /etc/sing-box/config.json
```

这一步能帮你拦下 80% 的低级故障：
- **终端没有任何输出，且 `echo $?` 返回 `0`**：恭喜，JSON 语法和字段规范全部过关。
- **提示 `invalid character` 或 `unexpected end of JSON input`**：说明文件下载残缺了（比如订阅链接其实返回了一个 Cloudflare 5 秒盾的 HTML 页面，或者手动编辑时多打/少打了一个逗号）。
- **提示 `unknown field` 或 `deprecated` 报错**：说明你的配置模板版本落后于当前安装的 sing-box 内核版本，具体怎么修我们放在第四节详细拆解。

### 第三步：用 systemd 托管运行，而不是开个终端窗口挂前台
新手常干的一件事是在终端里直接敲 `sing-box run -c config.json`，结果一关 SSH 窗口或者电脑一休眠进程就没了。用官方自带的 `systemd` 服务单元管理，不仅开机自启、崩溃自动拉起，还能做到权限最小化：

```bash
sudo systemctl enable --now sing-box
sudo systemctl status sing-box
```

盯着输出里的 `Active:` 这一行，必须是绿色的 `active (running)` 才算真正跑起来。如果看到 `activating (auto-restart)` 或者 `failed`，立刻看实时日志找死因：

```bash
journalctl -u sing-box -n 50 --no-pager
```

排查期间还可以加 `-f` 参数持续滚屏盯日志：

```bash
journalctl -u sing-box -f
```

关于权限问题顺便提一句：如果你只打算在本地开一个 `127.0.0.1:7890` 的 HTTP/SOCKS5 混合代理端口给浏览器和终端用，普通用户权限就能跑；但如果你要开启 TUN 虚拟网卡接管全局流量，进程需要 `CAP_NET_ADMIN` 和 `CAP_NET_BIND_SERVICE` 能力。官方打包的 `/usr/lib/systemd/system/sing-box.service` 已经帮你精细配好了 `CapabilityBoundingSet` 和 `AmbientCapabilities`，既不需要粗暴地全盘 root 裸奔，又能顺畅拉起虚拟网卡。

---

### 第四步：Linux 下怎么优雅地自动更新订阅而不把服务搞挂？
在手机 App 里开一个 Auto Update 开关就能自动更新，但在 Linux 命令行下，很多人会自己写个 `crontab` 定时 `curl` 覆盖 `/etc/sing-box/config.json` 然后重启服务。**千万别直接原地覆盖！** 一旦某天凌晨机场面板刚好维护返回了 502 页面，或者宽带抖动下载了一半文件，你直接覆盖原配置再一重启，整个机器的代理就会彻底瘫痪，而且还得等你早上手动救火。

老运维最稳妥的「原子更新」套路只有四步：
1. 先把远程订阅下载到临时文件 `/tmp/sing-box-new.json`；
2. 立刻用 `sing-box check -c /tmp/sing-box-new.json` 做严格语法校验；
3. 只有当校验退出码为 `0`（并且文件大小大于合理阈值，比如确认不是只有几百字节的空壳）时，才把旧配置备份成 `config.json.bak`，再把新文件 `mv` 覆盖到 `/etc/sing-box/config.json`；
4. 最后执行 `systemctl reload-or-restart sing-box`，并在失败时自动回滚旧备份。这套简单的防御习惯，能保你的 Linux 开发机或软路由连续跑大半年不掉链子。

---

## 四、手把手拆解一份 2026 标准 `config.json`

很多读者一看到几百行的 JSON 就头大，其实机场下发的配置再长，剥掉里面几十上百个节点对象，真正的骨架永远只有 **6 个顶层模块**。把这 6 块看明白，你不仅能一眼看出配置哪里写错了，还能自己动手改端口、加直连域名、换 DNS。

| 顶层字段 | 一句话讲清作用 | 日常微调与排错最常改的地方 |
| :--- | :--- | :--- |
| `log` | 控制日志输出级别和时间戳 | 平时用 `warn` 或 `info` 省磁盘；排错时临时改 `debug` |
| `dns` | 决定国内外域名分别找谁解析 | 防止国内域名走海外 DNS 导致淘宝/B站 CDN 绕路 |
| `inbounds` | 本地流量入口（混合端口或 TUN 网卡） | 改监听端口、开启 TUN、确认 `auto_route` 是否打开 |
| `outbounds` | 机场节点列表 + 策略组 + `direct` 出口 | 检查 `selector` 组里有没有节点、避免误选流量信息伪节点 |
| `route` | 分流大脑：规则匹配与 `rule_set` 引用 | 检查 `final` 默认出口、私有 IP 直连、协议嗅探动作 |
| `experimental` | 本地面板 `clash_api` 与缓存 `cache_file` | **必开 `cache_file`** 保存选节点记忆，防止重启恢复默认 |

下面给出一份精简后的结构示意（遵循新版 `rule_set` 与路由动作规范，删去了具体节点密文，方便你对照理解每一段在干嘛）：

```json
{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "dns": {
    "servers": [
      { "tag": "dns_remote", "address": "https://1.1.1.1/dns-query", "detour": "Proxy" },
      { "tag": "dns_local", "address": "https://223.5.5.5/dns-query", "detour": "direct" }
    ],
    "rules": [
      { "outbound": "any", "server": "dns_local" },
      { "rule_set": "geosite-cn", "server": "dns_local" }
    ],
    "final": "dns_remote",
    "strategy": "prefer_ipv4"
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7890
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "Proxy",
      "outbounds": ["Auto", "HK-01", "JP-01", "direct"]
    },
    {
      "type": "urltest",
      "tag": "Auto",
      "outbounds": ["HK-01", "JP-01"],
      "url": "https://www.gstatic.com/generate_204",
      "interval": "5m"
    },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "Proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "Proxy"
      }
    ],
    "final": "Proxy",
    "auto_detect_interface": true
  },
  "experimental": {
    "cache_file": {
      "enabled": true,
      "path": "cache.db"
    },
    "clash_api": {
      "external_controller": "127.0.0.1:9090",
      "secret": "change-me-to-strong-token"
    }
  }
}
```

对照这份结构，有 **四个新版核心变化** 必须讲透，否则你去网上抄老教程必踩坑：

### 1. `geoip` / `geosite` 本地大文件已成历史，全面转向 `.srs` 规则集
以前配代理动辄要在机器里塞几十兆的 `geoip.db` 和 `geosite.db`，不仅在 iOS 这种限制内存的设备上容易把扩展进程撑爆，更新也麻烦。新版 sing-box 彻底推广了二进制格式的 **`rule_set`（`.srs` 文件）**——你需要哪些分流规则（比如中国大陆域名、中国大陆 IP、流媒体、AI 服务），就按需引用对应的 `.srs` 规则集，内存占用直线下降。

这里藏着一个新手极容易撞墙的细节：上面配置里 `rule_set` 写了 `"download_detour": "Proxy"`，意思是「通过代理去 GitHub 下载规则集」。可如果是**第一次全新启动**，规则集还没下下来，但节点本身又是通的，它就能顺利拉下来并存进 `cache.db`；怕就怕你把 `download_detour` 设成了 `direct`，结果国内宽带连 `raw.githubusercontent.com` 超时，规则集死活下不来，导致分流全部失效。

### 2. 嗅探和 DNS 劫持从入站搬进了 `route.rules` 的 `action`
如果你在网上搜到 2024 年的老配置，经常会看到 `inbounds` 里写着 `"sniff": true`、`outbounds` 里专门定义一个 `"type": "dns"` 的出站。但在新版本里，这些已经被更清爽的 **Route Action（路由动作）** 取代了：直接在 `route.rules` 最前面放 `{ "action": "sniff" }` 和 `{ "protocol": "dns", "action": "hijack-dns" }`，同时 `block` 也可以直接写成 `{ "action": "reject" }`。看到旧配置报错提示 `deprecated`，八成就是这里没迁移。

### 3. `cache_file` 一定要开，不然每次重启都要重头来过
很多人没配置 `experimental.cache_file`，结果发现两件极其烦人的事：一是昨天明明手动切到了日本低延迟节点，今天重启一下电脑又自动跳回香港默认节点了；二是每次重启 sing-box 都要重新联网下载一遍远程 `.srs` 规则集，启动慢半拍。把 `cache_file.enabled` 设为 `true` 后，选中的节点状态和下载好的 `.srs` 缓存都会落盘保存，重启秒级恢复。

### 4. `clash_api` 控制面板的安全红线
想在 Linux 命令行环境下优雅地切节点、看实时连接和测速，最好的办法就是开 `experimental.clash_api`，然后在浏览器里打开本地控制面板（或者把 `external_ui` 指向下载好的 MetacubeXD 静态目录）。

**但是切记一条安全铁律：`external_controller` 必须绑定 `127.0.0.1:9090`，绝不要在公网机器或开放局域网里写成 `0.0.0.0:9090` 还不设 `secret`！** 去年就有不少人在云主机或家宽公网映射里裸奔 `9090` 端口，结果被人扫描到直接拉走接口里的节点信息，甚至篡改代理配置。如果实在需要在手机上管理家里的 Linux 软路由面板，请通过内网 IP + 强密码 `secret` 访问，或者走 SSH 端口转发。

---

## 五、TUN 模式深度实战：桌面、WSL2、Docker 与防失联避坑

刚用上 Linux sing-box 的人，往往会先配一个 `mixed` 端口（比如 `127.0.0.1:7890`），然后在 `~/.bashrc` 或 `~/.zshrc` 里加三行环境变量：

```bash
export http_proxy="http://127.0.0.1:7890"
export https_proxy="http://127.0.0.1:7890"
export all_proxy="socks5://127.0.0.1:7890"
```

日常 `curl`、`git`、`pip` 这么用确实够了。但你很快会发现一堆不听话的程序：**Go 工具链的部分请求、某些 Electron 客户端、Telegram 桌面版默认直连、或者需要 ICMP/UDP 穿透的工具，根本不理会系统环境变量。** 这时候就该请出 **TUN 模式（虚拟网卡接管）** 了。

在 `inbounds` 里增加一个 `tun` 入站后，sing-box 会在系统里创建一块虚拟网卡，并配合 `auto_route: true` 自动接管系统路由表，把所有应用层的流量都收进 sing-box 分流引擎，再也不用挨个软件去填代理端口。

听起来很美好，但 TUN 模式也是 **Linux 老手最容易翻车的地方**。我自己和身边朋友踩过三个最具代表性的大坑，你开启前一定要对照检查：

### 坑位 1：在远程 SSH 服务器上盲开 TUN，瞬间把自己锁在门外
这是最经典的一幕：有人在公司测试机或者家里内网服务器上配好 sing-box，随手把 `tun` 入站和 `auto_route: true` 打开，`systemctl restart sing-box` 一回车——终端直接卡死，SSH 断线，再也连不上了。

原因很简单：当你开启 `auto_route` 却没有放行局域网私有网段（或者没把 SSH 所在的来源网段排除在路由接管之外）时，服务器发回给你电脑的 SSH 响应包被错误卷进了虚拟网卡、送去了海外代理节点，TCP 连接瞬间崩盘。

**防失联保命措施：**
1. `route.rules` 里必须确保 `{ "ip_is_private": true, "outbound": "direct" }` 排在规则靠前位置；
2. 在 `tun` 入站配置中，把内网网段明确写进 `route_exclude_address`（例如 `["192.168.0.0/16", "10.0.0.0/8", "172.16.0.0/12"]`）；
3. 远程调试路由变更前，老运维的保命习惯是先挂一个定时回滚任务（比如 3 分钟后自动停止 sing-box），确认 SSH 没断再取消定时任务。

### 坑位 2：Linux 桌面跑 Docker 容器时，容器突然断网或无法互相通信
你在 Ubuntu 桌面开了 sing-box 的 TUN 模式，打开浏览器一切丝滑，结果一跑 `docker compose up`，容器里死活连不上外网，甚至连宿主机数据库都连不通。

这是因为 Docker 默认创建 `docker0`（`172.17.0.0/16`）和自定义桥接网段，而 sing-box 的 `strict_route: true` 在接管系统流量时，容易把 Docker 桥接网卡的转发包也一并吞掉或破坏其路由回程。

**解决办法：**
- 在 `tun` 配置里用 `route_exclude_address` 排除 Docker 网段（如 `172.16.0.0/12`）；
- 或者把 `strict_route` 设为 `false`，同时确认 `auto_detect_interface: true` 已开启，让 sing-box 明确绑定物理出口网卡，不抢 Docker 的桥接流量。

### 坑位 3：Windows 下的 WSL2 怎么共享宿主机的 sing-box？
很多开发者是在 Windows 上写代码、在 WSL2（Ubuntu）里跑编译和拉包。如果你在 Windows 端跑了 sing-box（或者 v2rayN 切 sing-box 内核）：
- 最稳的现代方案是在 Windows 的 `%UserProfile%\.wslconfig` 里开启 **`networkingMode=mirrored`**（镜像网络模式）和 `autoProxy=true`。这样 WSL2 直接共享 Windows 的回环地址和代理状态，连手动配宿主机 IP 防火墙放行都省了；
- 如果你还在用旧版 NAT 模式，则不能在 sing-box 里只监听 `127.0.0.1`，需要允许局域网连接（并做好 Windows 防火墙仅对 WSL 虚拟网卡放行），再在 WSL2 里把代理指向宿主机网关 IP。

---

## 六、进阶实操：日常自定义分流与软路由多端共享

把基础配置跑通之后，用上两周你大概率会产生两个很实际的进阶需求：第一，想把公司内网域名、特定下载站强制直连，或者把某几个 AI 工具、开发平台锁死在固定地区节点；第二，家里电脑、手机、游戏机、电视一大堆，不想每台机器都装一遍客户端，想在 Linux 小主机或软路由上跑一个 sing-box 给全家共享。

### 1. 给自己加「自定义规则」的正确姿势（别破坏原订阅更新）
很多新手习惯直接打开机场下发的 `config.json`，在里面手动加十几条自己的直连域名，结果过两天订阅自动更新，新配置把文件一覆盖，自己辛辛苦苦写的规则全没了。

在 sing-box 体系里，更优雅的做法有两种：
- **在订阅转换层做规则覆写**：如果你用的是机场自带或自建的转换服务，把自己的私有直连列表、AI 锁区规则写成独立的自定义模板或远程 `.srs` 规则集，每次拉取订阅时自动合并进去。
- **Linux 本地用双文件分离或轻量脚本合并**：把机场节点的 `outbounds` 抽离更新，把你自己调教好的 `dns`、`inbounds`、`route` 固定下来。在 `route.rules` 中，规则是**从上到下顺序匹配、命中即停**的。所以记住这个黄金排序：
  1. 最顶部放协议嗅探 `{ "action": "sniff" }` 和 DNS 劫持 `{ "protocol": "dns", "action": "hijack-dns" }`；
  2. 紧接着放你的**个人强制规则**（比如公司内网后缀 `domain_suffix: ["corp.example.com"]` 走 `direct`，或者某些对 IP 地区挑剔的 AI 服务域名走单独建的 `AI-US` 策略组）；
  3. 再往下放 `ip_is_private: true` 走 `direct`；
  4. 然后放 `geosite-cn`、`geoip-cn` 规则集走 `direct`；
  5. 最后兜底的 `final` 交给主力 `Proxy` 策略组。

特别提醒一点：很多国内开发工具和云服务镜像站其实并不在默认的 `geosite-cn` 列表里，如果你发现拉取公司私有 GitLab 或国内对象存储突然走代理、把月流量刷得飞快，第一时间打开 `clash_api` 的连接面板（Connections）看那条域名命中的是哪条规则，把对应后缀加到顶部直连规则里，立竿见影。

### 2. Linux 小主机 / 软路由跑 sing-box 给局域网共享的注意点
如果你手里有树莓派、N100 小主机或者淘汰的旧笔记本装了 Debian/Ubuntu，拿它当旁路由跑 sing-box 非常省心——内存吃得极少，连续挂几个月都不会像老旧插件那样内存泄漏死机。

但在局域网共享场景下，有三件事必须在上线前想清楚：
- **先跑「混合端口共享」还是直接上「TUN 透明网关」**：如果只是想给局域网里的游戏机（Switch / PS5）或几台电脑用，直接把 `mixed` 入站的 `listen` 改成 `0.0.0.0`（或内网网卡 IP），让其他设备手动填这台 Linux 的局域网 IP 和端口即可，零风险、绝对不会把全家网络搞瘫痪；只有当你真的需要给不支持填代理的智能电视、Apple TV 或所有接入 Wi-Fi 的设备做无感分流时，再考虑开启内核转发（`net.ipv4.ip_forward=1`）配合 TUN 或 TProxy 透明代理。
- **一定要关掉路由器侧冲突的 IPv6 广播或单独处理 IPv6 路由**：家用宽带现在普遍下发了公网 IPv6，如果你在 Linux 旁路由上只接管了 IPv4 流量，手机和电脑访问同时支持双栈的海外网站时，可能会绕过代理直接走 IPv6 出去，结果要么打不开，要么泄露真实位置。最省心的处理方式是在 `dns` 里先用 `strategy: "prefer_ipv4"`，或在旁路由侧明确规划双栈转发策略。
- **给家人留一条「一键回退直连」的后路**：真要把旁路由当全屋默认网关，别把主路由器的 DHCP 网关彻底锁死而不留监控。我自己的习惯是只把需要科学上网的设备（电脑、手机、电视）静态指向旁路由网关，家里老人的手机和智能家居设备继续直连主路由器，就算半夜机场抽风或者我手抖改坏了配置，也不会招来全家投诉「家里 Wi-Fi 又断了」。

## 七、iOS（SFI）、Android（SFA）、macOS（SFM）官方 App 实操配置

离开命令行回到日常手机和 Mac 上，官方 sing-box App 的体验其实非常清爽，没有广告，也没有花里胡哨的弹窗。三个平台的操作逻辑高度一致，基本可以一套通吃：

### 1. 导入远程订阅（Remote Profile）
1. 提前从机场后台复制好你的 **sing-box 原生 JSON 订阅链接**（或者你私有转换服务生成的远程链接）。
2. 打开 App，切换到 **Profiles（配置）** 页面，点击右上角 **`+`** 或 **New Profile**。
3. **Name** 随便填个好认的名字（比如 `主力机场-singbox`）。
4. **Type** 选择 **`Remote`**（远程订阅）。
5. 把复制好的链接粘到 **URL** 输入框里，**检查首尾有没有多出空格或中文提示字**。
6. 把 **Auto Update（自动更新）** 打开，更新间隔建议填 `720` 或 `1440` 分钟（即 12 小时或 24 小时）。千万别设成 5 分钟，频繁刷机场订阅接口容易触发 `429` 限流。
7. 点右上角 **Create**，等待几秒拉取完成。如果这里直接报错，别慌，对照[机场订阅失效排查指南](/articles/airport-subscription-failed-troubleshooting/)先查一下是不是本地宽带挡了订阅域名，或者订阅返回了非 JSON 内容。

### 2. 启动与日常切节点
1. 切回 **Dashboard（仪表盘）**，在底部的配置列表里点选刚才建好的 Profile。
2. 打开顶部的主开关，首次开启时系统会弹出「允许添加 VPN 配置」的权限窗，点允许并验证面容/指纹/密码。
3. 切到 **Groups（策略组）** 页面，你会看到机场预设的 `Proxy`、`Auto`、流媒体等分组。点一下右上角或组内的测速图标，挑一个延迟低且稳定地区节点点选即可。

### 3. 苹果端（SFI）必须知道的一个隐藏大坑：50MB 内存红线
上周有个用 iPhone 的朋友找我吐槽：「我把自己在电脑上用得好好的 sing-box 配置导进 iPhone 的 SFI，开关一打开，不到十秒钟 VPN 图标自己就灭了，日志里连报错都来不及看。」

这就是 iOS 系统著名的 **Network Extension 50MB 内存硬限制**。苹果规定所有第三方 VPN 扩展进程最多只能吃 50MB 内存，只要超了一点，系统内核二话不说直接杀进程（OOM Kill），外在表现就是「开关自动弹回关闭」或者「用着用着突然断网」。

**在 iOS 上稳定跑 SFI 的三条实用经验：**
- **精简 `rule_set` 数量**：不要贪全把十几个巨型广告拦截规则集全挂上去，一套 `geosite-cn` + `geoip-cn` 外加你真正需要的 2–3 个小规则集就足够日常用，内存可以稳稳压在 20–30MB 以内。
- **关闭不必要的复杂去广告大表**：去广告规则动辄几十万条域名，在手机端极易触发内存爆表。如果真的有重度去广告和脚本重写需求，iOS 端更适合交给专门为此优化过的 [Quantumult X](/articles/quantumult-x-tutorial/) 或 [Stash](/articles/stash-tutorial/)。
- **留意 DNS 缓存和并发连接**：下载大文件或刷短视频时连接数飙升，老机型（4GB 内存以下）更容易顶到扩展内存上限，遇到闪断优先排查是不是规则集太臃肿。

### 4. Android 端（SFA）的省电与后台保活细节
安卓国产定制系统（MIUI/HyperOS、ColorOS、OriginOS、HarmonyOS）杀后台非常积极。在 SFA 里跑代理，做完这两步能大幅减少锁屏断流：
- 在系统「应用管理 → sing-box → 省电策略」里改为 **无限制 / 允许后台高耗电**，并在最近任务界面给它加把锁；
- 在 SFA 的 **Settings → App Settings** 或系统 VPN 设置里，根据需要开启「始终开启 VPN」（注意：如果平时偶尔要关代理直连国内内网，就别勾「阻断未使用 VPN 的连接」，否则一关开关整个手机都没网）。

---

## 八、Windows 用户的务实方案：裸跑 CLI 还是套图形壳？

很多 Windows 读者搜到 sing-box 教程后，会纠结要不要在 Windows 上手配 `sing-box.exe` 服务。我的建议很直接：**除非你是做自动化测试或者写脚本部署，否则日常在 Windows 上用，直接套成熟图形壳最省命。**

目前 Windows 上配合 sing-box 内核最顺手的两种组合：

1. **v2rayN（核心切换为 sing-box）**：v2rayN 是 Windows 老牌开源神器，现在原生支持 Xray 和 sing-box 双内核。你在「设置 → 路由设置 / 核心类型设置」里把默认核心切到 `sing-box`，就能直接享受它对 Hysteria2、TUIC、VLESS Reality 的完整支持，同时还能继续用机场最常见的通用 Base64 订阅，连转换 JSON 都省了。详细图文步骤可以看[v2rayN 完整使用教程](/articles/v2rayn-tutorial/)。
2. **GUI.for.SingBox**：如果你就想要纯正的 sing-box 配置管理、可视化编辑 `rule_set` 和策略组，这款专门给 sing-box 做的桌面壳子把复杂的 JSON 拆成了表单和开关，系统代理和 TUN 模式都能一键切换。

在 Windows 上开启 TUN 模式时，记得两件小事：
- **必须以管理员身份运行客户端**（或者安装客户端自带的系统服务），否则拉不起虚拟网卡；
- **留意 Windows Defender 或第三方杀毒软件误报**：部分安全软件看到程序创建虚拟网卡、修改路由表，会把内核进程静默拦截，导致软件显示「已连接」但网页完全打不开。把客户端目录加入排除项即可解决。

---

## 九、版本升级与高频踩坑清单（7 个真实排错现场）

下面这 7 个坑，全是我自己或读者群里反复撞过的真实故障。遇到问题直接对号入座，比盲目重装管用十倍：

### 踩坑 1：系统包管理器一升级，旧配置立刻报错启动失败
- **真实场景**：Ubuntu 跑了一年多的 sing-box，某天执行 `apt upgrade` 升到新版，重启后 `systemctl status sing-box` 一片红。
- **定位方法**：跑 `sing-box check -c /etc/sing-box/config.json`，终端会明明白白告诉你第几行的哪个字段已经废弃或结构变更（最常见的是旧版 `geoip/geosite` 写法、旧版 `inbound.sniff`、`dns` 服务器旧格式）。
- **防坑习惯**：升级 sing-box 前，先 `cp /etc/sing-box/config.json /etc/sing-box/config.json.bak` 留底，并去 GitHub Release 的 Migration Notes（迁移说明）扫一眼破坏性变更（Breaking Changes）。

### 踩坑 2：国内网站（淘宝、微信图片、B 站）突然变慢、视频加载转圈
- **真实场景**：海外网站秒开，但打开国内 App 或网页卡得要命，查一下自己的国内网站出口 IP 居然跑到新加坡或香港去了。
- **常见根因**：一是 `dns` 块里没有把 `geosite-cn` 的域名分流给国内 DNS（比如阿里 `223.5.5.5` 或腾讯 `119.29.29.29`），导致国内域名拿到了海外 CDN 的 IP；二是远程 `geosite-cn.srs` 规则集根本没下载成功，所有流量全掉进了 `final: "Proxy"`。
- **排查验证**：把日志临时调成 `debug`，打开一个国内网站，看日志里那条域名究竟是命中了 `direct` 还是 `Proxy`，一眼就能定性。

### 踩坑 3：节点测速正常，但访问所有网页都提示超时或 `TLS handshake timeout`
- **真实场景**：Windows/Linux 双系统切换之后，或者老主板电池没电后，所有节点一夜之间全红。
- **核心元凶**：**系统时间不准！** 现代代理协议（VMess、TLS 握手类的 Trojan / VLESS / Hysteria2）对时间偏差极其敏感，只要和标准 UTC 时间差超过 60–90 秒，服务器直接拒绝对话。
- **修复命令（Linux）**：执行 `timedatectl status` 检查时钟同步状态，双系统用户顺手执行 `sudo timedatectl set-local-rtc 1 --adjust-system-clock`（或改 Windows 注册表统一用 UTC），彻底根治 8 小时时间差。

### 踩坑 4：在校园网或公司内网下，Hysteria2 / TUIC 节点频繁断流甚至连不上
- **真实场景**：在家宽下 Hysteria2 跑满千兆，一到学校图书馆或公司工位，网页打不开、SSH 几秒就断。
- **原因拆解**：Hysteria2 和 TUIC 底层走的是 **UDP（QUIC）** 协议。国内大量高校校园网出口、政企防火墙甚至部分省份宽带，会对大流量 UDP 连接做严厉的 QoS 限速甚至直接丢包阻断。
- **应对办法**：在 sing-box 的 `Groups` 里，临时把节点从 Hysteria2 / TUIC 切回走 **TCP + TLS 的 VLESS Reality、Trojan 或 Shadowsocks** 节点，往往瞬间恢复丝滑。

### 踩坑 5：机场订阅导进去了，却把「剩余流量：180G」选成了主力节点
- **真实场景**：新手在 SFI/SFA 里看到分组列表第一条写着「剩余流量：180 GB」「到期时间：2026-12-30」，顺手点了它，结果死活上不去网。
- **真相**：那只是机场为了在客户端里展示账号信息而塞进去的**伪节点**（通常指向一个无效的 `127.0.0.1` 或假域名），根本不是真实代理服务器。记得往下滑，选带具体国家/地区标识的真实节点（如香港、日本、新加坡、美国）。

### 踩坑 6：开了 sing-box，结果浏览器完全没走代理（日志里一条记录都没有）
- **真实场景**：`systemctl status sing-box` 绿得发亮，但打开浏览器查 IP 还是本地宽带，看 `journalctl -u sing-box -f` 里安静得像一潭死水。
- **定位逻辑**：日志没记录，说明**流量压根没进 sing-box**。
  - 如果你用的是 `mixed` 端口模式，检查系统代理设置、终端 `http_proxy` 环境变量、以及 Chrome 里有没有装 SwitchyOmega / ZeroOmega 插件且端口号填错（比如客户端监听 `7890`，插件还指着旧客户端的 `7897`）；
  - 如果你用的是 TUN 模式，用 `ip addr` 看虚拟网卡（如 `tun0`）有没有成功创建出来。

### 踩坑 7：同时开了两个代理软件或公司 VPN，互相抢端口打架
- **真实场景**：电脑上以前装过 Clash Verge Rev 没关开机自启，又装了个 sing-box，结果端口 `7890` 冲突，或者两个 TUN 虚拟网卡互抢默认路由，导致全机彻底断网。
- **解决原则**：同一台设备同一时间**只保留一个代理内核在运行**。换用 sing-box 之前，彻底退出并关闭其他代理软件的「开机自启」与「系统服务」，iOS 端也记得关掉系统自带的 iCloud 专用代理（Private Relay）以免冲突。更系统的全链路排错流程，可以直接照着[机场连接失败排查指南](/articles/airport-connection-failed-troubleshooting/)的 7 步清单走一遍。

---

## 十、上线前 10 项自检清单

配好 sing-box 准备长期挂在后台之前，花 1 分钟把下面这 10 项过一遍，基本能告别 95% 的莫名断网：

1. [ ] 已通过 `sing-box version` 确认安装的是较新官方版本，且包含 `with_utls`、`with_quic`、`with_gvisor` 等必要标签。
2. [ ] 配置文件已通过 `sing-box check -c config.json` 校验，无任何语法报错或已弃用字段警告。
3. [ ] `experimental.cache_file.enabled` 已开启，确保节点记忆和规则集缓存落盘。
4. [ ] 若开启了 `clash_api`，监听地址严格限制在 `127.0.0.1` 或受控内网，并设置了非空 `secret`。
5. [ ] 若开启了 TUN 模式，`route.rules` 中已放行 `ip_is_private: true`，且远程机器已排除局域网/Docker 网段。
6. [ ] 国内域名已正确分流到国内 DoH/DNS 与 `direct` 出口，打开国内站点不会绕道海外。
7. [ ] 远程订阅已开启合理周期的自动更新（建议 12–24 小时），且没有把私密订阅链接发给来历不明的在线转换站。
8. [ ] 已避开「剩余流量」「到期时间」等提示伪节点，选中了真实可用的地区节点。
9. [ ] 设备系统时间已开启自动网络同步，与标准 UTC 时间误差在几秒以内。
10. [ ] 已分别实测至少一个国内站点（确认直连快）和一个海外站点（确认代理通且地区正确）。

---

## 十一、常见问题解答（FAQ）

### 1. sing-box 和 Clash（Mihomo）相比有什么优势和门槛？
sing-box 的核心优势在于从底层重构的现代化架构：内存占用比传统客户端更低、对 VLESS Reality / Hysteria2 / TUIC / ShadowTLS 等新协议原生支持积极，并且官方直接提供了免费开源的全平台客户端（包括 iOS、macOS、Android）。它的门槛主要在于 JSON 配置语法校验极严、大版本升级可能带来配置字段重构，且并非所有老牌机场都原生提供 sing-box 订阅。

### 2. 机场后台没有 sing-box 订阅选项，怎么把普通订阅导入 sing-box？
先翻一下机场文档或问客服是否支持在原订阅链接后拼接参数输出 sing-box 格式；如果确实只给 Clash YAML 或通用 Base64，优先用机场官方转换端点，或在自己可控的服务器上用开源转换工具（如 `sub-store`）套用适配当前 sing-box 版本的模板生成远程 JSON 订阅。切忌把私密订阅链接随意贴进陌生第三方网站。

### 3. sing-box 升级大版本后，为什么旧的配置文件突然报错无法启动？
因为 sing-box 为了保持架构干净，会在大版本迭代时清理历史遗留字段（比如移除本地 `geoip/geosite` 数据库依赖改用 `.srs` 规则集、把入站嗅探改写成路由 `action: "sniff"`）。遇到报错时，直接执行 `sing-box check -c config.json` 就能精准定位是哪一行字段过期，对照官方迁移说明修改或更新订阅转换模板即可。

### 4. 在 Linux 上运行 sing-box 必须用 root 权限吗？
不需要。如果你只开本地混合代理端口（如 `127.0.0.1:7890`），普通用户权限完全够用；如果需要开 TUN 虚拟网卡接管全局流量，只需通过官方 `systemd` 单元文件授予 `CAP_NET_ADMIN` 等必要能力即可，既安全又稳定，不用粗暴地长期用 root 前台运行。

---

**延伸阅读：** 如果你想更深入地对比 sing-box 与其他协议、规则引擎的底层差异，可以继续看[sing-box 完整生态指南](/articles/sing-box-complete-guide/)；如果你是 Linux 桌面用户、更偏爱图形化一键导入 Clash 订阅，可以回到[2026 Linux 机场客户端完整指南](/articles/linux-airport-clients-guide/)；遇到跨端订阅导入、连不上网或通用疑问，欢迎查阅[机场订阅导入完整教程](/articles/airport-subscription-import-tutorial/)与[常见问题中心](/faq/)。
