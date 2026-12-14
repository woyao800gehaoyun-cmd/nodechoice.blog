export interface CategoryMeta {
  id: string;
  name: string;
  slug: string;
  description: string;
  hubUrl: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'recommendation',
    name: '机场推荐',
    slug: 'recommendation',
    description: '2026机场推荐、梯子推荐、选购方法论、套餐计费与品牌对比指南。',
    hubUrl: '/ranking/',
  },
  {
    id: 'brand-review',
    name: '品牌评测',
    slug: 'brand-review',
    description: '收录机场品牌的独立资料档案、核验状态与客观结构分析。',
    hubUrl: '/brands/',
  },
  {
    id: 'lines',
    name: '线路图鉴',
    slug: 'lines',
    description: '中转、BGP、直连、IPLC 与 IEPL 线路架构差异解析。',
    hubUrl: '/lines/',
  },
  {
    id: 'ip-types',
    name: 'IP类型',
    slug: 'ip-types',
    description: '原生IP、家宽IP、住宅IP与数据中心机房IP的识别与场景分析。',
    hubUrl: '/lines/#ip-types',
  },
  {
    id: 'protocols',
    name: '协议百科',
    slug: 'protocols',
    description: 'Shadowsocks、SSR、V2Ray、VMess、VLESS、Trojan 与 sing-box 协议原理。',
    hubUrl: '/protocols/',
  },
  {
    id: 'clients',
    name: '客户端指南',
    slug: 'clients',
    description: 'Windows、macOS、Android、iOS 与 Linux 平台代理客户端选型与配置。',
    hubUrl: '/clients/',
  },
  {
    id: 'troubleshooting',
    name: '故障排查',
    slug: 'troubleshooting',
    description: '订阅导入、连接失败、订阅失效、DNS 异常与客户端兼容问题排查。',
    hubUrl: '/faq/',
  },
];
