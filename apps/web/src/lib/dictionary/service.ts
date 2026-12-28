import { CambridgeDictionaryAdapter } from "./cambridge-adapter";
import { OxfordDictionaryAdapter } from "./oxford-adapter";
import type {
  DictionaryProviderAdapter,
  ProviderId,
  ProviderLookupResult,
} from "./types";

export interface AggregatedLookupResponse {
  query: string;
  providers: ProviderLookupResult[];
}

export function createDefaultAdapters(): DictionaryProviderAdapter[] {
  return [new CambridgeDictionaryAdapter(), new OxfordDictionaryAdapter()];
}

/**
 * Orchestrates multiple dictionary providers without merging or stripping
 * source attribution. Each provider result retains its own license metadata,
 * status, and sense list.
 */
export async function lookupAcrossProviders(
  query: string,
  options?: {
    provider?: "all" | ProviderId;
    language?: string;
    adapters?: DictionaryProviderAdapter[];
  }
): Promise<AggregatedLookupResponse> {
  const clean = query.trim();
  const adapters = options?.adapters ?? createDefaultAdapters();
  const selected =
    !options?.provider || options.provider === "all"
      ? adapters
      : adapters.filter((a) => a.id === options.provider);

  const settled = await Promise.allSettled(
    selected.map((adapter) =>
      adapter.lookup(clean, { language: options?.language })
    )
  );

  const providers: ProviderLookupResult[] = settled.map((res, idx) => {
    const adapter = selected[idx]!;
    if (res.status === "fulfilled") {
      return res.value;
    }
    return {
      provider: adapter.id,
      status: "error",
      entries: [],
      license: adapter.license,
      message: "Unexpected error while querying dictionary provider.",
    };
  });

  return {
    query: clean,
    providers,
  };
}
