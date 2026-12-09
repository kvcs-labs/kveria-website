import { sanitizeHttpsUrl } from "./catalog.ts";

/** Canonical base URL for the hosted Kveria documentation portal. */
export const DOCS_BASE_URL = "https://docs.kveria.com";

/** Canonical documentation section identifier matching `kveria-docs/docs/`. */
export type DocsSectionId =
  | "00-overview"
  | "01-architecture"
  | "02-specifications"
  | "03-api-reference"
  | "04-plugin-sdk"
  | "05-manuals"
  | "06-decisions";

/** Descriptor for a top-level section card on `docs.kveria.com`. */
export interface DocsSectionMeta {
  readonly id: DocsSectionId;
  readonly url: string;
}

/**
 * Ordered `00-overview` through `06-decisions` documentation portal directory entries.
 */
export const DOCS_SECTIONS: readonly DocsSectionMeta[] = [
  { id: "00-overview", url: "https://docs.kveria.com/00-overview/" },
  { id: "01-architecture", url: "https://docs.kveria.com/01-architecture/" },
  {
    id: "02-specifications",
    url: "https://docs.kveria.com/02-specifications/",
  },
  { id: "03-api-reference", url: "https://docs.kveria.com/03-api-reference/" },
  { id: "04-plugin-sdk", url: "https://docs.kveria.com/04-plugin-sdk/" },
  { id: "05-manuals", url: "https://docs.kveria.com/05-manuals/" },
  { id: "06-decisions", url: "https://docs.kveria.com/06-decisions/" },
] as const;

/**
 * Returns the sanitized `https://` Quickstart guide URL for the requested locale.
 *
 * @param locale Active UI locale (`"en"` or `"zh-CN"`).
 * @returns Verified `https://docs.kveria.com/...` URL string.
 */
export function getQuickstartDocsUrl(locale: "en" | "zh-CN"): string {
  const candidate =
    locale === "zh-CN"
      ? `${DOCS_BASE_URL}/05-manuals/zh-CN/quickstart/`
      : `${DOCS_BASE_URL}/05-manuals/en/quickstart/`;
  return sanitizeHttpsUrl(candidate) ?? DOCS_BASE_URL;
}
