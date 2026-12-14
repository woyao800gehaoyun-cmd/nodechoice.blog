---
title: "Clash Meta（Mihomo）核心教程：内核特性、客户端搭配与进阶分流配置"
seoTitle: "Clash Meta（Mihomo）完整教程：协议支持、GUI搭配与YAML分流配置｜节点精选"
description: "节点精选Clash Meta（现更名Mihomo）核心教程，理清内核与图形客户端的关系，详解VLESS Reality、Hysteria2与MRS二进制规则集、DNS防泄露策略、TUN协议栈、无界面部署及常见排障。"
category: "客户端指南"
cluster: "Windows专题"
primaryKeyword: "Clash Meta"
secondaryKeywords:
  - "Mihomo内核教程"
  - "Clash Meta怎么用"
  - "Clash Meta客户端"
  - "Mihomo配置文件"
  - "Clash Meta规则分流"
tags:
  - "Clash Meta"
  - "Mihomo"
  - "内核配置"
  - "代理分流"
publishedAt: "2026-12-14"
updatedAt: "2026-12-14"
featured: false
popular: false
relatedSlugs:
  - "clash-verge-tutorial"
  - "clash-airport-guide"
  - "clash-for-windows-legacy-guide"
  - "windows-airport-clients-guide"
  - "android-airport-clients-guide"
  - "v2rayn-tutorial"
faqs:
  - q: "Clash Meta 和 Mihomo 是同一个东西吗？为什么改名了？"
    a: "是的，Mihomo 就是原 Clash Meta 内核的新名称。在原版 Clash 归档后，Clash Meta 维护团队为了去重命名与独立发展，将项目更名为 Mihomo。现在所有新版本发布、文档和客户端内核切换菜单里，看到的 Mihomo 就是 Clash Meta。"
  - q: "我下载了 Mihomo 内核程序，为什么双击没有图形界面？"
    a: "因为 Clash Meta / Mihomo 本身是一个命令行代理内核（Core），而不是带窗口的桌面软件。普通 Windows、Mac、Android 用户不需要单独运行它，而是应当安装内置了 Mihomo 内核的图形客户端（如 Clash Verge Rev、Mihomo Party、FlClash 或 Clash Meta for Android）。"
  - q: "Clash Meta 内核相比停更的原版 Clash 到底多了哪些实用功能？"
    a: "最核心的升级有四项：一是原生支持 VLESS（含 Reality）、Hysteria2、TUIC、Shadowsocks 2022 等新协议；二是支持内置域名嗅探（Sniffer）提高 TUN 模式下的分流准确率；三是支持极省内存的 MRS 二进制规则集与 GeoSite 分流；四是提供更完善的 TUN 协议栈与 DNS 细粒度防泄露控制。"
  - q: "普通机场用户需要自己手写 Mihomo 的 YAML 配置文件吗？"
    a: "绝大多数场景下不需要。主流机场的 Clash 订阅链接已经直接适配了 Mihomo 语法，在 Clash Verge Rev 等客户端里一键导入即可使用。只有需要深度定制公司内网分流、DNS 策略或远程规则集时，才需要通过客户端的覆写（Merge）补充少量 YAML 片段。"
  - q: "Mihomo 的 MRS 二进制规则集比传统 YAML 规则集到底好在哪？"
    a: "传统纯文本 YAML 规则集在包含数万条域名或 IP 段时，内核每次启动都要逐行解析并在内存中构建庞大对象，极易拖慢启动速度、拉高内存占用。MRS 是预编译的二进制规则格式，解析速度极快、内存占用只有传统文本规则集的几分之一，对低配电脑、手机和 OpenWrt 软路由尤为友好。"
  - q: "Mihomo 和 sing-box 两个内核怎么选？需要把机场订阅强行转成 sing-box 吗？"
    a: "如果你手里主要使用的是商业机场提供的 Clash YAML 订阅，且主力设备是 Windows/macOS 电脑或安卓手机，直接用 Mihomo（如 Clash Verge Rev）最省心，完全没必要折腾格式转换；如果你重度使用 iOS/Apple TV 官方客户端或追求极致轻量 OpenWrt 路由，再考虑 sing-box。"
howToSteps:
  - "分清内核与外壳：普通桌面与手机用户直接选用内置 Mihomo 内核的活跃图形客户端（如 Clash Verge Rev、Mihomo Party 或 FlClash）。"
  - "在客户端内核管理中核对并保持使用最新稳定版 Mihomo 内核，同步更新 GeoData 地理数据库。"
  - "导入机场提供的 Clash / Mihomo 专用订阅，确认 VLESS Reality、Hysteria2 等现代协议节点均被正常识别。"
  - "按需通过覆写（Merge）微调域名嗅探（sniffer）、防回环 DNS 策略、FakeIP 排除名单与 MRS 规则集。"
  - "根据系统环境选择合适的 TUN 协议栈（默认推荐 mixed），并学会通过日志与连接面板精准定位规则或握手故障。"
---

> **核心结论（快速回答）：** **Clash Meta（现已正式更名为 Mihomo）** 是原版 Clash 归档停更后，整个 Clash YAML 生态事实上的主力开源代理内核。绝大多数普通用户**不需要单独下载命令行内核**，只需要选用一款内置 Mihomo 的活跃图形客户端（例如桌面端的 [Clash Verge Rev](/articles/clash-verge-tutorial/) 或安卓端的 Clash Meta for Android），就能直接享受现代协议兼容、域名嗅探（Sniffer）、`.mrs` 二进制规则集低内存分流与精细化 DNS 控制。

在代理工具圈子里，**Clash Meta / Mihomo** 大概是被新手误解最多的名字之一。隔三差五就能看到有人在群里问：「我去 GitHub 下了 `mihomo-windows-amd64.exe`，双击黑框闪一下就没了，是不是中病毒或者下载坏了？」还有人问：「网上教程一会儿说 Clash Meta，一会儿说 Mihomo，一会儿又说 Clash Verge，这几个到底谁是谁？」

其实把它们之间的上下游关系捋顺只需要一分钟，可一旦搞懂了 Mihomo 内核底层到底在干什么——为什么它能省内存、为什么 `proxy-server-nameserver` 配错了会触发死锁、为什么开了 TUN 必须懂 `sniffer` 和 `fake-ip-filter`——你以后不管换什么操作系统、换哪家机场订阅，遇到断流和分流错乱都能自己三分钟查出根因，再也不用盲目照抄网上过时的配置模板。

这篇文章站在长期折腾内核配置、写覆写规则和跑 Linux 软路由的老编辑视角，把 Clash Meta（Mihomo）从概念拆解到六大核心 YAML 模块、从搭配六家收录品牌订阅到无界面 Linux 部署，一次性讲透。

## 一、先破除最大误解：Mihomo 是「发动机」，不是「整车」

买车时没人会把一台裸发动机直接抬到马路上开，代理软件也是完全一样的分层架构：

- **底层内核（Core，发动机）**：没有图形窗口，只负责最硬核的底层活——读取 YAML 配置文件、建立 Shadowsocks / VMess / VLESS Reality / Hysteria2 / TUIC 加密隧道、做 DNS 分流解析、执行规则匹配、维护 TUN 虚拟网卡转发。**Clash Meta（现名 Mihomo）就是这台发动机。**
- **图形外壳（GUI Client，车身与仪表盘）**：负责给你提供漂漂亮亮的窗口、托盘右键开关、订阅卡片管理、一键测速和流量进度条。你点「导入订阅」「开启 TUN」「切节点」，本质上都是 GUI 外壳在后台帮你生成配置并指挥 Mihomo 内核干活。像桌面端的 **Clash Verge Rev**、**Mihomo Party**、**FlClash**，安卓端的 **Clash Meta for Android**，肚子里装的都是这台 Mihomo 发动机。
- **Web 控制面板（Dashboard，远程仪表盘）**：当你把纯命令行版 Mihomo 跑在 Linux 服务器、NAS 或 OpenWrt 软路由上时，没有桌面窗口，就靠 Mihomo 暴露出来的本地 API 端口（`external-controller`），在浏览器里打开 **Metacubexd** 或 **Zashboard** 来可视化切换节点、看实时连接和日志。

至于为什么从 **Clash Meta** 改名叫 **Mihomo**？2023 年底原版 Clash 仓库归档后，社区原本维护增强分支 Clash Meta 的团队为了避免历史名称包袱、独立长期演进，把内核项目正式更名为 **Mihomo**（所属组织为 MetaCubeX）。所以你在任何客户端里看到「Mihomo 稳定版 / Alpha 版」，指的就是新一代的 Clash Meta 内核。

## 二、Mihomo 相比停更原版 Clash 的代差升级：为什么老软件必须淘汰？

如果你电脑里还躺着 2023 年停更的原版 Clash 内核或 Clash for Windows，很多人觉得「反正我旧订阅还能连，懒得换」。其实两代内核之间隔着整整一个技术代差，下面这张表能让你一眼看清为什么必须切到 Mihomo：

| 核心维度 | 原版 Clash（2023 年底停更） | Clash Meta / Mihomo（持续活跃） | 对日常体验的真实改变 |
| :--- | :--- | :--- | :--- |
| **现代传输协议** | 仅停留在 SS、VMess、Trojan 等传统协议 | 全面原生支持 **VLESS（含 Vision / Reality）、Hysteria2、TUIC、SS-2022、WireGuard、AnyTLS** 等 | 商业机场升级新协议后无缝识别，不再报「不支持的代理类型」 |
| **规则集与内存占用** | 仅支持纯文本 YAML/Text 规则与旧式全量数据库 | 原生支持预编译二进制 **`.mrs` 规则集** 与完整 `GEOSITE` | 加载几万条规则内存占用大降，冷启动秒开，低配电脑与软路由不卡顿 |
| **域名嗅探（Sniffer）** | 早期仅 Premium 闭源版部分提供 | 开源完整内置 HTTP / TLS / QUIC 域名嗅探 | 彻底治好 TUN 模式下软件直连 IP 导致域名分流规则失效的顽疾 |
| **DNS 路由与防泄露** | 仅基础 `nameserver` + `fallback` | 引入 `proxy-server-nameserver`、`nameserver-policy`、加密 DoH/DoT/DoQ 细粒度分流 | 杜绝节点域名解析死循环，防止国内网站绕海外 CDN 与海外 DNS 泄露 |
| **高级路由规则** | 仅基础域名、IP 与简单进程匹配 | 完整支持 `SUB-RULE` 子规则、`PROCESS-NAME`、`AND / OR / NOT` 复合逻辑规则 | 可以精准实现「仅拦截海外 UDP 443（QUIC）」或「指定某款软件走特定地区」 |
| **TUN 虚拟网卡** | 早期仅 Premium 版具备，维护已停滞 | 开源内置 `system` / `gvisor` / `mixed` 三栈与精细路由排除 | 跨平台接管命令行、WSL2、Docker 与 UWP 应用更稳健 |

## 三、各平台搭配 Mihomo 内核的最佳前端选型

既然普通用户不需要对着黑框敲命令，按你手里的设备挑一款顺手的前端壳子就行（更多全平台清单可查[客户端工具中心](/clients/)）：

1. **Windows 桌面主力**：首选 [Clash Verge Rev](/articles/clash-verge-tutorial/)（Tauri 轻量架构、Service Mode 服务模式稳、Merge/Script 覆写强大）；如果不想写一行 YAML、希望全图形化点选修改 DNS 和覆写规则，选 **Mihomo Party**；希望电脑和安卓手机界面完全统一，选 **FlClash**。完整横评见[Windows 机场客户端完整指南](/articles/windows-airport-clients-guide/)。
2. **macOS 桌面主力**：免费开源同样首选 **Clash Verge Rev** 或 **Mihomo Party**（原生适配 Apple Silicon 与 Intel）；如果偏好苹果原生 Swift 交互、iCloud 多端同步与高级重写，可看[Mac 机场客户端完整指南](/articles/mac-airport-clients-guide/)中的 Stash。
3. **Android 移动主力**：首选 **Clash Meta for Android** 或 **FlClash**，完整支持 Mihomo 内核、分应用代理（黑白名单）和状态栏快捷开关，详见[Android 机场客户端指南](/articles/android-airport-clients-guide/)。
4. **Linux / OpenWrt 软路由 / NAS**：直接部署官方 Mihomo 二进制内核配合 `systemd` 或 OpenWrt 成熟插件，用浏览器打开 **Metacubexd** 或 **Zashboard** 面板即可像桌面软件一样轻松切点、看实时流量。

## 四、吃透 Mihomo 配置文件的六大核心模块（含真实踩坑解析）

就算你平时直接用商业机场的现成订阅、不需要从零手写 YAML，只要把下面这六个核心模块的逻辑看懂，以后写「全局覆写（Merge）」或者排查 DNS、TUN、内存问题时，就会像开了透视挂一样清晰。

### 模块 1：域名嗅探（`sniffer`）——TUN 模式下规则不失效的秘密

很多人开了 TUN 虚拟网卡后发现一个怪事：明明规则里写了某个海外域名走代理，或者某个国内域名走直连，结果在连接日志里看到的却是一串纯 IP 地址，最后落到了兜底规则 `MATCH` 上走错了路。

原因在于部分 App、游戏或终端工具自己提前解析了 IP（或者使用了加密 DNS / 硬编码 IP），数据包进到 Mihomo 的 TUN 网卡时，头上根本没带域名。**`sniffer` 的作用就是在 TLS / HTTP / QUIC 握手的那一瞬间，悄悄把数据包里的真实目标域名（SNI / Host）嗅探还原出来，重新交给域名规则去精准匹配。**

一套在桌面端久经考验的稳健配置骨架如下：

```yaml
sniffer:
  enable: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"
```

**老编辑踩坑提醒**：开启 `sniffer` 后，极少数使用私有非标协议复用了 443 端口的软件（比如某些智能家居云端通道、苹果推送通道或特殊企业客户端）可能会因为嗅探覆写目标地址而出现连接重置。遇到个别软件抽风，不要一刀切关掉整个 `sniffer`，把对应域名塞进 `skip-domain` 跳过嗅探即可，既保住了整体分流精度，又治好了个别软件的兼容病。

### 模块 2：DNS 路由与 FakeIP 防坑（`dns`）——决定首屏快慢与防泄露的命门

在 Mihomo 排障案例里，**至少有一半「连上了但打不开网页」「国内网站变慢」「公司内网进不去」的毛病，根子都在 `dns` 模块。**

一套健康的 Mihomo DNS 配置，必须同时守住四条底线：

1. **绝不触发「鸡生蛋、蛋生鸡」的节点域名死锁**：机场订阅里的节点服务器地址大多是域名（例如 `hk01.example.net`）。如果 Mihomo 想连接节点，必须先解析出节点的真实 IP。**`proxy-server-nameserver`（以及用于解析 DoH 自身域名的 `default-nameserver`）必须填写国内直连可达的可靠 DNS**（如 `223.5.5.5`、`119.29.29.29` 或国内加密 DoH），绝不能把节点域名解析丢给必须走代理通道的海外 DNS，否则启动瞬间就会陷入死循环彻底连不上网。
2. **国内域名走国内 DNS，拿到就近 CDN**：通过 `nameserver-policy` 或 `direct-nameserver`，让命中 `geosite:cn` 的国内站点交给国内 DNS 解析，确保刷国内视频、下网盘文件都命中离你最近的省内 CDN，绝不绕去海外。
3. **海外域名走加密海外 DNS 或 FakeIP 远程落地解析**：避免本地运营商 DNS 污染返回错误 IP，同时杜绝 DNS 泄漏。
4. **给 `fake-ip` 配好 `fake-ip-filter` 安全气囊**：`enhanced-mode: fake-ip` 能立刻返回 `198.18.0.0/15` 的假 IP，让浏览器免去等待远程 DNS 往返的耗时，网页首屏响应非常干脆。但它有三个经典副作用——**局域网 NAS（`.local`/`.lan`）失联、网银安全控件/游戏反作弊校验真实 IP 报错、以及关掉代理后系统 DNS 缓存残留假 IP 导致短时间打不开网页**。

下面是一段清晰展示防回环与 FakeIP 保护逻辑的参考骨架：

```yaml
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://doh.pub/dns-query
      - https://dns.alidns.com/dns-query
  fake-ip-filter:
    - "+.lan"
    - "+.local"
    - "time.*.com"
    - "ntp.*.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
```

注意上面那句 **`ipv6: false`**：如果你的本地宽带本身没有完整的 IPv6 环境，或者代理节点对 IPv6 链路支持一般，显式关闭 DNS 的 IPv6 解析能省掉浏览器每次请求 AAAA 记录超时再回退 IPv4 的那两三秒卡顿，体感提升非常明显。

### 模块 3：`.mrs` 二进制规则集（`rule-providers`）——终结内存膨胀的关键

早年玩 Clash 的朋友一定见过那种动辄几万行的纯文本 YAML 规则集。每加载一个十万行的广告或国内域名文本文件，Mihomo 启动时都要解析老半天，内存瞬间飙升几百兆。在 16GB 台式机上或许还撑得住，一旦放到 8GB 轻薄本、旧安卓手机或者 256MB 内存的 OpenWrt 路由器上，直接就卡死或被系统杀后台（OOM）。

Mihomo 引入的 **`.mrs`（Mihomo Rule Set）二进制格式** 完美解决了这个痛点。它是把域名或 IP CIDR 规则预先编译成高度压缩的二进制树结构，内核加载几乎零解析开销、内存占用只有纯文本规则集的几分之一。

```yaml
rule-providers:
  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://example.com/geosite-cn.mrs"
    path: ./ruleset/cn_domain.mrs
    interval: 86400
  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://example.com/geoip-cn.mrs"
    path: ./ruleset/cn_ip.mrs
    interval: 86400
```

**老编辑的两条实操忠告**：
- **别贪多堆砌几十个第三方规则集**：哪怕 `.mrs` 很省内存，也不要把网上收集来的三四十个细分拦截规则集全挂上去。规则集越多，不仅维护和排障越痛苦，而且激进的广告/追踪规则经常把正常网站的登录回调、支付弹窗或图片床给误杀了。日常精简到「私有局域网 + 国内域名/IP + 少数关键海外服务分组（如 AI、流媒体、GitHub）」最稳。
- **更新间隔 `interval` 设成 `86400`（1 天）甚至 `604800`（7 天）就够了**：域名和 IP 归属不会每小时大变样，没必要设成几十分钟高频拉取白白浪费网络请求。

### 模块 4：TUN 虚拟网卡与协议栈选型（`tun`）

当你需要让 PowerShell、Git、Docker、WSL2、游戏启动器或不支持系统代理的软件统一走 Mihomo 分流时，就要启用 `tun` 模块：

```yaml
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  dns-hijack:
    - any:53
    - tcp://any:53
```

关于 **`stack`（协议栈）** 怎么选，记住这个直观结论就行：
- **`mixed`（绝大多数用户的默认首选）**：TCP 走操作系统原生协议栈保证高吞吐和低 CPU 占用，UDP 走用户态 gVisor 协议栈保证良好的兼容性与 NAT 处理，桌面端最均衡。
- **`system`**：TCP/UDP 全部走系统原生栈，极限大流量下载 CPU 占用最低，但在部分安全软件严格或复杂企业网络下偶发兼容性问题。
- **`gvisor`**：纯用户态协议栈，不挑宿主系统环境、兼容性最强，缺点是高并发大流量时 CPU 开销略高；当你发现 `mixed` 下某款特殊软件或防火墙冲突时，切 `gvisor` 往往能立刻绕开。

**TUN 模式三大避坑铁律**：
1. **绝不与公司 VPN、WireGuard 或另一款代理客户端同时开 TUN**，否则两张虚拟网卡互抢默认路由，全机直接断网；
2. **开启 TUN 时顺手关掉系统代理**，避免部分 Electron 软件或浏览器插件触发双重封装异常；
3. **局域网网段与 Docker / WSL2 虚拟网桥注意放行**，并在顶部规则优先命中私有 IP 直连，防止本地 NAS 和容器通信失联。

### 模块 5：策略组与探活调优（`proxy-groups`）——省电、防风控、不乱跳

Mihomo 支持四种核心策略组，日常千万别乱用：
- **`select`（手动选择）**：最稳、最可控，**AI 服务（OpenAI / Claude）、海外金融、工作账号与流媒体分组必须用 `select` 手动锁死**，严禁挂自动切换，否则几分钟跨国换 IP 直接触发风控踢下线。
- **`url-test`（自动延迟优选）**：适合普通日常浏览兜底。但**强烈建议把 `interval` 设在 `300`–`600` 秒，加上 `tolerance: 50`（延迟差 50ms 以内不瞎切）和 `lazy: true`（没有流量经过该组时暂停后台测速）**。很多人把间隔设成 60 秒还不加 `lazy: true`，手机待机掉电飞快，笔记本后台也在不停向几十个节点发探活包。
- **`fallback`（故障转移）**：按你排好的节点优先级顺序，只要第一条没挂就绝不乱跳，挂了才自动顺延到下一条，比 `url-test` 稳重得多。
- **`load-balance`（负载均衡）**：日常上网**千万别开**！同一网页的不同请求被分到不同国家的出口 IP，绝大多数需要登录态的网站会立刻把你踢出来。

### 模块 6：复合逻辑规则与进程分流（`rules`）

相比原版 Clash，Mihomo 的规则引擎加入了 `PROCESS-NAME`（按进程名分流）和 `AND / OR / NOT` 复合条件，实战中特别解决痛点：

- **防止 BT / 网盘偷跑机场流量**：`- PROCESS-NAME,qbittorrent.exe,DIRECT`，直接把下载软件锁死直连。
- **治好部分宽带看海外视频转圈（拦截应用层 QUIC）**：现代浏览器看 YouTube 默认优先走基于 UDP 443 的 QUIC（HTTP/3），在运营商对 UDP 限速或丢包严重的宽带环境下，反而容易反复缓冲。在规则里加一条 `- AND,((NETWORK,UDP),(DST-PORT,443)),REJECT`（或者只针对海外流量拦截），浏览器毫秒级自动降级走稳定的 TCP/HTTPS，流畅度往往立竿见影——而且这条规则只拦应用层目标 QUIC，**完全不影响你节点本身用 Hysteria2 / TUIC 连接代理服务器**。
- **按源设备 IP 放行家里挑剔的智能家居（旁路由必用）**：如果你把 Mihomo 跑在 OpenWrt 软路由或 NAS 上当全屋网关，家里的扫地机器人、智能灯泡、监控摄像头经常因为拿不到真实 IP 或连不上国内物联网云端而报「设备离线」。这时候用 `SRC-IP-CIDR,192.168.1.50/32,DIRECT` 把固定内网 IP 的智能设备直接放行直连，比一条条查它们连了哪些域名省心一百倍。

### 模块 7：老玩家最容易忽略的四个全局底层开关（决定重启体验与内存上限）

很多人在配置文件顶部只随便抄了几行端口设置，却忽略了 Mihomo 提供的四个极其影响日常手感的全局微调项：

1. **`profile.store-selected: true`（记住上次手动选的节点）**：如果不打开这个开关，每次电脑重启或者软件更新重启内核，你费劲在「AI 分组」「主力分组」里手动挑好的稳定节点都会被重置回列表第一个，第二天一开 AI 又莫名其妙撞进受限地区。打开它并配合客户端持久化缓存，重启后所有分组选择原样保留。
2. **`profile.store-fake-ip: true`（持久化 FakeIP 映射表）**：在开启 FakeIP 的前提下，配合缓存落盘，重启内核后操作系统和浏览器里尚未过期的假 IP 映射依然能无缝接续，明显减少重启代理后「前十秒网页打不开」的尴尬。
3. **`geodata-loader: memconservative`（内存保守加载模式）**：如果你在 8GB 内存的老笔记本、旧安卓机或者 256MB 内存的 OpenWrt 路由器上跑 Mihomo，且配置里还在引用传统 `geoip.dat` / `geosite.dat`，把加载器切到 `memconservative` 能大幅压低加载瞬间的峰值内存，避免触发系统 OOM 强杀。当然，能全面切换成 `.mrs` 二进制规则集效果更彻底。
4. **`find-process-mode`（进程匹配开关，桌面端与路由器要区分设）**：在 Windows / macOS 桌面端，保持 `strict` 或 `always` 非常有用，它能让你在「连接」面板里直接看到是 `steam.exe` 还是 `OneDrive.exe` 在偷跑流量，并支持 `PROCESS-NAME` 规则；但如果你把 Mihomo 跑在**软路由或旁路由**上，路由器根本看不到局域网里手机和电视的进程名，此时务必把 `find-process-mode` 设为 `off`，白白遍历本机进程表只会浪费宝贵的路由器 CPU。

## 五、高阶进阶能力：`proxy-providers` 精细过滤与 `dialer-proxy` 链式代理

等你把基础的覆写和分流玩熟了，Mihomo 还有两项原版 Clash 时代做得很别扭、但在 Mihomo 里极其优雅的杀手锏功能，特别适合有进阶需求的用户。

### 1. 用 `proxy-providers` + 正则 `filter` 自动剔除高倍率节点与按地区分组

部分进阶用户喜欢自己维护一份长期不变的「骨架配置」，只把机场订阅当成纯节点源挂在 `proxy-providers` 里。Mihomo 支持在 `proxy-providers` 或策略组里使用 `filter` 与 `exclude-filter` 正则表达式，自动把订阅里的节点按名称拆进「香港组」「日本组」「新加坡组」「美国组」，同时顺手用 `exclude-filter: "(?i)2x|3x|5x|倍率|过期|流量"` 把所有高倍率专线和信息提示节点挡在自动测速组外面。

**不过老编辑也要泼一盆理性的冷水**：这套玩法虽然酷，但前提是你愿意自己维护一份长期配置骨架，并且清楚每家机场的节点命名习惯。如果你平时只是拿电脑办公、查资料、用 AI，手里也就一主一备两家订阅，**完全没必要上来就折腾 `proxy-providers` 拼装大杂烩**——直接在 Clash Verge Rev 里把两家订阅导成两张独立卡片，配合简单的全局覆写一键切换，出故障率比手搓多源聚合配置低得多。

### 2. `dialer-proxy` 链式代理：给 AI 和海外业务套上「高速中转 + 纯净落地」

这是 Mihomo 里被很多技术玩家津津乐道的功能。很多时候我们会遇到一个两难局面：手里的商业机场节点晚高峰速度稳、延迟低，但出口 IP 用的人多，偶尔在注册海外开发平台、使用严苛风控的 AI 工具或登录海外银行时容易弹人机验证；而自己手里有一台冷门海外 VPS 或纯净落地机，IP 非常干净，但国内直连过去绕路丢包慢得像蜗牛。

在 Mihomo 里，你不需要再去写早期那种晦涩难懂的 `relay` 策略组，只需要在那个纯净落地节点的配置下面加一行 **`dialer-proxy: 你的高速机场策略组名`**。数据包就会先通过商业机场的高速中转链路稳稳送到海外，再由这台纯净落地机作为最终出口去访问目标网站。既享受了商业机场的线路稳定，又拿到了独享纯净的落地 IP，而且配置直观到只有一行字。

## 六、搭配 6 家收录品牌订阅的 Mihomo 使用逻辑

前面讲了那么多底层机制，回到最现实的问题：买了商业机场订阅，到底要自己折腾多少 Mihomo 配置？

答案是：**几乎不用从零写，但要懂「UA 识别 + 独立 Profile 切换 + 覆写保护」这三招。**

目前主流商业机场（包括本站收录的 6 家真实品牌：[光年梯](/airports/guangnianti/)、[极连云](/airports/jilianyun/)、[快狸](/airports/kuaili/)、[速界](/airports/sujie/)、[边缘节点](/airports/bianyuan/)和[可信云](/airports/kexinyun/)，各家实时支持的底层协议、线路与资费均以官方后台为准，本文不做任何虚构测速或节点数量承诺）的订阅下发面板都非常成熟。当你用基于 Mihomo 的客户端（如 Clash Verge Rev、Mihomo Party、Clash Meta for Android）拉取 Clash 订阅时，客户端会在请求头里带上 `mihomo` / `clash-verge` 等 User-Agent，机场后端会自动识别你的内核能力，把适配 Mihomo 语法的完整 YAML（含现代协议节点、地区与 AI 策略组、基础分流规则）直接下发下来。

在实际长期使用中，结合这六家品牌的产品梯度，老用户最顺手的玩法有三条：

1. **用「低成本年付/不限时包」做全年托底 + 「月付主力档」抗日常大流量**：比如拿[光年梯](/airports/guangnianti/)的 89 元/年（每月 50G）限时年付小包，或[极连云](/airports/jilianyun/)的 96 元/年（每月 60G）年付方案 / 399 元 600G 不限时包作为客户端里的「第二备份配置」常驻；日常高频看视频、拉代码、多端办公，则按当月流量灵活搭配[快狸](/airports/kuaili/)（15 元基础档到 35 元/250G 灵狸档）、[速界](/airports/sujie/)（15 元基础档或 25 元/130G 极速版）、[可信云](/airports/kexinyun/)（15 元/60G 小包或 25 元/150G 基础版）、[边缘节点](/airports/bianyuan/)（25 元/100G 起）或[光年梯](/airports/guangnianti/) 18 元/月 120G 月付档。各家完整档位对照可直接去[节点精选品牌数据库](/brands/)核验。
2. **用客户端「全局覆写（Merge）」固化个人习惯，绝不直接改原始订阅文件**：把你自己的公司内网 `DIRECT`、BT/网盘直连、`fake-ip-filter` 放进客户端的全局覆写里，平时在「主力订阅」和「备用订阅」两张独立卡片之间一键切换，既互不拖累自动更新，又能让你的个人规则在每家订阅上自动生效。
3. **保护好订阅链接里的认证 Token**：切忌把私有订阅链接贴进来源不明的「免费在线订阅转换站」，也不要在公开社群求助截图时暴露完整订阅 URL。

## 七、从旧版 Clash / CFW 迁移到 Mihomo 的注意事项

如果你手里还留着以前为旧版 Clash 写的自定义配置文件，打算直接丢给 Mihomo 跑，整体兼容性其实很高（这也是 Mihomo 生态受欢迎的重要原因），但仍有四个小坑需要顺手清理：

1. **旧版客户端的残留系统服务与端口**：卸载旧 Clash for Windows 前务必先在里面关掉系统代理并卸载旧 Service Mode，避免残留虚拟网卡服务与新 Mihomo 客户端冲突，详细步骤可看[Clash for Windows 停更说明与安全迁移指南](/articles/clash-for-windows-legacy-guide/)。
2. **老旧 `country.mmdb` 与缺失 GeoData**：旧配置往往只配了基础的 `Country.mmdb`，迁到 Mihomo 后建议确保配置目录里同步更新了 `geoip.dat`、`geosite.dat`（或直接采用 `.mrs` 规则集），避免启动日志报 `GeoSite database not found`。
3. **检查过时的测速 URL 与高倍率节点**：借迁移的机会，把旧配置里早已失效的测速地址统一换成 `http://cp.cloudflare.com/generate_204`，并重新核对新拉取订阅里自动测速组是否混入了高倍率节点。
4. **开启新版 `unified-delay: true`**：在 Mihomo 中开启统一延迟计算，测出来的节点延迟会剔除握手前冗余开销，更贴近真实连接体感。

## 八、无界面部署实战：在 Linux 服务器、NAS 或软路由上跑 Mihomo

对于喜欢折腾 Linux 主机、家庭旁路由或开发服务器的进阶玩家，脱离 GUI 直接跑纯命令行 Mihomo 极其干净稳健。标准部署与安全加固流程如下：

1. **下载对应架构的官方二进制包**：前往 MetaCubeX / Mihomo 官方 GitHub Releases，常规 x86_64 服务器选 `mihomo-linux-amd64`，树莓派、N1 盒子或 ARM 软路由选 `mihomo-linux-arm64`。解压后放到 `/usr/local/bin/mihomo` 并赋予执行权限（`chmod +x`）。
2. **准备持久化工作目录与地理数据库**：建立 `/etc/mihomo/` 目录，把你的 `config.yaml` 放进去。**特别提醒 OpenWrt 或轻量 Linux 玩家**：切勿把 `cache.db`、`.mrs` 规则集和 GeoData 放进 `/tmp` 内存临时目录，否则设备一重启缓存全清，刚开机前几十秒规则集下不下来容易导致全屋短暂断网。务必放在持久化目录中。
3. **配置 `external-controller` 并强制做好安全加固**：
   - 如果只在本地配合 SSH 端口转发管理，务必写成 `external-controller: 127.0.0.1:9090`；
   - 如果确实需要局域网内其他设备通过浏览器访问 **Metacubexd / Zashboard** 面板，绑定局域网地址或 `0.0.0.0:9090` 时**必须设置高强度 `secret` 密钥**，同时在防火墙里严禁公网访问 9090 端口！历史上无数人因为把无密码的 9090 端口暴露在公网或公共 Wi-Fi，导致整份机场订阅配置被人直接明文拖走。
4. **用 `systemd` 托管守护进程，并在每次重载前先跑配置预检**：编写 `/etc/systemd/system/mihomo.service`，启动命令指向 `/usr/local/bin/mihomo -d /etc/mihomo`，设置 `Restart=on-failure` 与 `LimitNOFILE=1048576`（提高文件描述符上限，避免高并发连接时报错 `too many open files`），然后执行 `systemctl enable --now mihomo` 即可稳定后台长跑。
   - **老编辑救命习惯**：在无界面 Linux 或远程软路由上修改完 `config.yaml` 后，**千万不要直接 `systemctl restart mihomo`**！先敲一行 **`mihomo -t -d /etc/mihomo`** 做一次静态语法与字段合法性校验。只要终端返回 `configuration file ... test is successful`，再放心重载服务；万一少了个缩进或者拼错了策略组名，预检会立刻把精确行号吐出来，避免重启失败把整台服务器的网络或全屋局域网一起带沟里。

### 软路由 / 家庭旁路由跑 Mihomo 的三个高频踩坑现场

很多进阶玩家折腾无界面 Mihomo，最终归宿都是家里弱电箱里的 OpenWrt 软路由或小主机，希望手机、电视、平板、游戏机连上 Wi-Fi 就能自动分流。这套方案确实省心，但落地时几乎人人都会撞上这三个坑：

1. **全屋智能家居与国内电视盒子在 FakeIP 下抽风**：家里的扫地机器人、智能门锁、温湿度传感器或国内品牌的电视盒子，固件往往写得很死板，拿到 `198.18.x.x` 假 IP 后直接报「无法连接服务器」或频繁掉线。最干脆的解法有两个：要么给这些设备在路由器 DHCP 里分配固定内网 IP，然后在 Mihomo 规则顶部用 `SRC-IP-CIDR` 直接放行 `DIRECT`；要么在局域网里只把需要海外分流的设备网关指向旁路由，智能家居继续走主路由直连，省得大晚上连灯都关不掉。
2. **Switch / PS5 / Xbox 联机掉 NAT 类型与语音断续**：主机游戏联机对 UDP 转发和 NAT 类型极其敏感。如果把游戏机所有流量无脑塞进不支持完整 UDP 转发（FullCone NAT）的普通节点，延迟和丢包反而比直连更惨。稳妥做法是只把商店浏览、账号登录和补丁下载域名走代理，或者专门为游戏主机指定明确支持良好 UDP 转发的稳定节点。
3. **忽略定时更新与闪存寿命平衡**：部分百元级入门硬路由自带的闪存空间本来就很小、擦写寿命也有限。跑 Mihomo 时，既不要把 `cache.db` 放进 `/tmp` 导致重启全清，也不要把 `rule-providers` 更新周期设成几十分钟高频覆盖写入，保持 1 天到 7 天更新一次，并定期清理过大的调试日志，设备才能安安静静连跑大半年不出毛病。

## 九、客观对比：Mihomo 和 sing-box 到底该怎么选？

现在折腾代理核心，绕不开「Mihomo 还是 sing-box」的终极选择题。不吹不黑，按真实使用边界直接给你结论（想全面了解另一个阵营可以对照阅读[sing-box 完全指南](/articles/sing-box-complete-guide/)）：

- **选 Mihomo（Clash Meta）最舒服的场景**：你主力在 Windows / macOS / Android 上使用商业机场的 Clash YAML 订阅；喜欢开箱即用的丰富策略组、图形化面板（Clash Verge Rev / Mihomo Party / FlClash）和丝滑的 Merge/Script 覆写；希望配置语法演进平滑、不用每隔几个次版本就跟着大改配置文件字段。
- **选 sing-box 最舒服的场景**：你重度使用 iOS / iPadOS / Apple TV 官方原生客户端（SFI / SFT，对 50MB 沙盒内存上限极其敏感）；或在低配 OpenWrt 软路由上跑 HomeProxy 透明代理；又或者喜欢严谨规范的 JSON 工程化路由，并且能接受跟着官方文档同步迁移次版本字段变化。

一句话总结：**商业机场桌面主力看 Mihomo，苹果全家桶与极致轻量软路由看 sing-box**，两者底层协议覆盖度早已不相上下，按自己的主战场选就对了。

## 十、Mihomo 日志驱动排障清单：告别盲猜重启

遇到连不上、配置启动失败或分流错乱，千万别盲目删配置重来。打开客户端日志面板（或 Linux 下执行 `journalctl -u mihomo -n 100`），对照下面这张排障表逐条对应即可（更多网络与订阅排障请配合[机场连不上与断流排查指南](/articles/airport-connection-failed-troubleshooting/)及[机场订阅拉取失败排查](/articles/airport-subscription-failed-troubleshooting/)）：

| 日志关键词或故障现象 | 最常见根因 | 立即处理方法 |
| :--- | :--- | :--- |
| 启动报错 `GeoIP / GeoSite database not found` | 首次运行未拉取地理数据库，或网络阻断了默认下载源 | 在客户端设置中手动点更新 GeoData；或有网时提前将 `geoip.dat`、`geosite.dat`、`country.mmdb` 放入配置目录 |
| 校验报错 `proxy group xxx not found` | 覆写规则里指向的策略组名与当前机场订阅里的真实组名不一致 | 打开「代理」页核对主策略组精确名称（含空格与 Emoji），修正覆写文件或改用 JS 脚本动态读取 |
| 日志刷屏 `tls: handshake failure` / `EOF` / `i/o timeout` | 系统时间偏差超过 90 秒；节点端口/Reality PublicKey 变更；或节点临时维护 | 立刻同步操作系统网络时间；核对内核已升级至最新 Mihomo 稳定版；刷新一次订阅拉取最新节点参数 |
| 日志显示 `dns` 解析持续超时或节点域名无法解析 | `proxy-server-nameserver` 误配成走代理的海外 DNS，触发死循环 | 将 `default-nameserver` 与 `proxy-server-nameserver` 改为国内直连可达的 DNS/DoH |
| 开启 `sniffer` 后个别国产/企业软件闪退或断流 | 该软件在 443 端口上跑了非标私有协议，被嗅探覆写目标干扰 | 在 `sniffer.skip-domain` 中将该软件对应域名加入跳过列表，无需关闭全局嗅探 |
| 局域网 NAS、公司内网或游戏反作弊异常 | `fake-ip` 给内网或校验域名分配了 `198.18.x.x` 假地址 | 在 `dns.fake-ip-filter` 中补齐内网后缀、`.local`/`.lan` 与对应校验域名，或临时切 `redir-host` 验证 |
| Linux 无界面高并发下频繁断连，日志现 `too many open files` | 系统默认进程打开文件数上限过低 | 在 `systemd` 服务单元中补上 `LimitNOFILE=1048576` 并重载服务 |

## 十一、常见问题（FAQ）

### Q1：Clash Meta 和 Mihomo 是同一个东西吗？为什么改名了？

是的，Mihomo 就是原 Clash Meta 内核的新名称。在原版 Clash 归档后，Clash Meta 维护团队为了去重命名与独立发展，将项目更名为 Mihomo。现在所有新版本发布、文档和客户端内核切换菜单里，看到的 Mihomo 就是 Clash Meta。

### Q2：我下载了 Mihomo 内核程序，为什么双击没有图形界面？

因为 Clash Meta / Mihomo 本身是一个命令行代理内核（Core），而不是带窗口的桌面软件。普通 Windows、Mac、Android 用户不需要单独运行它，而是应当安装内置了 Mihomo 内核的图形客户端（如 Clash Verge Rev、Mihomo Party、FlClash 或 Clash Meta for Android）。

### Q3：Clash Meta 内核相比停更的原版 Clash 到底多了哪些实用功能？

最核心的升级有四项：一是原生支持 VLESS（含 Reality）、Hysteria2、TUIC、Shadowsocks 2022 等新协议；二是支持内置域名嗅探（Sniffer）提高 TUN 模式下的分流准确率；三是支持极省内存的 MRS 二进制规则集与 GeoSite 分流；四是提供更完善的 TUN 协议栈与 DNS 细粒度防泄露控制。

### Q4：普通机场用户需要自己手写 Mihomo 的 YAML 配置文件吗？

绝大多数场景下不需要。主流机场的 Clash 订阅链接已经直接适配了 Mihomo 语法，在 Clash Verge Rev 等客户端里一键导入即可使用。只有需要深度定制公司内网分流、DNS 策略或远程规则集时，才需要通过客户端的覆写（Merge）补充少量 YAML 片段。

### Q5：Mihomo 的 MRS 二进制规则集比传统 YAML 规则集到底好在哪？

传统纯文本 YAML 规则集在包含数万条域名或 IP 段时，内核每次启动都要逐行解析并在内存中构建庞大对象，极易拖慢启动速度、拉高内存占用。MRS 是预编译的二进制规则格式，解析速度极快、内存占用只有传统文本规则集的几分之一，对低配电脑、手机和 OpenWrt 软路由尤为友好。

### Q6：Mihomo 和 sing-box 两个内核怎么选？需要把机场订阅强行转成 sing-box 吗？

如果你手里主要使用的是商业机场提供的 Clash YAML 订阅，且主力设备是 Windows/macOS 电脑或安卓手机，直接用 Mihomo（如 Clash Verge Rev）最省心，完全没必要折腾格式转换；如果你重度使用 iOS/Apple TV 官方客户端或追求极致轻量 OpenWrt 路由，再考虑 sing-box。

## 十二、延伸阅读

- 想在 Windows / macOS 上直接用最好用的图形界面把 Mihomo 跑起来？继续阅读[Clash Verge Rev 安装与配置全教程](/articles/clash-verge-tutorial/)。
- 想系统梳理整个 Clash 机场生态与全平台选型？回到[Clash 机场使用完整指南](/articles/clash-airport-guide/)或[Windows 机场客户端完整指南](/articles/windows-airport-clients-guide/)。
- 正在挑选支持现代 Mihomo 协议与 Clash 订阅的稳定服务？前往[节点精选品牌数据库](/brands/)核对光年梯、极连云、快狸、速界、边缘节点、可信云等收录品牌的套餐梯度。
