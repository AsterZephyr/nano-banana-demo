const apiKey = process.env.TUZI_API_KEY;

if (!apiKey) {
  throw new Error(
    "缺少 TUZI_API_KEY，请在环境变量中配置 (https://api.tu-zi.com 控制台获取)"
  );
}

const baseUrl = process.env.TUZI_API_BASE ?? "https://api.tu-zi.com/v1";
const imageModel =
  process.env.TUZI_IMAGE_MODEL ?? "gemini-3-pro-image-preview";
const imageSize = process.env.TUZI_IMAGE_SIZE ?? "1024x1024";

type TuziImageResponseItem = {
  b64_json?: string | null;
  url?: string | null;
};

async function requestJson<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Tuzi API 请求失败");
  }

  return (await response.json()) as T;
}

export async function generateImage(prompt: string) {
  const result: { data?: TuziImageResponseItem[] } = await requestJson(
    "/images/generations",
    {
      model: imageModel,
      prompt,
      size: imageSize,
      response_format: "b64_json",
      n: 1,
    }
  );

  const item = result.data?.[0];
  if (!item) {
    throw new Error("Tuzi API 未返回图片数据");
  }
  return item;
}

export async function editImage(
  imageBlob: Blob,
  prompt: string
): Promise<TuziImageResponseItem> {
  const formData = new FormData();
  formData.append("model", imageModel);
  formData.append("prompt", prompt);
  formData.append("response_format", "b64_json");
  formData.append("image", imageBlob, "source.png");

  const response = await fetch(`${baseUrl}/images/edits`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Tuzi API 编辑图片失败");
  }

  const data: { data?: TuziImageResponseItem[] } = await response.json();
  const item = data.data?.[0];
  if (!item) {
    throw new Error("Tuzi API 未返回编辑后的图片");
  }
  return item;
}

export type TuziImageResult = TuziImageResponseItem;
