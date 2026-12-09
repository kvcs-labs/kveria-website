import { useState } from "react";
import { SITE_COPY, type PillarTabId, type SiteLocale } from "./i18n.ts";

/** Props accepted by `WebsiteApp`. */
export interface WebsiteAppProps {
  readonly initialLocale?: SiteLocale;
  readonly initialTab?: PillarTabId;
}

const SAMPLE_PLUGINS = [
  {
    id: "official.custom-openai-compatible-provider",
    kind: "provider",
    runtime: "js-utility",
    format: ".kvpkg",
    license: "MIT",
  },
  {
    id: "official.markdown-vault-ingestor",
    kind: "ingestor",
    runtime: "js-utility",
    format: ".kvpkg",
    license: "MIT",
  },
] as const;

/**
 * Root bilingual Kveria website component rendering accessible navigation,
 * hero summary, WAI-ARIA architecture tabs, docs preview, and plugin explorer.
 *
 * @param props Optional initial locale and selected architecture tab for SSR.
 * @returns Complete semantic HTML5 React 19 page tree.
 */
export function WebsiteApp({
  initialLocale = "en",
  initialTab = "kvcs",
}: WebsiteAppProps = {}) {
  const [locale, setLocale] = useState<SiteLocale>(initialLocale);
  const [activeTab, setActiveTab] = useState<PillarTabId>(initialTab);
  const copy = SITE_COPY[locale];

  const pillars: readonly {
    readonly id: PillarTabId;
    readonly title: string;
    readonly body: string;
  }[] = [
    { id: "kvcs", title: copy.tabKvcsTitle, body: copy.tabKvcsBody },
    { id: "qcce", title: copy.tabQcceTitle, body: copy.tabQcceBody },
    {
      id: "three-zone",
      title: copy.tabThreeZoneTitle,
      body: copy.tabThreeZoneBody,
    },
    { id: "sandbox", title: copy.tabSandboxTitle, body: copy.tabSandboxBody },
  ];

  const currentPillar = pillars.find((p) => p.id === activeTab) ?? pillars[0];

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="border-b px-6 py-4 flex items-center justify-between"
        style={{
          backgroundColor: "var(--site-card)",
          borderColor: "var(--site-border)",
        }}
      >
        <div className="flex items-center gap-6">
          <strong className="text-lg">{copy.brandTitle}</strong>
          <nav aria-label="Primary" className="flex gap-4 text-sm">
            <a href="#architecture">{copy.navArchitecture}</a>
            <a href="#docs">{copy.navDocs}</a>
            <a href="#plugins">{copy.navPlugins}</a>
          </nav>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={locale === "en"}
            onClick={() => setLocale("en")}
            className="rounded border px-2.5 py-1 text-xs"
          >
            EN
          </button>
          <button
            type="button"
            aria-pressed={locale === "zh-CN"}
            onClick={() => setLocale("zh-CN")}
            className="rounded border px-2.5 py-1 text-xs"
          >
            简体中文
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-5xl w-full px-6 py-12 space-y-14">
        <section className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            {copy.heroTitle}
          </h1>
          <p
            className="text-base max-w-2xl"
            style={{ color: "var(--site-muted)" }}
          >
            {copy.heroSubtitle}
          </p>
          <div className="flex gap-3 pt-2">
            <a
              href="#docs"
              className="rounded-lg border px-4 py-2 text-sm font-semibold"
              style={{ borderColor: "var(--site-accent)" }}
            >
              {copy.ctaGetStarted}
            </a>
            <a
              href="#architecture"
              className="rounded-lg border px-4 py-2 text-sm"
            >
              {copy.ctaExploreDocs}
            </a>
          </div>
        </section>

        <section id="architecture" className="space-y-4">
          <h2 className="text-2xl font-semibold">{copy.pillarsHeading}</h2>
          <div
            role="tablist"
            aria-label={copy.pillarsHeading}
            className="flex flex-wrap gap-2"
          >
            {pillars.map((pillar) => {
              const selected = pillar.id === activeTab;
              return (
                <button
                  key={pillar.id}
                  id={`site-tab-${pillar.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`site-panel-${pillar.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(pillar.id)}
                  className="rounded-md border px-3 py-1.5 text-sm"
                >
                  {pillar.title}
                </button>
              );
            })}
          </div>
          {currentPillar !== undefined && (
            <div
              id={`site-panel-${currentPillar.id}`}
              role="tabpanel"
              aria-labelledby={`site-tab-${currentPillar.id}`}
              className="rounded-xl border p-6"
              style={{
                backgroundColor: "var(--site-card)",
                borderColor: "var(--site-border)",
              }}
            >
              <h3 className="text-lg font-semibold">{currentPillar.title}</h3>
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--site-muted)" }}
              >
                {currentPillar.body}
              </p>
            </div>
          )}
        </section>

        <section id="docs" className="space-y-3">
          <h2 className="text-2xl font-semibold">{copy.docsHeading}</h2>
          <p className="text-sm" style={{ color: "var(--site-muted)" }}>
            00-overview · 01-architecture · 02-specifications · 03-api-reference
            · 04-plugin-sdk · 05-manuals · 06-decisions
          </p>
        </section>

        <section id="plugins" className="space-y-3">
          <h2 className="text-2xl font-semibold">{copy.pluginsHeading}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {SAMPLE_PLUGINS.map((plugin) => (
              <article
                key={plugin.id}
                className="rounded-lg border p-4 text-sm"
                style={{
                  backgroundColor: "var(--site-card)",
                  borderColor: "var(--site-border)",
                }}
              >
                <div className="font-mono font-semibold">{plugin.id}</div>
                <div
                  className="mt-1 text-xs"
                  style={{ color: "var(--site-muted)" }}
                >
                  {plugin.kind} · {plugin.runtime} · {plugin.format} ·{" "}
                  {plugin.license}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer
        className="border-t px-6 py-4 text-xs"
        style={{
          backgroundColor: "var(--site-card)",
          borderColor: "var(--site-border)",
          color: "var(--site-muted)",
        }}
      >
        {copy.footerNote}
      </footer>
    </div>
  );
}
