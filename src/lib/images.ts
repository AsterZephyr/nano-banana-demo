import { Buffer } from "node:buffer";
import type { TuziImageResult } from "./genai";

export async function resultToDataUrl(result: TuziImageResult): Promise<string> {
  if (result?.b64_json) {
    return `data:image/png;base64,${result.b64_json}`;
  }

  if (result?.url) {
    const response = await fetch(result.url);
    if (!response.ok) {
      throw new Error("下载图片失败");
    }
    const contentType =
      response.headers.get("content-type") ?? "image/png";
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    return `data:${contentType};base64,${base64}`;
  }

  throw new Error("没有找到可用的图片数据");
}

export function parseDataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    throw new Error("图片数据格式不正确");
  }

  const mimeType = match[1];
  const base64 = match[2];
  const buffer = Buffer.from(base64, "base64");

  return {
    mimeType,
    base64,
    buffer,
  };
}
