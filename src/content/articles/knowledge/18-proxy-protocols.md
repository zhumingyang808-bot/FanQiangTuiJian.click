---
title: "VLESS、Trojan、Shadowsocks与Hysteria 2协议对比"
description: "系统对比 VLESS、Trojan、Shadowsocks 与 Hysteria 2 四大主流代理协议的加密原理、TLS 握手伪装、UDP/QUIC 传输特性及客户端兼容性。"
category: "knowledge"
categoryLabel: "网络知识"
permalink: "/knowledge/proxy-protocols/"
cover: "knowledge"
coverAlt: "VLESS、Trojan、Shadowsocks与Hysteria 2网络协议机制对比图"
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
quickAnswer: "Shadowsocks 结构轻量且兼容性极广，适合专线内部传输；Trojan 依托标准 TLS 握手伪装成普通 HTTPS 流量，抗探测能力强；VLESS 去掉了多余加密开销，配合 XTLS-Vision 或 Reality 在效率与隐蔽性上表现突出；Hysteria 2 基于 QUIC（UDP）构建并内置暴力拥塞控制，适合丢包严重的公网直连环境，但可能受部分运营商 UDP 限速影响。"
status: "ready"
targetMinChars: 2200
faqs:
  - q: "协议越新就一定比老协议更快吗？"
    a: "不一定。代理连接的速度上限首先由底层物理线路（直连、中转还是专线）以及服务器当前负载决定。在 IEPL 专线等低丢包环境中，Shadowsocks、Trojan 与 VLESS 的实际吞吐差异往往并不明显；只有在高丢包公网环境下，Hysteria 2 等基于 QUIC 的协议才能体现出明显的拥塞恢复优势。"
  - q: "为什么有些老版本客户端导入订阅后找不到 VLESS 或 Hysteria 2 节点？"
    a: "因为早期版本的 Clash 原生内核已停止维护，并不支持 VLESS+Reality 或 Hysteria 2 等新协议。要正常使用这些协议，需要将客户端升级为基于 Mihomo（原 Clash.Meta）或 sing-box 内核的现代工具，例如 Clash Verge Rev、v2rayN 或最新版 Shadowrocket。"
  - q: "Hysteria 2 在某些网络环境下为什么连不上或突然断流？"
    a: "Hysteria 2 底层基于 UDP 协议的 QUIC 传输。部分校园网、企业内网或特定地区的移动运营商会对长时间、高并发的 UDP 流量进行严格 QoS 限速甚至直接丢弃，导致连接不稳定。遇到此类情况时，切换回基于 TCP+TLS 的 VLESS 或 Trojan 节点通常能立刻恢复。"
  - q: "Trojan 和 VLESS+TLS 看起来都用到了 TLS，有什么本质区别？"
    a: "Trojan 协议本身强制绑定 TLS，并将密码哈希放在传输头部，逻辑简单固定；而 VLESS 是一个更底层的无状态传输协议，它把加密与伪装完全解耦交给外层（如 TLS、XTLS-Vision 或无需自带证书的 Reality），因此在对抗 TLS-in-TLS 嵌套特征识别方面更具扩展性。"
relatedLinks:
  - label: "Mihomo 与 Clash 内核基础解析"
    href: "/clients/mihomo-clash-basics/"
  - label: "Windows 客户端 Clash Verge Rev 配置指南"
    href: "/clients/clash-verge-rev-windows/"
  - label: "IEPL、IPLC、中转和直连线路有什么区别"
    href: "/knowledge/iepl-iplc-transit/"
  - label: "快狸机场深度评测（VLESS 协议支持）"
    href: "/reviews/kuaili/"
---

在代理客户端的节点列表中，我们经常会看到节点名称旁边标注着 `SS`、`Trojan`、`VLESS` 或 `Hy2` 等字样。很多用户只知道根据延迟数值选节点，却忽略了**传输协议本身对隐蔽性、CPU 占用、丢包恢复能力以及客户端兼容性的深远影响**。

不同的代理协议诞生于不同的网络对抗阶段，它们在加密方式、握手伪装和底层传输协议（TCP 与 UDP）上采用了截然不同的设计哲学。

## 一、四大核心协议的技术原理拆解

### 1. Shadowsocks（SS）：轻量级流加密的常青树

Shadowsocks 诞生时间最早，最初的设计目标是解决传统 SOCKS5 协议明文传输的问题。目前主流使用的是结合 AEAD（如 `aes-128-gcm`、`aes-256-gcm`、`chacha20-ietf-poly1305`）以及更新的 Shadowsocks 2022 规范。

- **加密与特征**：Shadowsocks 不依赖外部 TLS 证书，而是直接在 TCP 或 UDP 载荷上使用对称密钥进行 AEAD 加密，确保数据的机密性与完整性。
- **优势与短板**：由于没有复杂的 TLS 握手过程，Shadowsocks 的连接建立速度极快，协议开销极低，几乎所有路由器和低功耗嵌入式设备都能轻松跑满带宽。然而，早期 Shadowsocks 在公网直连环境下缺乏标准应用层协议伪装，流量特征更容易被深度包检测系统识别。因此，**现代机场通常只在 IEPL/IPLC 专线内部或搭配中转隧道时使用 Shadowsocks**，借助专线的私有通道规避公网检测。

### 2. Trojan：标准 HTTPS 伪装的先驱

Trojan 的设计思路非常明确：**不再发明自定义加密协议去对抗识别，而是直接伪装成互联网上最常见的 HTTPS 流量**。

- **TLS 握手机制**：Trojan 强制要求服务器部署合法域名与 TLS 证书。客户端与服务器建立标准 TLS 1.3 连接后，在加密通道内发送包含密码哈希的请求头。如果主动探测者以普通浏览器或爬虫方式访问该服务器端口，Trojan 服务端会将其无缝转发给后端的 Nginx/Caddy 等真实 Web 服务器，返回一个正常的网页，从而完美通过主动探测。
- **优势与短板**：抗主动探测能力极强，客户端生态极其成熟。不过，由于代理流量本身通常也包含 HTTPS（TLS）请求，外层 Trojan TLS 包裹内层网页 TLS 会形成“TLS-in-TLS”嵌套特征，高阶检测机制有时可以通过数据包长度和时序特征进行统计分析。

### 3. VLESS：去冗余的高扩展性现代协议

VLESS 是 Xray-core 团队推出的轻量级无状态传输协议，也是目前高端机场（如支持 VLESS 与专线的快狸等品牌）及自建用户的首选架构。

- **核心设计**：VLESS 吸取了前代协议重复加密导致性能浪费的教训，**协议本身不提供加密**，而是完全信任外层传输安全机制（如 TLS 或 Reality），从而大幅降低了数据加解密带来的 CPU 占用。
- **进阶模式（Vision 与 Reality）**：
  - **XTLS-Vision**：当检测到内部传输的是 TLS 流量时，智能消除外层多余的加密嵌套（流控与填充），打破 TLS-in-TLS 的长度特征指纹。
  - **VLESS + Reality**：这是近年来极具突破性的方案。服务器无需自己购买域名和申请 TLS 证书，而是借用真实大厂网站（如微软、苹果或大型云服务商的正常业务域名）的公钥与指纹特征进行握手伪装，对主动探测者而言，服务器表现得就像是一个真正通往目标大厂的反向代理，从根源上消除了证书链特征。

### 4. Hysteria 2：专为恶劣公网打造的 QUIC 协议

与前面三个主要依赖 TCP 的协议不同，Hysteria 2 底层完全构建在 **UDP（基于修改版 QUIC 协议）** 之上。

- **传输与拥塞控制**：传统的 TCP 协议在遇到公网丢包时，会触发保守的拥塞控制算法（如减半发送窗口），导致在跨国高延迟、高丢包链路中速度断崖式下跌。Hysteria 2 抛弃了保守策略，采用主动探测真实带宽与激进发包的拥塞控制算法，并利用 QUIC 的 0-RTT 握手和多路复用特性，即便在丢包率较高的公网直连线路上，也能强行拉满可用带宽。
- **伪装与局限**：Hysteria 2 使用 HTTP/3（QUIC）标准报文格式并配合伪装网页应对探测。但它的致命弱点在于**依赖 UDP**：国内部分地区的移动宽带、校园网或企业防火墙会对大流量的 UDP 连接实施严格限速（QoS）甚至阻断，导致 Hysteria 2 在特定网络环境下反而出现断流。

## 二、核心技术特性横向对比

| 对比维度 | Shadowsocks (AEAD/2022) | Trojan | VLESS (Vision / Reality) | Hysteria 2 |
| :--- | :--- | :--- | :--- | :--- |
| **底层传输协议** | TCP / UDP | TCP | TCP（支持 XUDP） | UDP (基于 QUIC) |
| **加密与认证方式** | 内置对称密钥 AEAD 加密 | 强制依赖标准 TLS | 无内置加密，依赖 TLS / Reality | 基于 QUIC 内置 TLS 1.3 |
| **伪装形态** | 无标准外层伪装（可套插件） | 标准 HTTPS 网站 | 标准 HTTPS 或大厂 Reality 指纹 | HTTP/3 (QUIC) 流量 |
| **高丢包公网表现** | 较差（受限于标准 TCP 拥塞） | 较差（受限于标准 TCP 拥塞） | 中等（依赖 BBR 等系统调优） | 极强（专为高丢包链路优化） |
| **设备性能开销** | 极低 | 中等 | 极低（去除了重复加解密） | 较高（UDP 发包与 QUIC 处理耗 CPU） |
| **网络环境适应性** | 极高（很少触发 UDP 限速） | 极高（443 端口穿透力强） | 极高（抗阻断与穿透力优异） | 视运营商对 UDP 的 QoS 策略而定 |

## 三、传输层承载方式与常见伪装误区

除了核心代理协议本身，订阅配置中还经常看到 `WS`（WebSocket）、`gRPC` 或 `TCP` 等传输层承载标签。理解它们的组合方式有助于避免手动改错参数：

1. **WebSocket + TLS（套用 CDN 的保底方案）**：将代理流量封装在标准的 WebSocket 帧内并套用 TLS 加密，最大的优势是可以经过 Cloudflare 等公共 CDN 进行流量中转，在服务器 IP 遭到直接阻断时充当应急救活手段。但缺点也很明显：每次建连都要经历完整的 TCP 握手、TLS 握手与 WebSocket 升级协商，首包延迟较高，且在单条连接上容易出现队头阻塞。
2. **gRPC + TLS（多路复用承载）**：基于 HTTP/2 协议的多路复用特性，允许在一条底层连接内并发传输多个逻辑数据流，减少频繁建连的握手开销。但在部分弱网丢包环境下，HTTP/2 的单连接机制同样可能受到底层 TCP 重传的牵连。
3. **修改指纹（Fingerprint）与 SNI 的常见误区**：许多进阶客户端允许手动修改 TLS 握手指纹（如模拟 Chrome、Safari 或 iOS 客户端的 JA3 指纹）以及目标 SNI 域名。普通用户在使用机场订阅时，**切勿自行随意篡改节点配置中的 SNI、PublicKey 或 ShortID**。这些参数与服务端证书或 Reality 校验密钥严格绑定，一旦改动就会导致 TLS 握手直接失败或连接超时。

## 四、主流客户端兼容性对照

协议再先进，如果手头的客户端内核不支持也无法运行。选型前务必核对你的设备软件是否已升级至现代内核：

- **Windows 平台**：使用 **Clash Verge Rev** 或 **v2rayN**（搭配 Xray/sing-box 内核），均可完整支持上述四种协议。若仍在使用早已停止更新的旧版 Clash for Windows，则无法解析 VLESS 和 Hysteria 2 节点。
- **macOS 平台**：**Clash Verge Rev**、**Mihomo Party** 或 **Surge**（部分新协议需特定版本支持）可以顺畅运行 VLESS、Trojan 与 Hysteria 2。
- **Android 平台**：推荐使用 **Clash Meta for Android**、**v2rayNG** 或 **sing-box (SFA)**，对 VLESS Reality 和 Hysteria 2 的原生支持最完善。
- **iOS 平台**：**Shadowrocket**（小火箭）保持着极快的协议跟进速度，上述四种协议及 Reality、Vision 特性均已完整支持；**Stash** 与 **Quantumult X** 也覆盖了主流协议（部分最新特性需查阅对应软件更新日志）。

## 四、实际使用中的协议选择策略

面对机场订阅里混合提供的多种协议节点，建议遵循以下实战原则：

1. **专线环境优先看链路而非纠结协议**：如果你使用的是 IEPL/IPLC 专线节点，由于底层物理通道不经过公网国际出口拥塞，Shadowsocks、Trojan 和 VLESS 都能发挥极佳的吞吐性能，此时选择延迟最低、负载均衡最合理的节点即可。
2. **公网直连或酒店/机场差旅 Wi-Fi 优先尝试 VLESS 或 Trojan**：在酒店、咖啡厅或企业内网等存在严格防火墙策略的环境中，基于 TCP 443 端口的标准 TLS 伪装（Trojan 或 VLESS+TLS/Reality）拥有最强的穿透率，不易被误杀。
3. **跨国公网直连卡顿时切换 Hysteria 2**：当你手头只有普通直连节点，且在晚高峰发现网页加载缓慢、视频反复转圈时，如果当前网络不限制 UDP，Hysteria 2 往往能凭借激进的发包机制带来立竿见影的提速效果。
4. **关注手机端续航与发热**：在移动设备上长时间使用 Hysteria 2 进行大流量下载时，由于 QUIC 在用户态处理大量 UDP 数据包，CPU 占用和耗电量通常会高于 Shadowsocks 或 VLESS。日常轻量通勤使用，TCP 类协议往往更加省电稳定。
