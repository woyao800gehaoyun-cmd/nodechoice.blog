---
title: "2026 Linux机场客户端完整指南：桌面端图形工具、TUN 模式、systemd 与终端代理实战"
seoTitle: "2026 Linux机场客户端完整指南：Clash Verge Rev、sing-box、TUN与systemd实战｜节点精选"
description: "深度梳理 2026 年主流 Linux 机场客户端方案，覆盖 Ubuntu、Debian、Arch、Fedora 桌面图形客户端（Clash Verge Rev、Mihomo Party、v2rayN）与无界面服务器 CLI（mihomo、sing-box）选型，详讲 systemd 托管、TUN 权限与 systemd-resolved DNS 冲突、终端及 Docker/Git 代理环境变量与 WSL2 配置。"
category: "客户端指南"
cluster: "Linux专题"
primaryKeyword: "Linux机场客户端"
secondaryKeywords:
  - "Linux代理客户端"
  - "Ubuntu机场客户端"
  - "Linux Clash客户端"
  - "Linux终端代理"
  - "Linux sing-box"
  - "Linux TUN模式"
tags:
  - "Linux机场客户端"
  - "Clash Verge Rev"
  - "sing-box"
  - "TUN模式"
  - "客户端选型"
publishedAt: "2026-12-14"
updatedAt: "2026-12-14"
featured: false
popular: false
relatedSlugs:
  - "sing-box-client-tutorial"
  - "clash-verge-tutorial"
  - "airport-subscription-import-tutorial"
  - "airport-connection-failed-troubleshooting"
  - "airport-subscription-failed-troubleshooting"
  - "2026-airport-recommendation-guide"
  - "ios-airport-clients-guide"
faqs:
  - q: "2026 年 Ubuntu / Fedora / Arch 桌面版选哪款 Linux 机场客户端最省心？"
    a: "绝大多数 Linux 桌面用户首选 Clash Verge Rev 或 Mihomo Party。两者均提供 .deb / .rpm / AppImage / AUR 安装包，内置完整 Mihomo 内核，支持 VLESS Reality、Hysteria2 等现代协议，并且都带图形化订阅管理、覆写与一键 Service Mode 服务模式开启 TUN 虚拟网卡。"
  - q: "为什么在 Linux 上开了系统代理，终端里的 curl、git、apt、docker 还是连不上？"
    a: "因为 GNOME/KDE 桌面环境的「系统代理」只是写给浏览器和部分图形应用看的提示配置，终端命令行工具和后台守护进程不会自动读取它。解决方法有两种：要么按需配置终端环境变量（http_proxy/https_proxy/all_proxy）以及 Git SSH、Docker systemd 代理；要么直接开启客户端的 TUN 模式接管三层全局流量。"
  - q: "无桌面的 Linux 服务器或容器宿主机应该用什么客户端？"
    a: "无界面（Headless）Linux 环境推荐使用原生单二进制内核：mihomo（直接吃现成 Clash YAML 订阅）或 sing-box（原生 JSON 配置，性能与协议栈极先进），配合 systemd 托管开机自启，并通过绑定在 127.0.0.1 的 Web 面板加 SSH 端口转发远程切节点。"
  - q: "Linux 开启 TUN 模式提示权限不足，能不能直接用 sudo 启动整个图形客户端？"
    a: "强烈不建议用 sudo 跑整个桌面 GUI 客户端，既不安全又容易把桌面环境变量、托盘和用户目录文件权限搞乱。正确做法是在 Clash Verge Rev / Mihomo Party 中安装并启用内置的「服务模式（Service Mode）」；命令行跑内核时，则通过 systemd 的 AmbientCapabilities=CAP_NET_ADMIN 或 setcap 给二进制授予最小网络权限。"
  - q: "Linux 开启 TUN 模式后能 ping 通 IP，但所有域名都无法解析怎么办？"
    a: "这是 Ubuntu、Fedora 等发行版上最经典的 systemd-resolved（监听 127.0.0.53:53）与代理客户端 DNS 端口冲突问题。不要暴力卸载系统 DNS 服务，而是让代理内核的 DNS 监听在独立高位端口（如 127.0.0.1:1053），配合 TUN 的 dns-hijack: ['any:53'] 与 fake-ip 接管解析即可平滑兼容。"
  - q: "Windows 下的 WSL2 Linux 环境需要单独装一套 Linux 客户端吗？"
    a: "大多数情况下不需要。在 Windows 11 上给 WSL2 开启镜像网络模式（networkingMode=mirrored）与 autoProxy=true，或者直接在 Windows 宿主机客户端开启 TUN 模式，WSL2 里的 Linux 终端就能直接复用宿主机的代理和分流，省去双端维护订阅的麻烦。"
howToSteps:
  - "先区分当前 Linux 环境属于带桌面的发行版（Ubuntu/Fedora/Arch 等）、纯命令行服务器，还是 Windows WSL2"
  - "结合机场提供的订阅格式与协议，选定 Clash Verge Rev、Mihomo Party、v2rayN 或无界面内核 mihomo / sing-box"
  - "通过发行版原生软件包（.deb / .rpm / AUR）或官方二进制完成安装与权限配置"
  - "导入机场订阅并按需选择「系统代理 + 终端环境变量」或「Service Mode / systemd + TUN 模式」接管流量"
  - "分别用浏览器、终端 curl -v、git 以及 docker pull 验证国内外分流、DNS 解析与权限配置是否正常"
---

> **核心结论（快速回答）：** 2026 年在 **Linux** 上折腾机场客户端，先按使用场景一刀切开：**带图形桌面的 Linux 发行版（Ubuntu、Debian、Fedora、Arch、Manjaro）首选 Clash Verge Rev 或 Mihomo Party**，原生包好装、Mihomo 全协议通吃、Service Mode 开 TUN 省心；**无界面的 Linux 服务器、NAS、容器宿主机或树莓派首选 `mihomo` 或 `sing-box` 单二进制内核 + `systemd` 托管**，零多余依赖、内存占用极低；**Windows 下的 WSL2 优先复用宿主机代理**，没必要在子系统里再维护第二套订阅。如果想顺便对照 Windows、macOS、iOS 方案，可以浏览[全平台客户端总览](/clients/)。

很多刚从 Windows 或 macOS 切到 Linux 做主力开发机的朋友，第一次配代理都会怀疑人生：明明桌面客户端开关亮着绿色，Chrome 打开 Google 飞快，结果切到终端敲一行 `git clone` 直接超时；好不容易导出了 `http_proxy`，`curl` 通了，可 `sudo apt update` 还是纹丝不动、`docker pull` 照样卡死、`git@github.com` 依然报错；一咬牙开了 TUN 模式，结果连国内网页的域名都解析不出来了。

这些坑其实一个都不是机场的问题，全是 Linux 网络栈和权限模型的「硬核脾气」。这篇文章不讲空话，按资深 Linux 桌面与服务器玩家的真实踩坑经验，把**主流 Linux 客户端选型、桌面端安装与 TUN 提权、终端/Git/Apt/Docker 环境变量全套细节、无界面 `systemd` 生产级写法、`systemd-resolved` DNS 冲突根治，以及 WSL2 零折腾方案**一次性写透。

---

## 一、先看透 Linux 代理的两条底层路线：为什么系统代理管不住终端？

在 Windows 和 macOS 上，很多软件都会老老实实去读系统网络设置里的代理参数；但在 Linux 世界里，桌面环境（GNOME、KDE、XFCE、Hyprland）和底层的命令行工具、后台服务是彻底解耦的。

1. **桌面「系统代理」只是一份软提示**：当你在 Clash Verge Rev 里打开「系统代理」时，它做的事情仅仅是往 GNOME 的 `gsettings` 或 KDE 的 `kwriteconfig` 里写了几行 `127.0.0.1:7897`。Chrome、Firefox 和部分遵循桌面标准的 Electron 应用会读它，但你终端里的 `bash`/`zsh`、`curl`、`wget`、`git`、`pip`、`npm`、`apt`、`dockerd` 根本不看 GNOME 设置，照样直连撞墙。
2. **Linux 接管流量的两条标准路线**：
   - **路线 A：本地 HTTP/SOCKS5 端口 + 环境变量精准控制**
     客户端只在本地监听一个混合端口（常见如 `127.0.0.1:7897` 或 `7890`）。浏览器走系统代理，终端按需开关 `http_proxy`/`https_proxy`/`all_proxy`，Docker 和 Apt 按需单独配置。**优点**：不动系统路由表和 DNS，绝对不会引发 `systemd-resolved` 冲突，适合喜欢一切尽在掌控的开发机。**缺点**：需要给不同命令行工具做一次初始化配置。
   - **路线 B：TUN 虚拟网卡三层接管**
     客户端通过内核权限创建一块虚拟网卡（如 `Meta`、`utun`、`tun0`），接管整台 Linux 的三层 IP 路由与 DNS 请求。**优点**：不管是浏览器、终端 `curl`、`git`、`docker` 还是不支持代理设置的奇葩闭源软件，全部无感按规则分流，最像软路由体验。**缺点**：需要 `CAP_NET_ADMIN` 权限，且必须处理好与 `systemd-resolved`、Docker 网桥路由的兼容。

明白这两条路线的取舍，后面所有配置你就再也不会一头雾水。

---

## 二、2026 主流 Linux 机场客户端横向全景对比

挑选 Linux 客户端前，先核对一下你的机场支持哪些协议和订阅格式（挑选服务商可参考[2026 机场推荐完整指南](/articles/2026-airport-recommendation-guide/)和[品牌数据库](/brands/)）。2026 年 Linux 阵营里最值得用的五款主流方案对比如下：

| 客户端名称 | 形态与底层内核 | 主流分发格式 | 2026 现代协议覆盖（SS2022 / Trojan / Reality / Hy2 / TUIC） | 原生订阅格式 | 典型适用场景 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | 桌面 GUI（Tauri + Mihomo） | `.deb` / `.rpm` / `AppImage` / AUR | **全覆盖**（完整 Mihomo 内核能力） | 原生 Clash / Mihomo YAML | **Linux 桌面开发机主力首选**，轻量省内存 |
| **Mihomo Party** | 桌面 GUI（Electron + Mihomo） | `.deb` / `.rpm` / `AppImage` / AUR | **全覆盖**（完整 Mihomo 内核能力） | 原生 Clash / Mihomo YAML | 喜欢更现代可视化覆写、开箱即用体验的桌面用户 |
| **v2rayN（Linux 版）** | 桌面 GUI（Avalonia + Xray / sing-box） | `.deb` / 官方压缩包 | **全覆盖**（双内核切换） | Base64 通用订阅 / 多格式 | 习惯 Windows 版 v2rayN 操作逻辑、机场只给通用订阅的用户 |
| **mihomo（CLI）** | 无界面原生内核 | GitHub Release 单二进制 | **全覆盖** | 原生 Clash / Mihomo YAML | **无界面 Linux 服务器**，且手里已有现成 Clash 订阅 |
| **sing-box（CLI）** | 无界面原生内核 | 官方软件源 / `.deb` / `.rpm` / 单二进制 | **全覆盖**（新一代统一协议栈） | sing-box JSON | **Linux 服务器、容器宿主机、极客与自建节点玩家** |

> **选型建议：**
> - 只要你用的是 Ubuntu/Debian/Fedora/Arch 桌面版，且机场提供 Clash YAML 订阅，**Clash Verge Rev**（Tauri 架构内存占用比 Electron 更克制，配合 `clash-verge-service` 开 TUN 非常成熟）或 **Mihomo Party** 闭眼选就行，具体界面操作也可对照[Clash Verge 完整教程](/articles/clash-verge-tutorial/)；
> - 如果你要在无界面 Linux 服务器上跑，或者想全平台（Linux + 路由器 + 手机）统一一套轻量开源内核，强烈推荐配合[sing-box 客户端完整教程](/articles/sing-box-client-tutorial/)部署原生 `sing-box` 或 `mihomo`。

### 五款主流 Linux 客户端的真实脾气：优缺点实话实说

光看功能表格容易觉得都差不多，下面按在 Ubuntu、Fedora 和 Arch 上长期实测的真实体验，把每款工具的优缺点摊开聊透：

1. **Clash Verge Rev：Linux 桌面端综合最稳的主力**
   - 底层是 Rust + Tauri 壳子配 Mihomo 内核，相比传统 Electron 客户端，常驻后台的内存占用克制得多，在 16GB 甚至 8GB 内存的轻薄 Linux 笔记本上跑一整天也没存在感。
   - 它的核心杀手锏是把 Linux 上最烦人的 TUN 提权做成了独立的 `clash-verge-service` 系统守护服务，装好后点一下开关就能顺滑切进 TUN，而且全局扩展覆写（Merge YAML）和脚本管理非常顺手。
   - 小槽点在于个别桌面环境下 WebKitGTK 渲染偶尔挑显卡驱动（如部分老旧 NVIDIA 闭源驱动在 Wayland 下），但通过原生 `.deb`/`.rpm`/AUR 安装并按需加环境变量即可绕开。

2. **Mihomo Party：把「开箱即用」和可视化覆写做到极致**
   - 同样基于 Mihomo 内核，但交互设计更贴近现代桌面端审美，把 DNS、TUN 堆栈、覆写规则、内核切换和自动更新都做成了极其直观的图形开关，新手几乎不用手改 YAML 就能把常见坑填平。
   - 因为基于 Electron，它的磁盘体积和常驻内存会比 Clash Verge Rev 略高一些，但对于内存充裕的现代开发机来说完全不是问题。如果你在 Linux 上追求「装完点两下就忘掉它」，Mihomo Party 的第一印象非常讨喜。

3. **v2rayN（Linux 版）：通用订阅与双内核老玩家的熟悉港湾**
   - 很多从 Windows 切到 Linux 的老用户习惯了 v2rayN 的列表式单节点管理。新版跨平台 v2rayN 采用 Avalonia 框架重构，在 Linux 上可以原生运行，并支持在 Xray 与 sing-box 双内核之间切换。
   - 它最大的优势是**直接吃通用 Base64 订阅**——如果你手里有一家只提供通用订阅、不提供 Clash YAML 的机场，或者你平时习惯手动维护几十个自建单节点，v2rayN 能让你省去写 YAML 和折腾转换的麻烦。

4. **mihomo（CLI 单二进制）：已有 Clash 订阅的服务器首选**
   - 去掉所有图形界面，只留一个十几兆的单二进制文件。只要你的机场提供 Clash / Mihomo YAML 订阅，直接下载扔进 `/etc/mihomo/config.yaml` 用 `systemd` 拉起来就能跑，空载内存占用极低，非常契合树莓派、ARM64 盒子、低配云服务器和无桌面工作站。
   - 缺点是没有自带图形弹窗，需要配合本地 SSH 端口转发 + Web 面板来切节点和看日志，对纯命令行恐惧者有一定门槛。

5. **sing-box（CLI 单二进制）：极客、容器宿主机与全平台统一架构之王**
   - 同样是无界面单二进制，原生采用现代 Go 架构与高度统一的 JSON 配置规范，不仅全覆盖 VLESS Reality、Hysteria2、TUIC、Shadowsocks 2022 等新一代协议，在多入站、多出站、透明代理（TProxy / Redirect）和规则集（`.srs` 二进制规则库）的精细控制上更是独一档。
   - 唯一门槛在于很多普通机场默认不提供原生 sing-box JSON 订阅，且大版本升级偶尔调整配置字段，更适合乐于掌控配置文件的技术用户和自建线路玩家。

---

## 三、Linux 桌面端实战部署与 TUN 提权避坑（以 Clash Verge Rev 为例）

### 1. 各大发行版推荐安装方式（尽量别无脑用 AppImage）
- **Ubuntu / Debian / Linux Mint**：去项目官方 GitHub Release 下载对应架构（通常是 `amd64` / `x86_64`）的 `.deb` 包，在终端执行：
  ```bash
  sudo apt update
  sudo apt install ./clash-verge_*_amd64.deb
  ```
  用 `apt install ./xxx.deb` 而不是 `dpkg -i`，好处是 `apt` 会自动帮你补齐缺失的底层动态库依赖（如 `libwebkit2gtk` 等），省去手动 `apt --fix-broken install`。
- **Fedora / RHEL / Rocky Linux**：下载 `.rpm` 包并执行：
  ```bash
  sudo dnf install ./clash-verge-*.x86_64.rpm
  ```
- **Arch Linux / Manjaro / EndeavourOS**：直接走 AUR 最优雅，后续随系统一起更新：
  ```bash
  yay -S clash-verge-rev-bin
  ```
- **关于 `AppImage` 在新版本 Ubuntu 上双击打不开的坑**：Ubuntu 22.04 及 24.04 默认移除了旧版 `libfuse2`，直接运行 `AppImage` 会报 `dlopen(): error loading libfuse.so.2`。与其折腾装 `libfuse2t64`，**不如直接装原生 `.deb` 包**，菜单图标、系统托盘和后台提权服务集成度都好得多。
- **Wayland 桌面与平铺窗口管理器（Hyprland / i3wm / Sway）小提醒**：
  - 在 GNOME/KDE Wayland 会话下，部分基于 WebKitGTK 的 Tauri 客户端如果遇到窗口白屏或渲染闪烁，可以在启动环境变量中加上 `WEBKIT_DISABLE_DMABUF_RENDERER=1`（针对部分 NVIDIA 闭源驱动环境尤其有效）；GNOME 桌面若右上角看不到托盘图标，记得安装并启用 `AppIndicator and KStatusNotifierItem Support` 扩展。
  - 如果你用的是 i3wm、Sway、Hyprland 这类轻量化平铺窗口管理器，系统里根本没有 GNOME/KDE 的图形化系统代理设置中心，在客户端里点「开启系统代理」通常什么也不会发生。这类环境最省心的组合要么是直接开 **TUN 模式**，要么干脆放弃图形界面，直接用第五节讲的无界面 `mihomo` / `sing-box` + 终端环境变量。
- **Snap / Flatpak 沙箱应用的代理盲区**：Ubuntu 近年默认把不少常用软件（包括部分浏览器和桌面聊天工具）改成了 Snap 或 Flatpak 打包。这类沙箱应用有时会因为隔离策略读不到你手动设置的系统代理或本地环境变量。如果你发现「普通软件都能上外网，唯独某个 Snap/Flatpak 应用死活连不上」，直接开启客户端的 **TUN 模式**从底层三层网卡统一接管，往往比一个个去调沙箱权限痛快得多。

### 2. 导入订阅与分流模式
打开客户端进入「订阅（Profiles）」，粘贴机场后台复制的 **Clash Meta / Mihomo 订阅链接**（优先选 Mihomo 链接以兼容 VLESS Reality / Hysteria2），点击导入并激活。确认代理页处于 **规则（Rule）** 模式。若订阅拉取报错或格式不兼容，可对照[机场订阅导入完整教程](/articles/airport-subscription-import-tutorial/)和[机场订阅失效排查指南](/articles/airport-subscription-failed-troubleshooting/)排查。

### 3. 桌面端开启 TUN 模式的正确姿势（千万别 `sudo` 跑 GUI！）
很多 Linux 新手在客户端里点「TUN 模式」开关，发现点不动或者提示权限不足，第一反应就是切到终端敲 `sudo clash-verge`。**千万别这么干！**
以 root 身份启动整个桌面 GUI 程序，不仅安全风险大，还会导致它读取 `/root/.config` 而不是你的 `~/.config`（你之前导好的订阅全「消失」了），而且在 Wayland 下还会因为权限隔离直接拒绝显示窗口。

**正确且唯一的优雅做法是启用内置的「服务模式（Service Mode）」：**
1. 进入 Clash Verge Rev 的 **设置 → 系统设置**，找到 **服务模式（Service Mode）** 右侧的小盾牌图标点击安装。
2. 系统会弹出 `polkit` 图形授权框，输入你的当前用户密码，它会在后台注册一个轻量级的 `systemd` 系统服务（`clash-verge-service`）专门负责拉起内核与创建 TUN 网卡。
3. 等待小盾牌变成绿色运行状态后，打开 **TUN 模式** 开关。
4. **重要细节**：开启 TUN 模式后，建议把「系统代理」开关关掉。如果同时开着系统代理和 TUN，个别软件的流量可能出现不必要的二次绕行甚至回环。

---

## 四、Linux 终端与开发工具代理环境变量完全指南

如果你不想常开 TUN 模式（比如你在写网络程序、跑本地容器集群，不想让虚拟网卡接管系统路由），只想在需要拉海外依赖时让终端走本地混合端口（假设为 `127.0.0.1:7897`），下面这套配置请直接收好。

### 1. `~/.bashrc` / `~/.zshrc` 里的防坑快捷函数（注意大小写！）
很多教程只教写小写的 `http_proxy`，结果你一跑某些老旧 C/C++ 工具或特定 Python/Go 程序发现根本不走代理——因为 Linux 生态里**没有统一强制规定代理环境变量是小写还是大写**，有的程序读 `http_proxy`，有的死认 `HTTP_PROXY`！

把下面这段同时覆盖大小写和标准 `no_proxy` 的函数追加到 `~/.bashrc`（或 `~/.zshrc`）：

```bash
proxy_on() {
  local port="${1:-7897}"
  export http_proxy="http://127.0.0.1:${port}"
  export https_proxy="http://127.0.0.1:${port}"
  export all_proxy="socks5h://127.0.0.1:${port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
  export NO_PROXY="$no_proxy"
  echo "终端代理已开启 -> 127.0.0.1:${port}"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "终端代理已关闭"
}
```

这里面藏着两个老玩家才知道的魔鬼细节：
- **`socks5h://` 而不是 `socks5://`**：多了一个字母 `h`，代表**把域名 DNS 解析也交给远端代理服务器去完成**，彻底防止本地宽带 DNS 污染导致 `curl` 拿到假 IP；
- **`no_proxy` 必须加上局域网段和 `localhost,127.0.0.1,::1`**：否则你本地启动的调试服务（比如 `curl http://localhost:3000`）或者访问内网 GitLab 时会被送进代理端口导致 502 报错。

执行 `source ~/.bashrc` 生效后，随时敲 `proxy_on` 开启（甚至可以 `proxy_on 7890` 临时指定端口），用 `curl -I https://www.google.com` 验证，用完敲 `proxy_off` 恢复干净环境。

### 2. 为什么 `sudo apt update` 不认你的终端代理？
Linux 的 `sudo` 出于安全机制（`/etc/sudoers` 默认开启 `env_reset`），执行命令时会把你当前 shell 里的 `http_proxy` 全部清空！
- 临时单次生效可以用：`sudo -E apt update`（`-E` 保留当前用户环境变量，但部分严格安全策略或 `apt` 自身沙箱仍可能忽略它）；
- **最稳妥的 `apt` 代理写法**：创建 `/etc/apt/apt.conf.d/99proxy.conf`，写入：
  ```text
  Acquire::http::Proxy "http://127.0.0.1:7897/";
  Acquire::https::Proxy "http://127.0.0.1:7897/";
  ```
  注意不用代理时记得把这文件改名备份或注释掉，否则关掉代理软件后 `apt` 会报错连不上 `127.0.0.1:7897`。

### 3. `git` 走 HTTPS 和走 SSH（22 端口）的完全不同姿势
- **HTTPS 仓库（`https://github.com/...`）**：只要终端开了 `proxy_on`，`git` 会自动读 `https_proxy`；也可以单独给 GitHub 配局部代理而不影响国内 Gitee：
  ```bash
  git config --global http.https://github.com.proxy http://127.0.0.1:7897
  ```
- **SSH 仓库（`git@github.com:...`）**：**大坑预警！SSH 协议根本不读 `http_proxy` 或 `all_proxy`！** 必须在 `~/.ssh/config` 里配 `ProxyCommand` 通过本地代理转发（需确保系统装有 `openbsd-netcat` 或 `socat`）：
  ```sshconfig
  Host github.com
    HostName ssh.github.com
    Port 443
    User git
    ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
  ```
  配置完用 `ssh -T git@github.com` 测一下，看到 `Hi xxx! You've successfully authenticated` 就彻底稳了。

### 4. `docker pull` 为什么死活不走终端环境变量？
这是 Linux 开发者问得最多的问题之一。你敲 `docker pull` 时，真正去联网拉镜像的不是你当前终端里的 `docker` 客户端，而是后台由 `systemd` 托管的 **`dockerd` 守护进程**！

给 `dockerd` 配代理的标准做法是建一个 `systemd` drop-in 配置文件（绝不要直接去改 `/lib/systemd/system/docker.service` 原文件，升级会被覆盖）：
```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf <<'EOF'
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"
EOF

sudo systemctl daemon-reload
sudo systemctl restart docker
```
执行 `systemctl show --property=Environment docker` 确认变量加载进去，再跑 `docker pull` 立刻飞起。注意：这只影响宿主机拉取镜像；如果**运行中的容器内部**或者 `docker build` 构建阶段也要联网走代理，则需要在 `~/.docker/config.json` 的 `proxies` 字段中配置，或者直接开启宿主机 TUN 模式并确保 Docker 网段路由不被拦截。

### 5. Python（`pip`/`uv`）、Node（`npm`）、Go 与 VS Code Remote SSH 的高频暗坑
Linux 开发机上还有几个特别容易让人抓狂的语言生态代理坑，提前避开能省一下午时间：
- **Python `pip` / `requests` 报 `Missing dependencies for SOCKS support`**：如果你在 `proxy_on` 里同时导出了 `all_proxy="socks5h://127.0.0.1:7897"`，而当前 Python 虚拟环境里没装 `pysocks`，执行 `pip install` 或跑爬虫脚本时经常会直接崩溃报错。解决办法非常简单：要么在纯 HTTP/HTTPS 代理已经够用时先 `unset all_proxy ALL_PROXY`（只留 `http_proxy` 和 `https_proxy`，几乎所有现代客户端的混合端口都同时支持 HTTP 和 SOCKS5），要么在基础环境里补装一个 `pysocks` 包；如果是用新一代的 `uv`、`npm`、`pnpm`、`cargo` 或 `go`，它们对标准 `HTTP_PROXY`/`HTTPS_PROXY` 兼容性都很好。
- **VS Code Remote SSH 远程连 Linux 服务器卡在 `Downloading VS Code Server`**：很多人的 Linux 服务器在国内机房，SSH 能连上，但远端服务器直连微软官方下载 `vscode-server` 慢如蜗牛甚至直接超时。除了在远端服务器先部署好 `mihomo` / `sing-box` 代理之外，还有一个极其省事的应急开关——在你本地电脑的 VS Code 设置里搜索 `remote.SSH.localServerDownload`，把它改成 **`always`**。这样会由你本地已经挂着代理的电脑先把服务端压缩包下好，再通过 SSH 直接传给远端 Linux 服务器解压运行，一分钟搞定。

---

## 五、无界面 Linux 服务器实战：`mihomo` / `sing-box` + `systemd` 生产级部署

在纯命令行 Ubuntu Server、Debian、树莓派或者家庭 Linux 小主机上，没有桌面也完全不需要装 Electron/Tauri，直接跑单二进制内核 + `systemd` 是最干净、最稳、内存占用最低的方案。

### 1. 准备二进制与配置目录（以 `mihomo` 为例）
1. 去官方 GitHub Release 下载对应 CPU 架构（`amd64` 或 `arm64`）的 `mihomo` 二进制压缩包，解压放到 `/usr/local/bin/mihomo` 并加执行权限 `sudo chmod +x /usr/local/bin/mihomo`。
2. 创建配置目录 `/etc/mihomo/`，把你的机场 Clash YAML 订阅下载到 `/etc/mihomo/config.yaml`（注意下载前先确认能在服务器拉通，或本地下载后 `scp` 传上去）。
3. **先手动干跑校验语法**：在托管给 `systemd` 之前，务必先跑一次配置测试，确认没有任何字段报错：
   ```bash
   /usr/local/bin/mihomo -t -d /etc/mihomo
   ```
   看到 `configuration file /etc/mihomo/config.yaml test is successful` 再往下走。

### 2. 编写规范的 `systemd` Unit 文件（最小权限与自动拉起）
创建 `/etc/systemd/system/mihomo.service`：

```ini
[Unit]
Description=Mihomo Proxy Daemon
Documentation=https://wiki.metacubex.one/
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
User=mihomo
Group=mihomo
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
LimitNOFILE=1048576
# 仅授予创建 TUN 网卡与绑定低端口所需的最小 Linux Capabilities，避免裸跑 root
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW

[Install]
WantedBy=multi-user.target
```

提前建好无登录权限的系统用户并赋权目录：
```bash
sudo useradd -r -s /usr/sbin/nologin mihomo
sudo chown -R mihomo:mihomo /etc/mihomo
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
```

以后查看运行状态和实时排错日志极其方便：
```bash
sudo systemctl status mihomo
sudo journalctl -u mihomo -f -n 50
```

> 如果你是纯用命令行临时跑内核而不走 `systemd` 的 `AmbientCapabilities`，也可以用 `sudo setcap 'cap_net_admin,cap_net_bind_service=+ep' /usr/local/bin/mihomo` 给二进制单独授予网络权限，同样比直接用 root 跑安全得多。使用 `sing-box` 时整体 `systemd` 思路完全一致，且官方 `.deb`/`.rpm` 软件源会自动帮你生成现成的 `sing-box.service`，具体 JSON 写法可参考[sing-box 客户端完整教程](/articles/sing-box-client-tutorial/)。

### 3. 生产级定时更新订阅：千万别直接 `curl > config.yaml` 覆盖！
无界面服务器不像桌面客户端那样能点一下按钮更新订阅，很多人图省事，直接在 `crontab` 里写一行 `curl 订阅链接 > /etc/mihomo/config.yaml && systemctl restart mihomo`。

**这是运维大忌！** 一旦某天凌晨机场官网临时维护、CDN 抽风返回了一页 502 HTML 报错页面或者 0 字节空文件，你的 `>` 重定向会瞬间把原本好好的配置文件覆盖成一堆 HTML 垃圾，紧接着 `systemctl restart` 直接把整台服务器的代理服务干趴下。

正确的生产级更新思路必须遵守「**下载到临时文件 → 校验语法通过 → 备份旧文件 → 原子替换 → 平滑重载**」五步铁律：
1. 用 `curl -fsSL --max-time 20`（必要时可先通过本机正在运行的代理端口拉取）把新订阅保存到 `/tmp/mihomo-new.yaml`；
2. 检查文件非空后，执行 `/usr/local/bin/mihomo -t -f /tmp/mihomo-new.yaml -d /etc/mihomo` 做完整的内核级配置校验；
3. 只有上一条命令返回退出码 `0`（校验完全通过），才先把旧 `/etc/mihomo/config.yaml` 备份为 `config.yaml.bak`，再把新文件 `mv` 过去并调整归属 `chown mihomo:mihomo`；
4. 最后执行 `systemctl restart mihomo`（或调用本地控制接口热重载配置）。如果机场订阅临时抽风，校验这一步就会自动拦下并中止脚本，你的旧配置毫发无损，服务继续稳稳运行。

### 4. 安全远程切换节点：千万别把控制端口暴露在公网！
无界面服务器怎么像图形客户端一样测延迟、切换策略组节点？靠的是内核的 `external-controller` API + 前端 Web 面板（如 Metacubexd 或 Yacd）。

**这里有一条极其重要的安全铁律**：在 `/etc/mihomo/config.yaml` 里，控制端口**必须死绑本机回环地址并配强密码**：
```yaml
external-controller: 127.0.0.1:9090
secret: "设置一串高强度随机密码"
```
**绝对不要写成 `0.0.0.0:9090` 还不设密码直接裸奔在公网上！** 否则全网扫描器几分钟就能把你的代理控制面板扫出来，轻则盗刷你的机场流量，重则篡改你的代理配置。

需要切节点时，在你自己的本地电脑终端敲一行 **SSH 本地端口转发**：
```bash
ssh -N -L 9090:127.0.0.1:9090 user@你的Linux服务器IP
```
然后在本地电脑浏览器里打开 Web 面板（连接 `http://127.0.0.1:9090` 并填入 `secret`），就能像操作本地桌面客户端一样给远程服务器测速、看实时连接日志和切节点，全程走 SSH 加密隧道，安全系数拉满。

### 5. 低配 Linux 服务器 / 树莓派的内存保护与日志防爆盘
如果你是在 512MB 或 1GB 内存的轻量级 Linux 云主机、旧树莓派或软路由盒子上通过 `systemd` 长跑 `mihomo` / `sing-box`，还有两条运维老手必做的防呆设置：
- **给服务加上内存安全上限**：在 `systemd` unit 文件的 `[Service]` 区块里，可以根据机器配置加上 `MemoryHigh=180M` 和 `MemoryMax=256M`（具体数值视规则集大小调整），再配合配置文件里把 `log-level` 设为 `warning` 或 `error`（不要常年开 `debug`），防止大流量并发或巨型 GeoSite 加载时把整台低配机器拖进 OOM（内存溢出）死机。
- **控制 `journald` 日志体积**：无界面服务器常年不重启，如果开了详细请求日志，`journalctl` 日志很容易悄悄吃掉几个 GB 磁盘。养成在 `/etc/systemd/journald.conf` 中设置 `SystemMaxUse=200M` 的习惯，或者只把内核日志级别保持在 `warning`，需要排错时再通过 Web 面板实时查看连接流，不占磁盘。
- **区分好 `mihomo` 与 `sing-box` 在无界面上的维护成本**：如果你手里全是现成机场的 Clash YAML 订阅，且懒得折腾转换脚本，无界面直接跑 `mihomo` 最省心；如果你同时维护多台自建节点服务器、或者追求极致的二进制规则集（`.srs`）低内存表现，那么官方源一键安装并自带标准 `systemd` 单元的 `sing-box` 长期维护体验更利落。

---

## 六、Linux TUN 模式与 `systemd-resolved`、Docker 网桥冲突深度排错

在 Ubuntu、Debian、Fedora 和 Arch 上开启 TUN 模式时，十有八九会撞上一堵经典的墙：**`ping 1.1.1.1` 通畅无比，但 `curl https://www.google.com` 甚至 `curl https://www.baidu.com` 都报 `Could not resolve host`！**

### 1. 为什么会冲突？
现代主流 Linux 桌面与服务器发行版默认由 **`systemd-resolved`** 接管系统 DNS，它会在本地监听 `127.0.0.53:53`（你可以用 `ss -tulpn | grep :53` 亲眼看到它），同时 `/etc/resolv.conf` 是一个指向 `/run/systemd/resolve/stub-resolv.conf` 的软链接。

如果你的代理配置里把内核内置 DNS 的监听地址直接写成了 `0.0.0.0:53` 或 `127.0.0.1:53`，就会和 `systemd-resolved` 抢 53 端口导致内核 DNS 启动失败；或者系统把 DNS 请求发给 `127.0.0.53`，但 TUN 网卡没有正确劫持 53 端口的 UDP/TCP 流量，导致请求陷入死循环。

### 2. 优雅的根治方案（别暴力停掉 `systemd-resolved`！）
网上不少过时教程上来就让你 `systemctl disable --now systemd-resolved` 然后手动锁死 `/etc/resolv.conf`，这非常容易把 NetworkManager、VPN 客户端和局域网 mDNS 解析搞残。

真正干净、不破坏宿主机网络架构的配置思路是「**避开 53 端口监听 + TUN 层精准劫持 DNS**」：

```yaml
dns:
  enable: true
  # 监听在高位独立端口，绝不和 systemd-resolved 的 53 端口打架
  listen: 127.0.0.1:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "ntp.*.com"

tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  # 关键一行：由 TUN 虚拟网卡直接拦截系统发往任意地址 53 端口的 DNS 请求交给内核处理
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
```

这样配置之后，`systemd-resolved` 继续安安稳稳地干自己的活，而只要开了 TUN，所有经过系统路由发出的 DNS 查询都会被 TUN 的 `dns-hijack` 无缝截胡并由内核按规则分流解析；一旦你关掉代理客户端，系统瞬间恢复原生 `systemd-resolved`，不留任何后遗症。

### 3. Docker 网桥（`docker0`）与双网卡路由避坑
如果你在跑着大量本地 Docker 容器的开发机上开启了 TUN 模式，偶尔会发现「宿主机能连外网，但容器之间互相访问或者容器访问宿主机数据库变慢甚至超时」。这是因为 `auto-route: true` 接管了大范围路由，把原本应该留在本地网桥里的容器私有网段也卷进了 TUN。

解决方法非常干脆：在 `tun:` 配置块里加上 `route-exclude-address`，把 Docker 默认网段（如 `172.17.0.0/16`）和你的局域网私有段明确排除出 TUN 接管范围；同时在防火墙与路由表层面，遇到转发不通时按下面三条命令快速核查：
- `ip addr show`：确认虚拟网卡（如 `Meta` / `utun` / `tun0`）确实已 `UP` 且分配了 IP；
- `ip rule show` 与 `ip route show table all | head -n 40`：确认存在指向 TUN 网卡的策略路由；
- 检查防火墙是否拦截了 `tun` 接口的转发流量（例如在 `ufw` 中允许虚拟网卡出站，或在 `firewalld` 中将虚拟网卡加入 `trusted` 区域，注意切勿把公网物理网卡加进 `trusted`）。

### 4. 把 Linux 小主机变成家庭局域网共享代理的两种思路
很多 Linux 玩家家里都有一台 24 小时开机的 N100 小主机、树莓派或旧笔记本跑着 Debian/Ubuntu，顺手想让客厅的 Apple TV、Switch、PS5 和手机也能共用它的代理，这里有两种深浅不同的玩法：
- **轻量稳妥版（推荐绝大多数家庭）**：在 `mihomo` / `sing-box` 配置里把 `allow-lan` 设为 `true`（确保该机器只处于家庭内网路由器后面，绝不直接暴露公网！），然后在需要外网的电视、游戏机或手机的 Wi-Fi 设置里，手动把 HTTP/SOCKS5 代理指向这台 Linux 主机的局域网 IP 和混合端口（如 `192.168.1.50:7897`）。优点是**零风险**——就算哪天这台 Linux 小主机重启或者内核挂了，家里其他人的手机、电视直连上网完全不受影响，不会挨家人投诉。
- **进阶旁路由网关版（透明代理）**：在 Linux 主机开启内核 IP 转发（`net.ipv4.ip_forward=1`），配合 TUN 或 TProxy（`nftables`）接管转发流量，然后把特定设备的默认网关和 DNS 静态指向这台 Linux 主机的局域网 IP。只建议明确懂 Linux 路由表、有备用恢复方案的玩家折腾，且最好只给自己的设备单独指网关，不要一上来就改主路由器的全局 DHCP 网关。

---

## 七、Windows 下的 WSL2 Linux 环境：最省心的零维护代理方案

大量开发者平时用的 Linux 其实是 Windows 11 里的 **WSL2（Ubuntu / Debian）**。在 WSL2 里最忌讳的就是「Windows 装一套 Clash，WSL2 里又手动装一套 mihomo 维护两份订阅」。

### 方案 A（强烈推荐，Windows 11 22H2+）：镜像网络模式 + 自动代理同步
在 Windows 用户目录（`C:\Users\<你的用户名>\.wslconfig`）中新建或编辑配置文件，写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

保存后在 Windows PowerShell 中执行 `wsl --shutdown` 彻底重启 WSL2。再次进入 Ubuntu 终端，你会发现：
- WSL2 直接共享 Windows 宿主机的 `127.0.0.1` 回环网络，不再需要每次重启去查动态变化的宿主机虚拟网卡 IP；
- `autoProxy=true` 会把 Windows 当前的系统代理自动同步进 WSL2 的环境变量里；
- 配合 Windows 宿主机客户端开启 TUN 模式，WSL2 里的 `curl`、`apt`、`git`、`docker` 全部像本地原生 Linux 一样丝滑分流。

### 方案 B（旧版 Windows 10 / 默认 NAT 模式）：
如果受限于系统版本无法开启 `mirrored` 模式，则需要在 Windows 宿主机客户端里打开 **「允许局域网连接（Allow LAN）」**（并放行 Windows 防火墙对应端口），然后在 WSL2 里通过 `ip route show | grep -i default | awk '{ print $3 }'` 获取宿主机网关 IP，把它填进第四节的 `proxy_on` 函数中即可。

---

## 八、按真实 Linux 使用场景直接抄作业

如果你面对上面的工具和路线还是拿不准主意，直接对照你手头的机器形态选最省心的组合：

- **场景 1：Ubuntu / Fedora / Linux Mint 桌面开发机（主力办公 + 写代码）**
  → 装原生 `.deb`/`.rpm` 版 **Clash Verge Rev** 或 **Mihomo Party**。日常办公开「Service Mode + TUN 模式」并关掉系统代理，浏览器、IDE、终端、Snap/Flatpak 和 Docker 全部一次打通；如果偶尔要调试本地复杂容器网络，关掉 TUN 临时改用 `proxy_on` 环境变量即可。
- **场景 2：Arch Linux + Hyprland / i3wm 轻量极客桌面**
  → 既然选了平铺窗口管理器，就没有必要硬配 GNOME 系统代理。直接 `yay -S clash-verge-rev-bin` 开 Service Mode + TUN，或者更极简地直接跑 `mihomo.service` / `sing-box.service` 配浏览器 Web 面板，系统干干净净不占托盘。
- **场景 3：无桌面的国内 Linux 服务器 / 算力机（只为拉 GitHub、HuggingFace、Docker 镜像）**
  → 绝对不要装任何桌面依赖。直接放一个 **`mihomo` 或 `sing-box` 单二进制 + `systemd` 托管**，默认只监听本地 `127.0.0.1:7897`（不开 TUN 防止把服务器公网 SSH 路由玩坏！），需要拉仓库或下载模型时在当前终端敲一下 `proxy_on`，`dockerd` 配好 `systemd` drop-in 代理，需要切节点时本地走 SSH 端口转发连 `127.0.0.1:9090`。安全、可控、绝不失联。
- **场景 4：家里 24 小时开机的树莓派 / N100 Linux 小主机（顺便带客厅设备上网）**
  → 装 `mihomo` 或 `sing-box` + `systemd`，开启 `allow-lan: true`，让电视盒子、Switch、PS5 手动指向这台 Linux 小主机的内网 IP 和端口；熟悉路由表的进阶玩家再按需考虑旁路由透明代理。
- **场景 5：Windows 11 + WSL2 混合开发环境**
  → Windows 宿主机跑 Clash Verge Rev（开 TUN），`.wslconfig` 配好 `networkingMode=mirrored`、`dnsTunneling=true`、`autoProxy=true`，WSL2 内部零安装、零维护。

---

## 九、Linux 代理常见故障系统级排错清单

在 Linux 上排错其实比手机上痛快得多，因为所有网络层信息都能用一行命令扒得清清楚楚。遇到连不上网时，配合[机场连接失败排查指南](/articles/airport-connection-failed-troubleshooting/)按下面六步查：

1. **用 `curl -v` 一眼区分卡在哪一层**：
   执行 `curl -v --max-time 10 https://www.google.com`（若测本地端口则加 `-x http://127.0.0.1:7897`）：
   - 卡在 `Could not resolve host` → DNS 解析问题（查 `resolvectl status` 与 `systemd-resolved` 冲突）；
   - 卡在 `Failed to connect to 127.0.0.1 port 7897: Connection refused` → 客户端根本没启动，或者端口写错了，或者之前关掉代理忘了跑 `proxy_off`（用 `env | grep -i proxy` 查残留环境变量！）；
   - 连上代理后报 `Proxy CONNECT aborted` 或 `TLS handshake timeout` → 当前选的机场节点不可用、被目标阻断，或系统时钟偏差过大。
2. **检查系统时间同步与双系统 8 小时时差杀手**：
   执行 `timedatectl status`，确认 `System clock synchronized: yes`。很多 Windows + Linux 双系统用户来回切系统后，因为 Linux 默认把主板硬件时钟（RTC）当成 UTC 而 Windows 当成本地时间，导致重启回 Linux 时系统时间直接偏差 8 个小时，VMess 和 TLS 证书校验会全线崩盘！执行 `sudo timedatectl set-ntp true` 开启自动校时（并在双系统层面统一使用 UTC 硬件时钟）即可根治。
3. **关于 `proxychains4` 临时代理命令行工具的真实定位**：
   如果你不开 TUN，又遇到某个老旧闭源命令行程序死活不认 `http_proxy` 环境变量，可以装一个 `proxychains4`（编辑 `/etc/proxychains4.conf` 末尾加上 `socks5 127.0.0.1 7897`），然后用 `proxychains4 你的命令` 强制劫持它的网络调用。但要注意一个经典技术局限：`proxychains4` 依赖 Linux 动态链接库的 `LD_PRELOAD` 机制，**对于静态编译的 Go 语言二进制程序（以及部分自带网络栈的 Rust/静态工具）它是完全无效的**——遇到这类工具，还是乖乖用环境变量或直接开 TUN 模式最靠谱。
4. **检查端口是否被占用**：
   执行 `ss -tulpn | grep -E '7897|7890|9090'`，确认没有僵尸进程占着代理端口。
5. **排查残留环境变量导致全网报错**：
   很多人昨天在 `~/.bashrc` 里手写了永久 `export http_proxy=...`，今天换了个客户端端口或者把客户端关了，结果所有命令行工具全部报 `Connection refused`。记住：**永远用 `proxy_on` / `proxy_off` 按需开关，不要把死端口写死在全局环境里。**
6. **查看内核实时日志**：
   桌面客户端直接在日志页看规则命中；无界面 `systemd` 服务直接 `journalctl -u mihomo -f` 或 `journalctl -u sing-box -f`，每一条请求的域名、命中规则和报错原因都会实时打印在终端里。

---

## 十、常见问题解答（FAQ）

### 1. 2026 年 Ubuntu / Fedora / Arch 桌面版选哪款 Linux 机场客户端最省心？
绝大多数桌面用户首选 **Clash Verge Rev** 或 **Mihomo Party**。两者都提供 `.deb`、`.rpm`、AUR 等发行版原生包，支持 VLESS Reality、Hysteria2、TUIC 等现代协议，且内置图形化 Service Mode 服务模式，开 TUN 非常方便。

### 2. 为什么开了 Linux 系统代理，终端里的 curl、git、apt、docker 还是连不上？
因为桌面环境的系统代理只对部分图形应用生效。命令行工具需要配置 `http_proxy`/`https_proxy`/`all_proxy`（建议大小写同步导出），`git` 走 SSH 需配 `~/.ssh/config` 的 `ProxyCommand`，`docker pull` 需给 `dockerd` 配 `systemd` drop-in 代理；或者直接开启客户端的 TUN 模式统一接管三层流量。

### 3. 无桌面的 Linux 服务器或容器宿主机应该用什么客户端？
首选原生单二进制内核 **`mihomo`**（直接复用 Clash YAML 订阅）或 **`sing-box`**（轻量统一现代协议栈），配合 `systemd` 守护进程托管开机自启，并通过绑定 `127.0.0.1` 的控制端口 + SSH 端口转发在本地浏览器远程切换节点。

### 4. Linux 开启 TUN 模式提示权限不足，能直接用 `sudo` 启动图形客户端吗？
千万不要用 `sudo` 跑整个桌面 GUI 程序，既不安全又会导致读取 `/root` 配置目录和 Wayland 渲染异常。桌面端请安装并激活内置的「服务模式（Service Mode）」；命令行跑内核时请使用 `systemd` 的 `AmbientCapabilities=CAP_NET_ADMIN` 或 `setcap` 授予最小权限。

### 5. Linux 开启 TUN 模式后能 ping 通 IP，但域名无法解析怎么办？
这是 `systemd-resolved`（监听 `127.0.0.53:53`）与客户端 DNS 冲突的典型表现。不要暴力禁用系统解析服务，而是把代理内核 DNS 监听改到独立高位端口（如 `127.0.0.1:1053`），并在 TUN 配置中开启 `dns-hijack: ["any:53"]` 与 `fake-ip` 即可和平共处。

### 6. Windows 下的 WSL2 Linux 环境需要单独再装一套客户端吗？
不需要。Windows 11 用户在 `.wslconfig` 中开启 `networkingMode=mirrored`、`dnsTunneling=true` 与 `autoProxy=true` 后重启 WSL2，即可直接无缝复用 Windows 宿主机的代理与分流环境。

---

**下一步建议：** 如果你准备在 Linux 服务器、软路由或跨平台环境中深入部署原生内核，强烈推荐继续阅读[sing-box 客户端完整使用教程](/articles/sing-box-client-tutorial/)和[Clash Verge 完整教程](/articles/clash-verge-tutorial/)；如果你同时也在使用苹果手机，可以参考[iOS 机场客户端完整选型指南](/articles/ios-airport-clients-guide/)，或在[常见问题中心](/faq/)查阅更多排错思路。
