---
title: "Mac机场客户端完整指南：2026 macOS 开源与付费软件选型及配置"
seoTitle: "Mac机场客户端推荐2026：Clash Verge Rev、Stash、Surge与sing-box对比｜节点精选"
description: "节点精选Mac机场客户端完整指南，详解Apple Silicon（M系列）与Intel架构挑选、Clash Verge Rev/Mihomo Party/Stash/Surge/sing-box深度对比，手把手解决macOS Gatekeeper权限拦截、增强/TUN模式、终端代理、AirDrop冲突与合盖休眠断流痛点。"
category: "客户端指南"
cluster: "Mac专题"
primaryKeyword: "Mac机场客户端"
secondaryKeywords:
  - "macOS代理客户端"
  - "苹果电脑翻墙软件"
  - "Mac Clash客户端"
  - "Stash for Mac"
  - "ClashX替代"
  - "Mac已损坏无法打开"
tags:
  - "Mac机场客户端"
  - "macOS"
  - "Clash Verge Rev"
  - "Stash"
publishedAt: "2026-12-14"
updatedAt: "2026-12-14"
featured: false
popular: false
relatedSlugs:
  - "clash-verge-tutorial"
  - "stash-tutorial"
  - "clash-airport-guide"
  - "windows-airport-clients-guide"
  - "clash-meta-tutorial"
  - "sing-box-client-tutorial"
faqs:
  - q: "原版 ClashX 和 ClashX Pro 还能在 2026 年的 macOS 上继续用吗？"
    a: "不建议继续使用。原版 ClashX 与 ClashX Pro 均已随旧版 Clash 生态停止维护，不支持 VLESS Reality、Hysteria2、Shadowsocks 2022 等主流新协议，在较新版本的 macOS 上也容易出现增强模式失效或休眠断网。免费开源用户建议直接迁移至 Clash Verge Rev 或 Mihomo Party，追求原生苹果体验的用户首选 Stash 或 Surge。"
  - q: "Apple Silicon（M1/M2/M3/M4）Mac 下载开源客户端后提示「已损坏，无法打开」怎么办？"
    a: "这并非安装包真的损坏，而是因为绝大多数免费开源项目未购买苹果商业公证证书，macOS 的 Gatekeeper 机制给下载文件打了隔离标签（com.apple.quarantine）。只要确认安装包来自项目官方 GitHub Releases，打开终端执行 sudo xattr -r -d com.apple.quarantine \"/Applications/软件名.app\" 清除隔离属性，即可正常启动。"
  - q: "macOS 上免费开源客户端和 Stash / Surge 这类付费商业软件，核心差距到底在哪里？"
    a: "在纯代理连通性和协议兼容性上，免费的 Clash Verge Rev、Mihomo Party 搭载 Mihomo 内核已经非常完善；商业付费软件（Stash、Surge）的溢价主要体现在原生 Swift 开发的极低电量消耗、合盖休眠唤醒后的秒级重连、与 iPhone/iPad 的 iCloud 配置同步，以及更优雅的系统级 Network Extension 增强模式和抓包调试能力。"
  - q: "Mac 开启系统代理后，Safari 和 Chrome 正常，但终端（Terminal / Homebrew / Git / pip）依然连不上怎么办？"
    a: "macOS 的系统代理默认只对遵循 CFNetwork 框架的浏览器与部分图形应用生效，绝大多数命令行工具压根不读系统代理。最省心的做法是在客户端开启 TUN 模式（商业软件中叫增强模式 Enhanced Mode）；如果你不想常开 TUN，也可以在 ~/.zshrc 中配置快捷函数按需 export http_proxy 与 https_proxy。"
  - q: "为什么 Mac 开启 TUN / 增强模式后，隔空投送（AirDrop）变慢甚至搜不到附近的 iPhone 了？"
    a: "这是因为虚拟网卡或 Fake-IP 机制意外接管了局域网私有网段、多播地址或 mDNS（*.local）本地域名。在客户端的 TUN 与 DNS 配置中，确保排除 192.168.0.0/16、10.0.0.0/8、172.16.0.0/12、169.254.0.0/16、224.0.0.0/4 以及 *.local 域名，AirDrop 和通用控制就能恢复正常。"
  - q: "卸载 Mac 代理客户端后，电脑连国内网站都打不开了怎么恢复？"
    a: "大概率是卸载前忘记关闭系统代理，导致 macOS 网络配置里还残留着 127.0.0.1 的本地代理指向。进入「系统设置 → 网络 → 当前 Wi-Fi（或以太网）→ 详细信息 → 代理」，把网页代理（HTTP）、安全网页代理（HTTPS）和 SOCKS 代理全部关掉并点「好」即可立刻恢复上网。"
howToSteps:
  - "点击屏幕左上角苹果图标进入「关于本机」，确认芯片架构是 Apple Silicon（M1/M2/M3/M4 选 aarch64 或 arm64）还是 Intel（选 x64）。"
  - "结合预算与使用场景，在开源免费（Clash Verge Rev / Mihomo Party / sing-box）或商业原生（Stash / Surge）之间选定客户端。"
  - "从官方 GitHub Releases 或官方正版渠道下载安装包，将应用拖入「应用程序（Applications）」目录，并按 macOS 隐私与安全性或 xattr 命令完成首次放行。"
  - "导入机场后台对应的订阅链接（Clash/Mihomo 或 sing-box 订阅），激活配置并将模式切换为规则模式（Rule），测速挑选稳定节点。"
  - "仅浏览器上网直接开启系统代理；有终端开发、Docker 或全应用需求时，安装服务模式开启 TUN（或原生增强模式），并检查局域网与 Apple 系统更新直连分流。"
---

> **核心结论（先看选型方向）：** 2026 年在 macOS 上挑机场客户端，已经彻底告别停更多年的老版 ClashX。**想免费开源、兼容所有新协议且与 Windows 体验无缝打通，首选 Clash Verge Rev 或 Mihomo Party；追求原生 Swift 极致省电、合盖秒连以及与 iPhone/iPad 通过 iCloud 同步配置，首选买断/订阅制的 Stash 或网络调试旗舰 Surge**。只要下对芯片架构（M 系列认准 `aarch64`/`arm64`，Intel 认准 `x64`），跨过 macOS 首次权限放行那道坎，Mac 端的代理体验可以做到真正意义上的“装完就忘”。

在 Windows 上折腾代理软件，痛点大多集中在杀软误删和注册表残留；而换到 macOS，画风完全不同——苹果系统对安全隔离（Gatekeeper）、网络扩展（Network Extension）、终端环境变量以及合盖休眠的电源策略管得极细。很多刚从 Windows 转投 MacBook 的朋友，或者刚买新 M4 Mac 的用户，一上来就会被“文件已损坏，请移到废纸篓”“浏览器通了但 Homebrew 死活拉不动”“一开增强模式隔空投送就失灵”这几个经典问题搞得一头雾水。

这篇指南不堆砌虚无缥缈的测速数字，而是把 **2026 年 macOS 上主流开源与付费客户端的真实体验差距、Apple Silicon 权限放行实操、终端与全应用接管方案，以及 Mac 专属的五大疑难杂症** 全部拆解清楚。

---

## 一、先排雷：哪些 Mac 老牌客户端已经停止维护，别再往新系统里装？

如果你在搜索引擎里搜“Mac 机场客户端”，前几页依然充斥着四五年前的老教程，里面动辄让你下载 **ClashX**、**ClashX Pro** 或者 **Clash for Windows 的 Mac 版**。请务必避开这些已经走入历史的老古董：

1. **原版 ClashX / ClashX Pro**：早已随原版 Clash 核心在 2023 年底停止更新。它们既不认识 2026 年主流机场广泛部署的 **VLESS Reality**、**Hysteria2**、**TUIC**、**Shadowsocks 2022**，也无法解析 Mihomo 的二进制 `.mrs` 规则集。更麻烦的是，旧版 ClashX Pro 的增强模式在新版 macOS 上经常出现虚拟网卡假死或系统代理残留。
2. **Clash for Windows（macOS 版）**：同样已在 2023 年底停更删库，且网上冒充官方的二次打包站点极多，存在严重供应链投毒隐患（详情与安全清理思路可看[Clash for Windows 停更与迁移指南](/articles/clash-for-windows-legacy-guide/)）。
3. **社区衍生过渡版（如早期 ClashX Meta）**：虽然曾短暂续命，但在界面维护频率、Apple Silicon 原生适配与服务模式易用性上，已经明显不如当前活跃迭代的新一代主力客户端。

站在 2026 年，Mac 用户完全没必要在停更软件上消耗时间，直接一步到位选下面这五款活跃工具即可。

---

## 二、2026 年 macOS 五大主流机场客户端深度对比

下面这五款软件分别代表了 macOS 上「开源跨平台」「商业苹果生态」「原生极简」三个阵营的最高水准：

| 客户端名称 | 授权与价格 | 底层框架与内核 | 协议兼容性 | 增强 / TUN 模式体验 | 续航与休眠表现 | 最适合哪类 Mac 用户 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/articles/clash-verge-tutorial/)** | 开源免费 | Tauri（Rust）+ Mihomo | 极全（SS 2022 / VMess / Trojan / VLESS Reality / Hysteria2 / TUIC） | 优秀（安装服务模式后可免密随时开关 TUN） | 良好（内存占用远低于 Electron） | **绝大多数想免费、直接用机场 Clash 订阅的 Mac 用户首选** |
| **Mihomo Party** | 开源免费 | Electron + Mihomo | 极全 | 优秀（内置图形化服务与虚拟网卡引导） | 中等（Electron 常规水平） | 讨厌手写 YAML 覆写代码、喜欢鼠标点选改 DNS/规则的新手与进阶用户 |
| **[Stash for Mac](/articles/stash-tutorial/)** | 商业付费 | 原生 Swift + Clash 兼容内核 | 极全（持续跟进 Mihomo 主流新协议） | **极佳**（原生系统 Network Extension 增强模式） | **极佳**（菜单栏常驻几乎不掉电，合盖唤醒重连极快） | **同时用 Mac + iPhone + iPad、追求原生丝滑与 iCloud 同步的苹果全家桶用户** |
| **Surge for Mac** | 商业付费（高阶定位） | 原生 Swift 自研引擎 | 极全（部分实验协议跟进节奏独立） | **行业标杆**（增强模式 + 局域网网关 + Ponte 穿透 + MITM 抓包） | **极佳** | **前后端/移动端工程师、重度网络调试、需要把 Mac 当旁路由网关的专业玩家** |
| **[sing-box（Apple 官方端）](/articles/sing-box-client-tutorial/)** | 开源免费 | 原生 Swift + sing-box | 极全 | 优秀（原生系统 VPN 扩展） | **极佳** | 使用机场 sing-box 专属订阅、或手握自建节点的极客与开发者 |

---

## 三、按真实场景做决定：你到底该选免费还是付费？

很多人在 Mac 上最纠结的一个问题是：“开源免费客户端都已经这么强了，我到底值不值得花钱买 Stash 或 Surge？”其实把使用场景对上号，三秒就能做决定：

### 场景 1：日常办公、写论文、看视频、不想多花一分钱
直接选 **[Clash Verge Rev](/articles/clash-verge-tutorial/)**（或者喜欢纯鼠标点选改配置的选 **Mihomo Party**）。
它们搭载的 Mihomo 内核在协议支持度和分流精准度上与商业软件毫无代差。如果你平时家里台式机用 Windows、出门带 MacBook，双端都装 Clash Verge Rev，连快捷键、订阅覆写（Merge）和界面布局都完全一致，切换设备零割裂感。

### 场景 2：MacBook 经常不插电出门、苹果全家桶重度用户
如果预算允许，**[Stash for Mac](/articles/stash-tutorial/)** 是非常能提升幸福感的一笔消费。
用过跨平台客户端再换原生 Swift 客户端，最直观的体感差距不在“网速更快”，而在三个细节：第一，它就是一条安静躺在顶部状态栏的原生图标，不占 Dock 栏，一整天下来电池消耗几乎可以忽略不计；第二，MacBook 合盖塞进包里、过两小时拿出来开盖连上新 Wi-Fi，它的原生 Network Extension 重连几乎是瞬时的，极少出现需要手动重启内核的尴尬；第三，如果你手机和平板也用 Stash，机场订阅、自定义分流和覆写脚本通过 **iCloud 自动跨设备同步**，在 Mac 上改好一条规则，iPhone 上立刻生效。

### 场景 3：开发者、安全研究员、需要抓包调试或家庭旁路由
直接看 **Surge for Mac**。它早就超出了“机场客户端”的范畴，是一套完整的 macOS 商业级网络工具箱：写接口调试时直接开 MITM 解密抓包看 HTTPS 请求头和响应体、用脚本 Mock 接口数据、开启「网关模式」让家里的 Apple TV / PS5 把 Mac 当旁路由科学上网、或者用 Ponte 免公网 IP 远程连回家里的 Mac。如果你用不到这些高级工程能力，完全不必为溢价买单；但只要用得上，它就能替你省下买 Charles/Proxyman 和折腾软路由的钱。

---

## 四、macOS 安装与权限放行实操五步法（彻底避开 M 系列芯片坑）

下面以最普及的开源主力 **Clash Verge Rev** 为例，带你把 macOS 上最容易卡壳的安装、Gatekeeper 放行、订阅导入和全应用接管走一遍。

### 第一步：千万别下错架构！一秒确认你的 Mac 芯片

点击屏幕最左上角的 **苹果图标（） → 关于本机**：
- 如果「芯片」一栏写着 **`Apple M1 / M2 / M3 / M4`**（包括 Pro / Max / Ultra）：前往项目官方 GitHub Releases 页面，**务必下载文件名带 `aarch64.dmg` 或 `arm64.dmg` 的版本**。
- 如果「处理器」一栏写着 **`Intel`**（如 Intel Core i5 / i7 / i9）：下载文件名带 **`x64.dmg`** 的版本。

> **为什么千万别在 M 系列 Mac 上混装 x64 版？**
> 虽然 macOS 的 Rosetta 2 能强行把 Intel 版软件转译跑起来，但代理客户端后台要持续高频转发加密网络包，经 Rosetta 转译不仅发热和掉电明显增加，而且安装系统级服务模式（Service Mode）和加载虚拟网卡时极易因为架构不匹配直接报错失败。

下载完 `.dmg` 后，双击打开挂载窗口，**一定要把应用图标拖进右侧的 `Applications（应用程序）` 文件夹里**，然后推出桌面上的 `.dmg` 虚拟磁盘，最后去「访达 → 应用程序」里启动它。千万不要贪省事直接在 `.dmg` 弹窗里双击运行，否则不仅每次重启电脑软件就消失，后续开启服务模式和自动更新也一定会报错。

### 第二步：攻克 macOS Gatekeeper 的三大“拦路虎”

从 GitHub 下载开源免费软件，因为个人开发者通常没有每年向苹果缴纳商业开发者公证费用，首次双击几乎一定会撞上 macOS 的安全拦截。遇到不同弹窗，对应解法如下：

#### 情况 A：提示“无法打开 XXX，因为 Apple 无法检查其是否包含恶意软件”或“无法验证开发者”
1. 先点击弹窗里的 **完成 / 取消**（注意别手抖点成「移到废纸篓」）；
2. 打开 macOS **系统设置 → 隐私与安全性**；
3. 页面一直向下滑到「安全性」区域，你会看到一行提示：“已阻止使用 XXX，因为来自身份不明的开发者”，点击右侧的 **仍要打开**；
4. 输入 Mac 开机密码或验证触控 ID，再次确认打开即可，以后就不会再拦了。

#### 情况 B：在 Apple Silicon Mac 上直接弹窗“Clash Verge 已损坏，无法打开。你应该将它移到废纸篓”
**先别慌，安装包并没有真的损坏！** 这是新版 macOS 在 ARM 芯片上对未公证开源应用的严格隔离表现。只要你百分之百确认 `.dmg` 是从项目官方 GitHub Releases 下载的，打开系统自带的 **终端（Terminal）**，粘贴下面这条命令回车（输入 Mac 开机密码时屏幕上不会显示星号，输完直接按回车即可）：

```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```

*(如果你装的是 Mihomo Party 或其他开源客户端，把双引号里的应用名字替换成「应用程序」文件夹里实际的 `.app` 名称即可。)* 执行完没有任何报错提示就说明成功了，再去应用程序里双击，立刻就能丝滑打开。

#### 情况 C：macOS 15 及更新系统弹出的「本地网络访问」与「登录项与扩展」提醒
- 当系统弹窗询问“是否允许 XXX 查找本地网络上的设备”时，**点击允许**。如果误点了不允许，后续开启局域网共享或访问家里 NAS、路由器后台时会出现莫名其妙的超时。
- 当你在 Stash / Surge / sing-box 中开启原生增强模式，或在 Clash Verge Rev 中开启服务模式时，系统可能会提示去 **系统设置 → 通用 → 登录项与扩展**（或「网络扩展」）中手动拨开开关并验证密码，按提示放行即可。

### 第三步：导入机场订阅并切换规则分流

1. 登录你的机场用户后台，复制 **Clash / Mihomo 订阅链接**（如果用 sing-box 官方客户端，则复制 sing-box 专属订阅）。
2. 打开 Clash Verge Rev，进入左侧 **订阅（Profiles）**，将链接粘贴进顶部输入框点 **导入**，导入成功后**单击下方生成的卡片使其高亮激活**。
3. 切到左侧 **代理（Proxies）**，确认顶部处于 **规则（Rule）** 模式。点击节点组右侧的闪电图标批量测速，挑一个延迟稳定且倍率为 `1x` 的日常节点。
   *(若拉取订阅时遇到 SSL 报错或超时，可直接参考[机场订阅导入完整教程](/articles/airport-subscription-import-tutorial/)与[机场订阅拉取失败排查](/articles/airport-subscription-failed-troubleshooting/)。)*

### 第四步：系统代理 vs TUN / 增强模式——Mac 上到底开哪个？

这是 macOS 上最需要搞明白的一个概念，直接决定了你的浏览器、桌面 App 和命令行工具能不能顺畅上网：

- **模式 1：仅开启「系统代理（System Proxy）」**
  - **原理**：客户端自动修改 macOS 网络设置里的 HTTP / HTTPS / SOCKS 代理端口（你可以随时在终端敲 `scutil --proxy` 看到当前写入的端口）。
  - **优点**：最轻量，不需要额外管理员提权，绝对不会和公司 VPN、AirDrop 产生虚拟网卡层面的冲突。
  - **缺点**：只对乖乖读取 macOS 系统代理的软件生效（比如 Safari、Chrome、Edge、Arc、部分遵循系统设置的 App）。像 **Terminal、iTerm2、Homebrew、Git、npm、pnpm、pip、uv、Go、Docker、部分 Electron 软件和游戏**，统统不认系统代理！

- **模式 2：开启「TUN 模式 / 增强模式（Enhanced Mode）」**
  - **原理**：在 macOS 底层接管一张虚拟网卡（`utun` 接口），把本机所有发出和接收的底层 IP 数据包统统拦截进代理内核，再根据规则决定直连还是走节点。
  - **怎么开**：
    - 在 **Clash Verge Rev** 里：先去「设置」点击安装 **服务模式（Service Mode）**（只需输一次 Mac 管理员密码），装好后直接打开 **TUN 模式** 开关即可；
    - 在 **Stash / Surge** 里：直接在顶部菜单栏勾选 **增强模式（Enhanced Mode）**，按系统提示授权一次原生 VPN/Network Extension 配置即可。
  - **优点**：**一劳永逸！** 浏览器、终端、`brew install`、`git clone`、Raycast、Slack、Telegram、Discord、ChatGPT 桌面端全部自动按「规则模式」精准分流，国内走直连、海外走代理。

### 第五步：写给开发者的优雅备选——不常开 TUN 时，用 `~/.zshrc` 一键控终端代理

如果你因为公司内网 VPN 冲突或者极致省电的习惯，平时只开「系统代理」、不开 TUN，又偶尔需要在终端里 `brew update` 或 `git clone`，完全不需要每次手敲一长串 `export`。

打开你的 `~/.zshrc` 文件（终端执行 `open -e ~/.zshrc`），把下面两段函数贴到最底部（注意把端口号 `7897` 改成你客户端真实的混合监听端口，例如 Clash Verge Rev 默认 `7897`、Stash 常见 `7890`、Surge 常见 `6152`）：

```bash
# 一键开启终端代理
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  echo "✅ 终端代理已开启 (127.0.0.1:7897)"
}

# 一键关闭终端代理
proxy_off() {
  unset http_proxy https_proxy all_proxy
  echo "🔌 终端代理已关闭"
}

# 快速测试当前终端是否打通外网
proxy_test() {
  curl -I -m 5 https://www.google.com
}
```

保存文件后，在终端执行一次 `source ~/.zshrc` 让配置生效。以后只要命令行卡住了，敲一句 `proxy_on`，立刻丝滑拉包；拉完敲一句 `proxy_off` 随时还原，干净利落。

---

## 五、Mac 开发者进阶实战：搞定 Git SSH、Docker、Homebrew 与 IDE 代理

很多工程师在 Mac 上配完系统代理甚至开了 `proxy_on` 后，依然会遇到几个经典“玄学时刻”：明明 `curl https://github.com` 秒通，一执行 `git push` 或者 `docker pull` 还是卡死。这通常是因为不同工具走的网络协议和隔离环境完全不同，按下面四招逐一击破：

### 1. 为什么开了 `https_proxy`，`git clone git@github.com:...` 依然超时？
因为 `http_proxy` 和 `https_proxy` 环境变量**只管 HTTP/HTTPS 协议**，而 `git@github.com` 走的是 **SSH 协议（默认 22 端口）**，压根不看你的 HTTP 代理设置！

想让 Git SSH 在不开 TUN 时也稳稳走代理，打开终端编辑 `~/.ssh/config`（没有就新建一个），加上这几行（把端口 `7897` 换成你客户端实际的 SOCKS5/混合端口）：

```sshconfig
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```

这段配置有两个妙处：第一，利用 macOS 自带的 `nc`（netcat）通过本地 SOCKS5 代理转发 SSH 流量；第二，把端口改走 GitHub 官方支持的 `443` 端口，顺便躲开了部分公司内网对 22 端口的封锁。保存后执行 `ssh -T git@github.com` 测试，看到欢迎提示就彻底打通了。

### 2. Docker Desktop / OrbStack 拉取海外镜像超时
macOS 上跑 Docker 本质上是在后台起了一台轻量级 Linux 虚拟机。如果你只开了 macOS 的「系统代理」，Linux 虚拟机里面的 Docker 守护进程默认感知不到宿主机代理：
- **用 OrbStack（推荐）**：OrbStack 对 macOS 系统代理和网络切换的原生适配极好，通常开启系统代理或 TUN 后无需额外折腾就能顺畅拉镜像；
- **用官方 Docker Desktop**：打开 Docker Desktop → **Settings → Resources → Proxies**，打开「Manual proxy configuration」，把 HTTP 和 HTTPS 代理填成 `http://127.0.0.1:7897`（注意：部分老版本需填 `http://host.docker.internal:7897`），点击 Apply & Restart 即可。

### 3. Homebrew、Python（pip / uv）与 Node.js（npm / pnpm）
这批命令行包管理器对环境变量支持都很老实：
- 开启 **TUN / 增强模式** 时，它们全部自动走规则分流，基本无需操心；
- 不开 TUN 时，在当前终端窗口敲一下前面写好的 `proxy_on`，`brew install`、`uv pip install`、`pnpm install` 就会立刻走本地代理。顺手提醒一句：如果你的电脑之前为了加速配过国内镜像源，开了海外代理后记得按需切换，避免“请求绕道国外节点再折返国内镜像站”的反向加速。

### 4. VS Code / Cursor / JetBrains IDE 扩展商店刷不出来
像 JetBrains 全家桶（IntelliJ IDEA、PyCharm、WebStorm）自带独立的代理管理，偶尔不会自动同步 macOS 系统代理。如果插件市场或 AI 补全插件一直转圈，进 **Settings → Appearance & Behavior → System Settings → HTTP Proxy**，选中 **Auto-detect proxy settings**（或者手动填 `127.0.0.1` + 端口号）并点一下 Check connection 测试即可；VS Code 和 Cursor 则可以在设置里搜索 `http.proxy`，清空写死的旧端口（尤其是从老版 ClashX 迁过来残留的 `7890`），让它自动跟随系统代理或 TUN。

---

## 六、老用户专场：从停更的 ClashX / ClashX Pro 干净迁移四步法

如果你手里这台 Mac 几年前装过 **ClashX** 或 **ClashX Pro**，现在准备换到 **Clash Verge Rev** 或 **Stash**，同样建议先“清旧灶”再“起新炉”，避免旧版辅助工具和系统代理残留打架：

1. **备份旧资产**：打开旧版 ClashX 顶部菜单栏图标 → **配置 → 打开配置文件夹**（通常位于 `~/.config/clash/`），把里面的机场订阅链接记下来；如果你自己写过自定义规则 YAML，拷贝一份到桌面留底。
2. **先关开关再退出**：在顶部菜单栏里，依次取消勾选 **设置为系统代理**、取消勾选 **增强模式**（如果是 ClashX Pro），最后点击 **退出**（千万别直接把图标拖进废纸篓，否则残留的系统代理会让你瞬间断网）。
3. **清理残留与开机项**：把「应用程序」里的旧版 ClashX / ClashX Pro 移到废纸篓；打开 **系统设置 → 通用 → 登录项与扩展**，把列表里残留的旧版 ClashX 开机自启项删掉。
4. **装新客户端并核对端口**：安装好 Clash Verge Rev 或 Stash 导入原订阅后，如果你以前在终端、Git 或 IDE 里写死过旧版 ClashX 的 **`7890`** 端口，最省事的做法是直接在新客户端设置里把本地混合端口也改成 `7890`，这样全机所有旧开发配置一行都不用改。

---

## 七、可直接复用的 macOS 专属覆写配置模板（兼顾 AirDrop、认证 Wi-Fi 与省流量）

如果你用的是 **Clash Verge Rev**，可以把下面这段精简、经过实战验证的 macOS 友好规则，放进左侧 **订阅（Profiles） → 全局扩展覆写配置（Merge）** 里保存。它能一次性帮你解决 **AirDrop 失灵、酒店/咖啡厅 Wi-Fi 弹不出登录页、Apple 系统更新偷跑机场流量** 这三大 Mac 经典痛点：

```yaml
# macOS 专属全局扩展覆写示例（Clash Verge Rev Merge）
prepend-rules:
  # 1. 放行苹果 Captive Portal 探测域名，防止酒店/机场/咖啡厅 Wi-Fi 弹不出认证登录页
  - DOMAIN,captive.apple.com,DIRECT
  # 2. 放行苹果系统更新与大体积软件分发 CDN，避免一次 macOS 更新烧光机场月流量
  - DOMAIN-SUFFIX,swcdn.apple.com,DIRECT
  - DOMAIN-SUFFIX,updates-http.cdn-apple.com,DIRECT
  - DOMAIN-SUFFIX,updates.cdn-apple.com,DIRECT
  - DOMAIN-SUFFIX,osxapps.itunes.apple.com,DIRECT
  # 3. 放行局域网 mDNS 域名，保障 AirDrop、隔空播放与本地 NAS 访问
  - DOMAIN-SUFFIX,local,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,169.254.0.0/16,DIRECT,no-resolve
```

*(提示：上面规则末尾的 `no-resolve` 参数非常重要，意思是匹配 IP 网段时不要先去发一次额外的 DNS 解析，既能加速局域网访问，又能防止本地内网请求泄露到外部 DNS。)*

---

## 八、macOS 专属进阶避坑与六大高频疑难杂症排查

下面这六个坑，几乎是每个 Mac 重度用户迟早会撞上的，提前记下解法，遇到时不用到处翻帖子。

### 痛点 1：开了 TUN / 增强模式后，AirDrop（隔空投送）、隔空播放和通用控制失灵

这是 Mac 用户反馈率第一的问题：一开增强模式，iPhone 给 Mac 隔空投送照片一直卡在“等待中”，或者 iPad 随航连不上。

**根因**：苹果生态的接力、AirDrop、HomeKit 强依赖局域网 **mDNS（`*.local` 域名）**、链路本地地址（`169.254.0.0/16`）以及多播网段（`224.0.0.0/4`）。如果客户端的 Fake-IP DNS 把 `*.local` 给劫持返回了一个假 IP，或者虚拟网卡把私有网段吸进去了，局域网设备之间就互相“失明”了。

**彻底解法**：检查你客户端的覆写配置或 DNS 设置，确保：
1. `fake-ip-filter` 中包含 `*.local`、`*.lan`、`localhost.ptlogin2.qq.com` 以及 Apple 相关局域网服务域名；
2. 路由直连规则与 TUN 排除网段（`route-exclude-address`）中完整保留 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`、`169.254.0.0/16` 和 `224.0.0.0/4`；
3. 如果你用的是 Stash 或 Surge，默认配置通常已经针对苹果生态做好了排除，只需确认没有被你手动改坏即可。

### 痛点 2：出差连酒店、高铁站或星巴克 Wi-Fi，死活弹不出网页认证登录页！

带 MacBook 出门移动办公时经常遇到：明明 Wi-Fi 图标已经连上了，但既上不了网，也不弹出酒店的手机号验证窗口。

**根因**：macOS 判断一个公共 Wi-Fi 需不需要网页认证，靠的是向 `http://captive.apple.com/hotspot-detect.html` 发一次明文探针请求。如果你当时开着 TUN / 增强模式或系统代理，这个探针请求被代理客户端截胡了，macOS 就永远弹不出认证窗。

**三秒急救法**：先在顶部菜单栏**临时关闭代理客户端的系统代理与 TUN / 增强模式**，断开并重连一下公共 Wi-Fi（或直接在 Safari 地址栏手动输入 `http://captive.apple.com`），认证弹窗立刻就跳出来了；输完验证码放行上网后，再把代理开关重新打开即可。同时把第七节里的 `captive.apple.com` 直连规则加上，以后碰上公共 Wi-Fi 顺滑得多。

### 痛点 3：小心 Apple 系统更新和 iCloud 备份偷偷烧光你的机场月流量！

很多 Mac 新手某天一看机场后台，吓出一身冷汗：“我这周也没看 4K 视频，怎么莫名其妙跑掉了 30GB 流量？”

罪魁祸首往往是 **macOS 系统大版本自动下载、Xcode 更新、或者 iCloud 照片图库同步**。苹果在国内各大城市部署了极快的直连 CDN（如 `swcdn.apple.com`、`updates-http.cdn-apple.com`、`icloud-content.com`）。如果机场规则写得不够细，把苹果域名一股脑送进了代理组，一个 15GB 的系统更新包走高倍率节点绕一圈，半个月的流量瞬间蒸发。

**防偷跑建议**：在规则分流中，确认 **Apple 服务 / 苹果直连（`DOMAIN-SUFFIX,apple.com` 及相关 CDN 规则集）** 默认策略选的是 **`DIRECT（直连）`**，并配合第七节的覆写规则把系统更新 CDN 钉死在直连上；只有在极少数需要访问美区 App Store 账号页或特定海外苹果服务时，才对对应子域名单独走代理。

### 痛点 4：MacBook 合盖休眠一晚上，早上开盖网页全部转圈断网

当你合上 MacBook 盖子进入深度睡眠时，macOS 会冻结后台网络套接字；早上开盖唤醒，Wi-Fi 重新握手拿到了新路由，但代理内核里还攥着昨晚残留的“半开连接（Half-open TCP）”，就会出现浏览器一直转圈、过半分钟甚至死活打不开的情况。

**应对办法**：
- 优先检查客户端设置中是否开启了类似「网络状态变更时自动重置连接」的选项；
- 遇到开盖断网，不要傻等，直接点顶部菜单栏把 TUN / 增强模式（或内核）快速关掉再开一次，两秒钟立刻清掉死连接满血复活；
- 如果你每天需要频繁合盖移动办公十几次，对这件事极度敏感，换用基于苹果原生 Network Extension 的 **Stash** 或 **Surge** 会比跨平台服务模式稳得多。

### 痛点 5：卸载或强退代理软件后，Safari / Chrome 彻底打不开任何网页

和 Windows 一样，如果你在「系统代理」还开着的时候直接把客户端拖进了废纸篓，或者用活动监视器强杀进程，macOS 系统网络设置里依然死死写着 `127.0.0.1:7897`。此时所有网页都会报“无法连接到代理服务器”。

**图形化一键恢复**：
打开 **系统设置 → 网络 → 点击当前正在用的 Wi-Fi（或以太网）→ 详细信息 → 左侧点「代理」**，把右侧的 **网页代理（HTTP）**、**安全网页代理（HTTPS）** 和 **SOCKS 代理** 开关全部关闭，点击右下角 **好**，网页立刻秒开。

**终端极客排查法**：如果你不确定是不是代理残留，打开终端敲一句：

```bash
scutil --proxy
```

如果输出里看到 `HTTPEnable : 1` 或 `HTTPProxy : 127.0.0.1`，就实锤是系统代理残留，照上面去网络设置里关掉即可。

### 痛点 6：公司配的 Mac 装了企业 VPN（Cisco / GlobalProtect / EasyConnect / Tailscale），怎么和机场共存？

职场人最常问的难题：**一开公司 VPN，机场就断；一开机场，公司内网 GitLab 和 OA 就连不上。**

根源非常简单：绝大多数企业 VPN 客户端自己就会建一张 `utun` 虚拟网卡接管默认路由；如果你同时又开了机场客户端的 **TUN / 增强模式**，两张虚拟网卡就会在 macOS 路由表里互相覆盖抢夺流量，谁也别想好好工作。

**最稳的职场共存方案**：
1. 在需要连接公司内网 VPN 的工作时段，**关闭机场客户端的 TUN / 增强模式**，**只开启「系统代理」**；
2. 在机场客户端的自定义覆写规则（Merge）里，把公司内部域名后缀（如 `*.corp-company.com`）和内网 IP 段全部加到最顶部的 `DIRECT` 直连列表里；
3. 这样浏览器看技术文档、查海外资料顺畅走系统代理，公司内网应用、企业微信、SSH 跳板机和内网数据库连接乖乖走企业 VPN 虚拟网卡，两路人马井水不犯河水。

---

## 九、进阶玩法：把 Mac 变成家庭局域网代理网关 & 公用 Wi-Fi 安全自检

### 1. 让家里的 Apple TV、PS5、Switch 和 iPad 蹭 Mac 的代理
如果你家里有一台常年插电不关机的 Mac mini、Mac Studio 或台式 iMac，完全不需要额外花钱折腾软路由，直接就能把它变成客厅娱乐设备的代理出口：

- **方案 A：轻量 HTTP/SOCKS 共享（免费客户端即可，适合 iPad / Switch / PS5）**
  1. 在你的 Mac 客户端（如 Clash Verge Rev 或 Mihomo Party）设置中，打开 **允许局域网连接（Allow LAN）**，记下本地混合端口（如 `7897`）；
  2. 打开 macOS **系统设置 → 网络 → 当前网络 → 详细信息 → TCP/IP**，查看 Mac 的局域网 IP（建议在家里路由器后台给 Mac 绑定一个固定静态局域网 IP，比如 `192.168.1.50`，防止重启路由器后 IP 变动）；
  3. 在同一路由器下的 iPad、Switch 或 PS5 的网络设置中，将 HTTP 代理改为「手动」，服务器填 `192.168.1.50`，端口填 `7897`，保存即可加速下载更新或访问海外商店。
- **方案 B：透明网关模式（Surge for Mac 专属，适合 Apple TV 与主机联机）**
  Apple TV 和部分主机游戏的 UDP 联机流量压根不认 HTTP 代理。如果你用的是 **Surge for Mac**，可以直接开启它的 **网关模式（Gateway Mode）**，然后在 Apple TV 的网络设置里把「路由器（网关）」和「DNS」全部手动指向这台 Mac 的静态局域网 IP。此时 Apple TV 的全部流媒体流量都会无感经由 Mac 分流出去。*(注意：拿 Mac mini 当网关时，记得进「系统设置 → 节能」关闭“显示器关闭时防止自动进入睡眠”的反选项，确保 Mac 不会半夜自动休眠导致客厅电视断网。)*

### 2. 出门连咖啡厅/酒店公用 Wi-Fi 的两个安全自检习惯
很多用户在家里为了方便打开了「允许局域网连接（Allow LAN）」，结果背着 MacBook 去咖啡厅、机场候机厅连上公共免费 Wi-Fi 时忘了关。这意味着**你的本地代理端口（`0.0.0.0:7897`）直接暴露给了同一 Wi-Fi 下的所有陌生人**——只要对方扫一下网段，就能白嫖你的机场流量甚至借你的出口访问违规内容。

养成两个极简单的安全习惯就能彻底杜绝隐患：
1. **离开家或公司可信内网时，顺手关闭「允许局域网连接」**，让客户端只监听本机回环地址 `127.0.0.1`；
2. 随时可以在 Mac 终端里敲下面这行命令，一眼看清代理客户端当前到底监听在 `127.0.0.1`（仅本机安全）还是 `*`（全网段暴露）：

```bash
lsof -iTCP -sTCP:LISTEN -P -n | grep -E "7890|7897|6152|10808"
```

如果输出里显示 `127.0.0.1:7897 (LISTEN)`，就说明只对本机开放，非常安全；如果显示 `*:7897 (LISTEN)` 且你正连在陌生公共 Wi-Fi 上，立刻去客户端设置里把局域网共享关掉。另外，开启 macOS 自带的 **系统设置 → 网络 → 防火墙**，也能多一道基础防线。

### 3. 容易被忽视的浏览器暗坑：Safari、Chrome、Arc 与 Firefox 行为差异
很多 Mac 用户明明把客户端的规则模式（Rule）和 TUN 配得严丝合缝，却发现**用 Safari 打开国内网站飞快，一换 Chrome 或 Firefox 就变慢甚至分流乱套**。罪魁祸首往往藏在浏览器自己的两个设置里：

1. **Chrome / Edge / Arc 的「安全 DNS（Secure DNS）」绕过分流**：
   如果你在 Chrome 的「设置 → 隐私和安全 → 安全 → 使用安全 DNS」里手动指定了 Cloudflare 或 Google 的 DoH，浏览器会直接把加密的 DNS 查询发走，绕开本地代理客户端的域名解析接管。结果就是客户端看不到你到底访问了什么域名，规则分流大面积失效。**建议做法**：在浏览器里关闭自定义安全 DNS（改回“使用当前服务提供商”或关闭），把 DNS 分流全权交给 Clash Verge Rev / Stash / Surge 统一调度。
2. **Chrome 扩展插件抢占代理控制权**：
   如果你以前装过 SwitchyOmega、ZeroOmega 或某些免费 VPN 浏览器插件，它们对浏览器代理的优先级高于 macOS 系统代理。遇到“节点测速正常但 Chrome 打不开网页”时，先去扩展管理页把所有代理类插件临时关掉验证。
3. **Firefox 独立的网络设置**：
   Firefox 默认有时不完全实时跟随 macOS 系统代理切换。建议进入 Firefox「设置 → 常规 → 网络设置」，确认勾选了 **使用系统代理设置**，并在底部关闭独立的 DNS over HTTPS 选项，避免和客户端分流打架。

### 4. 用「苹果迁移助理」换新 Mac 后，为什么代理软件老报错？
很多朋友从老 Intel MacBook 换到新款 Apple Silicon（M3/M4）Mac 时，喜欢直接用系统自带的「迁移助理（Migration Assistant）」把老电脑的所有软件和配置一键克隆过去。

克隆完之后，最容易中招的就是代理客户端：第一，老电脑里的 `x64` 架构客户端被原封不动搬进了 M 系列新电脑，后台跑在 Rosetta 转译层上又热又卡；第二，旧版系统服务（Service Mode）和 Network Extension 权限在换机后往往处于“半失效”状态，点开 TUN 直接弹窗报错。

**换新 Mac 的正确善后姿势**：
1. 导出备份好订阅链接和自定义覆写规则；
2. 把迁移过来的旧客户端直接删掉，去官方 GitHub 重新下载匹配 **`aarch64` / `arm64`** 架构的最新安装包；
3. 重新走一遍 Gatekeeper 放行、安装新版服务模式并导入备份配置，整个过程不到五分钟，换来的是彻底原生流畅的新机体验。

### 5. 刘海屏 MacBook 菜单栏与开机静默自启调优
如果你用的是带刘海（Notch）的 MacBook Air 或 MacBook Pro，菜单栏空间寸土寸金，装了代理软件后偶尔会发现图标被刘海挤没了，或者每次开机重启电脑时桌面正中央弹出一个大窗口特别烦人：
- **静默开机自启**：在 Clash Verge Rev 或 Mihomo Party 设置中同时开启 **开机自启** 与 **静默启动（启动后最小化到状态栏）**；并在 macOS 的「系统设置 → 通用 → 登录项与扩展」里确认不要重复添加两遍自启项。
- **刘海屏防遮挡**：如果习惯看实时网速又怕菜单栏太宽，可以在客户端外观设置里把菜单栏网速显示关掉，只保留一个简洁图标，或者配合 Bartender / Ice 这类菜单栏管理工具把代理图标固定在刘海右侧常显区。
- **30 秒上机自检**：配完所有设置后，顺手做四下验证——① 打开国内视频站确认直连不走流量；② 打开海外常用站确认秒开；③ 终端敲 `curl -I https://www.google.com` 验证命令行已打通；④ 用 iPhone 给 Mac 隔空投送一张照片验证 AirDrop 丝滑无阻。四项全过，你的 Mac 代理环境就已经调教到接近满分的省心状态了。

---

## 十、延伸阅读与全平台联动

把 Mac 调教顺手之后，如果你想进一步深挖某一款主力软件的进阶玩法，或者同步搞定手里的其他设备，可以接着看这几篇指南：

- **开源主力保姆级教程**：想吃透全局覆写、规则分流与服务模式，阅读[Clash Verge Rev 安装与配置全教程](/articles/clash-verge-tutorial/)；
- **商业原生深度指南**：打算入手苹果全家桶同步体验，查看[Stash 详细使用教程](/articles/stash-tutorial/)；
- **极简原生协议控**：偏好 sing-box 生态，阅读[sing-box 客户端配置教程](/articles/sing-box-client-tutorial/)；
- **排查疑难断流**：遇到特定节点连不上、订阅拉取失败或晚高峰掉速，直接对照[机场连不上与断流排查指南](/articles/airport-connection-failed-troubleshooting/)逐项核查；
- **多端设备同步**：家里还有 Windows 台式机或安卓/iOS 手机，可前往[Windows 机场客户端完整指南](/articles/windows-airport-clients-guide/)、[Android 机场客户端完整指南](/articles/android-airport-clients-guide/)、[iOS 机场客户端完整指南](/articles/ios-airport-clients-guide/)或[客户端工具中心](/clients/)一站式搞定。
