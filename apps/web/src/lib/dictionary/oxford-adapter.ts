import {
  normalizedEntrySchema,
  type DictionaryProviderAdapter,
  type ProviderLicenseMetadata,
  type ProviderLookupResult,
} from "./types";

const OXFORD_LICENSE: ProviderLicenseMetadata = {
  licenseType: "unverified",
  allowsPersistentStorage: false,
  allowsCachingHours: 0,
  supportsVietnamese: false,
  attributionText:
    "Attribution required per active Oxford Dictionaries API license agreement.",
};

/**
 * Oxford Dictionaries server-side adapter.
 * Credentials are read ONLY from server environment variables.
 * Never fabricates Oxford definitions when unconfigured.
 */
export class OxfordDictionaryAdapter implements DictionaryProviderAdapter {
  readonly id = "oxford" as const;
  readonly displayName = "Oxford Dictionaries";
  readonly license = OXFORD_LICENSE;

  isConfigured(): boolean {
    return Boolean(
      process.env.OXFORD_APP_ID &&
        process.env.OXFORD_APP_KEY &&
        process.env.OXFORD_API_BASE_URL
    );
  }

  async lookup(
    word: string,
    options?: { language?: string }
  ): Promise<ProviderLookupResult> {
    if (!this.isConfigured()) {
      return {
        provider: this.id,
        status: "not_configured",
        entries: [],
        license: this.license,
        message:
          "Oxford Dictionaries API credentials/licensing are not configured.",
      };
    }

    const baseUrl = process.env.OXFORD_API_BASE_URL!.replace(/\/+$/, "");
    const appId = process.env.OXFORD_APP_ID!;
    const appKey = process.env.OXFORD_APP_KEY!;
    const lang = options?.language ?? "en-gb";

    try {
      const url = `${baseUrl}/entries/${encodeURIComponent(lang)}/${encodeURIComponent(word.toLowerCase())}`;
      const res = await fetch(url, {
        headers: {
          app_id: appId,
          app_key: appKey,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(5000),
      });

      if (res.status === 404) {
        return {
          provider: this.id,
          status: "not_found",
          entries: [],
          license: this.license,
        };
      }
      if (res.status === 429) {
        return {
          provider: this.id,
          status: "rate_limited",
          entries: [],
          license: this.license,
          message: "Oxford provider rate limit reached.",
        };
      }
      if (!res.ok) {
        return {
          provider: this.id,
          status: "error",
          entries: [],
          license: this.license,
          message: `Provider returned HTTP ${res.status}.`,
        };
      }

      const raw = await res.json();
      const parsed = normalizedEntrySchema.array().safeParse(raw?.entries ?? []);
      if (!parsed.success) {
        return {
          provider: this.id,
          status: "error",
          entries: [],
          license: this.license,
          message: "Unexpected Oxford response format.",
        };
      }

      return {
        provider: this.id,
        status: parsed.data.length > 0 ? "ok" : "not_found",
        entries: parsed.data,
        license: this.license,
      };
    } catch {
      return {
        provider: this.id,
        status: "error",
        entries: [],
        license: this.license,
        message: "Oxford provider request failed or timed out.",
      };
    }
  }
}
