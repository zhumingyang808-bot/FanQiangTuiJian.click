export interface ProxyClientItem {
  id: string;
  name: string;
  role: '代理客户端' | '代理核心' | '服务商自研应用';
  platforms: string[];
  licenseOrPrice: string;
  summary: string;
  requirements: string;
  tutorialHref: string;
  officialChannel: string;
}

export const PROXY_CLIENTS: ProxyClientItem[] = [
  {
    id: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    role: '代理客户端',
    platforms: ['Windows', 'macOS', 'Linux'],
    licenseOrPrice: '开源免费（GitHub 发布）',
    summary:
      '基于 Tauri 与 Mihomo 核心的桌面端图形界面客户端，支持订阅自动更新、规则分流与 TUN 虚拟网卡模式。',
    requirements: '需搭配提供 Clash/Mihomo 订阅的机场服务使用，本身不含节点。',
    tutorialHref: '/clients/clash-verge-rev-windows/',
    officialChannel: 'GitHub Releases (clash-verge-rev)',
  },
  {
    id: 'mihomo',
    name: 'Mihomo (原 Clash.Meta)',
    role: '代理核心',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    licenseOrPrice: '开源核心（GPL-3.0）',
    summary:
      '目前主流桌面与移动客户端底层广泛采用的规则代理核心，支持 VLESS、Trojan、Hysteria 2 等现代协议。',
    requirements: '通常由 Clash Verge Rev、FlClash 等图形客户端内置调用，不建议新手单独命令行部署。',
    tutorialHref: '/clients/mihomo-clash-basics/',
    officialChannel: 'GitHub Releases (MetaCubeX/mihomo)',
  },
  {
    id: 'shadowrocket',
    name: 'Shadowrocket (小火箭)',
    role: '代理客户端',
    platforms: ['iPhone', 'iPad', 'Apple Silicon Mac'],
    licenseOrPrice: 'App Store 买断制（非国区账号）',
    summary:
      'iOS 端生态最成熟的多协议代理工具，支持订阅扫码导入、按规则分流及节点延迟测速。',
    requirements: '需通过非中国大陆区 Apple ID 在 App Store 购买下载，并配合有效订阅链接。',
    tutorialHref: '/clients/shadowrocket-iphone/',
    officialChannel: 'Apple App Store (非国区)',
  },
  {
    id: 'flclash',
    name: 'FlClash',
    role: '代理客户端',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    licenseOrPrice: '开源免费（基于 Mihomo）',
    summary:
      '采用 Flutter 构建的跨平台客户端，界面直观统一，适合希望在电脑与安卓手机间保持相近操作体验的用户。',
    requirements: '同样需要自备有效机场订阅链接，通过官方 GitHub 发布渠道获取安装包。',
    tutorialHref: '/clients/android-clients/',
    officialChannel: 'GitHub Releases (chen08209/FlClash)',
  },
  {
    id: 'v2rayn',
    name: 'v2rayN',
    role: '代理客户端',
    platforms: ['Windows'],
    licenseOrPrice: '开源免费',
    summary:
      'Windows 平台经典的轻量级代理客户端，可按需切换 Xray 或 Mihomo 核心，资源占用低。',
    requirements: '适合熟悉基础代理概念的 Windows 用户，需注意区分系统代理与 TUN 模式。',
    tutorialHref: '/software/',
    officialChannel: 'GitHub Releases (2dust/v2rayN)',
  },
  {
    id: 'v2rayng',
    name: 'v2rayNG',
    role: '代理客户端',
    platforms: ['Android'],
    licenseOrPrice: '开源免费（Google Play / GitHub）',
    summary:
      'Android 端装机量极高的轻量代理工具，对 VLESS、VMess、Trojan、Shadowsocks 等常见格式兼容性良好。',
    requirements: '需搭配有效订阅链接，并注意在系统电池优化中允许后台运行以防锁屏断连。',
    tutorialHref: '/clients/android-clients/',
    officialChannel: 'GitHub Releases / Google Play',
  },
];
