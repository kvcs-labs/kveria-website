/**
 * Live plugin catalog and revocation client for `plugins.kveria.com`,
 * with strict URL/hash validation and deterministic offline fallback.
 */

/** Canonical remote URL for the v1 Kveria plugin catalog. */
export const PLUGIN_CATALOG_URL = "https://plugins.kveria.com/catalog.v1.json";

/** Canonical remote URL for the Kveria plugin revocation list. */
export const PLUGIN_REVOCATIONS_URL = "https://plugins.kveria.com/revoked.json";

/** Supported plugin functional classifications. */
export type PluginKind =
  "provider" | "ingestor" | "retriever" | "workbench-panel";

/** Supported plugin isolation runtimes. */
export type PluginRuntime = "js-utility" | "wasm" | "sidecar" | "remote";

/** Supported plugin lifecycle statuses. */
export type PluginStatus = "active" | "deprecated" | "planned";

/** Supported plugin trust tiers. */
export type PluginTrustLevel = "official" | "verified" | "community";

/** Source origin indicator for the currently displayed catalog snapshot. */
export type CatalogSourceMode = "live" | "fallback";

/** Filter option for runtime selection in the marketplace explorer. */
export type RuntimeFilterValue = "all" | PluginRuntime;

/** Filter option for status/revocation selection in the marketplace explorer. */
export type StatusFilterValue = "all" | PluginStatus | "revoked";

/** Effective merged manifest contributions mirrored in the registry catalog. */
export interface PluginContributions {
  readonly llmProviders?: readonly Readonly<Record<string, unknown>>[];
  readonly fileViewers?: readonly Readonly<Record<string, unknown>>[];
  readonly canvasNodes?: readonly Readonly<Record<string, unknown>>[];
  readonly ingestors?: readonly Readonly<Record<string, unknown>>[];
  readonly tools?: readonly Readonly<Record<string, unknown>>[];
}

/** Raw registry entry contract matching `kveria-plugins/registry/catalog.v1.json`. */
export interface RegistryPluginEntry {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly kind: PluginKind;
  readonly runtime?: PluginRuntime;
  readonly platforms?: readonly string[];
  readonly status: PluginStatus;
  readonly trustLevel: PluginTrustLevel;
  readonly license: string;
  readonly capabilities: readonly string[];
  readonly networkAllow: readonly string[];
  readonly localManifestPath?: string;
  readonly manifestUrl?: string;
  readonly bundleUrl?: string;
  readonly manifest_sha256?: string;
  readonly bundle_sha256?: string;
  readonly contributions?: PluginContributions;
}

/** Root catalog structure for `catalog.v1.json`. */
export interface RegistryCatalog {
  readonly schemaVersion: 1;
  readonly generatedAt: string;
  readonly plugins: readonly RegistryPluginEntry[];
}

/** Revoked plugin item inside `revoked.json`. */
export interface RevocationEntry {
  readonly id: string;
  readonly version?: string;
  readonly bundle_sha256?: string;
  readonly reason: string;
}

/** Root structure for `revoked.json`. */
export interface RevocationList {
  readonly schemaVersion: 1;
  readonly revocations: readonly RevocationEntry[];
}

/** Validated and revocation-annotated plugin entry safe for UI rendering. */
export interface ResolvedPluginEntry {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly kind: PluginKind;
  readonly runtime: PluginRuntime;
  readonly platforms: readonly string[];
  readonly status: PluginStatus;
  readonly trustLevel: PluginTrustLevel;
  readonly license: string;
  readonly capabilities: readonly string[];
  readonly safeNetworkAllow: readonly string[];
  readonly safeManifestUrl: string | null;
  readonly safeBundleUrl: string | null;
  readonly manifest_sha256: string | null;
  readonly bundle_sha256: string | null;
  readonly contributions?: PluginContributions;
  readonly sha256Valid: boolean;
  readonly revoked: boolean;
  readonly revocationReason: string | null;
  readonly catalogSource: CatalogSourceMode;
}

/** Options for resolving a catalog snapshot into UI-ready entries. */
export interface ResolveCatalogPluginsOptions {
  readonly source?: CatalogSourceMode;
}

/** Resolved catalog payload returned by `fetchPluginCatalog` and `createFallbackCatalogState`. */
export interface PluginCatalogState {
  readonly source: CatalogSourceMode;
  readonly generatedAt: string;
  readonly plugins: readonly ResolvedPluginEntry[];
  readonly revocationsCount: number;
  readonly errorMessage: string | null;
}

/** Minimal `fetch`-compatible function signature used by `fetchPluginCatalog`. */
export type CatalogFetchFn = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

/** Options accepted by `fetchPluginCatalog`. */
export interface FetchPluginCatalogOptions {
  readonly fetchImpl?: CatalogFetchFn;
  readonly catalogUrl?: string;
  readonly revocationsUrl?: string;
  readonly signal?: AbortSignal;
}

const PLUGIN_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,38}\.[a-z0-9][a-z0-9-]{0,62}$/;
const SHA256_HEX_PATTERN = /^[a-f0-9]{64}$/;
const ALLOWED_KINDS = new Set<PluginKind>([
  "provider",
  "ingestor",
  "retriever",
  "workbench-panel",
]);
const ALLOWED_RUNTIMES = new Set<PluginRuntime>([
  "js-utility",
  "wasm",
  "sidecar",
  "remote",
]);
const ALLOWED_STATUSES = new Set<PluginStatus>([
  "active",
  "deprecated",
  "planned",
]);
const ALLOWED_TRUST_LEVELS = new Set<PluginTrustLevel>([
  "official",
  "verified",
  "community",
]);
const CONTRIBUTION_KEYS = [
  "llmProviders",
  "fileViewers",
  "canvasNodes",
  "ingestors",
  "tools",
] as const;
type ContributionKey = (typeof CONTRIBUTION_KEYS)[number];

/**
 * Deterministic offline fallback catalog mirroring `kveria-plugins/registry/catalog.v1.json`.
 */
export const FALLBACK_PLUGIN_CATALOG: RegistryCatalog = {
  schemaVersion: 1,
  generatedAt: "2026-12-16T00:00:00.000Z",
  plugins: [
    {
      id: "official.custom-openai-compatible-provider",
      name: "Official OpenAI-Compatible Custom Provider",
      version: "0.0.1",
      kind: "provider",
      runtime: "js-utility",
      status: "active",
      trustLevel: "official",
      license: "MIT",
      capabilities: ["llm:complete", "llm:embed", "network:outbound"],
      networkAllow: ["api.openai.com"],
      localManifestPath:
        "plugins/official/custom-openai-compatible-provider/manifest.json",
      manifestUrl:
        "https://plugins.kveria.com/manifests/official.custom-openai-compatible-provider/0.0.1/manifest.json",
      bundleUrl:
        "https://plugins.kveria.com/bundles/official.custom-openai-compatible-provider/0.0.1/official.custom-openai-compatible-provider-0.0.1.kvpkg",
      manifest_sha256:
        "5dc1dbab38c923008abdd0c70cc00db2c281e85f18b5d875e812ba3dc91fe79d",
      bundle_sha256:
        "81403559371d9337e30952aecf8c626e8d51e98e53f8af058a62257f0e47843d",
      contributions: {
        llmProviders: [
          {
            id: "openai-compatible",
            label: "OpenAI-Compatible Custom Provider",
            models: ["gpt-4o-mini"],
            capabilities: 7,
            featureFlags: {
              streaming: true,
              toolCalling: true,
              embeddings: true,
            },
            kind: "cloud",
            baseUrl: "https://api.openai.com/v1",
            method: "llm.complete",
          },
        ],
      },
    },
    {
      id: "official.markdown-vault-ingestor",
      name: "Markdown Vault Span Ingestor",
      version: "0.0.1",
      kind: "ingestor",
      runtime: "js-utility",
      status: "active",
      trustLevel: "official",
      license: "MIT",
      capabilities: ["vault:read"],
      networkAllow: [],
      localManifestPath:
        "plugins/official/markdown-vault-ingestor/manifest.json",
      manifestUrl:
        "https://plugins.kveria.com/manifests/official.markdown-vault-ingestor/0.0.1/manifest.json",
      bundleUrl:
        "https://plugins.kveria.com/bundles/official.markdown-vault-ingestor/0.0.1/official.markdown-vault-ingestor-0.0.1.kvpkg",
      manifest_sha256:
        "2e4640badc4279b5dc201495d2c921489624ca20306ab8d731f21135905c33e8",
      bundle_sha256:
        "dac7521f928dbc7e6da03c7f553fce496619bbe02c58c07ae67c2ca869804ee1",
      contributions: {
        ingestors: [
          {
            id: "markdown-sections",
            label: "Markdown Vault Span Ingestor",
            extensions: [".md", ".markdown"],
            mediaTypes: ["text/markdown", "text/plain"],
            method: "ingestor.ingest",
          },
        ],
      },
    },
    {
      id: "official.csv-table-viewer",
      name: "CSV Table Viewer",
      version: "0.0.1",
      kind: "workbench-panel",
      runtime: "js-utility",
      status: "active",
      trustLevel: "official",
      license: "MIT",
      capabilities: ["ui:panel", "vault:read"],
      networkAllow: [],
      localManifestPath: "plugins/official/csv-table-viewer/manifest.json",
      manifestUrl:
        "https://plugins.kveria.com/manifests/official.csv-table-viewer/0.0.1/manifest.json",
      bundleUrl:
        "https://plugins.kveria.com/bundles/official.csv-table-viewer/0.0.1/official.csv-table-viewer-0.0.1.kvpkg",
      manifest_sha256:
        "28521f058d0fa365a92f484f8b6335e0d0ff63fea6a6be348982601e88b05dd3",
      bundle_sha256:
        "dc41d204bc281f658796555836466d4f673890026074974c8d3e77db14b8216a",
      contributions: {
        fileViewers: [
          {
            id: "csv-table",
            label: "CSV Table Viewer",
            extensions: [".csv", ".tsv"],
            mediaTypes: ["text/csv", "text/tab-separated-values"],
            panelKind: "file-viewer",
            readOnly: true,
            method: "viewer.render",
          },
        ],
      },
    },
    {
      id: "official.subtitle-transcript-ingestor",
      name: "Subtitle Transcript Ingestor",
      version: "0.0.1",
      kind: "ingestor",
      runtime: "js-utility",
      status: "active",
      trustLevel: "official",
      license: "MIT",
      capabilities: ["vault:read"],
      networkAllow: [],
      localManifestPath:
        "plugins/official/subtitle-transcript-ingestor/manifest.json",
      manifestUrl:
        "https://plugins.kveria.com/manifests/official.subtitle-transcript-ingestor/0.0.1/manifest.json",
      bundleUrl:
        "https://plugins.kveria.com/bundles/official.subtitle-transcript-ingestor/0.0.1/official.subtitle-transcript-ingestor-0.0.1.kvpkg",
      manifest_sha256:
        "fca519f95b955e515535b80bd0da967ba6699aa99d06e80d12554c1c1925d063",
      bundle_sha256:
        "b1fecf9b5702994dec012a868c309843d7543d9524cfdd2615bf22a0cd0478c7",
      contributions: {
        ingestors: [
          {
            id: "subtitle-transcript",
            label: "Subtitle Transcript Ingestor",
            extensions: [".srt", ".vtt"],
            mediaTypes: ["application/x-subrip", "text/vtt", "text/plain"],
            method: "ingestor.ingest",
          },
        ],
      },
    },
    {
      id: "official.mixu-narrative",
      name: "Mixu Narrative Domain Profile",
      version: "0.1.0",
      kind: "retriever",
      runtime: "js-utility",
      status: "active",
      trustLevel: "official",
      license: "Apache-2.0",
      capabilities: ["vault:read", "ui:panel"],
      networkAllow: [],
      localManifestPath: "plugins/official/mixu-narrative/manifest.json",
      manifestUrl:
        "https://plugins.kveria.com/manifests/official.mixu-narrative/0.1.0/manifest.json",
      bundleUrl:
        "https://plugins.kveria.com/bundles/official.mixu-narrative/0.1.0/official.mixu-narrative-0.1.0.kvpkg",
      manifest_sha256:
        "68d88ce69489939a33185cb17528408f24d04f858a722f545ae0da995e925d0a",
      bundle_sha256:
        "387d4d2885ddd37bc7d419afc9032029b49753a2b00d7d117ca4e1da784d1510",
      contributions: {
        fileViewers: [
          {
            id: "narrative-graph",
            label: "Mixu Narrative Graph Inspector",
            extensions: [".narrative.json", ".mixu.json"],
            mediaTypes: [
              "application/vnd.mixu.narrative-graph+json",
              "application/json",
            ],
            panelKind: "canvas-projection",
            readOnly: true,
            projection: {
              method: "canvas.project",
              timeoutMs: 10000,
              maxPayloadBytes: 4194304,
            },
          },
        ],
        tools: [
          {
            name: "mixu_narrative_query",
            description:
              "Project a spoiler-safe Mixu narrative graph slice at a reader reveal horizon and query visible entities, assertions, events, identity links, scopes, and reader overlays.",
            inputSchema: {
              type: "object",
              additionalProperties: false,
              required: ["graph", "horizon"],
              properties: {
                graph: {
                  description:
                    "Mixu narrative graph v1 object or JSON string containing entities, entity_names, evidence_anchors, assertions, assertion_transitions, identity_links, events, scopes, and optional user_overlays.",
                  oneOf: [
                    {
                      type: "object",
                    },
                    {
                      type: "string",
                      minLength: 1,
                    },
                  ],
                },
                horizon: {
                  type: "integer",
                  minimum: 0,
                  description:
                    "Reader reveal ordinal (r) bounding all projected records.",
                },
                charOffset: {
                  type: "integer",
                  minimum: 0,
                  description:
                    "Optional character offset inside the boundary reveal window for reveal_char_end gating.",
                },
                scopeId: {
                  type: "string",
                  minLength: 1,
                  description:
                    "Optional exact narrative scope identifier filter (for example scope:main or scope:inner/doc_1).",
                },
                query: {
                  type: "string",
                  maxLength: 512,
                  description:
                    "Optional lexical query matched against visible names, labels, predicates, qualifiers, and timestamps.",
                },
                kind: {
                  type: "string",
                  enum: [
                    "all",
                    "entity",
                    "assertion",
                    "event",
                    "scope",
                    "identity_link",
                    "overlay",
                  ],
                  description: "Optional record category filter.",
                },
                limit: {
                  type: "integer",
                  minimum: 1,
                  maximum: 100,
                  description:
                    "Maximum number of ranked visible records returned (default 20, cap 100).",
                },
              },
            },
            requiredCapabilities: ["vault:read"],
            operationKind: "vault_read",
            requiresApproval: false,
            method: "tool.execute",
          },
        ],
        canvasNodes: [
          {
            type: "mixu.scope",
            typeVersion: 1,
            label: "Narrative Scope",
            labelI18n: {
              "zh-CN": "叙事作用域",
            },
            description:
              "Projected visible narrative scope frame card with reveal-safe metadata.",
            descriptionI18n: {
              "zh-CN": "投影后的可见叙事作用域卡片，包含符合剧透边界的元数据。",
            },
            category: "mixu-narrative",
            icon: "mixu-scope",
            inputs: [],
            outputs: [
              {
                id: "out",
                label: "Output",
                labelI18n: {
                  "zh-CN": "输出",
                },
                dataType: "mixu.scope",
                multiple: true,
                description: "Outgoing spoiler-safe projected references.",
              },
            ],
            configSchema: {
              fields: [
                {
                  key: "title",
                  type: "text",
                  label: "Title",
                  labelI18n: {
                    "zh-CN": "标题",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "scopeId",
                  type: "text",
                  label: "Scope identifier",
                  labelI18n: {
                    "zh-CN": "作用域标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "scopeKind",
                  type: "select",
                  label: "Scope kind",
                  labelI18n: {
                    "zh-CN": "作用域类型",
                  },
                  options: [
                    {
                      value: "main",
                      label: "Main",
                      labelI18n: {
                        "zh-CN": "主线",
                      },
                    },
                    {
                      value: "inner",
                      label: "Inner",
                      labelI18n: {
                        "zh-CN": "内嵌",
                      },
                    },
                    {
                      value: "ref",
                      label: "Reference",
                      labelI18n: {
                        "zh-CN": "引用",
                      },
                    },
                    {
                      value: "loop",
                      label: "Loop",
                      labelI18n: {
                        "zh-CN": "循环",
                      },
                    },
                    {
                      value: "world",
                      label: "World",
                      labelI18n: {
                        "zh-CN": "世界",
                      },
                    },
                    {
                      value: "theory",
                      label: "Theory",
                      labelI18n: {
                        "zh-CN": "理论",
                      },
                    },
                    {
                      value: "strand",
                      label: "Strand",
                      labelI18n: {
                        "zh-CN": "分支",
                      },
                    },
                    {
                      value: "case",
                      label: "Case",
                      labelI18n: {
                        "zh-CN": "案件",
                      },
                    },
                  ],
                  defaultValue: "main",
                  readOnly: true,
                },
                {
                  key: "status",
                  type: "select",
                  label: "Status",
                  labelI18n: {
                    "zh-CN": "状态",
                  },
                  options: [
                    {
                      value: "active",
                      label: "Active",
                      labelI18n: {
                        "zh-CN": "进行",
                      },
                    },
                    {
                      value: "popped",
                      label: "Popped",
                      labelI18n: {
                        "zh-CN": "退出",
                      },
                    },
                    {
                      value: "merged",
                      label: "Merged",
                      labelI18n: {
                        "zh-CN": "合并",
                      },
                    },
                    {
                      value: "refuted",
                      label: "Refuted",
                      labelI18n: {
                        "zh-CN": "反驳",
                      },
                    },
                    {
                      value: "open",
                      label: "Open",
                      labelI18n: {
                        "zh-CN": "开放",
                      },
                    },
                  ],
                  defaultValue: "open",
                  readOnly: true,
                },
                {
                  key: "firstReveal",
                  type: "integer",
                  label: "First reveal",
                  labelI18n: {
                    "zh-CN": "首次揭示",
                  },
                  min: 0,
                  max: 9007199254740991,
                  readOnly: true,
                },
                {
                  key: "parentScopeId",
                  type: "text",
                  label: "Parent scope",
                  labelI18n: {
                    "zh-CN": "父作用域",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "summary",
                  type: "markdown",
                  label: "Summary",
                  labelI18n: {
                    "zh-CN": "摘要",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
              ],
            },
            defaultData: {
              title: "Scope",
              scopeId: "",
              scopeKind: "main",
              status: "open",
              firstReveal: 0,
              parentScopeId: "",
              summary: "",
            },
            renderer: {
              tier: "declarative",
              view: "key-value",
              fields: [
                "scopeId",
                "scopeKind",
                "status",
                "firstReveal",
                "parentScopeId",
                "summary",
              ],
              readOnly: true,
            },
            exportCapabilities: [
              {
                format: "markdown",
                kind: "semantic",
              },
              {
                format: "svg",
                kind: "static-frame",
              },
              {
                format: "png",
                kind: "snapshot",
              },
              {
                format: "json",
                kind: "semantic",
              },
              {
                format: "html",
                kind: "static-frame",
              },
            ],
            agentDescription:
              "Read-only projected Mixu narrative scope card. Agents may read scope metadata; scope visibility depends on the host reveal horizon at projection time.",
            agentReadableFields: [
              "title",
              "scopeId",
              "scopeKind",
              "status",
              "firstReveal",
              "parentScopeId",
              "summary",
            ],
            agentWritableFields: [],
            migrations: [],
            styleDefaults: {
              fill: "#ecfeff",
              stroke: "#0891b2",
              textColor: "#0f172a",
              opacity: 1,
              strokeWidth: 1.5,
              fontSize: 14,
            },
            layoutHints: {
              defaultWidth: 280,
              defaultHeight: 112,
              minWidth: 180,
              minHeight: 72,
              resizable: true,
            },
            status: "stable",
          },
          {
            type: "mixu.entity",
            typeVersion: 1,
            label: "Narrative Entity",
            labelI18n: {
              "zh-CN": "叙事实体",
            },
            description:
              "Spoiler-safe projected narrative entity card with visible names and resolved identity.",
            descriptionI18n: {
              "zh-CN": "符合剧透边界的叙事实体卡片，展示可见名称与解析身份。",
            },
            category: "mixu-narrative",
            icon: "mixu-entity",
            inputs: [
              {
                id: "in",
                label: "Input",
                labelI18n: {
                  "zh-CN": "输入",
                },
                dataType: "mixu.entity",
                multiple: true,
                description: "Incoming spoiler-safe projected references.",
              },
            ],
            outputs: [
              {
                id: "out",
                label: "Output",
                labelI18n: {
                  "zh-CN": "输出",
                },
                dataType: "mixu.entity",
                multiple: true,
                description: "Outgoing spoiler-safe projected references.",
              },
            ],
            configSchema: {
              fields: [
                {
                  key: "title",
                  type: "text",
                  label: "Title",
                  labelI18n: {
                    "zh-CN": "标题",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "entityId",
                  type: "text",
                  label: "Entity identifier",
                  labelI18n: {
                    "zh-CN": "实体标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "entityType",
                  type: "select",
                  label: "Entity type",
                  labelI18n: {
                    "zh-CN": "实体类型",
                  },
                  options: [
                    {
                      value: "PERSON",
                      label: "Person",
                      labelI18n: {
                        "zh-CN": "人物",
                      },
                    },
                    {
                      value: "PERSONA",
                      label: "Persona",
                      labelI18n: {
                        "zh-CN": "化身",
                      },
                    },
                    {
                      value: "LOCATION",
                      label: "Location",
                      labelI18n: {
                        "zh-CN": "地点",
                      },
                    },
                    {
                      value: "ORGANIZATION",
                      label: "Organization",
                      labelI18n: {
                        "zh-CN": "组织",
                      },
                    },
                    {
                      value: "OBJECT",
                      label: "Object",
                      labelI18n: {
                        "zh-CN": "物件",
                      },
                    },
                    {
                      value: "TEXT_WORK",
                      label: "Text work",
                      labelI18n: {
                        "zh-CN": "文本作品",
                      },
                    },
                    {
                      value: "MOTIF",
                      label: "Motif",
                      labelI18n: {
                        "zh-CN": "母题",
                      },
                    },
                  ],
                  defaultValue: "PERSON",
                  readOnly: true,
                },
                {
                  key: "scopeId",
                  type: "text",
                  label: "Scope identifier",
                  labelI18n: {
                    "zh-CN": "作用域标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "firstReveal",
                  type: "integer",
                  label: "First reveal",
                  labelI18n: {
                    "zh-CN": "首次揭示",
                  },
                  min: 0,
                  max: 9007199254740991,
                  readOnly: true,
                },
                {
                  key: "resolvedEntityId",
                  type: "text",
                  label: "Resolved identity",
                  labelI18n: {
                    "zh-CN": "解析身份",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "names",
                  type: "textarea",
                  label: "Visible names",
                  labelI18n: {
                    "zh-CN": "可见名称",
                  },
                  maxLength: 1000,
                  readOnly: true,
                },
                {
                  key: "summary",
                  type: "markdown",
                  label: "Summary",
                  labelI18n: {
                    "zh-CN": "摘要",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
              ],
            },
            defaultData: {
              title: "Entity",
              entityId: "",
              entityType: "PERSON",
              scopeId: "",
              firstReveal: 0,
              resolvedEntityId: "",
              names: "",
              summary: "",
            },
            renderer: {
              tier: "declarative",
              view: "key-value",
              fields: [
                "entityId",
                "entityType",
                "scopeId",
                "firstReveal",
                "resolvedEntityId",
                "names",
                "summary",
              ],
              readOnly: true,
            },
            exportCapabilities: [
              {
                format: "markdown",
                kind: "semantic",
              },
              {
                format: "svg",
                kind: "static-frame",
              },
              {
                format: "png",
                kind: "snapshot",
              },
              {
                format: "json",
                kind: "semantic",
              },
              {
                format: "html",
                kind: "static-frame",
              },
            ],
            agentDescription:
              "Read-only projected Mixu narrative entity card. Only names and identity resolution visible at the projection horizon are present.",
            agentReadableFields: [
              "title",
              "entityId",
              "entityType",
              "scopeId",
              "firstReveal",
              "resolvedEntityId",
              "names",
              "summary",
            ],
            agentWritableFields: [],
            migrations: [],
            styleDefaults: {
              fill: "#eff6ff",
              stroke: "#2563eb",
              textColor: "#0f172a",
              opacity: 1,
              strokeWidth: 1.5,
              fontSize: 14,
            },
            layoutHints: {
              defaultWidth: 260,
              defaultHeight: 118,
              minWidth: 180,
              minHeight: 72,
              resizable: true,
            },
            status: "stable",
          },
          {
            type: "mixu.assertion",
            typeVersion: 1,
            label: "Narrative Assertion",
            labelI18n: {
              "zh-CN": "叙事断言",
            },
            description:
              "Projected narrative assertion with effective epistemic status, evidence summary, and visible transitions.",
            descriptionI18n: {
              "zh-CN":
                "投影后的叙事断言，包含生效认知状态、证据摘要与可见状态变更。",
            },
            category: "mixu-narrative",
            icon: "mixu-assertion",
            inputs: [
              {
                id: "in",
                label: "Input",
                labelI18n: {
                  "zh-CN": "输入",
                },
                dataType: "mixu.assertion",
                multiple: true,
                description: "Incoming spoiler-safe projected references.",
              },
            ],
            outputs: [
              {
                id: "out",
                label: "Output",
                labelI18n: {
                  "zh-CN": "输出",
                },
                dataType: "mixu.assertion",
                multiple: true,
                description: "Outgoing spoiler-safe projected references.",
              },
            ],
            configSchema: {
              fields: [
                {
                  key: "title",
                  type: "text",
                  label: "Title",
                  labelI18n: {
                    "zh-CN": "标题",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "assertionId",
                  type: "text",
                  label: "Assertion identifier",
                  labelI18n: {
                    "zh-CN": "断言标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "subjectId",
                  type: "text",
                  label: "Subject identifier",
                  labelI18n: {
                    "zh-CN": "主体标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "subjectName",
                  type: "text",
                  label: "Subject name",
                  labelI18n: {
                    "zh-CN": "主体名称",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "predicate",
                  type: "text",
                  label: "Predicate",
                  labelI18n: {
                    "zh-CN": "谓词",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "objectKind",
                  type: "select",
                  label: "Object kind",
                  labelI18n: {
                    "zh-CN": "客体类型",
                  },
                  options: [
                    {
                      value: "entity",
                      label: "Entity",
                      labelI18n: {
                        "zh-CN": "实体",
                      },
                    },
                    {
                      value: "literal",
                      label: "Literal",
                      labelI18n: {
                        "zh-CN": "字面值",
                      },
                    },
                  ],
                  defaultValue: "literal",
                  readOnly: true,
                },
                {
                  key: "objectText",
                  type: "text",
                  label: "Object",
                  labelI18n: {
                    "zh-CN": "客体",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "status",
                  type: "select",
                  label: "Effective status",
                  labelI18n: {
                    "zh-CN": "生效状态",
                  },
                  options: [
                    {
                      value: "OBSERVED",
                      label: "Observed",
                      labelI18n: {
                        "zh-CN": "已观察",
                      },
                    },
                    {
                      value: "CLAIMED",
                      label: "Claimed",
                      labelI18n: {
                        "zh-CN": "声称",
                      },
                    },
                    {
                      value: "INFERRED",
                      label: "Inferred",
                      labelI18n: {
                        "zh-CN": "推断",
                      },
                    },
                    {
                      value: "CORROBORATED",
                      label: "Corroborated",
                      labelI18n: {
                        "zh-CN": "佐证",
                      },
                    },
                    {
                      value: "CONTRADICTED",
                      label: "Contradicted",
                      labelI18n: {
                        "zh-CN": "矛盾",
                      },
                    },
                    {
                      value: "RETRACTED",
                      label: "Retracted",
                      labelI18n: {
                        "zh-CN": "撤回",
                      },
                    },
                    {
                      value: "UNRESOLVED",
                      label: "Unresolved",
                      labelI18n: {
                        "zh-CN": "未决",
                      },
                    },
                  ],
                  defaultValue: "UNRESOLVED",
                  readOnly: true,
                },
                {
                  key: "initialStatus",
                  type: "select",
                  label: "Initial status",
                  labelI18n: {
                    "zh-CN": "初始状态",
                  },
                  options: [
                    {
                      value: "OBSERVED",
                      label: "Observed",
                      labelI18n: {
                        "zh-CN": "已观察",
                      },
                    },
                    {
                      value: "CLAIMED",
                      label: "Claimed",
                      labelI18n: {
                        "zh-CN": "声称",
                      },
                    },
                    {
                      value: "INFERRED",
                      label: "Inferred",
                      labelI18n: {
                        "zh-CN": "推断",
                      },
                    },
                    {
                      value: "CORROBORATED",
                      label: "Corroborated",
                      labelI18n: {
                        "zh-CN": "佐证",
                      },
                    },
                    {
                      value: "CONTRADICTED",
                      label: "Contradicted",
                      labelI18n: {
                        "zh-CN": "矛盾",
                      },
                    },
                    {
                      value: "RETRACTED",
                      label: "Retracted",
                      labelI18n: {
                        "zh-CN": "撤回",
                      },
                    },
                    {
                      value: "UNRESOLVED",
                      label: "Unresolved",
                      labelI18n: {
                        "zh-CN": "未决",
                      },
                    },
                  ],
                  defaultValue: "UNRESOLVED",
                  readOnly: true,
                },
                {
                  key: "attribution",
                  type: "select",
                  label: "Attribution",
                  labelI18n: {
                    "zh-CN": "归属",
                  },
                  options: [
                    {
                      value: "OBSERVATION",
                      label: "Observation",
                      labelI18n: {
                        "zh-CN": "观察",
                      },
                    },
                    {
                      value: "NARRATOR",
                      label: "Narrator",
                      labelI18n: {
                        "zh-CN": "叙述者",
                      },
                    },
                    {
                      value: "WITNESS_CLAIM",
                      label: "Witness claim",
                      labelI18n: {
                        "zh-CN": "证人声称",
                      },
                    },
                    {
                      value: "READER_INFERENCE",
                      label: "Reader inference",
                      labelI18n: {
                        "zh-CN": "读者推断",
                      },
                    },
                    {
                      value: "LATER_CONFIRMATION",
                      label: "Later confirmation",
                      labelI18n: {
                        "zh-CN": "后续确认",
                      },
                    },
                  ],
                  defaultValue: "NARRATOR",
                  readOnly: true,
                },
                {
                  key: "speakerId",
                  type: "text",
                  label: "Speaker identifier",
                  labelI18n: {
                    "zh-CN": "说话者标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "scopeId",
                  type: "text",
                  label: "Scope identifier",
                  labelI18n: {
                    "zh-CN": "作用域标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "firstReveal",
                  type: "integer",
                  label: "First reveal",
                  labelI18n: {
                    "zh-CN": "首次揭示",
                  },
                  min: 0,
                  max: 9007199254740991,
                  readOnly: true,
                },
                {
                  key: "evidence",
                  type: "markdown",
                  label: "Visible evidence",
                  labelI18n: {
                    "zh-CN": "可见证据",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
                {
                  key: "transitions",
                  type: "textarea",
                  label: "Visible transitions",
                  labelI18n: {
                    "zh-CN": "可见状态变更",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
                {
                  key: "summary",
                  type: "markdown",
                  label: "Summary",
                  labelI18n: {
                    "zh-CN": "摘要",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
              ],
            },
            defaultData: {
              title: "Assertion",
              assertionId: "",
              subjectId: "",
              subjectName: "",
              predicate: "",
              objectKind: "literal",
              objectText: "",
              status: "UNRESOLVED",
              initialStatus: "UNRESOLVED",
              attribution: "NARRATOR",
              speakerId: "",
              scopeId: "",
              firstReveal: 0,
              evidence: "",
              transitions: "",
              summary: "",
            },
            renderer: {
              tier: "declarative",
              view: "key-value",
              fields: [
                "assertionId",
                "subjectId",
                "subjectName",
                "predicate",
                "objectKind",
                "objectText",
                "status",
                "initialStatus",
                "attribution",
                "speakerId",
                "scopeId",
                "firstReveal",
                "evidence",
                "transitions",
                "summary",
              ],
              readOnly: true,
            },
            exportCapabilities: [
              {
                format: "markdown",
                kind: "semantic",
              },
              {
                format: "svg",
                kind: "static-frame",
              },
              {
                format: "png",
                kind: "snapshot",
              },
              {
                format: "json",
                kind: "semantic",
              },
              {
                format: "html",
                kind: "static-frame",
              },
            ],
            agentDescription:
              "Read-only projected Mixu narrative assertion. Status reflects only transitions visible at the projection horizon; later status changes and hidden evidence are absent.",
            agentReadableFields: [
              "title",
              "assertionId",
              "subjectId",
              "subjectName",
              "predicate",
              "objectKind",
              "objectText",
              "status",
              "initialStatus",
              "attribution",
              "speakerId",
              "scopeId",
              "firstReveal",
              "evidence",
              "transitions",
              "summary",
            ],
            agentWritableFields: [],
            migrations: [],
            styleDefaults: {
              fill: "#fffbeb",
              stroke: "#b45309",
              textColor: "#0f172a",
              opacity: 1,
              strokeWidth: 1.5,
              fontSize: 14,
            },
            layoutHints: {
              defaultWidth: 300,
              defaultHeight: 166,
              minWidth: 200,
              minHeight: 96,
              resizable: true,
            },
            status: "stable",
          },
          {
            type: "mixu.event",
            typeVersion: 1,
            label: "Narrative Event",
            labelI18n: {
              "zh-CN": "叙事事件",
            },
            description:
              "Projected narrative event card with visible participants, story time, and evidence identifiers.",
            descriptionI18n: {
              "zh-CN":
                "投影后的叙事事件卡片，包含可见参与者、故事时间与证据标识。",
            },
            category: "mixu-narrative",
            icon: "mixu-event",
            inputs: [
              {
                id: "in",
                label: "Input",
                labelI18n: {
                  "zh-CN": "输入",
                },
                dataType: "mixu.event",
                multiple: true,
                description: "Incoming spoiler-safe projected references.",
              },
            ],
            outputs: [
              {
                id: "out",
                label: "Output",
                labelI18n: {
                  "zh-CN": "输出",
                },
                dataType: "mixu.event",
                multiple: true,
                description: "Outgoing spoiler-safe projected references.",
              },
            ],
            configSchema: {
              fields: [
                {
                  key: "title",
                  type: "text",
                  label: "Title",
                  labelI18n: {
                    "zh-CN": "标题",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "eventId",
                  type: "text",
                  label: "Event identifier",
                  labelI18n: {
                    "zh-CN": "事件标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "eventType",
                  type: "select",
                  label: "Event type",
                  labelI18n: {
                    "zh-CN": "事件类型",
                  },
                  options: [
                    {
                      value: "SCENE",
                      label: "Scene",
                      labelI18n: {
                        "zh-CN": "场景",
                      },
                    },
                    {
                      value: "DISCOVERY",
                      label: "Discovery",
                      labelI18n: {
                        "zh-CN": "发现",
                      },
                    },
                    {
                      value: "TESTIMONY",
                      label: "Testimony",
                      labelI18n: {
                        "zh-CN": "证言",
                      },
                    },
                    {
                      value: "DEATH",
                      label: "Death",
                      labelI18n: {
                        "zh-CN": "死亡",
                      },
                    },
                    {
                      value: "ARRIVAL",
                      label: "Arrival",
                      labelI18n: {
                        "zh-CN": "到达",
                      },
                    },
                    {
                      value: "DEPARTURE",
                      label: "Departure",
                      labelI18n: {
                        "zh-CN": "离开",
                      },
                    },
                    {
                      value: "OTHER",
                      label: "Other",
                      labelI18n: {
                        "zh-CN": "其他",
                      },
                    },
                  ],
                  defaultValue: "OTHER",
                  readOnly: true,
                },
                {
                  key: "scopeId",
                  type: "text",
                  label: "Scope identifier",
                  labelI18n: {
                    "zh-CN": "作用域标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "firstReveal",
                  type: "integer",
                  label: "First reveal",
                  labelI18n: {
                    "zh-CN": "首次揭示",
                  },
                  min: 0,
                  max: 9007199254740991,
                  readOnly: true,
                },
                {
                  key: "participants",
                  type: "textarea",
                  label: "Visible participants",
                  labelI18n: {
                    "zh-CN": "可见参与者",
                  },
                  maxLength: 1000,
                  readOnly: true,
                },
                {
                  key: "storyTime",
                  type: "text",
                  label: "Story time",
                  labelI18n: {
                    "zh-CN": "故事时间",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "evidence",
                  type: "textarea",
                  label: "Visible evidence identifiers",
                  labelI18n: {
                    "zh-CN": "可见证据标识",
                  },
                  maxLength: 1000,
                  readOnly: true,
                },
                {
                  key: "summary",
                  type: "markdown",
                  label: "Summary",
                  labelI18n: {
                    "zh-CN": "摘要",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
              ],
            },
            defaultData: {
              title: "Event",
              eventId: "",
              eventType: "OTHER",
              scopeId: "",
              firstReveal: 0,
              participants: "",
              storyTime: "",
              evidence: "",
              summary: "",
            },
            renderer: {
              tier: "declarative",
              view: "key-value",
              fields: [
                "eventId",
                "eventType",
                "scopeId",
                "firstReveal",
                "participants",
                "storyTime",
                "evidence",
                "summary",
              ],
              readOnly: true,
            },
            exportCapabilities: [
              {
                format: "markdown",
                kind: "semantic",
              },
              {
                format: "svg",
                kind: "static-frame",
              },
              {
                format: "png",
                kind: "snapshot",
              },
              {
                format: "json",
                kind: "semantic",
              },
              {
                format: "html",
                kind: "static-frame",
              },
            ],
            agentDescription:
              "Read-only projected Mixu narrative event. Only participants and evidence anchors visible at the projection horizon are present.",
            agentReadableFields: [
              "title",
              "eventId",
              "eventType",
              "scopeId",
              "firstReveal",
              "participants",
              "storyTime",
              "evidence",
              "summary",
            ],
            agentWritableFields: [],
            migrations: [],
            styleDefaults: {
              fill: "#f5f3ff",
              stroke: "#7c3aed",
              textColor: "#0f172a",
              opacity: 1,
              strokeWidth: 1.5,
              fontSize: 14,
            },
            layoutHints: {
              defaultWidth: 280,
              defaultHeight: 132,
              minWidth: 180,
              minHeight: 72,
              resizable: true,
            },
            status: "stable",
          },
          {
            type: "mixu.overlay",
            typeVersion: 1,
            label: "Reader Overlay",
            labelI18n: {
              "zh-CN": "读者覆盖层",
            },
            description:
              "Projected private reader overlay card for visible narrative targets with a sanitized payload summary.",
            descriptionI18n: {
              "zh-CN":
                "投影后的私有读者覆盖层卡片，用于可见叙事目标并提供经过清理的负载摘要。",
            },
            category: "mixu-narrative",
            icon: "mixu-overlay",
            inputs: [
              {
                id: "in",
                label: "Input",
                labelI18n: {
                  "zh-CN": "输入",
                },
                dataType: "mixu.overlay",
                multiple: true,
                description: "Incoming spoiler-safe projected references.",
              },
            ],
            outputs: [
              {
                id: "out",
                label: "Output",
                labelI18n: {
                  "zh-CN": "输出",
                },
                dataType: "mixu.overlay",
                multiple: true,
                description: "Outgoing spoiler-safe projected references.",
              },
            ],
            configSchema: {
              fields: [
                {
                  key: "title",
                  type: "text",
                  label: "Title",
                  labelI18n: {
                    "zh-CN": "标题",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "overlayId",
                  type: "text",
                  label: "Overlay identifier",
                  labelI18n: {
                    "zh-CN": "覆盖层标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "targetType",
                  type: "select",
                  label: "Target type",
                  labelI18n: {
                    "zh-CN": "目标类型",
                  },
                  options: [
                    {
                      value: "ENTITY",
                      label: "Entity",
                      labelI18n: {
                        "zh-CN": "实体",
                      },
                    },
                    {
                      value: "ASSERTION",
                      label: "Assertion",
                      labelI18n: {
                        "zh-CN": "断言",
                      },
                    },
                    {
                      value: "EVENT",
                      label: "Event",
                      labelI18n: {
                        "zh-CN": "事件",
                      },
                    },
                    {
                      value: "EDGE",
                      label: "Identity link edge",
                      labelI18n: {
                        "zh-CN": "身份链接边",
                      },
                    },
                  ],
                  defaultValue: "ENTITY",
                  readOnly: true,
                },
                {
                  key: "targetId",
                  type: "text",
                  label: "Target identifier",
                  labelI18n: {
                    "zh-CN": "目标标识",
                  },
                  maxLength: 512,
                  readOnly: true,
                },
                {
                  key: "overlayKind",
                  type: "select",
                  label: "Overlay kind",
                  labelI18n: {
                    "zh-CN": "覆盖层类型",
                  },
                  options: [
                    {
                      value: "COLOR",
                      label: "Color",
                      labelI18n: {
                        "zh-CN": "颜色",
                      },
                    },
                    {
                      value: "ALIAS",
                      label: "Alias",
                      labelI18n: {
                        "zh-CN": "别名",
                      },
                    },
                    {
                      value: "NOTE",
                      label: "Note",
                      labelI18n: {
                        "zh-CN": "笔记",
                      },
                    },
                    {
                      value: "HYPOTHESIS_EDGE",
                      label: "Hypothesis edge",
                      labelI18n: {
                        "zh-CN": "假设边",
                      },
                    },
                    {
                      value: "CORRECTION",
                      label: "Correction",
                      labelI18n: {
                        "zh-CN": "更正",
                      },
                    },
                  ],
                  defaultValue: "NOTE",
                  readOnly: true,
                },
                {
                  key: "visibility",
                  type: "select",
                  label: "Visibility",
                  labelI18n: {
                    "zh-CN": "可见性",
                  },
                  options: [
                    {
                      value: "ALWAYS",
                      label: "Always",
                      labelI18n: {
                        "zh-CN": "始终",
                      },
                    },
                    {
                      value: "FROM_CREATION",
                      label: "From creation",
                      labelI18n: {
                        "zh-CN": "创建后",
                      },
                    },
                  ],
                  defaultValue: "FROM_CREATION",
                  readOnly: true,
                },
                {
                  key: "createdAtReveal",
                  type: "integer",
                  label: "Created at reveal",
                  labelI18n: {
                    "zh-CN": "创建揭示序号",
                  },
                  min: 0,
                  max: 9007199254740991,
                  readOnly: true,
                },
                {
                  key: "payloadSummary",
                  type: "markdown",
                  label: "Payload summary",
                  labelI18n: {
                    "zh-CN": "负载摘要",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
                {
                  key: "summary",
                  type: "markdown",
                  label: "Summary",
                  labelI18n: {
                    "zh-CN": "摘要",
                  },
                  maxLength: 2000,
                  readOnly: true,
                },
              ],
            },
            defaultData: {
              title: "Overlay",
              overlayId: "",
              targetType: "ENTITY",
              targetId: "",
              overlayKind: "NOTE",
              visibility: "FROM_CREATION",
              createdAtReveal: 0,
              payloadSummary: "",
              summary: "",
            },
            renderer: {
              tier: "declarative",
              view: "key-value",
              fields: [
                "overlayId",
                "targetType",
                "targetId",
                "overlayKind",
                "visibility",
                "createdAtReveal",
                "payloadSummary",
                "summary",
              ],
              readOnly: true,
            },
            exportCapabilities: [
              {
                format: "markdown",
                kind: "semantic",
              },
              {
                format: "svg",
                kind: "static-frame",
              },
              {
                format: "png",
                kind: "snapshot",
              },
              {
                format: "json",
                kind: "semantic",
              },
              {
                format: "html",
                kind: "static-frame",
              },
            ],
            agentDescription:
              "Read-only projected Mixu reader overlay. Targets and payload fields are limited to overlays visible at the projection horizon.",
            agentReadableFields: [
              "title",
              "overlayId",
              "targetType",
              "targetId",
              "overlayKind",
              "visibility",
              "createdAtReveal",
              "payloadSummary",
              "summary",
            ],
            agentWritableFields: [],
            migrations: [],
            styleDefaults: {
              fill: "#fdf2f8",
              stroke: "#db2777",
              textColor: "#0f172a",
              opacity: 1,
              strokeWidth: 1.5,
              fontSize: 14,
            },
            layoutHints: {
              defaultWidth: 280,
              defaultHeight: 130,
              minWidth: 180,
              minHeight: 72,
              resizable: true,
            },
            status: "stable",
          },
        ],
      },
    },
  ],
};

/**
 * Deterministic offline fallback revocation list mirroring `kveria-plugins/registry/revoked.json`.
 */
export const FALLBACK_REVOCATION_LIST: RevocationList = {
  schemaVersion: 1,
  revocations: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readStringArray(value: unknown, fieldName: string): string[] {
  if (!Array.isArray(value)) {
    throw new Error(`Expected array for ${fieldName}.`);
  }
  const items: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.trim().length === 0) {
      throw new Error(`Expected non-empty string item in ${fieldName}.`);
    }
    items.push(item.trim());
  }
  return items;
}

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) {
      return true;
    }
  }
  return false;
}

function cloneJsonValue(value: unknown): unknown {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneJsonValue(item));
  }
  if (isRecord(value)) {
    const cloned: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      cloned[key] = cloneJsonValue(item);
    }
    return cloned;
  }
  throw new Error("Plugin contributions must contain only JSON values.");
}

function parsePluginContributions(
  raw: unknown,
): PluginContributions | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (!isRecord(raw)) {
    throw new Error("Plugin contributions must be an object.");
  }
  const parsed: {
    [K in ContributionKey]?: readonly Record<string, unknown>[];
  } = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!CONTRIBUTION_KEYS.includes(key as ContributionKey)) {
      throw new Error(`Unsupported plugin contributions field: ${key}`);
    }
    if (!Array.isArray(value)) {
      throw new Error(`Expected array for plugin contributions.${key}.`);
    }
    parsed[key as ContributionKey] = value.map((item) => {
      if (!isRecord(item)) {
        throw new Error(`Expected object item in plugin contributions.${key}.`);
      }
      return cloneJsonValue(item) as Record<string, unknown>;
    });
  }
  return parsed;
}

/**
 * Validates and normalizes an external URL, permitting strictly `https://` URLs
 * without embedded credentials or unsafe schemes such as `javascript:` or `data:`.
 *
 * @param rawUrl Untrusted URL candidate.
 * @returns Normalized `https://` URL string, or `null` if invalid or unsafe.
 */
export function sanitizeHttpsUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || /\s/.test(trimmed) || hasControlChar(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.username !== "" || parsed.password !== "") {
      return null;
    }
    if (trimmed === parsed.origin) {
      return parsed.origin;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Checks whether a value is a lowercase 64-character hexadecimal SHA-256 digest.
 *
 * @param value Candidate digest value.
 * @returns `true` when `value` matches 64 lowercase hex characters.
 */
export function isValidSha256(value: unknown): value is string {
  return typeof value === "string" && SHA256_HEX_PATTERN.test(value);
}

/**
 * Formats a 64-character SHA-256 digest into a compact human-scannable preview.
 *
 * @param digest Full SHA-256 hex digest or `null`/`undefined`.
 * @returns Truncated `prefix…suffix` string, or `null` when unavailable.
 */
export function formatShortSha256(
  digest: string | null | undefined,
): string | null {
  if (typeof digest !== "string" || digest.length === 0) {
    return null;
  }
  if (digest.length <= 20) {
    return digest;
  }
  return `${digest.slice(0, 12)}…${digest.slice(-8)}`;
}

/**
 * Validates and parses an untrusted `catalog.v1.json` payload.
 *
 * @param raw Parsed JSON value fetched from the registry endpoint.
 * @returns Strictly typed `RegistryCatalog` object.
 * @throws Error When `schemaVersion !== 1` or required plugin fields fail validation.
 */
export function parseRegistryCatalog(raw: unknown): RegistryCatalog {
  if (!isRecord(raw)) {
    throw new Error("Catalog payload must be a JSON object.");
  }
  if (raw.schemaVersion !== 1) {
    throw new Error(
      `Unsupported catalog schemaVersion: ${String(raw.schemaVersion)}`,
    );
  }
  if (
    typeof raw.generatedAt !== "string" ||
    raw.generatedAt.trim().length === 0
  ) {
    throw new Error("Catalog payload missing generatedAt timestamp.");
  }
  if (!Array.isArray(raw.plugins)) {
    throw new Error("Catalog payload missing plugins array.");
  }

  const plugins: RegistryPluginEntry[] = [];
  const seenIds = new Set<string>();

  for (const item of raw.plugins) {
    if (!isRecord(item)) {
      throw new Error("Catalog plugin entry must be an object.");
    }
    const id = typeof item.id === "string" ? item.id.trim() : "";
    if (!PLUGIN_ID_PATTERN.test(id)) {
      throw new Error(`Invalid plugin id: ${String(item.id)}`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Duplicate plugin id: ${id}`);
    }
    seenIds.add(id);

    const name = typeof item.name === "string" ? item.name.trim() : "";
    const version = typeof item.version === "string" ? item.version.trim() : "";
    const license = typeof item.license === "string" ? item.license.trim() : "";
    if (name.length === 0 || version.length === 0 || license.length === 0) {
      throw new Error(
        `Plugin ${id} missing required name, version, or license.`,
      );
    }

    const kind = item.kind as PluginKind;
    if (!ALLOWED_KINDS.has(kind)) {
      throw new Error(
        `Plugin ${id} has unsupported kind: ${String(item.kind)}`,
      );
    }

    const status = item.status as PluginStatus;
    if (!ALLOWED_STATUSES.has(status)) {
      throw new Error(
        `Plugin ${id} has unsupported status: ${String(item.status)}`,
      );
    }

    const trustLevel = item.trustLevel as PluginTrustLevel;
    if (!ALLOWED_TRUST_LEVELS.has(trustLevel)) {
      throw new Error(
        `Plugin ${id} has unsupported trustLevel: ${String(item.trustLevel)}`,
      );
    }

    let runtime: PluginRuntime | undefined;
    if (item.runtime !== undefined) {
      if (
        typeof item.runtime !== "string" ||
        !ALLOWED_RUNTIMES.has(item.runtime as PluginRuntime)
      ) {
        throw new Error(
          `Plugin ${id} has unsupported runtime: ${typeof item.runtime === "string" ? item.runtime : typeof item.runtime}`,
        );
      }
      runtime = item.runtime as PluginRuntime;
    }

    const capabilities = readStringArray(
      item.capabilities,
      `${id}.capabilities`,
    );
    const networkAllow = readStringArray(
      item.networkAllow,
      `${id}.networkAllow`,
    );
    const platforms =
      item.platforms !== undefined
        ? readStringArray(item.platforms, `${id}.platforms`)
        : undefined;

    plugins.push({
      id,
      name,
      version,
      kind,
      runtime,
      platforms,
      status,
      trustLevel,
      license,
      capabilities,
      networkAllow,
      localManifestPath:
        typeof item.localManifestPath === "string"
          ? item.localManifestPath
          : undefined,
      manifestUrl:
        typeof item.manifestUrl === "string" ? item.manifestUrl : undefined,
      bundleUrl:
        typeof item.bundleUrl === "string" ? item.bundleUrl : undefined,
      manifest_sha256:
        typeof item.manifest_sha256 === "string"
          ? item.manifest_sha256
          : undefined,
      bundle_sha256:
        typeof item.bundle_sha256 === "string" ? item.bundle_sha256 : undefined,
      contributions: parsePluginContributions(item.contributions),
    });
  }

  return {
    schemaVersion: 1,
    generatedAt: raw.generatedAt,
    plugins,
  };
}

/**
 * Validates and parses an untrusted `revoked.json` payload.
 *
 * @param raw Parsed JSON value fetched from the revocation endpoint.
 * @returns Strictly typed `RevocationList` object.
 * @throws Error When `schemaVersion !== 1` or revocation records are malformed.
 */
export function parseRevocationList(raw: unknown): RevocationList {
  if (!isRecord(raw)) {
    throw new Error("Revocation list payload must be a JSON object.");
  }
  if (raw.schemaVersion !== 1) {
    throw new Error(
      `Unsupported revocation list schemaVersion: ${String(raw.schemaVersion)}`,
    );
  }
  if (!Array.isArray(raw.revocations)) {
    throw new Error("Revocation list payload missing revocations array.");
  }

  const revocations: RevocationEntry[] = [];
  for (const item of raw.revocations) {
    if (!isRecord(item)) {
      throw new Error("Revocation entry must be an object.");
    }
    const id = typeof item.id === "string" ? item.id.trim() : "";
    const reason = typeof item.reason === "string" ? item.reason.trim() : "";
    if (id.length === 0 || reason.length === 0) {
      throw new Error("Revocation entry must specify id and reason.");
    }
    const version =
      typeof item.version === "string" && item.version.trim().length > 0
        ? item.version.trim()
        : undefined;
    const bundleSha256 =
      typeof item.bundle_sha256 === "string" &&
      item.bundle_sha256.trim().length > 0
        ? item.bundle_sha256.trim()
        : undefined;

    revocations.push({
      id,
      version,
      bundle_sha256: bundleSha256,
      reason,
    });
  }

  return {
    schemaVersion: 1,
    revocations,
  };
}

/**
 * Matches a plugin entry against a list of revocations by ID, optional version,
 * or `bundle_sha256` digest.
 *
 * @param plugin Registry plugin entry under inspection.
 * @param revocations Active revocation rules.
 * @returns Matching `RevocationEntry` or `null` if not revoked.
 */
export function matchRevocation(
  plugin: RegistryPluginEntry,
  revocations: readonly RevocationEntry[],
): RevocationEntry | null {
  for (const rev of revocations) {
    const idMatch = rev.id === plugin.id;
    const versionMatch =
      rev.version === undefined || rev.version === plugin.version;
    const hashMatch =
      rev.bundle_sha256 !== undefined &&
      plugin.bundle_sha256 !== undefined &&
      rev.bundle_sha256 === plugin.bundle_sha256;
    if ((idMatch && versionMatch) || hashMatch) {
      return rev;
    }
  }
  return null;
}

/**
 * Validates a registry `networkAllow` host rule (hostname with optional port),
 * rejecting URL schemes, wildcards, whitespace, and private/loopback hosts.
 *
 * @param rawRule Untrusted network allowlist rule from a catalog entry.
 * @returns Normalized host rule, or `null` when invalid or unsafe.
 */
function sanitizeNetworkAllowRule(rawRule: unknown): string | null {
  if (typeof rawRule !== "string") {
    return null;
  }
  const trimmed = rawRule.trim();
  if (
    trimmed.length === 0 ||
    trimmed.includes("://") ||
    trimmed.includes("*") ||
    /\s/.test(trimmed) ||
    hasControlChar(trimmed)
  ) {
    return null;
  }

  const colonIndex = trimmed.lastIndexOf(":");
  let hostPart = trimmed;
  let portPart: string | null = null;
  if (colonIndex !== -1) {
    hostPart = trimmed.slice(0, colonIndex);
    portPart = trimmed.slice(colonIndex + 1);
    if (!/^\d{1,5}$/.test(portPart)) {
      return null;
    }
    const port = Number.parseInt(portPart, 10);
    if (port < 1 || port > 65_535) {
      return null;
    }
  }

  const lowerHost = hostPart.toLowerCase();
  if (
    lowerHost.length === 0 ||
    lowerHost.length > 253 ||
    lowerHost === "localhost" ||
    lowerHost === "0.0.0.0" ||
    lowerHost === "::1" ||
    /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
      lowerHost,
    )
  ) {
    return null;
  }
  if (
    !/^([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
      lowerHost,
    )
  ) {
    return null;
  }

  return portPart === null ? lowerHost : `${lowerHost}:${portPart}`;
}

/**
 * Resolves raw catalog and revocation structures into sanitized UI-ready plugin
 * entries with `https://`-only links and verified SHA-256 flags.
 *
 * Time Complexity: O(P * R), where P is plugin count and R is revocation count.
 * Space Complexity: O(P).
 *
 * @param catalog Validated plugin catalog.
 * @param revocationList Validated revocation list.
 * @param options Optional resolution options such as the catalog source mode.
 * @returns Sanitized array of `ResolvedPluginEntry` records.
 */
export function resolveCatalogPlugins(
  catalog: RegistryCatalog,
  revocationList: RevocationList,
  options: ResolveCatalogPluginsOptions = {},
): readonly ResolvedPluginEntry[] {
  const catalogSource = options.source ?? "live";
  return catalog.plugins.map((entry) => {
    const safeManifestUrl = sanitizeHttpsUrl(entry.manifestUrl);
    const candidateBundleUrl = sanitizeHttpsUrl(entry.bundleUrl);
    const safeBundleUrl =
      candidateBundleUrl !== null &&
      candidateBundleUrl.toLowerCase().endsWith(".kvpkg")
        ? candidateBundleUrl
        : null;
    const safeNetworkAllow = entry.networkAllow
      .map((hostRule) => sanitizeNetworkAllowRule(hostRule))
      .filter((hostRule): hostRule is string => hostRule !== null);

    const manifestSha = isValidSha256(entry.manifest_sha256)
      ? entry.manifest_sha256
      : null;
    const bundleSha = isValidSha256(entry.bundle_sha256)
      ? entry.bundle_sha256
      : null;
    const sha256Valid =
      entry.status === "planned"
        ? false
        : manifestSha !== null && bundleSha !== null;

    const revocation = matchRevocation(entry, revocationList.revocations);

    return {
      id: entry.id,
      name: entry.name,
      version: entry.version,
      kind: entry.kind,
      runtime: entry.runtime ?? "js-utility",
      platforms: entry.platforms ?? [],
      status: entry.status,
      trustLevel: entry.trustLevel,
      license: entry.license,
      capabilities: entry.capabilities,
      safeNetworkAllow,
      safeManifestUrl,
      safeBundleUrl,
      manifest_sha256: manifestSha,
      bundle_sha256: bundleSha,
      contributions: entry.contributions,
      sha256Valid,
      revoked: revocation !== null,
      revocationReason: revocation?.reason ?? null,
      catalogSource,
    };
  });
}

/**
 * Checks whether a resolved plugin entry is verified for download and
 * hash-pinned installation. Entries are eligible only when they come from a
 * live catalog with revocation checks, are active, are not revoked, have valid
 * manifest and bundle SHA-256 digests, and expose a safe `.kvpkg` bundle URL.
 *
 * @param plugin Resolved plugin entry.
 * @returns `true` only when the entry is live-verified and installable.
 */
export function isPluginInstallVerified(plugin: ResolvedPluginEntry): boolean {
  return (
    plugin.catalogSource === "live" &&
    plugin.status === "active" &&
    !plugin.revoked &&
    plugin.sha256Valid &&
    isValidSha256(plugin.manifest_sha256) &&
    isValidSha256(plugin.bundle_sha256) &&
    plugin.safeBundleUrl !== null
  );
}

/**
 * Builds the deterministic offline fallback catalog state used during SSR and
 * whenever live registry synchronization is unavailable.
 *
 * @param errorMessage Optional diagnostic error message from a failed live fetch.
 * @returns Offline fallback `PluginCatalogState`.
 */
export function createFallbackCatalogState(
  errorMessage: string | null = null,
): PluginCatalogState {
  return {
    source: "fallback",
    generatedAt: FALLBACK_PLUGIN_CATALOG.generatedAt,
    plugins: resolveCatalogPlugins(
      FALLBACK_PLUGIN_CATALOG,
      FALLBACK_REVOCATION_LIST,
      { source: "fallback" },
    ),
    revocationsCount: FALLBACK_REVOCATION_LIST.revocations.length,
    errorMessage,
  };
}

/**
 * Fetches `catalog.v1.json` and `revoked.json` concurrently from `plugins.kveria.com`,
 * validates `schemaVersion === 1` and URLs, and falls back deterministically offline on error.
 *
 * @param options Optional fetch implementation, override URLs, and abort signal.
 * @returns Resolved live or deterministic fallback `PluginCatalogState`.
 */
export async function fetchPluginCatalog(
  options: FetchPluginCatalogOptions = {},
): Promise<PluginCatalogState> {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    return createFallbackCatalogState("Fetch API unavailable.");
  }

  const catalogUrl = sanitizeHttpsUrl(options.catalogUrl ?? PLUGIN_CATALOG_URL);
  const revocationsUrl = sanitizeHttpsUrl(
    options.revocationsUrl ?? PLUGIN_REVOCATIONS_URL,
  );
  if (catalogUrl === null || revocationsUrl === null) {
    return createFallbackCatalogState("Unsafe catalog or revocation URL.");
  }

  try {
    const [catalogRes, revokedRes] = await Promise.all([
      fetchImpl(catalogUrl, {
        headers: { Accept: "application/json" },
        signal: options.signal,
      }),
      fetchImpl(revocationsUrl, {
        headers: { Accept: "application/json" },
        signal: options.signal,
      }),
    ]);

    if (!catalogRes.ok) {
      return createFallbackCatalogState(
        `Catalog HTTP ${catalogRes.status} (${catalogRes.statusText || "error"})`,
      );
    }
    if (!revokedRes.ok) {
      return createFallbackCatalogState(
        `Revocation list HTTP ${revokedRes.status} (${revokedRes.statusText || "error"})`,
      );
    }

    const catalogJson: unknown = await catalogRes.json();
    const revokedJson: unknown = await revokedRes.json();

    const catalog = parseRegistryCatalog(catalogJson);
    const revocations = parseRevocationList(revokedJson);

    return {
      source: "live",
      generatedAt: catalog.generatedAt,
      plugins: resolveCatalogPlugins(catalog, revocations),
      revocationsCount: revocations.revocations.length,
      errorMessage: null,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registry fetch failed.";
    return createFallbackCatalogState(message);
  }
}

/**
 * Filters resolved plugins by free-text search query (matching ID, name, kind,
 * runtime, license, or capability), runtime filter, and status/revocation filter.
 *
 * Time Complexity: O(P * C), where P is plugin count and C is average capability count.
 * Space Complexity: O(P).
 *
 * @param plugins Resolved catalog entries.
 * @param query Free-text search query.
 * @param runtimeFilter Selected runtime filter.
 * @param statusFilter Selected status or revocation filter.
 * @returns Matching `ResolvedPluginEntry` array.
 */
export function filterPlugins(
  plugins: readonly ResolvedPluginEntry[],
  query: string,
  runtimeFilter: RuntimeFilterValue,
  statusFilter: StatusFilterValue,
): readonly ResolvedPluginEntry[] {
  const normalizedQuery = query.trim().toLowerCase();

  return plugins.filter((plugin) => {
    if (runtimeFilter !== "all" && plugin.runtime !== runtimeFilter) {
      return false;
    }
    if (statusFilter === "revoked") {
      if (!plugin.revoked) {
        return false;
      }
    } else if (statusFilter !== "all" && plugin.status !== statusFilter) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const haystacks = [
      plugin.id,
      plugin.name,
      plugin.kind,
      plugin.runtime,
      plugin.license,
      plugin.status,
      ...plugin.capabilities,
    ];
    return haystacks.some((field) =>
      field.toLowerCase().includes(normalizedQuery),
    );
  });
}

/**
 * Builds a hash-pinned `@kveria/cli` install command for verified active `.kvpkg` plugins.
 * Never emits an unpinned install command: unverified, planned, deprecated,
 * revoked, or offline-fallback entries return `null`.
 *
 * @param plugin Resolved plugin entry.
 * @returns CLI command string, or `null` when the plugin is not live-verified and installable.
 */
export function buildPluginInstallCommand(
  plugin: ResolvedPluginEntry,
): string | null {
  if (!isPluginInstallVerified(plugin)) {
    return null;
  }
  return `kveria plugin install ${plugin.safeBundleUrl} --expected-sha256 ${plugin.bundle_sha256}`;
}
