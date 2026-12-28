import {
  normalizedEntrySchema,
  type DictionaryProviderAdapter,
  type ProviderLicenseMetadata,
  type ProviderLookupResult,
} from "./types";

const CAMBRIDGE_LICENSE: ProviderLicenseMetadata = {
  licenseType: "unverified",
  allowsPersistentStorage: false,
  allowsCachingHours: 0,
  supportsVietnamese: true,
  attributionText:
    "Attribution required per active Cambridge Dictionary API license agreement.",
};

/**
 * Cambridge Dictionary server-side adapter.
 * Credentials are read ONLY from server environment variables.
 * Never fabricates Cambridge definitions when unconfigured.
 */
export class CambridgeDictionaryAdapter implements DictionaryProviderAdapter {
  readonly id = "cambridge" as const;
  readonly displayName = "Cambridge Dictionary";
  readonly license = CAMBRIDGE_LICENSE;

  isConfigured(): boolean {
    return Boolean(
      process.env.CAMBRIDGE_API_KEY && process.env.CAMBRIDGE_API_BASE_URL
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
          "Cambridge Dictionary API credentials/licensing are not configured.",
      };
    }

    const baseUrl = process.env.CAMBRIDGE_API_BASE_URL!.replace(/\/+$/, "");
    const apiKey = process.env.CAMBRIDGE_API_KEY!;
    const lang = options?.language ?? "en";

    try {
      const url = `${baseUrl}/${encodeURIComponent(lang)}/${encodeURIComponent(word)}`;
      const res = await fetch(url, {
        headers: { accessKey: apiKey, Accept: "application/json" },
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
          message: "Cambridge provider rate limit reached.",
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
          message: "Unexpected Cambridge response format.",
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
        message: "Cambridge provider request failed or timed out.",
      };
    }
  }
}
