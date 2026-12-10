export interface NavChild {
  label: string;
  href: string;
  desc?: string;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  summary?: string;
  featured?: {
    title: string;
    desc: string;
    href: string;
  };
  children?: NavChild[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: '首页',
    href: '/',
  },
  {
    id: 'recommend',
    label: '翻墙推荐',
    href: '/recommend/',
    summary: '从新手入门到2027长期选购的系统参考。',
    featured: {
      title: '翻墙推荐完整指南',
      desc: '一次厘清翻墙软件、机场梯子与VPN的区别与选择路径。',
      href: '/recommend/',
    },
    children: [
      { label: '2026翻墙推荐', href: '/recommend/', desc: '综合选购框架与入门路径' },
      { label: '2027翻墙选购指南', href: '/2027/', desc: '跨年套餐与长期使用前瞻' },
      { label: '梯子推荐', href: '/ladder-recommend/', desc: '按手机/电脑/多设备选择' },
      { label: '稳定机场推荐', href: '/airport-recommend/', desc: '专线、中转与主流机场对比' },
      { label: '高性价比机场', href: '/plans/cheap-airports/', desc: '月付15–25元区间成本分析' },
      { label: '新手入门', href: '/recommend/#beginner-steps', desc: '第一次使用工具的准备清单' },
    ],
  },
  {
    id: 'rankings',
    label: '机场排行',
    href: '/rankings/',
    summary: '30家机场品牌固定编辑排序、评测与全部名录。',
    featured: {
      title: '快狸机场深度评测',
      desc: '第一顺位品牌：VLESS协议、IEPL专线与多设备并发分析。',
      href: '/reviews/kuaili/',
    },
    children: [
      { label: '综合机场排行榜', href: '/rankings/', desc: '前六重点品牌与完整排序' },
      { label: '全部机场名录', href: '/brands/', desc: '30家机场官网入口与基础档案' },
      { label: '品牌深度评测', href: '/reviews/', desc: '快狸、极连云、光年梯等6篇深评' },
      { label: '专线机场', href: '/knowledge/iepl-iplc-transit/', desc: 'IEPL/IPLC专线与中转线路解析' },
      { label: '不限时机场', href: '/plans/pay-as-you-go/', desc: '一次性不限时流量套餐指南' },
    ],
  },
  {
    id: 'software',
    label: '翻墙软件',
    href: '/software/',
    summary: '区分代理客户端、内核与网络服务，选对平台工具。',
    featured: {
      title: 'VPN与机场对比',
      desc: '费用结构、使用方式与设备兼容性的全面对照。',
      href: '/vpn-vs-airport/',
    },
    children: [
      { label: '翻墙软件大全', href: '/software/', desc: '客户端、核心与自研应用分类' },
      { label: 'VPN与机场对比', href: '/vpn-vs-airport/', desc: '看懂两者的适用场景与差异' },
      { label: 'Windows客户端', href: '/clients/clash-verge-rev-windows/', desc: 'Clash Verge Rev 基础配置' },
      { label: 'macOS客户端', href: '/clients/macos-clients/', desc: 'Mac代理工具与订阅管理' },
      { label: 'Android客户端', href: '/clients/android-clients/', desc: '安卓常见客户端与系统设置' },
      { label: 'iPhone客户端', href: '/clients/shadowrocket-iphone/', desc: 'Shadowrocket 导入与节点管理' },
      { label: 'Mihomo与Clash', href: '/clients/mihomo-clash-basics/', desc: '内核演进与配置基础' },
    ],
  },
  {
    id: 'plans',
    label: '套餐对比',
    href: '/plans/',
    summary: '按月付、年付、一次性分类，同口径核对价格与流量。',
    featured: {
      title: '100GB/200GB/500GB怎么选',
      desc: '根据日常浏览、流媒体与AI使用频率估算流量需求。',
      href: '/plans/traffic-sizing/',
    },
    children: [
      { label: '全部套餐价格库', href: '/plans/', desc: '月付 → 年付 → 一次性完整对比' },
      { label: '月付套餐推荐', href: '/plans/cheap-airports/', desc: '灵活试错与入门性价比分析' },
      { label: '年付成本与风险', href: '/plans/monthly-vs-annual/', desc: '月付与年付续费成本测算' },
      { label: '一次性不限时套餐', href: '/plans/pay-as-you-go/', desc: '低频备用与长期有效流量包' },
      { label: '流量选择指南', href: '/plans/traffic-sizing/', desc: '避免流量浪费或不够用' },
    ],
  },
  {
    id: 'tutorials',
    label: '实用教程',
    href: '/clients/',
    summary: '客户端配置、协议线路、AI网络与故障排查。',
    featured: {
      title: 'AI工具网络使用指南',
      desc: 'ChatGPT、Gemini与Claude的网络条件及常见限制。',
      href: '/ai/',
    },
    children: [
      { label: '客户端配置', href: '/clients/', desc: 'Windows / macOS / iOS / Android' },
      { label: '网络技术与协议', href: '/knowledge/proxy-protocols/', desc: 'VLESS、Trojan、SS与Hysteria 2' },
      { label: '节点与倍率', href: '/knowledge/node-regions/', desc: '香港/日本/新加坡/美国节点选择' },
      { label: 'AI网络专题', href: '/ai/', desc: 'ChatGPT / Claude / Gemini 条件说明' },
      { label: '海外流媒体', href: '/knowledge/streaming-guide/', desc: 'YouTube、Netflix 与 Disney+ 说明' },
      { label: '故障排查', href: '/troubleshooting/', desc: '节点超时、订阅失败与断流排查' },
    ],
  },
  {
    id: 'search',
    label: '搜索',
    href: '/search/',
  },
];
