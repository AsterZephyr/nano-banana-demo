# Build Log — 双层灵感工坊

## 2025-12-02
- Bootstrapped project with `create-next-app` (App Router, TypeScript, Tailwind) under `/Users/hxz/code/nano-banana-demo`.
- Gathered Nano Banana (Gemini 2.5 Flash Image) references:
  - Google Developers blog post (2025-08-26) describing Nano Banana capabilities, pricing, and positioning as Gemini 2.5 Flash Image.  
  - Gemini API docs section “Image generation with Gemini (aka Nano Banana & Nano Banana Pro)” covering JS/Python usage for text-to-image and editing APIs.
- Goal alignment: demo should stay lightweight, deployable on Vercel, and highlight a 2-step workflow — image generation + fixed-prompt layer splitting to showcase “涂层拆分能力”.
- Upcoming tasks: wire up `/api/generate` & `/api/split` routes using `@google/genai`, craft reusable prompts for background/subject isolation, build UI to preview three layers, and document env setup.

## 2025-12-02（continued）
- 安装 `@google/genai`，在 `src/lib` 中封装 `genAI` 客户端与图片工具函数（解析 data URL、提取 base64 返回值）。
- 实现 `/api/generate` 与 `/api/split`：前者负责主图生成，后者用两条固化 prompt 分别提取主体与背景，均返回 data URL 供前端直接展示。
- 重写 `app/page.tsx`，加入 prompt 输入、建议模板、状态提示以及三张图的展示卡片；支持一键下载生成的 PNG。
- 更新 `layout`、`README`、`.env.example`、`build-log.md` 等文档，确保部署者只需提供 `GOOGLE_GENAI_API_KEY` 即可运行。

## 2025-12-03
- 根据 Tuzi Wiki 的“香蕉2｜gemini-3-pro-image-preview 快速入门”文档，将模型调用切换为 Tuzi API（OpenAI 兼容）。
- 移除 `@google/genai` 依赖，新增 `generateImage` / `editImage` 封装，分别映射 `/images/generations` 与 `/images/edits`。
- 改造图片工具，支持 Tuzi 响应格式（`b64_json` / `url`）以及将 data URL 转回 `Blob` 供表单上传。
- 更新 `.env.example`、`README.md`、API Route，使 Vercel 仅需配置 `TUZI_API_KEY` 即可调用 nano banana 2。
