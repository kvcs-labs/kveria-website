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

  test("mirrors all three fallback plugins cleanly", () => {
    const fallback = createFallbackCatalogState();
    expect(fallback.source).toBe("fallback");
    expect(fallback.plugins.map((p) => p.id)).toEqual([
      "official.custom-openai-compatible-provider",
      "official.markdown-vault-ingestor",
      "official.mixu-narrative",
    ]);
    const provider = fallback.plugins[0];
    expect(provider?.sha256Valid).toBe(true);
    expect(provider?.revoked).toBe(false);
    expect(provider?.safeBundleUrl).toBe(
      "https://plugins.kveria.com/bundles/official.custom-openai-compatible-provider/0.0.1/official.custom-openai-compatible-provider-0.0.1.kvpkg",
    );
    const mixu = fallback.plugins[2];
    expect(mixu?.status).toBe("planned");
    expect(mixu?.sha256Valid).toBe(false);
    expect(mixu?.safeBundleUrl).toBeNull();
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
            "f38a7f3a0d752fcd85dcbae143b5e8e5023241c9f2221a26c785ae519e8249cc",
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
    const mixu = resolved[2];

    expect(provider?.revoked).toBe(true);
    expect(provider?.revocationReason).toBe("Compromised bundle digest");
    expect(buildPluginInstallCommand(provider!)).toBeNull();

    expect(ingestor?.revoked).toBe(true);
    expect(ingestor?.revocationReason).toBe("Test version revocation");
    expect(buildPluginInstallCommand(ingestor!)).toBeNull();

    expect(mixu?.revoked).toBe(false);
    expect(
      matchRevocation(
        FALLBACK_PLUGIN_CATALOG.plugins[2]!,
        revocations.revocations,
      ),
    ).toBeNull();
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
          networkAllow: ["javascript:alert(1)", "https://api.example.com"],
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
    expect(entry?.safeNetworkAllow).toEqual(["https://api.example.com"]);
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
    expect(fallbackState.plugins).toHaveLength(3);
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
    ).toEqual(["official.mixu-narrative"]);
    expect(filterPlugins(state.plugins, "nonexistent", "all", "all")).toEqual(
      [],
    );

    const provider = state.plugins[0]!;
    expect(buildPluginInstallCommand(provider)).toBe(
      `kveria plugin install ${provider.safeBundleUrl} --expected-sha256 ${provider.bundle_sha256}`,
    );
    expect(isValidSha256(provider.bundle_sha256)).toBe(true);
    expect(formatShortSha256(provider.bundle_sha256)).toBe(
      "f38a7f3a0d75…9e8249cc",
    );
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
