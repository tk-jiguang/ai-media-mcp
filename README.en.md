# Jiguang AI — Image & Video Generation MCP Server and API

[![Jiguang AI Media MCP server on Glama](https://glama.ai/mcp/connectors/io.github.tk-jiguang/ai-media/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.tk-jiguang/ai-media)

A hosted (remote) MCP server and REST API that lets AI agents such as Claude Code, Cursor and Codex generate images and videos with models including Seedance, Kling, Veo, Vidu, Wan, Grok, GPT-Image and Nano Banana. Provided by [Jiguang AI](https://vi.91jiguang.com) (极光 AI), the AI creation workbench from TK极光 (TK Jiguang).

- MCP endpoint: `https://vi.91jiguang.com/api/mcp` (Streamable HTTP)
- REST base URL: `https://vi.91jiguang.com/api/v1`
- Auth: `Authorization: Bearer <API key>` — create a key in the [developer center](https://vi.91jiguang.com/developer)
- Billing: pay-as-you-go credits. Listing models and polling tasks are free; creating a task is charged and refunded automatically if it fails
- Live pricing: [model price table](https://vi.91jiguang.com/model-pricing) ([Markdown](https://vi.91jiguang.com/model-pricing.md), prices in credits and CNY)
- One page per model (Chinese): [model catalog](https://vi.91jiguang.com/models) with live price, limits, 7-day success rate and API / MCP examples; [ranked by price per second](https://vi.91jiguang.com/models/top/cheapest-ai-video-models) and [by success rate](https://vi.91jiguang.com/models/top/ai-model-success-rate)
- 400+ copy-ready product image and product video prompts (Chinese): [prompt library](https://vi.91jiguang.com/prompts)
- Full guide for agents (Chinese, always up to date): [agent-guide.md](https://vi.91jiguang.com/api/v1/agent-guide.md)

Nothing to deploy: this repository only contains client configuration, examples and an agent skill. The site, documentation and billing are in Chinese; payment is in CNY.

## Connect via MCP

**Claude Code**

```bash
claude mcp add --transport http ai-media https://vi.91jiguang.com/api/mcp --header "Authorization: Bearer $AI_MEDIA_API_KEY"
```

**Cursor** (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "ai-media": {
      "url": "https://vi.91jiguang.com/api/mcp",
      "headers": { "Authorization": "Bearer <API key>" }
    }
  }
}
```

Other MCP clients use the same URL and header; field names vary by client (`type` may be `http`, `streamableHttp` or `streamable-http`).

## Automatic tool updates

Starting with remote MCP server `1.7.0`, compatible clients can subscribe to server-sent events (SSE) with `GET /api/mcp` and reconnect automatically. When a tool definition changes, these clients receive `notifications/tools/list_changed` and fetch `tools/list` again without user intervention.

Older connections without a subscription may receive the notification on their next tool call. Each client controls when it refreshes its cache. Model listings and `quote_generation` results also include the current generation rules.

## Tools

Connecting and listing tools works without an API key; calling a tool requires one. Every error carries `retryable`, `retry_after_seconds` and `action` (wait and retry / fix the request / switch model / ask the user).

When the user asks for an image, edit, or video, share the model and estimated total credits and submit the requested quantity without asking again. If the user only wants a quote or asks you to wait, stop after quoting.

| Tool | Purpose | Charged |
| --- | --- | --- |
| `list_image_models` / `list_video_models` | Available models and prices (the video catalog is a summary; use `get_model` for one model's full parameter combinations) | No |
| `get_model` | One model's full parameters and options, allowed combinations and complete price table | No |
| `quote_generation` | Dry run before ordering: checks model, assets and parameters by the same rules as a real order and returns the exact credits; creates nothing | No |
| `create_image_generation` / `create_video_generation` | Create a generation task with a stable `idempotency_key` | Yes, refunded on failure |
| `get_balance` | Check remaining credits (every tool result also carries `credits_balance`) | No |
| `get_generation` / `list_generations` | Poll one task (optionally `wait_seconds`, up to 25 s server-side) / list recent tasks | No |
| `prepare_image_upload` | Get an upload URL for a local reference image (public image URLs can be used directly) | No |
| `list_assets` / `delete_asset` / `clear_unused_assets` | List and delete uploaded assets | No |
| `get_webhook` / `set_webhook` / `test_webhook` / `delete_webhook` | Configure completion notifications | No |
| `list_canvases` / `create_canvas` / `get_canvas` | List, create and read canvases | No |
| `import_generation_to_canvas` | Put a finished image or video on a canvas | No |
| `prepare_video_upload` | Get an upload URL for a local MP4 video (viral source video or reference video) | No |
| `prepare_audio_upload` | Get an upload URL for a local audio file (MP3, WAV, M4A, AAC, OGG) to use as reference audio: set the voice, tone or background sound of a video | No |
| `create_viral_breakdown` / `get_viral_breakdown` / `list_viral_breakdowns` | Viral remake: break down a viral product video (hook, per-segment shots / voiceover, selling points, pacing) | 0.19 credits per breakdown, refunded on failure |
| `create_clone_plan` / `get_clone_plan` | Viral remake: rewrite the breakdown into a shot list and video prompt for your own product, then pass it to `create_video_generation` | No |

Models, parameters and prices change; always read them from `list_*_models` (MCP) or `GET /models` (REST) instead of hard-coding.

## REST API

List models → optionally dry-run with `POST /generations?validate_only=true` (free, creates nothing) → create a task → poll `GET /generations/{id}?wait_seconds=20` until `succeeded`, `failed` or `canceled`. See [`examples/quickstart.py`](examples/quickstart.py) (standard library only) and [`examples/quickstart.mjs`](examples/quickstart.mjs) (Node.js 18+). Machine-readable spec: [OpenAPI JSON](https://vi.91jiguang.com/api/v1/openapi.json).

## License

Examples and documentation are released under the [MIT License](LICENSE). API usage is subject to the [terms of service](https://vi.91jiguang.com/terms-of-service).
