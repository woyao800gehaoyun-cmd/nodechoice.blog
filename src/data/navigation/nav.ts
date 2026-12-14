export interface NavSubItem {
  label: string;
  href: string;
  desc?: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export const PRIMARY_NAV: NavItem[] = [
  {
    label: '首页',
    href: '/',
  },
  {
    label: '机场推荐',
    href: '/articles/2026-airport-recommendation-guide/',
    children: [
      { label: '2026机场推荐', href: '/articles/2026-airport-recommendation-guide/', desc: '年度选购方法与品牌梳理' },
      { label: '2026梯子推荐', href: '/articles/2026-ladder-recommendation-guide/', desc: '全平台梯子类型与避坑指南' },
      { label: '机场品牌推荐', href: '/brands/', desc: '收录品牌特点与核验档案' },
      { label: '机场购买指南', href: '/articles/airport-plan-billing-guide/', desc: '套餐、流量与计费周期解析' },
      { label: '机场对比', href: '/brands/#compare', desc: '多维度字段并排对照工具' },
    ],
  },
  {
    label: '机场排行榜',
    href: '/ranking/',
    children: [
      { label: '综合机场排行', href: '/ranking/', desc: '公开收录与商业展示说明' },
      { label: '月付机场', href: '/ranking/#monthly', desc: '按月付费与灵活试错方案' },
      { label: '年付机场', href: '/ranking/#yearly', desc: '长周期套餐注意事项' },
      { label: '中转机场', href: '/articles/transit-airport-guide/', desc: '国内入口转发线路专题' },
      { label: 'BGP机场', href: '/articles/bgp-airport-guide/', desc: '多线 BGP 智能选路解析' },
      { label: '直连机场', href: '/articles/direct-airport-guide/', desc: '跨境直连原理与适用场景' },
    ],
  },
  {
    label: '品牌数据库',
    href: '/brands/',
    children: [
      { label: '全部机场品牌', href: '/brands/', desc: '动态可扩展品牌档案库' },
      { label: '品牌深度评测', href: '/articles/airport-brand-directory-guide/', desc: '品牌核验方法与评测汇总' },
      { label: '套餐价格', href: '/articles/airport-plan-billing-guide/', desc: '计费方式与流量结构观察' },
      { label: '品牌对比', href: '/brands/#compare', desc: '交互式品牌筛选与对比' },
      { label: '品牌更新记录', href: '/changelog/', desc: '档案核验与站点变更日志' },
    ],
  },
  {
    label: '线路图鉴',
    href: '/lines/',
    children: [
      { label: '中转线路', href: '/articles/transit-airport-guide/' },
      { label: 'BGP线路', href: '/articles/bgp-airport-guide/' },
      { label: '直连线路', href: '/articles/direct-airport-guide/' },
      { label: 'IPLC线路', href: '/articles/iplc-vs-iepl-lines/' },
      { label: 'IEPL线路', href: '/articles/iplc-vs-iepl-lines/' },
      { label: '线路类型对比', href: '/articles/transit-vs-direct-airport/' },
    ],
  },
  {
    label: '客户端中心',
    href: '/clients/',
    children: [
      { label: 'Windows', href: '/clients/#windows', desc: 'Clash Verge / V2RayN' },
      { label: 'macOS', href: '/clients/#macos', desc: 'Clash Verge / Stash / sing-box' },
      { label: 'Android', href: '/clients/#android', desc: 'v2rayNG / Clash Meta' },
      { label: 'iOS', href: '/clients/#ios', desc: 'Shadowrocket / Quantumult X / Stash' },
      { label: 'Linux', href: '/clients/#linux', desc: 'sing-box / Mihomo / 命令行配置' },
    ],
  },
  {
    label: '协议百科',
    href: '/protocols/',
    children: [
      { label: 'Shadowsocks', href: '/articles/shadowsocks-airport-guide/' },
      { label: 'SSR', href: '/articles/ssr-airport-guide/' },
      { label: 'V2Ray', href: '/articles/v2ray-airport-guide/' },
      { label: 'Trojan', href: '/articles/trojan-airport-guide/' },
      { label: 'VLESS', href: '/articles/vless-protocol-guide/' },
      { label: 'sing-box', href: '/articles/sing-box-complete-guide/' },
    ],
  },
  {
    label: '使用教程',
    href: '/guides/',
    children: [
      { label: 'Clash', href: '/articles/clash-airport-guide/' },
      { label: 'Clash Verge', href: '/articles/clash-verge-tutorial/' },
      { label: 'Clash Meta', href: '/articles/clash-meta-tutorial/' },
      { label: 'V2RayN', href: '/articles/v2rayn-tutorial/' },
      { label: 'Shadowrocket', href: '/articles/shadowrocket-tutorial/' },
      { label: 'Quantumult X', href: '/articles/quantumult-x-tutorial/' },
      { label: 'Stash', href: '/articles/stash-tutorial/' },
      { label: 'v2rayNG', href: '/articles/v2rayng-tutorial/' },
    ],
  },
  {
    label: '故障排查',
    href: '/faq/',
    children: [
      { label: '连接失败', href: '/articles/airport-connection-failed-troubleshooting/' },
      { label: '订阅失效', href: '/articles/airport-subscription-failed-troubleshooting/' },
      { label: '配置问题', href: '/articles/airport-subscription-import-tutorial/' },
      { label: '客户端兼容性', href: '/articles/clash-for-windows-legacy-guide/' },
      { label: '常见故障', href: '/faq/' },
    ],
  },
];

export const FOOTER_LEGAL_LINKS = [
  { label: '关于我们', href: '/about/' },
  { label: '隐私政策', href: '/privacy/' },
  { label: '服务条款', href: '/terms/' },
  { label: '免责声明', href: '/disclaimer/' },
  { label: '内容纠错', href: '/corrections/' },
  { label: '更新记录', href: '/changelog/' },
  { label: 'Sitemap', href: '/sitemap-index.xml' },
];
