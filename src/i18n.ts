/** Supported website display locales. */
export type SiteLocale = "en" | "zh-CN";

/** Architecture tab identifiers highlighted on the landing portal. */
export type PillarTabId = "kvcs" | "qcce" | "three-zone" | "sandbox";

/** Typed bilingual copy dictionary for the Kveria website portal. */
export interface SiteCopy {
  readonly brandTitle: string;
  readonly navArchitecture: string;
  readonly navDocs: string;
  readonly navPlugins: string;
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
  readonly pluginsHeading: string;
  readonly docsHeading: string;
  readonly footerNote: string;
}

/** English and Simplified Chinese site catalogs. */
export const SITE_COPY: Readonly<Record<SiteLocale, SiteCopy>> = {
  en: {
    brandTitle: "Kveria",
    navArchitecture: "Architecture",
    navDocs: "Documentation",
    navPlugins: "Plugins (.kvpkg)",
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
    pluginsHeading: "Hash-Pinned .kvpkg Plugin Registry (plugins.kveria.com)",
    docsHeading: "Structured Documentation Portal (docs.kveria.com)",
    footerNote:
      "kveria.com · kvcs-labs/kveria-website · GPL-3.0-or-later Workbench + Apache-2.0 SDK",
  },
  "zh-CN": {
    brandTitle: "Kveria",
    navArchitecture: "核心架构",
    navDocs: "文档中心",
    navPlugins: "插件目录 (.kvpkg)",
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
    pluginsHeading: "SHA-256 指纹锁定插件市场 (plugins.kveria.com)",
    docsHeading: "结构化技术文档门户 (docs.kveria.com)",
    footerNote:
      "kveria.com · kvcs-labs/kveria-website · GPL-3.0-or-later 本体 + Apache-2.0 SDK",
  },
};
