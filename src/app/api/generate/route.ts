import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/genai";
import { resultToDataUrl } from "@/lib/images";

export const dynamic = "force-dynamic";

type GenerateRequest = {
  prompt?: string;
};

const BASE_PROMPT = `You are an advertising art director. Generate a high-resolution commercial visual that feels premium, layered, and ready for layout experiments. Highlight the hero subject with cinematic lighting, keep ample negative space for copy, and use soft depth for separable layers.`;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateRequest;
    const rawPrompt = body.prompt?.trim();

    if (!rawPrompt) {
      return NextResponse.json(
        { error: "请先输入广告创意描述。" },
        { status: 400 }
      );
    }

    const composedPrompt = `${BASE_PROMPT}\n\nCreative brief: ${rawPrompt}`;

    const result = await generateImage(composedPrompt);
    const dataUrl = await resultToDataUrl(result);
    return NextResponse.json({ image: dataUrl });
  } catch (error) {
    console.error("[generate] error", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "生成主图失败，请稍后再试。",
      },
      { status: 500 }
    );
  }
}
