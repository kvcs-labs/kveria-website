import { describe, expect, test } from "bun:test";
import {
  type CatalogFetchFn,
  buildPluginInstallCommand,
  createFallbackCatalogState,
  FALLBACK_PLUGIN_CATALOG,
  FALLBACK_REVOCATION_LIST,
  fetchPluginCatalog,
  filterPlugins,
  formatShortSha256,
  isPluginInstallVerified,
  isValidSha256,
  matchRevocation,
  parseRegistryCatalog,
  parseRevocationList,
  resolveCatalogPlugins,
  sanitizeHttpsUrl,
  type RegistryCatalog,
  type RevocationList,
} from "../src/catalog.ts";
import {
  DOCS_BASE_URL,
  DOCS_SECTIONS,
  getQuickstartDocsUrl,
} from "../src/docs.ts";

describe("Plugin Catalog & Revocation Validation", () => {
  test("sanitizes URLs to https:// only and blocks javascript: or credentialed URLs", () => {
    expect(sanitizeHttpsUrl("https://plugins.kveria.com/catalog.v1.json")).toBe(
      "https://plugins.kveria.com/catalog.v1.json",
    );
    expect(sanitizeHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(
      sanitizeHttpsUrl("data:text/html,<script>alert(1)</script>"),
    ).toBeNull();
    expect(
      sanitizeHttpsUrl("http://plugins.kveria.com/catalog.v1.json"),
    ).toBeNull();
    expect(
      sanitizeHttpsUrl("https://user:pass@plugins.kveria.com/a"),
    ).toBeNull();
    expect(sanitizeHttpsUrl("not a url")).toBeNull();
  });

  test("validates schemaVersion === 1 for catalog and revocation payloads", () => {
    expect(() =>
      parseRegistryCatalog({
        schemaVersion: 2,
        generatedAt: "2026-12-09T00:00:00.000Z",
        plugins: [],
      }),
    ).toThrow("Unsupported catalog schemaVersion");

    expect(() =>
      parseRevocationList({
        schemaVersion: 99,
        revocations: [],
      }),
    ).toThrow("Unsupported revocation list schemaVersion");
  });

  test("mirrors all five fallback plugins cleanly with exact registry pins", () => {
    const fallback = createFallbackCatalogState();
    expect(fallback.source).toBe("fallback");
    expect(fallback.generatedAt).toBe("2026-12-16T00:00:00.000Z");
    expect(fallback.plugins.map((p) => p.id)).toEqual([
      "official.custom-openai-compatible-provider",
      "official.markdown-vault-ingestor",
      "official.csv-table-viewer",
      "official.subtitle-transcript-ingestor",
      "official.mixu-narrative",
    ]);

    const provider = fallback.plugins[0];
    expect(provider?.capabilities).toEqual([
      "llm:complete",
      "llm:embed",
      "network:outbound",
    ]);
    expect(provider?.safeNetworkAllow).toEqual(["api.openai.com"]);
    expect(provider?.manifest_sha256).toBe(
      "5dc1dbab38c923008abdd0c70cc00db2c281e85f18b5d875e812ba3dc91fe79d",
    );
    expect(provider?.bundle_sha256).toBe(
      "81403559371d9337e30952aecf8c626e8d51e98e53f8af058a62257f0e47843d",
    );
    expect(provider?.sha256Valid).toBe(true);
    expect(provider?.contributions?.llmProviders?.[0]?.id).toBe(
      "openai-compatible",
    );
    expect(provider?.revoked).toBe(false);
    expect(provider?.catalogSource).toBe("fallback");
    expect(provider && isPluginInstallVerified(provider)).toBe(false);
    expect(provider && buildPluginInstallCommand(provider)).toBeNull();
    expect(provider?.safeBundleUrl).toBe(
      "https://plugins.kveria.com/bundles/official.custom-openai-compatible-provider/0.0.1/official.custom-openai-compatible-provider-0.0.1.kvpkg",
    );

    const markdown = fallback.plugins[1];
    expect(markdown?.manifest_sha256).toBe(
      "2e4640badc4279b5dc201495d2c921489624ca20306ab8d731f21135905c33e8",
    );
    expect(markdown?.bundle_sha256).toBe(
      "dac7521f928dbc7e6da03c7f553fce496619bbe02c58c07ae67c2ca869804ee1",
    );
    expect(markdown?.sha256Valid).toBe(true);
    expect(markdown?.contributions?.ingestors?.[0]?.id).toBe(
      "markdown-sections",
    );

    const csvViewer = fallback.plugins[2];
    expect(csvViewer?.kind).toBe("workbench-panel");
    expect(csvViewer?.capabilities).toEqual(["ui:panel", "vault:read"]);
    expect(csvViewer?.manifest_sha256).toBe(
      "28521f058d0fa365a92f484f8b6335e0d0ff63fea6a6be348982601e88b05dd3",
    );
    expect(csvViewer?.bundle_sha256).toBe(
      "dc41d204bc281f658796555836466d4f673890026074974c8d3e77db14b8216a",
    );
    expect(csvViewer?.sha256Valid).toBe(true);
    expect(csvViewer?.contributions?.fileViewers?.[0]?.id).toBe("csv-table");
    expect(csvViewer?.safeBundleUrl).toBe(
      "https://plugins.kveria.com/bundles/official.csv-table-viewer/0.0.1/official.csv-table-viewer-0.0.1.kvpkg",
    );

    const subtitle = fallback.plugins[3];
    expect(subtitle?.kind).toBe("ingestor");
    expect(subtitle?.capabilities).toEqual(["vault:read"]);
    expect(subtitle?.manifest_sha256).toBe(
      "fca519f95b955e515535b80bd0da967ba6699aa99d06e80d12554c1c1925d063",
    );
    expect(subtitle?.bundle_sha256).toBe(
      "b1fecf9b5702994dec012a868c309843d7543d9524cfdd2615bf22a0cd0478c7",
    );
    expect(subtitle?.sha256Valid).toBe(true);
    expect(subtitle?.contributions?.ingestors?.[0]?.id).toBe(
      "subtitle-transcript",
    );

    const mixu = fallback.plugins[4];
    expect(mixu?.status).toBe("active");
    expect(mixu?.kind).toBe("retriever");
    expect(mixu?.runtime).toBe("js-utility");
    expect(mixu?.trustLevel).toBe("official");
    expect(mixu?.license).toBe("Apache-2.0");
    expect(mixu?.capabilities).toEqual(["vault:read", "ui:panel"]);
    expect(mixu?.safeNetworkAllow).toEqual([]);
    expect(mixu?.manifest_sha256).toBe(
      "68d88ce69489939a33185cb17528408f24d04f858a722f545ae0da995e925d0a",
    );
    expect(mixu?.bundle_sha256).toBe(
      "387d4d2885ddd37bc7d419afc9032029b49753a2b00d7d117ca4e1da784d1510",
    );
    expect(mixu?.sha256Valid).toBe(true);
    expect(mixu?.contributions?.fileViewers?.[0]?.id).toBe("narrative-graph");
    expect(mixu?.contributions?.fileViewers?.[0]?.panelKind).toBe(
      "canvas-projection",
    );
    expect(mixu?.contributions?.fileViewers?.[0]?.projection).toEqual({
      method: "canvas.project",
      timeoutMs: 10000,
      maxPayloadBytes: 4194304,
    });
    expect(mixu?.contributions?.canvasNodes?.map((node) => node.type)).toEqual([
      "mixu.scope",
      "mixu.entity",
      "mixu.assertion",
      "mixu.event",
      "mixu.overlay",
    ]);
    expect(mixu?.contributions?.tools?.[0]?.name).toBe("mixu_narrative_query");
    expect(mixu?.safeBundleUrl).toBe(
      "https://plugins.kveria.com/bundles/official.mixu-narrative/0.1.0/official.mixu-narrative-0.1.0.kvpkg",
    );
    expect(mixu?.safeManifestUrl).toBe(
      "https://plugins.kveria.com/manifests/official.mixu-narrative/0.1.0/manifest.json",
    );
  });

  test("validates fallback/registry parity and host-rule network allowlist format", () => {
    expect(FALLBACK_PLUGIN_CATALOG.generatedAt).toBe(
      "2026-12-16T00:00:00.000Z",
    );
    const parsed = parseRegistryCatalog(FALLBACK_PLUGIN_CATALOG);
    expect(JSON.parse(JSON.stringify(parsed))).toEqual(FALLBACK_PLUGIN_CATALOG);

    const expectedPins: Readonly<
      Record<string, { manifest: string; bundle: string }>
    > = {
      "official.custom-openai-compatible-provider": {
        manifest:
          "5dc1dbab38c923008abdd0c70cc00db2c281e85f18b5d875e812ba3dc91fe79d",
        bundle:
          "81403559371d9337e30952aecf8c626e8d51e98e53f8af058a62257f0e47843d",
      },
      "official.markdown-vault-ingestor": {
        manifest:
          "2e4640badc4279b5dc201495d2c921489624ca20306ab8d731f21135905c33e8",
        bundle:
          "dac7521f928dbc7e6da03c7f553fce496619bbe02c58c07ae67c2ca869804ee1",
      },
      "official.csv-table-viewer": {
        manifest:
          "28521f058d0fa365a92f484f8b6335e0d0ff63fea6a6be348982601e88b05dd3",
        bundle:
          "dc41d204bc281f658796555836466d4f673890026074974c8d3e77db14b8216a",
      },
      "official.subtitle-transcript-ingestor": {
        manifest:
          "fca519f95b955e515535b80bd0da967ba6699aa99d06e80d12554c1c1925d063",
        bundle:
          "b1fecf9b5702994dec012a868c309843d7543d9524cfdd2615bf22a0cd0478c7",
      },
      "official.mixu-narrative": {
        manifest:
          "68d88ce69489939a33185cb17528408f24d04f858a722f545ae0da995e925d0a",
        bundle:
          "387d4d2885ddd37bc7d419afc9032029b49753a2b00d7d117ca4e1da784d1510",
      },
    };

    const activeEntries = FALLBACK_PLUGIN_CATALOG.plugins.filter(
      (entry) => entry.status === "active",
    );
    expect(activeEntries).toHaveLength(5);
    for (const entry of activeEntries) {
      const pin = expectedPins[entry.id];
      expect(pin).toBeDefined();
      expect(entry.manifest_sha256).toBe(pin?.manifest);
      expect(entry.bundle_sha256).toBe(pin?.bundle);
      expect(isValidSha256(entry.manifest_sha256)).toBe(true);
      expect(isValidSha256(entry.bundle_sha256)).toBe(true);
      expect(entry.localManifestPath?.endsWith("/manifest.json")).toBe(true);
      expect(entry.manifestUrl?.startsWith("https://plugins.kveria.com/")).toBe(
        true,
      );
      expect(entry.bundleUrl?.endsWith(".kvpkg")).toBe(true);
      for (const rule of entry.networkAllow) {
        expect(rule.includes("://")).toBe(false);
        expect(rule.includes("*")).toBe(false);
      }
    }

    const plannedEntries = FALLBACK_PLUGIN_CATALOG.plugins.filter(
      (entry) => entry.status === "planned",
    );
    expect(plannedEntries).toEqual([]);
  });

  test("flags revoked plugins by id, version, or bundle_sha256 and disables download", () => {
    const revocations: RevocationList = {
      schemaVersion: 1,
      revocations: [
        {
          id: "official.markdown-vault-ingestor",
          version: "0.0.1",
          reason: "Test version revocation",
        },
        {
          id: "other.plugin",
          bundle_sha256:
            "81403559371d9337e30952aecf8c626e8d51e98e53f8af058a62257f0e47843d",
          reason: "Compromised bundle digest",
        },
      ],
    };

    const resolved = resolveCatalogPlugins(
      FALLBACK_PLUGIN_CATALOG,
      revocations,
    );
    const provider = resolved[0];
    const ingestor = resolved[1];
    const mixu = resolved[4];

    expect(provider?.revoked).toBe(true);
    expect(provider?.revocationReason).toBe("Compromised bundle digest");
    expect(provider && isPluginInstallVerified(provider)).toBe(false);
    expect(buildPluginInstallCommand(provider!)).toBeNull();

    expect(ingestor?.revoked).toBe(true);
    expect(ingestor?.revocationReason).toBe("Test version revocation");
    expect(ingestor && isPluginInstallVerified(ingestor)).toBe(false);
    expect(buildPluginInstallCommand(ingestor!)).toBeNull();

    expect(mixu?.revoked).toBe(false);
    expect(mixu && isPluginInstallVerified(mixu)).toBe(true);
    expect(
      matchRevocation(
        FALLBACK_PLUGIN_CATALOG.plugins[4]!,
        revocations.revocations,
      ),
    ).toBeNull();
  });

  test("rejects install commands and verification for missing or invalid hashes", () => {
    const catalog: RegistryCatalog = {
      schemaVersion: 1,
      generatedAt: "2026-12-10T00:00:00.000Z",
      plugins: [
        {
          id: "community.missing-manifest-hash",
          name: "Missing Manifest Hash",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.missing-manifest-hash/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.missing-manifest-hash/0.0.1/community.missing-manifest-hash-0.0.1.kvpkg",
          bundle_sha256: "b".repeat(64),
        },
        {
          id: "community.missing-bundle-hash",
          name: "Missing Bundle Hash",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.missing-bundle-hash/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.missing-bundle-hash/0.0.1/community.missing-bundle-hash-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
        },
        {
          id: "community.invalid-manifest-hash",
          name: "Invalid Manifest Hash",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.invalid-manifest-hash/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.invalid-manifest-hash/0.0.1/community.invalid-manifest-hash-0.0.1.kvpkg",
          manifest_sha256: "NOT-A-SHA256",
          bundle_sha256: "b".repeat(64),
        },
        {
          id: "community.invalid-bundle-hash",
          name: "Invalid Bundle Hash",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.invalid-bundle-hash/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.invalid-bundle-hash/0.0.1/community.invalid-bundle-hash-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "B".repeat(64),
        },
        {
          id: "community.verified-plugin",
          name: "Verified Plugin",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.verified-plugin/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.verified-plugin/0.0.1/community.verified-plugin-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "b".repeat(64),
        },
      ],
    };

    const resolved = resolveCatalogPlugins(catalog, FALLBACK_REVOCATION_LIST, {
      source: "live",
    });
    for (const entry of resolved.slice(0, 4)) {
      expect(entry.safeBundleUrl).not.toBeNull();
      expect(entry.sha256Valid).toBe(false);
      expect(isPluginInstallVerified(entry)).toBe(false);
      expect(buildPluginInstallCommand(entry)).toBeNull();
    }

    const verified = resolved[4]!;
    expect(verified.sha256Valid).toBe(true);
    expect(isPluginInstallVerified(verified)).toBe(true);
    expect(buildPluginInstallCommand(verified)).toBe(
      `kveria plugin install ${verified.safeBundleUrl} --expected-sha256 ${verified.bundle_sha256}`,
    );
  });

  test("blocks planned entries even when they expose bundle URLs and valid hashes", () => {
    const plannedCatalog: RegistryCatalog = {
      schemaVersion: 1,
      generatedAt: "2026-12-10T00:00:00.000Z",
      plugins: [
        {
          id: "community.planned-plugin",
          name: "Planned Plugin",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "planned",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.planned-plugin/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.planned-plugin/0.0.1/community.planned-plugin-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "b".repeat(64),
        },
      ],
    };

    const [planned] = resolveCatalogPlugins(
      plannedCatalog,
      FALLBACK_REVOCATION_LIST,
      { source: "live" },
    );
    expect(planned?.safeBundleUrl).toBe(
      "https://plugins.kveria.com/bundles/community.planned-plugin/0.0.1/community.planned-plugin-0.0.1.kvpkg",
    );
    expect(planned?.sha256Valid).toBe(false);
    expect(planned && isPluginInstallVerified(planned)).toBe(false);
    expect(planned && buildPluginInstallCommand(planned)).toBeNull();
  });

  test("treats offline fallback entries as unverified when revocations are unavailable", async () => {
    const fallback = createFallbackCatalogState("Revocation list HTTP 503");
    expect(fallback.source).toBe("fallback");
    for (const plugin of fallback.plugins) {
      expect(plugin.catalogSource).toBe("fallback");
      expect(isPluginInstallVerified(plugin)).toBe(false);
      expect(buildPluginInstallCommand(plugin)).toBeNull();
    }

    const offlineFetch: CatalogFetchFn = () =>
      Promise.resolve(new Response("Service Unavailable", { status: 503 }));
    const fetched = await fetchPluginCatalog({ fetchImpl: offlineFetch });
    expect(fetched.source).toBe("fallback");
    expect(fetched.errorMessage).toContain("503");
    for (const plugin of fetched.plugins) {
      expect(plugin.catalogSource).toBe("fallback");
      expect(buildPluginInstallCommand(plugin)).toBeNull();
    }
  });

  test("strips unsafe bundleUrl or networkAllow hosts during resolution", () => {
    const maliciousCatalog: RegistryCatalog = {
      schemaVersion: 1,
      generatedAt: "2026-12-09T00:00:00.000Z",
      plugins: [
        {
          id: "community.xss-probe",
          name: "XSS Probe",
          version: "0.0.1",
          kind: "provider",
          runtime: "js-utility",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["network:outbound"],
          networkAllow: [
            "javascript:alert(1)",
            "https://api.example.com",
            "*.example.com",
            "127.0.0.1",
            "api.example.com",
            "api.example.com:8443",
          ],
          manifestUrl: "javascript:alert(2)",
          bundleUrl: "javascript:alert(3)",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "b".repeat(64),
        },
      ],
    };

    const [entry] = resolveCatalogPlugins(
      maliciousCatalog,
      FALLBACK_REVOCATION_LIST,
    );
    expect(entry?.safeManifestUrl).toBeNull();
    expect(entry?.safeBundleUrl).toBeNull();
    expect(entry?.safeNetworkAllow).toEqual([
      "api.example.com",
      "api.example.com:8443",
    ]);
    expect(buildPluginInstallCommand(entry!)).toBeNull();
  });

  test("fetches live catalog and revocations when valid, and falls back deterministically on failure", async () => {
    const readUrl = (input: string | URL | Request): string => {
      if (typeof input === "string") {
        return input;
      }
      if (input instanceof URL) {
        return input.toString();
      }
      return input.url;
    };

    const liveFetch: CatalogFetchFn = (input) => {
      const url = readUrl(input);
      if (url.endsWith("catalog.v1.json")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              schemaVersion: 1,
              generatedAt: "2026-12-10T00:00:00.000Z",
              plugins: [
                {
                  ...FALLBACK_PLUGIN_CATALOG.plugins[0],
                  version: "0.0.2",
                },
              ],
            }),
            { status: 200 },
          ),
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify(FALLBACK_REVOCATION_LIST), {
          status: 200,
        }),
      );
    };

    const liveState = await fetchPluginCatalog({ fetchImpl: liveFetch });
    expect(liveState.source).toBe("live");
    expect(liveState.plugins).toHaveLength(1);
    expect(liveState.plugins[0]?.version).toBe("0.0.2");

    const failingFetch: CatalogFetchFn = () =>
      Promise.resolve(new Response("Service Unavailable", { status: 503 }));
    const fallbackState = await fetchPluginCatalog({ fetchImpl: failingFetch });
    expect(fallbackState.source).toBe("fallback");
    expect(fallbackState.plugins).toHaveLength(5);
    expect(fallbackState.errorMessage).toContain("503");

    const badSchemaFetch: CatalogFetchFn = (input) => {
      const url = readUrl(input);
      if (url.endsWith("catalog.v1.json")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ schemaVersion: 9, generatedAt: "x", plugins: [] }),
            { status: 200 },
          ),
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify(FALLBACK_REVOCATION_LIST), {
          status: 200,
        }),
      );
    };
    const schemaFallback = await fetchPluginCatalog({
      fetchImpl: badSchemaFetch,
    });
    expect(schemaFallback.source).toBe("fallback");
    expect(schemaFallback.errorMessage).toContain("schemaVersion");
  });

  test("filters plugins by query, runtime, status, and builds CLI install commands", () => {
    const state = createFallbackCatalogState();
    expect(
      filterPlugins(state.plugins, "llm:embed", "all", "all").map((p) => p.id),
    ).toEqual(["official.custom-openai-compatible-provider"]);
    expect(
      filterPlugins(state.plugins, "", "js-utility", "planned").map(
        (p) => p.id,
      ),
    ).toEqual([]);
    expect(
      filterPlugins(state.plugins, "retriever", "all", "active").map(
        (p) => p.id,
      ),
    ).toEqual(["official.mixu-narrative"]);
    expect(
      filterPlugins(state.plugins, "workbench-panel", "all", "active").map(
        (p) => p.id,
      ),
    ).toEqual(["official.csv-table-viewer"]);
    expect(filterPlugins(state.plugins, "nonexistent", "all", "all")).toEqual(
      [],
    );

    const livePlugins = resolveCatalogPlugins(
      FALLBACK_PLUGIN_CATALOG,
      FALLBACK_REVOCATION_LIST,
      { source: "live" },
    );
    const provider = livePlugins[0]!;
    expect(isPluginInstallVerified(provider)).toBe(true);
    expect(buildPluginInstallCommand(provider)).toBe(
      `kveria plugin install ${provider.safeBundleUrl} --expected-sha256 ${provider.bundle_sha256}`,
    );
    expect(isValidSha256(provider.bundle_sha256)).toBe(true);
    expect(formatShortSha256(provider.bundle_sha256)).toBe(
      "81403559371d…0e47843d",
    );

    const mixu = livePlugins[4]!;
    expect(isPluginInstallVerified(mixu)).toBe(true);
    expect(buildPluginInstallCommand(mixu)).toBe(
      `kveria plugin install ${mixu.safeBundleUrl} --expected-sha256 ${mixu.bundle_sha256}`,
    );
    expect(mixu?.safeNetworkAllow).toEqual([]);
    expect(mixu?.revoked).toBe(false);
  });
});

describe("Documentation Portal Metadata", () => {
  test("covers 00-overview through 06-decisions with https://docs.kveria.com links", () => {
    expect(DOCS_SECTIONS.map((s) => s.id)).toEqual([
      "00-overview",
      "01-architecture",
      "02-specifications",
      "03-api-reference",
      "04-plugin-sdk",
      "05-manuals",
      "06-decisions",
    ]);
    for (const section of DOCS_SECTIONS) {
      expect(section.url.startsWith(`${DOCS_BASE_URL}/`)).toBe(true);
      expect(sanitizeHttpsUrl(section.url)).toBe(section.url);
    }
    expect(getQuickstartDocsUrl("en")).toBe(
      "https://docs.kveria.com/05-manuals/en/quickstart/",
    );
    expect(getQuickstartDocsUrl("zh-CN")).toBe(
      "https://docs.kveria.com/05-manuals/zh-CN/quickstart/",
    );
  });
});
