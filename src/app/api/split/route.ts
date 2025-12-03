import { NextRequest, NextResponse } from "next/server";
import { editImage } from "@/lib/genai";
import { parseDataUrl, resultToDataUrl } from "@/lib/images";

export const dynamic = "force-dynamic";

type SplitRequest = {
  image?: string;
};

const SUBJECT_PROMPT =
  "Isolate the primary hero object or character from this advertisement. Output it on a 100% transparent PNG, keeping clean edges, shadows, and lighting while removing every trace of the background.";

const BACKGROUND_PROMPT =
  "Remove the foreground hero object or character from this advertisement. Rebuild the background faithfully with natural lighting and texture continuity so it can act as a clean canvas layer.";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SplitRequest;
    const image = body.image?.trim();

    if (!image) {
      return NextResponse.json(
        { error: "需要提供要拆分的图片数据。" },
        { status: 400 }
      );
    }

    const parsed = parseDataUrl(image);
    const buffer = parsed.buffer;

    const [subjectResult, backgroundResult] = await Promise.all([
      editImage(new Blob([buffer], { type: parsed.mimeType }), SUBJECT_PROMPT),
      editImage(
        new Blob([buffer], { type: parsed.mimeType }),
        BACKGROUND_PROMPT
      ),
    ]);

    const [subjectLayer, backgroundLayer] = await Promise.all([
      resultToDataUrl(subjectResult),
      resultToDataUrl(backgroundResult),
    ]);

    return NextResponse.json({
      subject: subjectLayer,
      background: backgroundLayer,
    });
  } catch (error) {
    console.error("[split] error", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "拆分涂层失败，请稍后再试。",
      },
      { status: 500 }
    );
  }
}
