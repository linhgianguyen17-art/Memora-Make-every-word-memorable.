import { NextResponse } from "next/server";
import { SkypediaSqliteProvider } from "@/lib/dictionary/sqlite-provider";
import { serverError } from "@/lib/security/errors";

export async function GET() {
  try {
    const provider = new SkypediaSqliteProvider();
    const metadata = provider.getProviderMetadata();
    const counts = provider.isAvailable() ? provider.getTableCounts() : null;

    return NextResponse.json(
      {
        metadata,
        counts,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=3600",
        },
      }
    );
  } catch (err) {
    return serverError("dictionary/metadata/GET", err);
  }
}
