import { NextResponse } from "next/server";
import { getConfiguredModelIds } from "@/lib/aiProviders";
import { getConfiguredSearchProvider } from "@/lib/verification/sourceRetriever";
import type { ApiStatusInfo } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const configuredModels = getConfiguredModelIds();
  const liveSearchProvider = getConfiguredSearchProvider();

  const defaultMode: ApiStatusInfo["defaultMode"] =
    configuredModels.length > 0 && liveSearchProvider !== "none"
      ? "live"
      : configuredModels.length > 0 || liveSearchProvider !== "none"
      ? "hybrid"
      : "sample";

  const payload: ApiStatusInfo = {
    configuredModels,
    liveSearchProvider,
    defaultMode,
  };

  return NextResponse.json(payload);
}
