#!/usr/bin/env node
// 极光 AI 图片生成最小示例（Node.js 18+，不需要安装依赖）：按最低价挑一个静态图片模型出一张图。
// 用法：export AI_MEDIA_API_KEY=jg_live_...  然后  node quickstart.mjs
// 流程与 Python 版一致：查模型 → 创建任务 → 轮询结果。接口说明：https://vi.91jiguang.com/api/v1/agent-guide.md

const BASE = 'https://vi.91jiguang.com/api/v1';
const KEY = process.env.AI_MEDIA_API_KEY; // 放环境变量，别写进代码仓库
if (!KEY) throw new Error('请先设置环境变量 AI_MEDIA_API_KEY');

async function call(method, path, body, idempotencyKey) {
  const response = await fetch(BASE + path, {
    method,
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(`${method} ${path} 失败（HTTP ${response.status}）：${JSON.stringify(payload.error ?? payload)}`);
  return payload.data;
}

// 1. 选模型（不扣积分）：这里按最低价挑一个静态图片模型，也可以按名称、描述自己挑
const isStaticImage = (model) => {
  const text = `${model.name} ${model.description ?? ''}`.toLowerCase();
  return model.type === 'image' && model.pricing.rules.length > 0 && !text.includes('gif') && !text.includes('动图');
};
const cheapestRule = (model) => model.pricing.rules.reduce((best, rule) => (rule.credits < best.credits ? rule : best));

const models = (await call('GET', '/models')).data.filter(isStaticImage);
if (!models.length) throw new Error('当前账号没有可用的图片模型');
const model = models.reduce((best, item) => (cheapestRule(item).credits < cheapestRule(best).credits ? item : best));
const parameters = { ...(cheapestRule(model).when ?? {}) }; // 定价规则里的一组合法参数
for (const parameter of model.parameters) {
  if (parameter.required && !(parameter.name in parameters) && 'default' in parameter) {
    parameters[parameter.name] = parameter.default;
  }
}
console.log(`使用模型 ${model.name}，预计 ${cheapestRule(model).credits} 积分`);

// 2. 创建任务（扣积分；重试时保持同一个 Idempotency-Key）
let task = await call('POST', '/generations', {
  model: model.id,
  input: { prompt: '白色纯棉圆领 T 恤商品主图，正面平铺，纯白背景，柔和棚拍光，面料纹理清晰，电商主图风格，1:1 构图' },
  parameters,
}, `tee-demo-${Date.now()}`);

// 3. 等结果：终态是 succeeded / failed / canceled
while (!['succeeded', 'failed', 'canceled'].includes(task.status)) {
  await new Promise((resolve) => setTimeout(resolve, 6000));
  task = await call('GET', `/generations/${task.id}`);
}

if (task.status === 'succeeded') {
  console.log(task.output.assets.map((asset) => asset.url));
} else {
  console.log(task.status, task.error);
}
