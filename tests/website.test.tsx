import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SITE_COPY } from "../src/i18n.ts";
import { WebsiteApp } from "../src/App.tsx";

describe("Kveria Website Bilingual UI & Accessibility", () => {
  test("maintains strict i18n key parity between en and zh-CN", () => {
    expect(Object.keys(SITE_COPY["zh-CN"]).sort()).toEqual(
      Object.keys(SITE_COPY.en).sort(),
    );
  });

  test("renders English and Simplified Chinese portals with ARIA tabs", () => {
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

    const zhHtml = renderToStaticMarkup(
      <WebsiteApp initialLocale="zh-CN" initialTab="sandbox" />,
    );
    expect(zhHtml).toContain("低心智负担、证据优先的本地知识工作台");
    expect(zhHtml).toContain("统一 .kvpkg 与六层安全沙箱");
  });
});
