---
name: ai-media
description: 用极光 AI 的接口生成图片或视频（商品主图、模特图、场景图、海报、带货短视频等）。当用户要「出图」「改图」「做视频」「图生视频」，并且已经配置了 ai-media MCP 服务或环境变量 AI_MEDIA_API_KEY 时使用。
---

# 极光 AI 图片 / 视频生成

通过极光 AI 的 MCP 服务或 REST 接口生成图片和视频。模型、参数和价格会变化，**每次都先读实时数据，不凭记忆写死**。

## 开始前

1. 先读最新的接入指南：<https://vi.91jiguang.com/api/v1/agent-guide.md>。遇到报错也先重读它。
2. 确认有可用的接入方式：
   - 已配置名为 `ai-media` 的 MCP 服务（地址 `https://vi.91jiguang.com/api/mcp`），优先用 MCP 工具；
   - 否则用 REST 接口 `https://vi.91jiguang.com/api/v1`，请求头 `Authorization: Bearer $AI_MEDIA_API_KEY`。
3. 两种都没有时，请用户到 <https://vi.91jiguang.com/developer> 创建 API Key，不要向用户索要账号密码。

## 流程

1. **查模型**：`list_image_models` / `list_video_models`（REST：`GET /models`）。不扣积分。按用户需求挑模型，读出参数选项和价格。
2. **试算积分**。用 `quote_generation`（REST 用 `?validate_only=true`）试算。用户明确要求出图、改图或做视频时，告知模型、数量和预计总积分后直接提交，指定批量也无需再次询问。用户只询价或要求先看报价时，只返回报价。
3. **创建任务**：`create_image_generation` / `create_video_generation`（REST：`POST /generations`）。
   - MCP 传入稳定的 `idempotency_key`，REST 用请求头 `Idempotency-Key`。
   - 超时重试必须用同一个键和同样的请求，不要重复创建任务。
4. **等结果**：每 5–15 秒用 `get_generation`（REST：`GET /generations/{id}`）查一次；`succeeded`、`failed`、`canceled` 是终态。成功后把 `output.assets[].url` 交给用户，链接可能过期，提醒及时保存。
5. **需要继续编辑时**：用 `create_canvas` 和 `import_generation_to_canvas` 把结果放进画布，把返回的 `board_url` 发给用户。

## 爆款复刻（照着一条爆款视频给用户的商品出视频）

1. 本地 MP4 用 `prepare_video_upload` 上传，再 `create_viral_breakdown`（0.19 积分，需 `confirmed: true`）；用 `get_viral_breakdown` 等到 `succeeded`，把 `markdown` 给用户看。
2. `create_clone_plan` 传 `breakdown_id`、`product_name`、用户的 `selling_points`、`language`、`seconds`（按视频模型支持的时长）和 `product_images`；用 `get_clone_plan` 等结果，把 `result.shots` 讲给用户，要改就带 `current` + `instruction` 再提交。
3. 把 `result.generation.input` 当作 `create_video_generation` 的 `input`，选支持该时长的视频模型，用户已要求出片时，告知模型和预计积分后直接提交。

## 注意

- 每个返回都带 `credits_balance`（当前剩余积分）；单独查用 `get_balance`（REST：`GET /balance`）。402 时 `error.details` 写明还差多少。
- 任务失败看 `error.retryable`：true 可以换新的幂等键原样再提交一次，false 先按 `error.message` 修改。
- 用户要「做完自动通知」时用 `set_webhook` 配置（需要公网 HTTPS 地址），没有服务器就继续查询。
- 参考图是网络图片链接时直接放进 `input.images`，不要先上传；只有本地文件才用 `prepare_image_upload`。
- 图生视频：把成功图片的 URL 放进 `input.images`，再选视频模型。
- API Key 只放环境变量或 MCP 配置里，不写进代码、提交记录、截图或日志。
- 生成失败会自动退回积分，不需要替用户重复提交同一个任务来「补」。
- 实时价格表：<https://vi.91jiguang.com/model-pricing.md>
