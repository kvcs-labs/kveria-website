import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { WebsiteApp } from "../src/App.tsx";
import {
  createFallbackCatalogState,
  FALLBACK_PLUGIN_CATALOG,
  resolveCatalogPlugins,
  type PluginCatalogState,
  type RegistryCatalog,
} from "../src/catalog.ts";
import { DOCS_SECTIONS } from "../src/docs.ts";
import { SITE_COPY } from "../src/i18n.ts";

describe("Kveria Website Bilingual UI, CSP & Accessibility", () => {
  test("maintains strict i18n key parity between en and zh-CN", () => {
    expect(Object.keys(SITE_COPY["zh-CN"]).sort()).toEqual(
      Object.keys(SITE_COPY.en).sort(),
    );
    expect(Object.keys(SITE_COPY["zh-CN"].docsSections).sort()).toEqual(
      Object.keys(SITE_COPY.en.docsSections).sort(),
    );
  });

  test("renders English and Simplified Chinese portals with ARIA tabs, docs cards, and plugin marketplace", () => {
    const enHtml = renderToStaticMarkup(
      <WebsiteApp initialLocale="en" initialTab="qcce" />,
    );
    expect(enHtml).toContain(
      "Approachable, Evidence-First Knowledge Workbench",
    );
    expect(enHtml).toContain('role="tablist"');
    expect(enHtml).toContain("QCCE 5-Stage Retrieval");
    expect(enHtml).toContain("kveria.com");
    expect(enHtml).toContain(".kvpkg");
    expect(enHtml).toContain('type="search"');
    expect(enHtml).toContain('role="status"');
    expect(enHtml).toContain("official.custom-openai-compatible-provider");
    expect(enHtml).toContain("official.markdown-vault-ingestor");
    expect(enHtml).toContain("official.csv-table-viewer");
    expect(enHtml).toContain("official.subtitle-transcript-ingestor");
    expect(enHtml).toContain("official.mixu-narrative");
    expect(enHtml).toContain("CSV Table Viewer");
    expect(enHtml).toContain("Subtitle Transcript Ingestor");
    expect(enHtml).toContain("Mixu Narrative Domain Profile");
    expect(enHtml).toContain("Offline fallback snapshot");
    expect(enHtml).toContain("Offline · Unverified");
    expect(enHtml).toContain("Verified download unavailable");
    expect(enHtml).not.toContain("Verified SHA-256");
    expect(enHtml).not.toContain(
      "https://plugins.kveria.com/bundles/official.mixu-narrative/0.1.0/official.mixu-narrative-0.1.0.kvpkg",
    );
    expect(enHtml).toContain(
      "https://docs.kveria.com/05-manuals/en/quickstart/",
    );

    for (const section of DOCS_SECTIONS) {
      expect(enHtml).toContain(section.url);
    }

    const zhHtml = renderToStaticMarkup(
      <WebsiteApp initialLocale="zh-CN" initialTab="sandbox" />,
    );
    expect(zhHtml).toContain("低心智负担、证据优先的本地知识工作台");
    expect(zhHtml).toContain("统一 .kvpkg 与六层安全沙箱");
    expect(zhHtml).toContain(
      "https://docs.kveria.com/05-manuals/zh-CN/quickstart/",
    );
  });

  test("renders zero inline style attributes, zero javascript: URLs, and native <dialog> without redundant role", () => {
    const html = renderToStaticMarkup(<WebsiteApp initialLocale="en" />);
    expect(html).not.toContain(" style=");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain('role="dialog"');
    expect(html).toContain("<dialog");
  });

  test("renders revoked badge and omits download links for revoked plugins", () => {
    const revokedState: PluginCatalogState = {
      source: "live",
      generatedAt: "2026-12-10T00:00:00.000Z",
      revocationsCount: 1,
      errorMessage: null,
      plugins: resolveCatalogPlugins(FALLBACK_PLUGIN_CATALOG, {
        schemaVersion: 1,
        revocations: [
          {
            id: "official.custom-openai-compatible-provider",
            reason: "Revoked test advisory",
          },
        ],
      }),
    };

    const html = renderToStaticMarkup(
      <WebsiteApp initialLocale="en" initialCatalogState={revokedState} />,
    );
    expect(html).toContain("Live-synced from plugins.kveria.com");
    expect(html).toContain("Revoked");
    expect(html).not.toContain(
      "official.custom-openai-compatible-provider-0.0.1.kvpkg",
    );
    expect(html).toContain("official.markdown-vault-ingestor-0.0.1.kvpkg");
  });

  test("renders download links only for live active verified plugins with valid hashes", () => {
    const liveCatalog: RegistryCatalog = {
      schemaVersion: 1,
      generatedAt: "2026-12-10T00:00:00.000Z",
      plugins: [
        {
          id: "community.verified",
          name: "Verified Plugin",
          version: "0.0.1",
          kind: "provider",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.verified/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.verified/0.0.1/community.verified-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "b".repeat(64),
        },
        {
          id: "community.missing-hash",
          name: "Missing Hash Plugin",
          version: "0.0.1",
          kind: "provider",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.missing-hash/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.missing-hash/0.0.1/community.missing-hash-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
        },
        {
          id: "community.planned",
          name: "Planned Plugin",
          version: "0.0.1",
          kind: "provider",
          status: "planned",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.planned/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.planned/0.0.1/community.planned-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "b".repeat(64),
        },
        {
          id: "community.revoked",
          name: "Revoked Plugin",
          version: "0.0.1",
          kind: "provider",
          status: "active",
          trustLevel: "community",
          license: "MIT",
          capabilities: ["llm:complete"],
          networkAllow: [],
          manifestUrl:
            "https://plugins.kveria.com/manifests/community.revoked/0.0.1/manifest.json",
          bundleUrl:
            "https://plugins.kveria.com/bundles/community.revoked/0.0.1/community.revoked-0.0.1.kvpkg",
          manifest_sha256: "a".repeat(64),
          bundle_sha256: "c".repeat(64),
        },
      ],
    };
    const liveState: PluginCatalogState = {
      source: "live",
      generatedAt: liveCatalog.generatedAt,
      revocationsCount: 1,
      errorMessage: null,
      plugins: resolveCatalogPlugins(
        liveCatalog,
        {
          schemaVersion: 1,
          revocations: [{ id: "community.revoked", reason: "Advisory" }],
        },
        { source: "live" },
      ),
    };

    const html = renderToStaticMarkup(
      <WebsiteApp initialLocale="en" initialCatalogState={liveState} />,
    );
    expect(html).toContain("Verified SHA-256");
    expect(html).toContain("Unverified");
    expect(html).toContain("Planned");
    expect(html).toContain("Revoked");
    expect(html).toContain(
      "https://plugins.kveria.com/bundles/community.verified/0.0.1/community.verified-0.0.1.kvpkg",
    );
    expect(html).not.toContain(
      "https://plugins.kveria.com/bundles/community.missing-hash/0.0.1/community.missing-hash-0.0.1.kvpkg",
    );
    expect(html).not.toContain(
      "https://plugins.kveria.com/bundles/community.planned/0.0.1/community.planned-0.0.1.kvpkg",
    );
    expect(html).not.toContain(
      "https://plugins.kveria.com/bundles/community.revoked/0.0.1/community.revoked-0.0.1.kvpkg",
    );
  });

  test("treats offline fallback state as unverified and disables all downloads", () => {
    const fallbackState = createFallbackCatalogState("Revocations HTTP 503");
    const html = renderToStaticMarkup(
      <WebsiteApp initialLocale="zh-CN" initialCatalogState={fallbackState} />,
    );
    expect(html).toContain("离线回退快照");
    expect(html).toContain("离线 · 未校验");
    expect(html).toContain("无已校验下载");
    expect(html).not.toContain("SHA-256 已校验");
    expect(html).not.toContain(".kvpkg</a>");
    expect(html).not.toContain(
      "https://plugins.kveria.com/bundles/official.custom-openai-compatible-provider/0.0.1/official.custom-openai-compatible-provider-0.0.1.kvpkg",
    );

    const manuallyConstructedFallback: PluginCatalogState = {
      ...fallbackState,
      source: "fallback",
      plugins: resolveCatalogPlugins(FALLBACK_PLUGIN_CATALOG, {
        schemaVersion: 1,
        revocations: [],
      }),
    };
    const manualHtml = renderToStaticMarkup(
      <WebsiteApp
        initialLocale="en"
        initialCatalogState={manuallyConstructedFallback}
      />,
    );
    expect(manualHtml).toContain("Offline · Unverified");
    expect(manualHtml).not.toContain("Verified SHA-256");
    expect(manualHtml).not.toContain(
      "https://plugins.kveria.com/bundles/official.custom-openai-compatible-provider/0.0.1/official.custom-openai-compatible-provider-0.0.1.kvpkg",
    );
  });

  test("index.html uses strict CSP with zero inline scripts or styles", () => {
    const root = resolve(import.meta.dir, "..");
    const srcHtml = readFileSync(resolve(root, "src/index.html"), "utf8");
    expect(srcHtml).toContain('http-equiv="Content-Security-Policy"');
    expect(srcHtml).not.toContain("unsafe-inline");
    expect(srcHtml).not.toContain("unsafe-eval");
    expect(srcHtml).toContain('<script src="./dist/theme.js"></script>');
    expect(srcHtml).not.toContain("<script>");
    expect(srcHtml).not.toContain("<style>");
  });
});
