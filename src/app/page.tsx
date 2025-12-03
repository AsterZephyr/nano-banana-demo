"use client";

import { useState } from "react";

type SplitResponse = {
  subject: string;
  background: string;
};

const suggestions = [
  "未来感 AR 眼镜广告，霓虹紫与电蓝主色，夜间城市天台场景",
  "节日口红礼盒，暖金与深红撞色，柔雾背景带散景光点",
  "运动能量饮料，冰块与飞溅液体，极速动感灯带",
];

function downloadImage(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function LayerCard({
  label,
  image,
  description,
}: {
  label: string;
  image?: string | null;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-white/15 bg-white/5 p-4 backdrop-blur">
      <div className="mb-3 flex items-center justify-between text-sm uppercase tracking-wide text-white/70">
        <span>{label}</span>
        {image && (
          <button
            onClick={() => downloadImage(image, `${label}.png`)}
            className="text-xs font-medium text-emerald-300 hover:text-emerald-200"
          >
            下载
          </button>
        )}
      </div>
      <div className="overflow-hidden rounded-2xl bg-black/50">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={label} className="h-64 w-full object-cover" />
        ) : (
          <div className="flex h-64 w-full items-center justify-center text-white/30">
            等待生成…
          </div>
        )}
      </div>
      <p className="mt-3 text-sm text-white/70">{description}</p>
    </div>
  );
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [subjectImage, setSubjectImage] = useState<string | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    setSubjectImage(null);
    setBackgroundImage(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "生成失败");
      }
      setHeroImage(data.image);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请稍后重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSplit = async () => {
    if (!heroImage) return;
    setIsSplitting(true);
    setError(null);
    try {
      const res = await fetch("/api/split", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: heroImage }),
      });
      const data: SplitResponse & { error?: string } = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "拆分失败");
      }
      setSubjectImage(data.subject);
      setBackgroundImage(data.background);
    } catch (err) {
      setError(err instanceof Error ? err.message : "拆分失败，请稍后重试。");
    } finally {
      setIsSplitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white">
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-200">
            双层灵感工坊 Nano Banana Demo
          </p>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
            一键生成广告素材，再用固定 Prompt 拆出“主体 / 背景”两层。
          </h1>
          <p className="mt-3 text-white/70">
            先描述广告灵感，Nano Banana（Gemini 2.5 Flash Image）会生成主视觉；
            随后点击“拆分涂层”，后端会用固化 prompt
            调用模型分别抠出主体、清理背景，方便在 Vercel 上展示涂层拆分能力。
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                className="rounded-full border border-white/20 px-4 py-1 text-sm text-white/80 hover:border-emerald-200 hover:text-emerald-200"
                onClick={() => setPrompt(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="描述广告主题、目标用户、氛围、灯光或想呈现的质感…"
              className="h-32 w-full rounded-2xl border border-white/10 bg-black/30 p-4 text-base text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="flex-1 rounded-full bg-emerald-400 px-6 py-3 text-center text-base font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-900/50 disabled:text-emerald-200/40"
              >
                {isGenerating ? "正在生成..." : "生成主图"}
              </button>
              <button
                onClick={handleSplit}
                disabled={!heroImage || isSplitting}
                className="flex-1 rounded-full border border-white/20 px-6 py-3 text-center text-base font-semibold text-white transition hover:border-emerald-200 hover:text-emerald-200 disabled:cursor-not-allowed disabled:border-white/5 disabled:text-white/30"
              >
                {isSplitting ? "拆分中..." : "拆分涂层"}
              </button>
            </div>
            {error && <p className="text-sm text-red-300">⚠️ {error}</p>}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <LayerCard
            label="主图 Layer 0"
            image={heroImage}
            description="模型根据你的描述生成的广告主视觉。确保构图和氛围符合 brief，再继续拆分。"
          />
          <LayerCard
            label="主体 Layer 1"
            image={subjectImage}
            description="固定 prompt 让 Nano Banana 只保留核心主体，背景保持完全透明，方便直接拖入设计稿。"
          />
          <LayerCard
            label="背景 Layer 2"
            image={backgroundImage}
            description="另一条 prompt 去除了主体并重建背景，保留光影与质感，可单独叠加或做二次编辑。"
          />
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-sm text-white/70 backdrop-blur">
          <h2 className="text-lg font-semibold text-white">提示</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              需要在环境变量里配置 <code>GOOGLE_GENAI_API_KEY</code>，才能调用 Nano
              Banana。
            </li>
            <li>
              所有生成/编辑的图片都会被标注 SynthID 水印，遵循官方使用政策（来源：Google
              Developers Blog，2025-08-26）。
            </li>
            <li>
              你可以继续改造 UI、调整 prompt 或接入上传功能，本 demo 重点在展示“生成 + 固定拆分”的流水线。
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
