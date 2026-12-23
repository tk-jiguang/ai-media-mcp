# 极光 AI 图片 / 视频生成 MCP 与 API

[![Jiguang AI Media MCP server on Glama](https://glama.ai/mcp/connectors/io.github.tk-jiguang/ai-media/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.tk-jiguang/ai-media)

> 让 Claude Code、Cursor、Codex、Trae 等 AI Agent 直接调用图片和视频生成模型（Seedance、可灵、Veo、Vidu、Wan、Grok、GPT-Image、Nano Banana 等）的远程 MCP 服务，同一套能力也提供 REST API。由 [极光 AI](https://vi.91jiguang.com)（TK极光旗下的 AI 创作工作台）提供。

**English**: A hosted (remote) MCP server and REST API that lets AI agents generate images and videos with models such as Seedance, Kling, Veo, Vidu, Wan, Grok, GPT-Image and Nano Banana. Pay-as-you-go credits, no local install. See [README.en.md](README.en.md).

- MCP 地址：`https://vi.91jiguang.com/api/mcp`（Streamable HTTP）
- REST 接口：`https://vi.91jiguang.com/api/v1`
- 鉴权：`Authorization: Bearer <API Key>`，API Key 在[开发者中心](https://vi.91jiguang.com/developer)创建
- 计费：按积分。查模型、查任务不扣积分；创建任务才扣，失败自动退回
- 实时价格：[模型价格表](https://vi.91jiguang.com/model-pricing)（[Markdown 版](https://vi.91jiguang.com/model-pricing.md)）
- 给 Agent 读的完整说明：[agent-guide.md](https://vi.91jiguang.com/api/v1/agent-guide.md)（内容随线上更新，以它为准）

这个仓库放的是接入配置、示例代码和一个 Agent Skill。服务本身托管在极光 AI，不需要自己部署。

## 能做什么

| 场景 | 说明 |
| --- | --- |
| 电商商品图 | 商品主图、模特上身图、场景图、海报，支持参考图 |
| 带货短视频 | 文生视频、图生视频，部分模型支持参考视频、参考音频（指定配音、音色或背景声） |
| 放进画布继续改 | 生成结果可以放进极光 AI 创作画布，在网页里接着编辑 |

模型、参数和价格会调整，一律以接口实时返回为准（MCP 的 `list_image_models` / `list_video_models`，或 REST 的 `GET /models`）。

<!-- PRICES:START -->
## 价格示例

下面是 2026-12-23 22:02（北京时间）的工作台价格快照（人民币按「体验档」档位（¥30 = 30 积分）折算，¥1/积分）。模型会上新、下线和调价，**以[实时价格表](https://vi.91jiguang.com/model-pricing)为准**；通过接口调用时，开放了哪些模型、每个模型当前的价格，都以接口 GET /models 的返回为准。

「/次」是每次生成扣的积分；「/张」「/条」是按数量计费，一次生成多张图或多条视频时乘以数量。

**图片模型**

| 模型 | 价格 | 约合人民币 | 分辨率 | 画面比例 | API 模型 ID |
| --- | --- | --- | --- | --- | --- |
| GPT-Image-2.6 GIF动图（也写作 GPT Image 2.6 GIF） | 0.03 积分/次 | ¥0.03 | 1K | 1:1 / 16:9 / 9:16 / 4:3 / 3:4 | `gpt-image-2.6-gif` |
| GPT-Image-2.6 最强（也写作 GPT Image 2.6） | 0.03–0.26 积分/次 | ¥0.03–¥0.26 | 1K / 2K / 4K | 1:1 / 4:3 / 3:4 / 16:9 / 9:16 / 3:2 / 2:3 / 21:9 | `gpt-image-2.6` |
| GPT-Image-2.5-sunburst（也写作 GPT Image 2.5 sunburst） | 0.03–0.26 积分/次 | ¥0.03–¥0.26 | 1K / 2K / 4K | 1:1 / 4:3 / 3:4 / 16:9 / 9:16 / 3:2 / 2:3 / 21:9 | `gpt-image-2.5-sunburst` |
| GPT-Image-2.5-flare 快速（也写作 GPT Image 2.5 flare） | 0.03–0.26 积分/次 | ¥0.03–¥0.26 | 1K / 2K / 4K | 1:1 / 4:3 / 3:4 / 16:9 / 9:16 / 3:2 / 2:3 / 21:9 | `gpt-image-2.5-flare-fast` |
| GPT-Image-2（也写作 GPT Image 2） | 0.03–0.26 积分/张 | ¥0.03–¥0.26 | 1K / 2K / 4K | 1:1 / 3:2 / 2:3 / 4:3 / 3:4 / 16:9 / 9:16 / 21:9 | `unified-gpt-image-2` |
| Nano Banana 2.1 | 0.07–0.32 积分/张 | ¥0.07–¥0.32 | 1K / 2K / 4K | 1:1 / 16:9 / 9:16 / 4:3 / 3:4 / 3:2 / 2:3 / 21:9 | `nano-banana-2.1` |
| Gemini 3.1 Flash Image | 0.07–0.32 积分/张 | ¥0.07–¥0.32 | 1K / 2K / 4K | 1:1 / 4:3 / 3:4 / 16:9 / 9:16 | `unified-gemini-3.1-flash-image` |
| Seedream 5.5 | 0.12–0.22 积分/次 | ¥0.12–¥0.22 | 2K | 1:1 / 4:3 / 3:4 / 16:9 / 9:16 / 3:2 / 2:3 / 21:9 / 20:3 | `seedream-5.5` |
| Muse Image 2.0 | 0.13–0.23 积分/次 | ¥0.13–¥0.23 | 2K | 1:1 / 4:3 / 3:4 / 16:9 / 9:16 / 3:2 / 2:3 / 5:4 / 4:5 / 21:9 | `muse-image-2.0` |
| Nano Banana 3 | 0.17–0.8 积分/张 | ¥0.17–¥0.8 | 1K / 2K / 4K / 8K | 1:1 / 16:9 / 9:16 / 4:3 / 3:4 / 3:2 / 2:3 / 21:9 | `nano-banana-3` |

**视频模型**

| 模型 | 价格 | 约合人民币 | 折合每秒 | 时长 | 分辨率 | 画面比例 | API 模型 ID |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Grok1.5 Pro（也写作 Grok 1.5 Pro） | 0.3–2.6 积分/次 | ¥0.3–¥2.6 | ¥0.10/秒 | 3–15 秒 | 480p / 720p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 / 3:2 / 2:3 | `unified-grok-1.5-pro` |
| MiniMax H3 | 0.65–1.5 积分/次 | ¥0.65–¥1.5 | ¥0.07/秒 | 5–15 秒 | 480p / 768p | 9:16 / 1:1 / 3:4 / 4:3 / 16:9 / 2:3 / 3:2 / 21:9 | `unified-minimaxh3` |
| Gemini Omni 1.2（有水印） | 0.7–1.25 积分/条 | ¥0.7–¥1.25 | ¥0.08/秒 | 4–15 秒 | 720p | 16:9 / 9:16 | `gemini-omni-1.2` |
| Gemini Omni 1.2（无水印） | 0.7–1.25 积分/条 | ¥0.7–¥1.25 | ¥0.08/秒 | 4–15 秒 | 720p | 16:9 / 9:16 | `gemini-omni-1.2-2` |
| Veo 3.1 Lite | 0.9 积分/条 | ¥0.9 | ¥0.11/秒 | 8 秒 | 720p | 16:9 / 9:16 | `unified-veo-3.1-lite` |
| Seedance2.0-Mini（也写作 Seedance 2.0 Mini） | 1–2.5 积分/次 | ¥1–¥2.5 | ¥0.10/秒 | 5–15 秒 | 720p / 480p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 / 21:9 | `unified-seedance-2.0-mini` |
| Muse 2.0 | 1–3.3 积分/次 | ¥1–¥3.3 | ¥0.10/秒 | 5–30 秒 | 720p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 | `muse` |
| Seedance2.0 Fast 特价版 | 1.25 积分/次 | ¥1.25 | ¥0.08/秒 | 5–15 秒 | 720p | 9:16 | `seedance-2.0-fast-2` |
| Seedance2.0 满血 特价版 | 1.25 积分/次 | ¥1.25 | ¥0.08/秒 | 5–15 秒 | 720p | 9:16 | `seedance-2.0-pro-2` |
| Seedance2.0-Mini 特价版 | 1.25 积分/次 | ¥1.25 | ¥0.08/秒 | 5–15 秒 | 720p | 9:16 | `seedance-2.0-mini-2` |
| HappyWan | 1.4–36 积分/次 | ¥1.4–¥36 | ¥0.22/秒 | 4–45 秒 | 480p / 720p / 1080p | 16:9 / 9:16 | `happywan` |
| Vidu Q4 | 1.5 积分/次 | ¥1.5 | ¥0.15/秒 | 4–10 秒 | 720p | 16:9 / 9:16 | `vidu-q4` |
| Seedance2.0 满血（也写作 Seedance 2.0） | 1.5–5.5 积分/次 | ¥1.5–¥5.5 | ¥0.19/秒 | 4–15 秒 | 720p / 480p | 21:9 / 16:9 / 4:3 / 1:1 / 3:4 / 9:16 | `seedance-2.0-pro` |
| Seedance 2.0满血 (升级加速) | 1.5–5.5 积分/次 | ¥1.5–¥5.5 | ¥0.19/秒 | 4–15 秒 | 720p / 480p | 16:9 / 9:16 | `seedance-2.0-pro-turbo` |
| Seedance2.5 Flash（也写作 Seedance 2.5 Flash） | 1.5–8.5 积分/次 | ¥1.5–¥8.5 | ¥0.19/秒 | 5–30 秒 | 720p / 480p | 16:9 / 9:16 / 1:1 / 3:4 | `seedance-2.5-flash` |
| 可灵 4.5（也写作 Kling 4.5） | 1.55–33.75 积分/次 | ¥1.55–¥33.75 | ¥0.27/秒 | 4–45 秒 | 480p / 1080p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 / 21:9 | `kling-4.5` |
| Grok1.5 标准版（也写作 Grok 1.5） | 1.75 积分/次 | ¥1.75 | ¥0.12/秒 | 6–15 秒 | 480p / 720p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 | `grok-1.5-standard` |
| 可灵 4.0 Flash（也写作 Kling 4.0 Flash） | 1.75 积分/次 | ¥1.75 | ¥0.18/秒 | 4–10 秒 | 720p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 | `kling-4.0-flash` |
| Seedance2.6 Flash（也写作 Seedance 2.6 Flash） | 1.75–8.25 积分/次 | ¥1.75–¥8.25 | ¥0.28/秒 | 4–30 秒 | 720p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 | `seedance-2.6-flash` |
| Seedance2.0 Fast（也写作 Seedance 2.0 Fast） | 2–2.5 积分/次 | ¥2–¥2.5 | ¥0.13/秒 | 4–15 秒 | 720p / 480p | 16:9 / 9:16 / 1:1 / 3:4（3:4 仅 5–15 秒） | `seedance-2.0-fast` |
| Seedance2.5（也写作 Seedance 2.5） | 2–36 积分/次 | ¥2–¥36 | ¥0.34/秒 | 5–30 秒 | 720p / 480p / 1080p | 16:9 / 9:16 / 1:1 / 3:4 | `seedance-2.5` |
| Wan 3.0（也写作 万相 3.0） | 2.1–14.25 积分/次 | ¥2.1–¥14.25 | ¥0.32/秒 | 5–30 秒 | 480p / 720p | 16:9 / 9:16 | `wan-3.0` |
| Seedance2.6（也写作 Seedance 2.6） | 2.2–11.25 积分/次 | ¥2.2–¥11.25 | ¥0.38/秒 | 4–30 秒 | 720p | 16:9 / 9:16 / 1:1 / 4:3 / 3:4 | `seedance-2.6` |
| Seedance2.6 Flash 按次 | 5.25 积分/次 | ¥5.25 | ¥0.18/秒 | 5–30 秒 | 720p | 16:9 / 9:16 | `seedance-2.6-flash-per-task` |
| Seedance2.5 特价版 | 5.5 积分/次 | ¥5.5 | ¥0.18/秒 | 5–30 秒 | 720p | 9:16 / 1:1 / 3:4 / 4:3 / 16:9 / 21:9 / auto | `seedance-2.5-2` |
| MAGI-2（也写作 MAGI 2） | 6.25–6.75 积分/次 | ¥6.25–¥6.75 | ¥0.21/秒 | 5–30 秒 | 720p / 1080p | 9:16 / 16:9 / 3:4 | `magi-2` |
| Seedance2.6 按次 | 7 积分/次 | ¥7 | ¥0.23/秒 | 5–30 秒 | 720p | 16:9 / 9:16 / 1:1 | `seedance-2.6-per-task` |
| Seedance2.5 按次 | 9.5–16 积分/次 | ¥9.5–¥16 | ¥0.53/秒 | 5–30 秒 | 720p | 16:9 / 9:16 / 1:1 / 3:4 | `seedance-2.5-per-task` |

<!-- PRICES:END -->

<!-- MODELS:START -->
## 每个模型一页

同一代模型的官方版、特价版、按秒、按次归在一页：实时价格、时长和分辨率、近 7 天成功率、API 和 MCP 调用示例都在上面。全部模型见[模型目录](https://vi.91jiguang.com/models)。

- 视频模型：[Seedance 2.6（即梦）](https://vi.91jiguang.com/models/seedance-2-6)、[Seedance 2.5（即梦）](https://vi.91jiguang.com/models/seedance-2-5)、[Seedance 2.0（即梦）](https://vi.91jiguang.com/models/seedance-2-0)、[Gemini Omni 1.2](https://vi.91jiguang.com/models/gemini-omni-1-2)、[可灵 4.5（Kling 4.5 Preview）](https://vi.91jiguang.com/models/kling-4-5)、[可灵 4.0（Kling 4.0 Flash）](https://vi.91jiguang.com/models/kling-4-0)、[Veo 3.1（Google Veo 3.1 Lite）](https://vi.91jiguang.com/models/veo-3-1)、[Wan 3.0（万相 3.0）](https://vi.91jiguang.com/models/wan-3-0)、[HappyWan](https://vi.91jiguang.com/models/happywan)、[Grok 1.5（Grok Imagine Video 1.5）](https://vi.91jiguang.com/models/grok-imagine-video-1-5)、[Vidu Q4](https://vi.91jiguang.com/models/vidu-q4)、[MiniMax H3](https://vi.91jiguang.com/models/minimax-h3)、[Muse 2.0（Muse Video 2）](https://vi.91jiguang.com/models/muse-video-2)、[MAGI-2](https://vi.91jiguang.com/models/magi-2)
- 图片模型：[GPT-Image-2.6](https://vi.91jiguang.com/models/gpt-image-2-6)、[GPT-Image-2.5](https://vi.91jiguang.com/models/gpt-image-2-5)、[GPT-Image-2](https://vi.91jiguang.com/models/gpt-image-2)、[Nano Banana 3](https://vi.91jiguang.com/models/nano-banana-3)、[Nano Banana 2.1](https://vi.91jiguang.com/models/nano-banana-2-1)、[Gemini 3.1 Flash Image（Nano Banana 2）](https://vi.91jiguang.com/models/gemini-3-1-flash-image)、[Seedream 5.5（即梦 / 豆包）](https://vi.91jiguang.com/models/seedream-5-5)、[Muse Image 2.0](https://vi.91jiguang.com/models/muse-image-2)

不知道选哪个，看榜单（按实时价格和近 7 天真实订单排）：

- [每秒最便宜的 AI 视频模型](https://vi.91jiguang.com/models/top/cheapest-ai-video-models)：按 720P 每秒标价从低到高排，480P、1080P 另列，附 5 到 45 秒各选哪个最省
- [一次能出最长视频的 AI 模型](https://vi.91jiguang.com/models/top/longest-ai-video-models)：一次生成 20 秒以上的视频模型，按最长时长排，写清最长那一条要多少钱
- [支持参考视频的 AI 视频模型](https://vi.91jiguang.com/models/top/reference-video-models)：能传几条参考视频、最长几秒、要不要另外加钱，一张表比完
- [按次计费的 AI 视频模型](https://vi.91jiguang.com/models/top/pay-per-clip-video-models)：选几秒都是同一个价的视频模型，附做到多长才比按时长计价的版本省
- [每张最便宜的 AI 图片模型](https://vi.91jiguang.com/models/top/cheapest-ai-image-models)：按 2K 一张的标价从低到高排，1K、4K 和原图直出的价格放在同一行
- [AI 模型成功率和出片时间排行](https://vi.91jiguang.com/models/top/ai-model-success-rate)：近 7 天真实订单的成功率、单量和出片时间，视频和图片分开排

提示词没头绪，可以抄[电商提示词库](https://vi.91jiguang.com/prompts)：四百多条商品图和带货视频提示词，都带示例图或成片，不用登录就能复制。

<!-- MODELS:END -->

## 接入：MCP（推荐）

先在[开发者中心](https://vi.91jiguang.com/developer)创建 API Key，放进环境变量 `AI_MEDIA_API_KEY`（不要写进代码仓库、截图或日志）。开发者中心也可以选好 Agent 后一键复制带 Key 的接入指令。

**Claude Code**

```bash
claude mcp add --transport http ai-media https://vi.91jiguang.com/api/mcp --header "Authorization: Bearer $AI_MEDIA_API_KEY"
```

**Cursor**（`.cursor/mcp.json` 或全局 `~/.cursor/mcp.json`）

```json
{
  "mcpServers": {
    "ai-media": {
      "url": "https://vi.91jiguang.com/api/mcp",
      "headers": { "Authorization": "Bearer <API Key>" }
    }
  }
}
```

**其他支持 MCP 的客户端**（通用写法）

```json
{
  "mcpServers": {
    "ai-media": {
      "type": "http",
      "url": "https://vi.91jiguang.com/api/mcp",
      "headers": { "Authorization": "Bearer <API Key>" }
    }
  }
}
```

不同客户端的字段名略有差异：`type` 可能写作 `http`、`streamableHttp` 或 `streamable-http`，地址字段可能叫 `url` 或 `httpUrl`，按各自的配置格式来。

### 工具自动更新

从远程 MCP 服务 `1.7.0` 起，支持自动刷新的客户端通过 `GET /api/mcp` 订阅 SSE 事件，断线后自动续连。工具定义变更时，客户端收到 `notifications/tools/list_changed` 后重新调用 `tools/list`，无需用户手动重连。

未订阅的旧连接也可能在下次调用工具时收到通知。缓存何时刷新取决于客户端。模型目录和 `quote_generation` 试算结果也会带上当前生成规则。

### MCP 工具

不带 API Key 也能连接、列出全部工具（方便先看能做什么）；真正调用工具时必须带 Key，没带会返回中文提示告诉你去哪里拿。每个报错都带 `retryable`、`retry_after_seconds` 和 `action`（等一等重试 / 改参数 / 换模型 / 问用户），Agent 照着做就行。

| 工具 | 用途 | 是否扣积分 |
| --- | --- | --- |
| `list_image_models` / `list_video_models` | 查可用模型和价格（视频目录是摘要，单个模型的完整参数组合用 `get_model`） | 否 |
| `get_model` | 查一个模型的全部参数和可选值、能用的参数组合、完整价格表 | 否 |
| `quote_generation` | 下单前试算：按真下单的规则检查模型、素材和参数，算出这一单要扣的准确积分，不建单 | 否 |
| `create_image_generation` / `create_video_generation` | 创建生成任务，传入稳定的 `idempotency_key` | 是，失败退回 |
| `get_balance` | 查剩余积分（每个工具的返回里也带 `credits_balance`） | 否 |
| `get_generation` / `list_generations` | 查一个任务的进度和结果（可带 `wait_seconds`，最多在服务端等 25 秒再返回）/ 列出最近的任务 | 否 |
| `prepare_image_upload` | 参考图是本地文件时申请上传地址；网络图片链接直接用，不必上传 | 否 |
| `list_assets` / `delete_asset` / `clear_unused_assets` | 查看、删除上传过的素材 | 否 |
| `get_webhook` / `set_webhook` / `test_webhook` / `delete_webhook` | 配置任务完成通知 | 否 |
| `list_canvases` / `create_canvas` / `get_canvas` | 画布列表、新建、读取 | 否 |
| `import_generation_to_canvas` | 把成功的图片或视频放进画布 | 否 |
| `prepare_video_upload` | 本地 MP4 视频申请上传地址（爆款原片、参考视频） | 否 |
| `prepare_audio_upload` | 本地音频申请上传地址（MP3、WAV、M4A、AAC、OGG），当参考音频用：给成片指定配音、音色或背景声 | 否 |
| `create_viral_breakdown` / `get_viral_breakdown` / `list_viral_breakdowns` | 爆款复刻：拆解一条爆款带货视频（钩子、分段画面/口播、卖点、节奏） | 拆解 0.19 积分/条，失败退回 |
| `create_clone_plan` / `get_clone_plan` | 爆款复刻：照着拆解给自己的商品写镜头表和出片提示词，再交给 `create_video_generation` | 否 |

## 接入：REST API

三步：查模型 → 创建任务 → 轮询结果。完整示例见 [`examples/`](examples)。

```bash
# 1. 查模型（不扣积分）
curl "https://vi.91jiguang.com/api/v1/models" -H "Authorization: Bearer $AI_MEDIA_API_KEY"

# 1.5 试算（不扣积分、不建单）：同样的请求体加 ?validate_only=true，返回要扣的积分（credits）和余额够不够（enough_credits）
curl -X POST "https://vi.91jiguang.com/api/v1/generations?validate_only=true" \
  -H "Authorization: Bearer $AI_MEDIA_API_KEY" -H "Content-Type: application/json" \
  -d '{ "model": "<模型 id>", "input": { "prompt": "白色纯棉圆领 T 恤商品主图，纯白背景，1:1 构图" }, "parameters": {} }'

# 2. 创建任务（扣积分；重试时保持同一个 Idempotency-Key）
curl -X POST "https://vi.91jiguang.com/api/v1/generations" \
  -H "Authorization: Bearer $AI_MEDIA_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: demo-001" \
  -d '{ "model": "<第 1 步返回的模型 id>", "input": { "prompt": "白色纯棉圆领 T 恤商品主图，纯白背景，1:1 构图" }, "parameters": {} }'

# 3. 查结果，直到 status 为 succeeded / failed / canceled；带 wait_seconds 会在服务端等最多 25 秒，少轮询几次
curl "https://vi.91jiguang.com/api/v1/generations/<任务 id>?wait_seconds=20" -H "Authorization: Bearer $AI_MEDIA_API_KEY"
```

- [`examples/quickstart.py`](examples/quickstart.py)：只用 Python 标准库，按最低价挑一个图片模型出一张图
- [`examples/quickstart.mjs`](examples/quickstart.mjs)：Node.js 18+ 版本
- 接口定义：[OpenAPI JSON](https://vi.91jiguang.com/api/v1/openapi.json)；文档：[developers/docs](https://vi.91jiguang.com/developers/docs)

## Agent Skill

[`skills/ai-media/SKILL.md`](skills/ai-media/SKILL.md) 是一份可以放进 Claude Code 等支持 Skill 的 Agent 里的技能说明：涵盖模型选择、积分试算和结果交付。用户明确要求生成时，告知模型和预计总积分后直接提交。只询价时只返回报价。

## 常见问题

**需要自己部署吗？** 不需要。MCP 服务和接口都托管在极光 AI，这个仓库只有配置和示例。

**多少钱？** 按积分计费，每个模型每次生成的积分和人民币参考价见[模型价格表](https://vi.91jiguang.com/model-pricing)，数据实时生成。

**生成失败会扣积分吗？** 不会，失败自动退回。

**参考图要先上传吗？** 网络图片链接（任何公开可访问的 http(s) 地址）直接放进 `input.images`；只有本地文件才需要先申请上传地址。

**和 TK极光插件是什么关系？** 同一家的两个产品。TK极光插件是 TikTok Shop 商家后台里用的浏览器插件（商品机会提报、秒杀活动批量创建、选品采集等），官网 <https://www.91jiguang.com>；极光 AI 是 AI 创作工作台和这套开发者接口。

## 链接

- 极光 AI 工作台：<https://vi.91jiguang.com>
- 模型价格表：<https://vi.91jiguang.com/model-pricing>
- 模型目录：<https://vi.91jiguang.com/models>
- 电商提示词库：<https://vi.91jiguang.com/prompts>
- 接口文档：<https://vi.91jiguang.com/developers/docs>
- Agent 接入指南：<https://vi.91jiguang.com/api/v1/agent-guide.md>
- TK极光官网：<https://www.91jiguang.com>
- 问题反馈：在本仓库提 Issue，或加客服微信 TK-Lxy1

## 许可

示例代码和文档以 [MIT](LICENSE) 许可发布。调用接口产生的费用和内容合规由调用方负责，使用前请阅读[服务条款](https://vi.91jiguang.com/terms-of-service)。
