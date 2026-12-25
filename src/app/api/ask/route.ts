import { NextRequest, NextResponse } from "next/server";
import { generateAIAnswer } from "@/lib/aiProviders";
import { AI_MODEL_MAP } from "@/lib/models";
import type { AIModelId } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      modelId?: string;
      question?: string;
    };

    const question = body.question?.trim();
    const modelId = (body.modelId || "chatgpt") as AIModelId;

    if (!question || question.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid question (at least 4 characters)." },
        { status: 400 }
      );
    }

    if (!AI_MODEL_MAP[modelId]) {
      return NextResponse.json(
        { error: `Unsupported AI model: ${modelId}` },
        { status: 400 }
      );
    }

    const result = await generateAIAnswer(modelId, question);
    return NextResponse.json({
      modelId,
      modelName: AI_MODEL_MAP[modelId].name,
      question,
      answer: result.answer,
      isSample: result.isSample,
      notice: result.notice,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to generate answer";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
