import { NextRequest, NextResponse } from "next/server";
import { runVerificationEngine } from "@/lib/verification/engine";
import { AI_MODEL_MAP } from "@/lib/models";
import type { AIModelId } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      question?: string;
      modelId?: string;
      aiAnswer?: string;
    };

    const question = body.question?.trim();
    const aiAnswer = body.aiAnswer?.trim();
    const modelId = (body.modelId || "chatgpt") as AIModelId;

    if (!question || !aiAnswer) {
      return NextResponse.json(
        { error: "Both question and aiAnswer are required for verification." },
        { status: 400 }
      );
    }

    if (!AI_MODEL_MAP[modelId]) {
      return NextResponse.json(
        { error: `Unsupported AI model: ${modelId}` },
        { status: 400 }
      );
    }

    const report = await runVerificationEngine({
      question,
      modelId,
      aiAnswer,
    });

    return NextResponse.json({ report });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Verification engine error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
