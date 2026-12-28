import { beforeEach, describe, expect, it } from "vitest";
import { lookupAcrossProviders } from "@/lib/dictionary/service";
import { CambridgeDictionaryAdapter } from "@/lib/dictionary/cambridge-adapter";
import { OxfordDictionaryAdapter } from "@/lib/dictionary/oxford-adapter";
import type { DictionaryProviderAdapter } from "@/lib/dictionary/types";
import { GET as lookupGet } from "@/app/api/dictionary/lookup/route";
import { resetRateLimiterForTests } from "@/lib/security/rate-limit";

describe("Dictionary provider abstraction", () => {
  beforeEach(() => {
    resetRateLimiterForTests();
    delete process.env.CAMBRIDGE_API_KEY;
    delete process.env.CAMBRIDGE_API_BASE_URL;
    delete process.env.OXFORD_APP_ID;
    delete process.env.OXFORD_APP_KEY;
    delete process.env.OXFORD_API_BASE_URL;
  });

  it("reports not_configured when provider credentials are absent", async () => {
    const cambridge = new CambridgeDictionaryAdapter();
    const oxford = new OxfordDictionaryAdapter();

    expect(cambridge.isConfigured()).toBe(false);
    expect(oxford.isConfigured()).toBe(false);

    const res = await lookupAcrossProviders("ephemeral", {
      adapters: [cambridge, oxford],
    });
    expect(res.providers).toHaveLength(2);
    expect(res.providers[0]?.status).toBe("not_configured");
    expect(res.providers[1]?.status).toBe("not_configured");
    expect(res.providers[0]?.license.allowsPersistentStorage).toBe(false);
  });

  it("isolates provider failures and preserves attribution", async () => {
    const failingAdapter: DictionaryProviderAdapter = {
      id: "cambridge",
      displayName: "Cambridge Dictionary",
      license: {
        licenseType: "commercial_api",
        allowsPersistentStorage: false,
        allowsCachingHours: 0,
        supportsVietnamese: true,
        attributionText: "Cambridge test attribution",
      },
      isConfigured: () => true,
      lookup: async () => {
        throw new Error("Simulated network timeout");
      },
    };

    const workingAdapter: DictionaryProviderAdapter = {
      id: "oxford",
      displayName: "Oxford Dictionaries",
      license: {
        licenseType: "commercial_api",
        allowsPersistentStorage: false,
        allowsCachingHours: 0,
        supportsVietnamese: false,
        attributionText: "Oxford test attribution",
      },
      isConfigured: () => true,
      lookup: async (word) => ({
        provider: "oxford",
        status: "ok",
        license: {
          licenseType: "commercial_api",
          allowsPersistentStorage: false,
          allowsCachingHours: 0,
          supportsVietnamese: false,
          attributionText: "Oxford test attribution",
        },
        entries: [
          {
            sourceProvider: "oxford",
            sourceEntryId: "ox-1",
            headword: word,
            inflectedForms: [],
            language: "en",
            attributionText: "Oxford test attribution",
            senses: [],
          },
        ],
      }),
    };

    const res = await lookupAcrossProviders("ephemeral", {
      adapters: [failingAdapter, workingAdapter],
    });

    expect(res.providers[0]?.status).toBe("error");
    expect(res.providers[1]?.status).toBe("ok");
    expect(res.providers[1]?.entries[0]?.sourceProvider).toBe("oxford");
  });

  it("validates query param and serves Skypedia on /api/dictionary/lookup", async () => {
    const badRes = await lookupGet(
      new Request("http://localhost:3000/api/dictionary/lookup?q=")
    );
    expect(badRes.status).toBe(400);

    const okRes = await lookupGet(
      new Request("http://localhost:3000/api/dictionary/lookup?q=ephemeral")
    );
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.providers).toHaveLength(1);
    expect(data.providers[0].provider).toBe("skypedia");
    expect(["ok", "not_configured"]).toContain(data.providers[0].status);
  });
});
