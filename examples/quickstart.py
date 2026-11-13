#!/usr/bin/env python3
# 极光 AI 图片生成最小示例：只用 Python 标准库，按最低价挑一个静态图片模型出一张图。
# 用法：export AI_MEDIA_API_KEY=jg_live_...  然后  python3 quickstart.py
# 这段代码与线上 Agent 接入指南里的示例一致：https://vi.91jiguang.com/api/v1/agent-guide.md

import json, os, time, urllib.request

BASE = "https://vi.91jiguang.com/api/v1"
KEY = os.environ["AI_MEDIA_API_KEY"]  # 用户给你的 jg_live_... ，放环境变量，别写进代码仓库

def call(method, path, body=None, idempotency_key=None):
    headers = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(BASE + path, data=data, method=method, headers=headers)
    with urllib.request.urlopen(request) as response:
        return json.load(response)["data"]

# 1. 选模型（不扣分）：这里按最低价挑一个静态图片模型，你也可以按名称、描述自己挑
def is_static_image(m):
    text = (m["name"] + " " + m.get("description", "")).lower()
    return m["type"] == "image" and m["pricing"]["rules"] and "gif" not in text and "动图" not in text

models = [m for m in call("GET", "/models")["data"] if is_static_image(m)]
cheapest_rule = lambda m: min(m["pricing"]["rules"], key=lambda rule: rule["credits"])
model = min(models, key=lambda m: cheapest_rule(m)["credits"])
parameters = dict(cheapest_rule(model).get("when", {}))  # 定价规则里的一组合法参数
for p in model["parameters"]:
    if p.get("required") and p["name"] not in parameters and "default" in p:
        parameters[p["name"]] = p["default"]

# 2. 创建任务（扣分；重试时保持同一个 Idempotency-Key）
task = call("POST", "/generations", {
    "model": model["id"],
    "input": {"prompt": "白色纯棉圆领 T 恤商品主图，正面平铺，纯白背景，柔和棚拍光，面料纹理清晰，电商主图风格，1:1 构图"},
    "parameters": parameters,
}, idempotency_key=f"tee-demo-{int(time.time())}")

# 3. 等结果：终态是 succeeded / failed / canceled
while task["status"] not in ("succeeded", "failed", "canceled"):
    time.sleep(6)
    task = call("GET", f"/generations/{task['id']}")

if task["status"] == "succeeded":
    print([asset["url"] for asset in task["output"]["assets"]])
else:
    print(task["status"], task.get("error"))
