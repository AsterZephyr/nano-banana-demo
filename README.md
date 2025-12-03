# 双层灵感工坊 · Nano Banana 涂层拆分 Demo

一个可以直接部署到 Vercel 的轻量级前后端示例，展示如何通过 Nano Banana 2（`gemini-3-pro-image-preview`，图兹 API 版本）完成“广告主图生成 + 固定 Prompt 涂层拆分”的交互式流程。

## 功能速览
- ✏️ 输入广告创意 brief，调用 `/api/generate` 生成高质感主图。
- ⚡ 一键调用 `/api/split`，用固定 prompt 生成“主体”与“背景”两层。
- 🪄 前端实时预览三张图，并提供下载按钮，方便在演示或汇报中展示“涂层拆分能力”。
- 📓 `build-log.md` 记录了从搭建到集成的过程，便于继续扩展。

## 本地开发
1. 安装依赖
   ```bash
   npm install
   ```
2. 复制 env 模板并填入 [图兹 Tuzi API](https://api.tu-zi.com) 获取的鉴权信息（`sk-***`）：
   ```bash
   cp .env.example .env.local
   # 打开 .env.local，设置 TUZI_API_KEY / TUZI_API_BASE / TUZI_IMAGE_MODEL 等
   ```
3. 启动开发服务器
   ```bash
   npm run dev
   ```
4. 访问 [http://localhost:3000](http://localhost:3000) 体验 demo。

## 主要技术点
- **模型调用**：后端直接请求 Tuzi API（OpenAI 兼容），默认使用 `gemini-3-pro-image-preview`。`/api/generate` 走 `/images/generations`，`/api/split` 走 `/images/edits` 并发送固定 prompt。
- **Prompt 设计**：
  - 主图提示词强调“商业灯光 + 可分离层”的构图。
  - 主体图层提示词要求输出透明 PNG，仅保留核心物件。
  - 背景图层提示词则让模型移除主体并重建环境光影。
- **前端体验**：App Router + Tailwind。提供建议 prompt、状态提示、错误处理以及下载按钮，方便在 Vercel 上即刻演示。

## 部署到 Vercel
1. 推送代码到自己的仓库。
2. 在 Vercel 创建新项目时选择该仓库。
3. 在 Vercel Project Settings → Environment Variables 中新增 `TUZI_API_KEY`（以及可选的 `TUZI_API_BASE`、`TUZI_IMAGE_MODEL` 等）。
4. 触发部署即可获得一个可分享的在线 demo 链接。

## 参考资料
- Tuzi Wiki: *香蕉2｜gemini-3-pro-image-preview 快速入门*。
- Google Developers Blog: *Introducing Gemini 2.5 Flash Image (Nano Banana)*, 2025‑08‑26。

欢迎在此基础上继续拓展，例如：加入图片上传、更多涂层逻辑、或把拆分结果推送到设计工具。🎨
