import type { DocsSectionId } from "./docs.ts";

/** Supported website display locales. */
export type SiteLocale = "en" | "zh-CN";

/** Architecture tab identifiers highlighted on the landing portal. */
export type PillarTabId = "kvcs" | "qcce" | "three-zone" | "sandbox";

/** Localized title and summary for a documentation section card. */
export interface DocsSectionCopy {
  readonly title: string;
  readonly summary: string;
}

/** Typed bilingual copy dictionary for the Kveria website portal. */
export interface SiteCopy {
  readonly brandTitle: string;
  readonly navPrimaryLabel: string;
  readonly navArchitecture: string;
  readonly navDocs: string;
  readonly navPlugins: string;
  readonly themeLabel: string;
  readonly themeSystem: string;
  readonly themeLight: string;
  readonly themeDark: string;
  readonly heroTitle: string;
  readonly heroSubtitle: string;
  readonly ctaGetStarted: string;
  readonly ctaExploreDocs: string;
  readonly pillarsHeading: string;
  readonly tabKvcsTitle: string;
  readonly tabKvcsBody: string;
  readonly tabQcceTitle: string;
  readonly tabQcceBody: string;
  readonly tabThreeZoneTitle: string;
  readonly tabThreeZoneBody: string;
  readonly tabSandboxTitle: string;
  readonly tabSandboxBody: string;
  readonly docsHeading: string;
  readonly docsIntro: string;
  readonly docsQuickstartCta: string;
  readonly docsOpenPortal: string;
  readonly docsSections: Readonly<Record<DocsSectionId, DocsSectionCopy>>;
  readonly pluginsHeading: string;
  readonly pluginsIntro: string;
  readonly pluginsSearchLabel: string;
  readonly pluginsSearchPlaceholder: string;
  readonly pluginsRuntimeLabel: string;
  readonly pluginsRuntimeAll: string;
  readonly pluginsStatusLabel: string;
  readonly pluginsStatusAll: string;
  readonly pluginsStatusActive: string;
  readonly pluginsStatusPlanned: string;
  readonly pluginsStatusDeprecated: string;
  readonly pluginsStatusRevoked: string;
  readonly pluginsResetFilters: string;
  readonly pluginsRefresh: string;
  readonly pluginsSyncing: string;
  readonly pluginsStatusLive: string;
  readonly pluginsStatusFallback: string;
  readonly pluginsCountLabel: string;
  readonly pluginsEmptyTitle: string;
  readonly pluginsEmptyBody: string;
  readonly pluginKindLabel: string;
  readonly pluginRuntimeLabel: string;
  readonly pluginLicenseLabel: string;
  readonly pluginCapabilitiesLabel: string;
  readonly pluginSha256Label: string;
  readonly pluginSha256Pending: string;
  readonly pluginCopySha: string;
  readonly pluginCopied: string;
  readonly pluginDownloadKvpkg: string;
  readonly pluginInspectInstall: string;
  readonly pluginBadgeVerified: string;
  readonly pluginBadgePending: string;
  readonly pluginBadgeUnverified: string;
  readonly pluginBadgeOffline: string;
  readonly pluginBadgeRevoked: string;
  readonly pluginDownloadUnavailable: string;
  readonly dialogClose: string;
  readonly dialogPluginId: string;
  readonly dialogVersion: string;
  readonly dialogTrustLevel: string;
  readonly dialogManifestSha256: string;
  readonly dialogBundleSha256: string;
  readonly dialogNetworkAllow: string;
  readonly dialogNoNetworkAllow: string;
  readonly dialogManifestUrl: string;
  readonly dialogBundleUrl: string;
  readonly dialogCliCommand: string;
  readonly dialogCopyCommand: string;
  readonly dialogRevokedWarning: string;
  readonly dialogPendingNotice: string;
  readonly dialogOfflineNotice: string;
  readonly dialogUnverifiedNotice: string;
  readonly footerNote: string;
}

/** English and Simplified Chinese site catalogs. */
export const SITE_COPY: Readonly<Record<SiteLocale, SiteCopy>> = {
  en: {
    brandTitle: "Kveria",
    navPrimaryLabel: "Primary navigation",
    navArchitecture: "Architecture",
    navDocs: "Documentation",
    navPlugins: "Plugins (.kvpkg)",
    themeLabel: "Color theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    heroTitle: "Approachable, Evidence-First Knowledge Workbench",
    heroSubtitle:
      "Free open-source desktop & CLI workbench (GPL-3.0-or-later with Plugin Exception) for individuals and teams alike. Organize multi-directory Vaults without copying files, ground every text or manga answer with KVCS + QCCE evidence cards, and reuse external AI subscriptions via ACP + Local MCP.",
    ctaGetStarted: "Quickstart Guide",
    ctaExploreDocs: "Browse docs.kveria.com",
    pillarsHeading: "Core Technical Architecture",
    tabKvcsTitle: "KVCS & Doyle TMS Kernel",
    tabKvcsBody:
      "Append-only knowledge commits track immutable character offsets, visual bounding boxes, SHA-256 quote hashes (K-5), and strict reveal horizons (K-7).",
    tabQcceTitle: "QCCE 5-Stage Retrieval",
    tabQcceBody:
      "Deterministic anchor recall, rerank pruning, 1-hop horizon-safe graph expansion, and explicit rejection counters—boosting accuracy even on intranet open models.",
    tabThreeZoneTitle: "Wheel-TS Three-Zone & ACP/MCP",
    tabThreeZoneBody:
      "Freeze Zone 1 system rules with byte-identical SHA-256 prefix caching for local/cloud APIs, or switch seamlessly to external ACP agents via Kveria Local MCP.",
    tabSandboxTitle: "Unified .kvpkg & 6-Layer Sandbox",
    tabSandboxBody:
      "Install hash-pinned .kvpkg (tar.gz) plugins online from plugins.kveria.com or offline—supporting sandboxed JS, WASM, sidecars, and remote RPC/MCP backends.",
    docsHeading: "Structured Documentation Portal (docs.kveria.com)",
    docsIntro:
      "Explore R2-synced specifications, API contracts, plugin SDK guides, bilingual user manuals, and Architecture Decision Records.",
    docsQuickstartCta: "Open English Quickstart",
    docsOpenPortal: "Open docs.kveria.com",
    docsSections: {
      "00-overview": {
        title: "00 · Overview & Governance",
        summary:
          "Product vision, glossary, and GPL-3.0 + Apache-2.0 licensing.",
      },
      "01-architecture": {
        title: "01 · System Architecture",
        summary:
          "KVCS kernel, QCCE retrieval, Wheel-TS, ACP/MCP, and Electron IPC.",
      },
      "02-specifications": {
        title: "02 · Core Specifications",
        summary:
          "Vault manifests, XDG profiles, visual evidence spans, and sync.",
      },
      "03-api-reference": {
        title: "03 · API & CLI Reference",
        summary:
          "@kveria/core runtime APIs, IPC bridge, and @kveria/cli commands.",
      },
      "04-plugin-sdk": {
        title: "04 · Plugin SDK & .kvpkg",
        summary:
          "Capability permission lattice, manifests, and offline packaging.",
      },
      "05-manuals": {
        title: "05 · User Manuals",
        summary:
          "No-CLI Quickstart, Vault onboarding, Vim mode, and visual docs.",
      },
      "06-decisions": {
        title: "06 · Architecture Decisions",
        summary:
          "ADRs 0001–0009 covering sandbox, KVCS, ACP, and release baseline.",
      },
    },
    pluginsHeading: "Hash-Pinned .kvpkg Plugin Registry (plugins.kveria.com)",
    pluginsIntro:
      "Every active plugin package is verified against SHA-256 digests and checked against the live revocation list before installation.",
    pluginsSearchLabel: "Search plugins",
    pluginsSearchPlaceholder: "Filter by ID, name, capability, or runtime…",
    pluginsRuntimeLabel: "Runtime",
    pluginsRuntimeAll: "All runtimes",
    pluginsStatusLabel: "Status",
    pluginsStatusAll: "All statuses",
    pluginsStatusActive: "Active",
    pluginsStatusPlanned: "Planned",
    pluginsStatusDeprecated: "Deprecated",
    pluginsStatusRevoked: "Revoked",
    pluginsResetFilters: "Reset filters",
    pluginsRefresh: "Sync live registry",
    pluginsSyncing: "Syncing live catalog from plugins.kveria.com…",
    pluginsStatusLive: "Live-synced from plugins.kveria.com",
    pluginsStatusFallback:
      "Offline fallback snapshot — revocation checks unavailable; downloads and install commands disabled",
    pluginsCountLabel: "Showing plugins:",
    pluginsEmptyTitle: "No matching plugins found",
    pluginsEmptyBody:
      "Try clearing your search query or switching runtime and status filters.",
    pluginKindLabel: "Kind",
    pluginRuntimeLabel: "Runtime",
    pluginLicenseLabel: "License",
    pluginCapabilitiesLabel: "Capabilities",
    pluginSha256Label: "bundle_sha256",
    pluginSha256Pending: "Pending .kvpkg release",
    pluginCopySha: "Copy SHA-256",
    pluginCopied: "Copied",
    pluginDownloadKvpkg: "Download .kvpkg",
    pluginInspectInstall: "Inspect & Install",
    pluginBadgeVerified: "Verified SHA-256",
    pluginBadgePending: "Planned",
    pluginBadgeUnverified: "Unverified",
    pluginBadgeOffline: "Offline · Unverified",
    pluginBadgeRevoked: "Revoked",
    pluginDownloadUnavailable: "Verified download unavailable",
    dialogClose: "Close",
    dialogPluginId: "Plugin ID",
    dialogVersion: "Version",
    dialogTrustLevel: "Trust Level",
    dialogManifestSha256: "manifest_sha256",
    dialogBundleSha256: "bundle_sha256",
    dialogNetworkAllow: "Outbound Network Allowlist",
    dialogNoNetworkAllow: "None (strictly offline)",
    dialogManifestUrl: "Signed Manifest URL",
    dialogBundleUrl: "Signed .kvpkg Bundle URL",
    dialogCliCommand: "CLI Hash-Pinned Install Command",
    dialogCopyCommand: "Copy Command",
    dialogRevokedWarning:
      "This plugin version or bundle digest is revoked and blocked from download:",
    dialogPendingNotice:
      "This plugin is currently planned and has not published a signed .kvpkg bundle yet.",
    dialogOfflineNotice:
      "Offline fallback catalog: live revocation checks are unavailable, so downloads and install commands are disabled for this entry.",
    dialogUnverifiedNotice:
      "This plugin lacks valid manifest and bundle SHA-256 digests, so downloads and install commands are disabled.",
    footerNote:
      "kveria.com · kvcs-labs/kveria-website · GPL-3.0-or-later Workbench + Apache-2.0 SDK",
  },
  "zh-CN": {
    brandTitle: "Kveria",
    navPrimaryLabel: "主导航",
    navArchitecture: "核心架构",
    navDocs: "文档中心",
    navPlugins: "插件目录 (.kvpkg)",
    themeLabel: "外观主题",
    themeSystem: "跟随系统",
    themeLight: "浅色",
    themeDark: "深色",
    heroTitle: "低心智负担、证据优先的本地知识工作台",
    heroSubtitle:
      "面向个人与团队的平等开源软件（GPL-3.0-or-later 含插件接口例外，无商业版限制）。跨目录聚合文档与漫画而无需复制文件，借助 KVCS + QCCE 原文与坐标溯源杜绝幻觉，并支持 ACP 无感切换外部 AI 订阅。",
    ctaGetStarted: "快速开始",
    ctaExploreDocs: "访问 docs.kveria.com",
    pillarsHeading: "核心技术支柱",
    tabKvcsTitle: "KVCS 与 Doyle TMS 内核",
    tabKvcsBody:
      "追加式有向无环图精确记录原文字符偏移、图片/漫画框坐标与 SHA-256 引用哈希（K-5），严格执行可见边界约束（K-7）。",
    tabQcceTitle: "QCCE 五阶段确定性检索",
    tabQcceBody:
      "锚点召回、确定性重排、边界安全一跳扩展与拒识计数，显著提升本地与内网开源小模型的回答可靠性。",
    tabThreeZoneTitle: "Wheel-TS 前缀缓存与 ACP/MCP",
    tabThreeZoneBody:
      "冻结 Zone 1 前缀实现内网/云端高精度 KV 缓存命中，并可通过 ACP + Local MCP 无感切换外部既有 AI 订阅工具。",
    tabSandboxTitle: "统一 .kvpkg 与六层安全沙箱",
    tabSandboxBody:
      "支持从 plugins.kveria.com 或本地离线导入 SHA-256 锁定的 .kvpkg (tar.gz) 插件，隔离运行 JS、WASM、Sidecar 与远程服务。",
    docsHeading: "结构化技术文档门户 (docs.kveria.com)",
    docsIntro:
      "浏览与 R2 同步的架构规范、API 契约、插件 SDK 指南、中英双语手册以及架构决策记录（ADR）。",
    docsQuickstartCta: "打开中文快速开始指南",
    docsOpenPortal: "访问 docs.kveria.com",
    docsSections: {
      "00-overview": {
        title: "00 · 概览与治理",
        summary: "产品愿景、术语表与 GPL-3.0 / Apache-2.0 开源许可治理。",
      },
      "01-architecture": {
        title: "01 · 系统架构",
        summary:
          "KVCS 内核、QCCE 检索管线、Wheel-TS、ACP/MCP 与 Electron IPC。",
      },
      "02-specifications": {
        title: "02 · 核心规范",
        summary: "Vault 清单、XDG 目录布局、多模态坐标溯源与同步协议。",
      },
      "03-api-reference": {
        title: "03 · API 与 CLI 参考",
        summary: "@kveria/core 运行时接口、IPC 桥接协议与 @kveria/cli 命令。",
      },
      "04-plugin-sdk": {
        title: "04 · 插件 SDK 与 .kvpkg",
        summary: "能力权限格模型、插件清单规范与离线 .kvpkg 打包验证。",
      },
      "05-manuals": {
        title: "05 · 用户手册",
        summary: "零命令行快速上手、Vault 引导、Vim 快捷键与漫画视觉文档。",
      },
      "06-decisions": {
        title: "06 · 架构决策记录",
        summary: "ADR 0001–0009：沙箱隔离、KVCS、ACP/MCP 与发布基线。",
      },
    },
    pluginsHeading: "SHA-256 指纹锁定插件市场 (plugins.kveria.com)",
    pluginsIntro:
      "所有启用插件均通过 SHA-256 摘要校验，并在展示与安装前实时核对吊销清单（revoked.json）。",
    pluginsSearchLabel: "搜索插件",
    pluginsSearchPlaceholder: "按插件 ID、名称、能力或运行时筛选…",
    pluginsRuntimeLabel: "运行时",
    pluginsRuntimeAll: "全部运行时",
    pluginsStatusLabel: "状态",
    pluginsStatusAll: "全部状态",
    pluginsStatusActive: "已启用",
    pluginsStatusPlanned: "规划中",
    pluginsStatusDeprecated: "已弃用",
    pluginsStatusRevoked: "已吊销",
    pluginsResetFilters: "重置筛选",
    pluginsRefresh: "同步在线目录",
    pluginsSyncing: "正在从 plugins.kveria.com 同步在线目录与吊销清单…",
    pluginsStatusLive: "已从 plugins.kveria.com 实时同步",
    pluginsStatusFallback:
      "离线回退快照 — 无法校验吊销清单，已禁用下载与安装命令",
    pluginsCountLabel: "匹配插件数：",
    pluginsEmptyTitle: "未找到匹配的插件",
    pluginsEmptyBody: "请尝试清空搜索关键词或切换运行时与状态筛选条件。",
    pluginKindLabel: "类型",
    pluginRuntimeLabel: "运行时",
    pluginLicenseLabel: "许可证",
    pluginCapabilitiesLabel: "声明能力",
    pluginSha256Label: "bundle_sha256",
    pluginSha256Pending: "等待 .kvpkg 发布",
    pluginCopySha: "复制 SHA-256",
    pluginCopied: "已复制",
    pluginDownloadKvpkg: "下载 .kvpkg",
    pluginInspectInstall: "详情与安装",
    pluginBadgeVerified: "SHA-256 已校验",
    pluginBadgePending: "规划中",
    pluginBadgeUnverified: "未校验",
    pluginBadgeOffline: "离线 · 未校验",
    pluginBadgeRevoked: "已吊销",
    pluginDownloadUnavailable: "无已校验下载",
    dialogClose: "关闭",
    dialogPluginId: "插件 ID",
    dialogVersion: "版本",
    dialogTrustLevel: "信任等级",
    dialogManifestSha256: "manifest_sha256",
    dialogBundleSha256: "bundle_sha256",
    dialogNetworkAllow: "出站网络白名单",
    dialogNoNetworkAllow: "无（严格离线）",
    dialogManifestUrl: "Manifest 签名地址",
    dialogBundleUrl: ".kvpkg 包下载地址",
    dialogCliCommand: "CLI 指纹锁定安装命令",
    dialogCopyCommand: "复制命令",
    dialogRevokedWarning: "该插件版本或包摘要已被吊销，已禁止下载与安装：",
    dialogPendingNotice:
      "该插件当前处于规划阶段，尚未发布经过 SHA-256 锁定的 .kvpkg 安装包。",
    dialogOfflineNotice:
      "离线回退目录无法校验实时吊销清单，已禁用该条目的下载链接与安装命令。",
    dialogUnverifiedNotice:
      "该插件缺少有效的 manifest 与 .kvpkg SHA-256 摘要，已禁用下载链接与安装命令。",
    footerNote:
      "kveria.com · kvcs-labs/kveria-website · GPL-3.0-or-later 本体 + Apache-2.0 SDK",
  },
};
