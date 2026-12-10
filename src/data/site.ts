export const SITE = {
  domain: 'fanqiangtuijian.click',
  url: 'https://fanqiangtuijian.click',
  name: '翻墙推荐',
  enName: 'FanQiang Guide',
  tagline: '越过边界，发现更大的世界。',
  enTheme: 'BEYOND THE HORIZON',
  description:
    '翻墙推荐整理热门翻墙软件、机场梯子、VPN及代理客户端，提供2026机场推荐、2027梯子选购指南、套餐价格对比、节点线路分析，以及Windows、安卓和苹果设备使用教程。',
  homeTitle: '2026翻墙推荐｜好用的翻墙软件、翻墙机场与梯子排行榜',
  homeH1: '2026翻墙软件与梯子推荐，热门翻墙机场、VPN及节点线路全面对比',
  heroIntro:
    '从翻墙软件、机场套餐到节点线路与客户端配置，翻墙推荐帮助你了解不同网络工具的使用方式、价格和适用条件，找到适合自己设备与日常需求的梯子。',
  lastReviewed: '2026-12-10',
  copyright: '© 2026 翻墙推荐 FanQiang Guide · fanqiangtuijian.click',
  contactEmail: '请通过本站「内容纠错」页面提交反馈',
  isIndexable: import.meta.env.PUBLIC_INDEXABLE === 'true' || process.env.PUBLIC_INDEXABLE === 'true',
} as const;

export const FOOTER_COLUMNS = {
  coreNav: [
    { label: '翻墙推荐指南', href: '/recommend/' },
    { label: '2026机场排行榜', href: '/rankings/' },
    { label: '好用的梯子推荐', href: '/ladder-recommend/' },
    { label: '翻墙软件大全', href: '/software/' },
    { label: '品牌深度评测', href: '/reviews/' },
    { label: '套餐价格对比', href: '/plans/' },
  ],
  knowledgeService: [
    { label: '客户端使用教程', href: '/clients/' },
    { label: '网络技术与线路', href: '/knowledge/' },
    { label: 'AI与流媒体网络', href: '/ai/' },
    { label: '常见故障排查', href: '/troubleshooting/' },
    { label: '2027选购前瞻', href: '/2027/' },
    { label: '编辑与评测方法', href: '/methodology/' },
  ],
  bottomLinks: [
    { label: '关于我们', href: '/about/' },
    { label: '隐私政策', href: '/privacy/' },
    { label: '使用条款', href: '/terms/' },
    { label: '免责声明', href: '/disclaimer/' },
    { label: '内容纠错', href: '/corrections/' },
    { label: '更新记录', href: '/updates/' },
    { label: 'Sitemap', href: '/sitemap/' },
  ],
} as const;
