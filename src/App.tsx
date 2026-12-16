import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buildPluginInstallCommand,
  createFallbackCatalogState,
  fetchPluginCatalog,
  filterPlugins,
  formatShortSha256,
  isPluginInstallVerified,
  type PluginCatalogState,
  type ResolvedPluginEntry,
  type RuntimeFilterValue,
  sanitizeHttpsUrl,
  type StatusFilterValue,
} from "./catalog.ts";
import { DOCS_BASE_URL, DOCS_SECTIONS, getQuickstartDocsUrl } from "./docs.ts";
import { SITE_COPY, type PillarTabId, type SiteLocale } from "./i18n.ts";
import {
  applyThemePreference,
  readSavedTheme,
  type ThemePreference,
} from "./theme.ts";

/** Props accepted by `WebsiteApp`. */
export interface WebsiteAppProps {
  readonly initialLocale?: SiteLocale;
  readonly initialTab?: PillarTabId;
  readonly initialCatalogState?: PluginCatalogState;
}

/**
 * Root bilingual Kveria website component rendering accessible navigation,
 * hero summary, WAI-ARIA architecture tabs, `docs.kveria.com` portal cards,
 * live `plugins.kveria.com` marketplace explorer, and native `<dialog>` inspection modal.
 *
 * @param props Optional initial locale, architecture tab, and catalog snapshot for SSR or testing.
 * @returns Complete semantic HTML5 React 19 page tree.
 */
export function WebsiteApp({
  initialLocale = "en",
  initialTab = "kvcs",
  initialCatalogState,
}: WebsiteAppProps = {}) {
  const [locale, setLocale] = useState<SiteLocale>(initialLocale);
  const [theme, setTheme] = useState<ThemePreference>("system");
  const [activeTab, setActiveTab] = useState<PillarTabId>(initialTab);
  const [catalogState, setCatalogState] = useState<PluginCatalogState>(
    () => initialCatalogState ?? createFallbackCatalogState(),
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [runtimeFilter, setRuntimeFilter] = useState<RuntimeFilterValue>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [selectedPlugin, setSelectedPlugin] =
    useState<ResolvedPluginEntry | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const searchInputId = useId();
  const runtimeSelectId = useId();
  const statusSelectId = useId();
  const themeSelectId = useId();
  const dialogTitleId = useId();

  const copy = SITE_COPY[locale];

  const syncLiveCatalog = useCallback(async (signal?: AbortSignal) => {
    setIsSyncing(true);
    try {
      const next = await fetchPluginCatalog({ signal });
      if (!signal?.aborted) {
        setCatalogState(next);
      }
    } finally {
      if (!signal?.aborted) {
        setIsSyncing(false);
      }
    }
  }, []);

  useEffect(() => {
    setTheme(readSavedTheme());
    const controller = new AbortController();
    void syncLiveCatalog(controller.signal);
    return () => controller.abort();
  }, [syncLiveCatalog]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (selectedPlugin !== null) {
      if (!dialog.open && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === "function") {
      dialog.close();
    }
  }, [selectedPlugin]);

  const handleThemeChange = (nextTheme: ThemePreference) => {
    setTheme(nextTheme);
    applyThemePreference(nextTheme);
  };

  const handleCopyText = async (tokenKey: string, value: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(value);
        setCopiedToken(tokenKey);
        setTimeout(() => {
          setCopiedToken((current) => (current === tokenKey ? null : current));
        }, 2000);
      }
    } catch {
      // Ignore clipboard permission denials in restricted browser contexts.
    }
  };

  const closeDialog = () => {
    const dialog = dialogRef.current;
    if (dialog !== null && dialog.open && typeof dialog.close === "function") {
      dialog.close();
    }
    setSelectedPlugin(null);
  };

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

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let targetIndex: number | null = null;
    if (event.key === "ArrowRight") {
      targetIndex = (index + 1) % pillars.length;
    } else if (event.key === "ArrowLeft") {
      targetIndex = (index - 1 + pillars.length) % pillars.length;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = pillars.length - 1;
    }
    if (targetIndex !== null) {
      const target = pillars[targetIndex];
      if (target !== undefined) {
        event.preventDefault();
        setActiveTab(target.id);
        if (typeof document !== "undefined") {
          document.getElementById(`site-tab-${target.id}`)?.focus();
        }
      }
    }
  };

  const currentPillar = pillars.find((p) => p.id === activeTab) ?? pillars[0];
  const quickstartUrl = getQuickstartDocsUrl(locale);
  const docsHomeUrl = sanitizeHttpsUrl(DOCS_BASE_URL) ?? DOCS_BASE_URL;

  const filteredPlugins = useMemo(
    () =>
      filterPlugins(
        catalogState.plugins,
        searchQuery,
        runtimeFilter,
        statusFilter,
      ),
    [catalogState.plugins, searchQuery, runtimeFilter, statusFilter],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    runtimeFilter !== "all" ||
    statusFilter !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setRuntimeFilter("all");
    setStatusFilter("all");
  };

  const getStatusLabel = (status: ResolvedPluginEntry["status"]): string => {
    if (status === "active") {
      return copy.pluginsStatusActive;
    }
    if (status === "planned") {
      return copy.pluginsStatusPlanned;
    }
    return copy.pluginsStatusDeprecated;
  };

  const isCatalogOffline = catalogState.source === "fallback";
  const selectedPluginOffline =
    selectedPlugin !== null &&
    (isCatalogOffline || selectedPlugin.catalogSource === "fallback");
  const selectedPluginVerified =
    selectedPlugin !== null &&
    !selectedPluginOffline &&
    isPluginInstallVerified(selectedPlugin);
  const selectedInstallCommand = selectedPluginVerified
    ? buildPluginInstallCommand(selectedPlugin)
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="site-card border-b px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <strong className="text-lg tracking-tight">{copy.brandTitle}</strong>
          <nav
            aria-label={copy.navPrimaryLabel}
            className="flex flex-wrap gap-4 text-sm"
          >
            <a href="#architecture" className="hover:underline">
              {copy.navArchitecture}
            </a>
            <a href="#docs" className="hover:underline">
              {copy.navDocs}
            </a>
            <a href="#plugins" className="hover:underline">
              {copy.navPlugins}
            </a>
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor={themeSelectId} className="site-muted">
              {copy.themeLabel}
            </label>
            <select
              id={themeSelectId}
              value={theme}
              onChange={(event) =>
                handleThemeChange(event.target.value as ThemePreference)
              }
              className="site-input rounded border px-2 py-1 text-xs"
            >
              <option value="system">{copy.themeSystem}</option>
              <option value="light">{copy.themeLight}</option>
              <option value="dark">{copy.themeDark}</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={locale === "en"}
              onClick={() => setLocale("en")}
              className="site-tab-btn site-toggle-btn rounded border px-2.5 py-1 text-xs font-medium cursor-pointer"
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => setLocale("zh-CN")}
              className="site-tab-btn site-toggle-btn rounded border px-2.5 py-1 text-xs font-medium cursor-pointer"
            >
              简体中文
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-5xl w-full px-6 py-12 space-y-16">
        <section className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            {copy.heroTitle}
          </h1>
          <p className="site-muted text-base max-w-2xl leading-relaxed">
            {copy.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={quickstartUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="site-accent-btn rounded-lg border px-4 py-2 text-sm font-semibold"
            >
              {copy.ctaGetStarted}
            </a>
            <a
              href="#docs"
              className="site-ghost-btn rounded-lg border px-4 py-2 text-sm font-medium"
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
            {pillars.map((pillar, index) => {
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
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className="site-tab-btn rounded-md border px-3 py-1.5 text-sm font-medium cursor-pointer"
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
              className="site-card rounded-xl border p-6"
            >
              <h3 className="text-lg font-semibold">{currentPillar.title}</h3>
              <p className="site-muted mt-2 text-sm leading-relaxed">
                {currentPillar.body}
              </p>
            </div>
          )}
        </section>

        <section id="docs" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-2xl font-semibold">{copy.docsHeading}</h2>
              <p className="site-muted text-sm">{copy.docsIntro}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={quickstartUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="site-accent-btn rounded-lg border px-3 py-1.5 text-xs font-semibold"
              >
                {copy.docsQuickstartCta}
              </a>
              <a
                href={docsHomeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="site-ghost-btn rounded-lg border px-3 py-1.5 text-xs font-medium"
              >
                {copy.docsOpenPortal}
              </a>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DOCS_SECTIONS.map((section) => {
              const sectionCopy = copy.docsSections[section.id];
              const safeUrl = sanitizeHttpsUrl(section.url);
              if (safeUrl === null) {
                return null;
              }
              return (
                <a
                  key={section.id}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-card rounded-xl border p-4 flex flex-col justify-between gap-2 hover:opacity-90"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold">
                      {sectionCopy.title}
                    </div>
                    <p className="site-muted text-xs leading-relaxed">
                      {sectionCopy.summary}
                    </p>
                  </div>
                  <span className="site-link font-mono text-xs">
                    {section.id} ↗
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section id="plugins" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-2xl font-semibold">{copy.pluginsHeading}</h2>
              <p className="site-muted text-sm">{copy.pluginsIntro}</p>
            </div>
            <button
              type="button"
              onClick={() => void syncLiveCatalog()}
              disabled={isSyncing}
              className="site-ghost-btn rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-60"
            >
              {copy.pluginsRefresh}
            </button>
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`rounded-lg border px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
              isSyncing
                ? "site-surface-alt"
                : catalogState.source === "live"
                  ? "site-badge-ok"
                  : "site-badge-warn"
            }`}
          >
            <span>
              {isSyncing
                ? copy.pluginsSyncing
                : catalogState.source === "live"
                  ? copy.pluginsStatusLive
                  : copy.pluginsStatusFallback}
            </span>
            <span className="font-mono">
              {copy.pluginsCountLabel} {filteredPlugins.length}/
              {catalogState.plugins.length}
            </span>
          </div>

          <div className="site-card rounded-xl border p-4 grid gap-3 md:grid-cols-4 items-end">
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor={searchInputId}
                className="text-xs font-semibold tracking-wide"
              >
                {copy.pluginsSearchLabel}
              </label>
              <input
                id={searchInputId}
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={copy.pluginsSearchPlaceholder}
                className="site-input rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={runtimeSelectId}
                className="text-xs font-semibold tracking-wide"
              >
                {copy.pluginsRuntimeLabel}
              </label>
              <select
                id={runtimeSelectId}
                value={runtimeFilter}
                onChange={(event) =>
                  setRuntimeFilter(event.target.value as RuntimeFilterValue)
                }
                className="site-input rounded-lg border px-3 py-2 text-sm"
              >
                <option value="all">{copy.pluginsRuntimeAll}</option>
                <option value="js-utility">js-utility</option>
                <option value="wasm">wasm</option>
                <option value="sidecar">sidecar</option>
                <option value="remote">remote</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={statusSelectId}
                className="text-xs font-semibold tracking-wide"
              >
                {copy.pluginsStatusLabel}
              </label>
              <select
                id={statusSelectId}
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilterValue)
                }
                className="site-input rounded-lg border px-3 py-2 text-sm"
              >
                <option value="all">{copy.pluginsStatusAll}</option>
                <option value="active">{copy.pluginsStatusActive}</option>
                <option value="planned">{copy.pluginsStatusPlanned}</option>
                <option value="deprecated">
                  {copy.pluginsStatusDeprecated}
                </option>
                <option value="revoked">{copy.pluginsStatusRevoked}</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div>
              <button
                type="button"
                onClick={resetFilters}
                className="site-ghost-btn rounded-md border px-3 py-1 text-xs font-medium cursor-pointer"
              >
                {copy.pluginsResetFilters}
              </button>
            </div>
          )}

          {filteredPlugins.length === 0 ? (
            <div
              role="status"
              className="site-card rounded-xl border p-8 text-center space-y-3"
            >
              <h3 className="text-base font-semibold">
                {copy.pluginsEmptyTitle}
              </h3>
              <p className="site-muted text-sm">{copy.pluginsEmptyBody}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="site-accent-btn rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {copy.pluginsResetFilters}
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredPlugins.map((plugin) => {
                const shortBundleSha = formatShortSha256(plugin.bundle_sha256);
                const copyKey = `card-${plugin.id}`;
                const isOffline =
                  isCatalogOffline || plugin.catalogSource === "fallback";
                const isVerified =
                  !isOffline && isPluginInstallVerified(plugin);
                const badgeClass = plugin.revoked
                  ? "site-badge-danger"
                  : isOffline || plugin.status === "planned"
                    ? "site-badge-warn"
                    : plugin.sha256Valid
                      ? "site-badge-ok"
                      : "site-badge-warn";
                const badgeLabel = plugin.revoked
                  ? copy.pluginBadgeRevoked
                  : isOffline
                    ? copy.pluginBadgeOffline
                    : plugin.status === "planned"
                      ? copy.pluginBadgePending
                      : plugin.sha256Valid
                        ? copy.pluginBadgeVerified
                        : copy.pluginBadgeUnverified;

                return (
                  <article
                    key={plugin.id}
                    className="site-card rounded-xl border p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <h3 className="text-base font-semibold">
                            {plugin.name}
                          </h3>
                          <div className="site-muted font-mono text-xs">
                            {plugin.id} · v{plugin.version}
                          </div>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                        >
                          {badgeLabel}
                        </span>
                      </div>

                      <div className="site-muted flex flex-wrap gap-x-3 gap-y-1 text-xs">
                        <span>
                          {copy.pluginKindLabel}: <strong>{plugin.kind}</strong>
                        </span>
                        <span>
                          {copy.pluginRuntimeLabel}:{" "}
                          <strong>{plugin.runtime}</strong>
                        </span>
                        <span>
                          {copy.pluginLicenseLabel}:{" "}
                          <strong>{plugin.license}</strong>
                        </span>
                        <span>
                          {copy.pluginsStatusLabel}:{" "}
                          <strong>{getStatusLabel(plugin.status)}</strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {plugin.capabilities.map((capability) => (
                          <span
                            key={capability}
                            className="site-surface-alt rounded border px-2 py-0.5 font-mono text-xs"
                          >
                            {capability}
                          </span>
                        ))}
                      </div>

                      <div className="site-surface-alt rounded-lg border px-3 py-2 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="site-muted font-mono">
                            {copy.pluginSha256Label}
                          </span>
                          {plugin.bundle_sha256 !== null && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyText(
                                  copyKey,
                                  plugin.bundle_sha256 ?? "",
                                )
                              }
                              className="site-link text-xs font-medium cursor-pointer"
                            >
                              {copiedToken === copyKey
                                ? copy.pluginCopied
                                : copy.pluginCopySha}
                            </button>
                          )}
                        </div>
                        <div className="font-mono text-xs">
                          {shortBundleSha ?? copy.pluginSha256Pending}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedPlugin(plugin)}
                        className="site-accent-btn rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        {copy.pluginInspectInstall}
                      </button>
                      {isVerified && plugin.safeBundleUrl !== null ? (
                        <a
                          href={plugin.safeBundleUrl}
                          download
                          rel="noopener noreferrer"
                          className="site-ghost-btn rounded-lg border px-3 py-1.5 text-xs font-medium"
                        >
                          {copy.pluginDownloadKvpkg}
                        </a>
                      ) : (
                        <span className="site-muted text-xs">
                          {copy.pluginDownloadUnavailable}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="site-card site-muted border-t px-6 py-4 text-xs">
        {copy.footerNote}
      </footer>

      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        onClose={() => setSelectedPlugin(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeDialog();
          }
        }}
        className="plugin-dialog"
      >
        {selectedPlugin !== null && (
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 id={dialogTitleId} className="text-xl font-semibold">
                  {selectedPlugin.name}
                </h2>
                <p className="site-muted font-mono text-xs">
                  {selectedPlugin.id} · v{selectedPlugin.version}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                className="site-ghost-btn rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {copy.dialogClose}
              </button>
            </div>

            {selectedPlugin.revoked && (
              <div
                role="alert"
                className="site-badge-danger rounded-lg border p-3 text-xs space-y-1"
              >
                <div className="font-semibold">{copy.dialogRevokedWarning}</div>
                <div>{selectedPlugin.revocationReason}</div>
              </div>
            )}

            {!selectedPlugin.revoked && selectedPlugin.status === "planned" && (
              <div className="site-badge-warn rounded-lg border p-3 text-xs">
                {copy.dialogPendingNotice}
              </div>
            )}

            {!selectedPlugin.revoked && selectedPluginOffline && (
              <div
                role="status"
                className="site-badge-warn rounded-lg border p-3 text-xs"
              >
                {copy.dialogOfflineNotice}
              </div>
            )}

            {!selectedPlugin.revoked &&
              !selectedPluginOffline &&
              selectedPlugin.status === "active" &&
              !selectedPluginVerified && (
                <div
                  role="status"
                  className="site-badge-warn rounded-lg border p-3 text-xs"
                >
                  {copy.dialogUnverifiedNotice}
                </div>
              )}

            <dl className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="site-surface-alt rounded-lg border p-3">
                <dt className="site-muted">{copy.dialogPluginId}</dt>
                <dd className="font-mono font-semibold mt-0.5">
                  {selectedPlugin.id}
                </dd>
              </div>
              <div className="site-surface-alt rounded-lg border p-3">
                <dt className="site-muted">
                  {copy.dialogVersion} / {copy.dialogTrustLevel}
                </dt>
                <dd className="font-semibold mt-0.5">
                  v{selectedPlugin.version} · {selectedPlugin.trustLevel} ·{" "}
                  {selectedPlugin.runtime}
                </dd>
              </div>
              <div className="site-surface-alt rounded-lg border p-3 sm:col-span-2">
                <dt className="site-muted">{copy.pluginCapabilitiesLabel}</dt>
                <dd className="font-mono mt-1 flex flex-wrap gap-1.5">
                  {selectedPlugin.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="site-card rounded border px-2 py-0.5"
                    >
                      {cap}
                    </span>
                  ))}
                </dd>
              </div>
              <div className="site-surface-alt rounded-lg border p-3 sm:col-span-2">
                <dt className="site-muted">{copy.dialogNetworkAllow}</dt>
                <dd className="font-mono mt-0.5">
                  {selectedPlugin.safeNetworkAllow.length > 0
                    ? selectedPlugin.safeNetworkAllow.join(", ")
                    : copy.dialogNoNetworkAllow}
                </dd>
              </div>
              <div className="site-surface-alt rounded-lg border p-3 sm:col-span-2 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <dt className="site-muted font-mono">
                    {copy.dialogManifestSha256}
                  </dt>
                  {selectedPlugin.manifest_sha256 !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          "dialog-manifest-sha",
                          selectedPlugin.manifest_sha256 ?? "",
                        )
                      }
                      className="site-link text-xs cursor-pointer"
                    >
                      {copiedToken === "dialog-manifest-sha"
                        ? copy.pluginCopied
                        : copy.pluginCopySha}
                    </button>
                  )}
                </div>
                <dd className="font-mono break-all">
                  {selectedPlugin.manifest_sha256 ?? copy.pluginSha256Pending}
                </dd>
              </div>
              <div className="site-surface-alt rounded-lg border p-3 sm:col-span-2 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <dt className="site-muted font-mono">
                    {copy.dialogBundleSha256}
                  </dt>
                  {selectedPlugin.bundle_sha256 !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          "dialog-bundle-sha",
                          selectedPlugin.bundle_sha256 ?? "",
                        )
                      }
                      className="site-link text-xs cursor-pointer"
                    >
                      {copiedToken === "dialog-bundle-sha"
                        ? copy.pluginCopied
                        : copy.pluginCopySha}
                    </button>
                  )}
                </div>
                <dd className="font-mono break-all">
                  {selectedPlugin.bundle_sha256 ?? copy.pluginSha256Pending}
                </dd>
              </div>
            </dl>

            {selectedInstallCommand !== null && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">{copy.dialogCliCommand}</span>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyText(
                        "dialog-cli-cmd",
                        selectedInstallCommand,
                      )
                    }
                    className="site-link font-medium cursor-pointer"
                  >
                    {copiedToken === "dialog-cli-cmd"
                      ? copy.pluginCopied
                      : copy.dialogCopyCommand}
                  </button>
                </div>
                <pre className="site-code-block rounded-lg border p-3 text-xs font-mono whitespace-pre-wrap">
                  <code>{selectedInstallCommand}</code>
                </pre>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs">
              {selectedPluginVerified &&
              selectedPlugin.safeBundleUrl !== null ? (
                <a
                  href={selectedPlugin.safeBundleUrl}
                  download
                  rel="noopener noreferrer"
                  className="site-accent-btn rounded-lg border px-3 py-1.5 font-semibold"
                >
                  {copy.pluginDownloadKvpkg}
                </a>
              ) : (
                <span className="site-muted">
                  {copy.pluginDownloadUnavailable}
                </span>
              )}
              {selectedPluginVerified &&
                selectedPlugin.safeManifestUrl !== null && (
                  <a
                    href={selectedPlugin.safeManifestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-ghost-btn rounded-lg border px-3 py-1.5 font-medium"
                  >
                    {copy.dialogManifestUrl} ↗
                  </a>
                )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
