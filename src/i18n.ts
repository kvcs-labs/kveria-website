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
    navPlugins: "Plugin Registry",
    heroTitle: "Evidence-First Knowledge Workbench",
    heroSubtitle:
      "Aggregate multi-directory Vaults without copying files, ground every claim with KVCS source spans and QCCE evidence cards, and sandbox plugins inside a 6-layer capability lattice.",
    ctaGetStarted: "Quickstart Guide",
    ctaExploreDocs: "Browse R2 Docs",
    pillarsHeading: "Core Technical Architecture",
    tabKvcsTitle: "KVCS & Doyle TMS Kernel",
    tabKvcsBody:
      "Append-only knowledge commits track immutable character offsets, SHA-256 quote hashes (K-5), and strict reveal horizons (K-7).",
    tabQcceTitle: "QCCE 5-Stage Retrieval",
    tabQcceBody:
      "Deterministic anchor recall, rerank pruning, 1-hop horizon-safe graph expansion, and explicit rejection counters.",
    tabThreeZoneTitle: "Wheel-TS Three-Zone Cache",
    tabThreeZoneBody:
      "Freeze Zone 1 system rules with byte-identical SHA-256 identity while running deterministic 3-tier Zone 3 compaction.",
    tabSandboxTitle: "6-Layer Plugin Lattice",
    tabSandboxBody:
      "Verify SHA-256 manifest hashes, global switches, profile grants, vault ACLs, and scoped credential fetch handles.",
    pluginsHeading: "Hash-Pinned Plugin Catalog",
    docsHeading: "Categorized Documentation Portal",
    footerNote: "kvcs-labs/kveria-website · Private v0.0.1 Incubation",
  },
  "zh-CN": {
    brandTitle: "Kveria",
    navArchitecture: "核心架构",
    navDocs: "文档中心",
    navPlugins: "插件目录",
    heroTitle: "证据优先的本地知识工作台",
    heroSubtitle:
      "通过统一 Vault 清单跨目录组织知识而无需复制文件，借助 KVCS 原文跨度与 QCCE 证据链杜绝幻觉，并以六层能力权限格严格隔离插件。",
    ctaGetStarted: "快速开始",
    ctaExploreDocs: "浏览文档门户",
    pillarsHeading: "核心技术支柱",
    tabKvcsTitle: "KVCS 与 Doyle TMS 内核",
    tabKvcsBody:
      "追加式提交有向无环图精确记录字符偏移与 SHA-256 引用哈希（K-5），严格执行可见边界约束（K-7）。",
    tabQcceTitle: "QCCE 五阶段检索流水线",
    tabQcceBody:
      "锚点召回、确定性重排、边界安全一跳邻域扩展，并显式统计越界与无依据拒识数量。",
    tabThreeZoneTitle: "Wheel-TS 三区前缀缓存",
    tabThreeZoneBody:
      "冻结 Zone 1 系统指令前缀并校验 SHA-256 字节一致性，按三层策略对 Zone 3 对话执行确定性压缩。",
    tabSandboxTitle: "六层能力权限格",
    tabSandboxBody:
      "串联清单声明、SHA-256 指纹锁、全局开关、Profile 授权、Vault 作用域与运行时沙箱，隔离外部密钥。",
    pluginsHeading: "SHA-256 固定指纹插件市场",
    docsHeading: "结构化技术文档门户",
    footerNote: "kvcs-labs/kveria-website · v0.0.1 内部孵化版",
  },
};
