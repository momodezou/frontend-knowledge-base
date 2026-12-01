# 大模型 API 集成与流式交互

> AI 应用通常由前端负责交互、后端负责业务控制，再由后端安全地调用大模型
> API。不要把模型密钥直接放在浏览器里。

## 一、AI 应用的基本架构 ⭐⭐⭐

推荐架构：

``` text
Vue / React 前端
      ↓ HTTPS
Node.js 业务后端
      ├── 身份认证与权限校验
      ├── Prompt 和上下文组织
      ├── Token / 费用限制
      ├── 调用大模型 API
      ├── 工具执行与 RAG
      └── 日志和错误处理
              ↓
          模型服务
```

为什么不建议浏览器直接调用模型 API？

因为前端代码和网络请求都能被用户查看。如果把长期 API Key
放在浏览器中，其他人可能复制密钥并消耗你的额度。

## 二、服务端调用模型 API

以 Node.js + TypeScript 为例。先安装官方 SDK：

``` bash
npm install openai
```

在服务端环境变量中配置：

``` text
OPENAI_API_KEY=你的服务端密钥
OPENAI_MODEL=你选择的模型名称
```

简单示例：

``` typescript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function askModel(question: string) {
  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL!,
    input: question
  });

  return response.output_text;
}
```

说明：

- API Key 只存在服务端。
- 模型名称通过环境配置管理，避免散落在业务代码中。
- `response.output_text` 是 SDK 提供的便捷文本读取属性。
- 实际项目应补充输入校验、鉴权、超时、限流和错误处理。
- 示例采用当前 OpenAI Responses API；其他平台的接口和 SDK 结构可能不同。

## 三、前端如何调用自己的后端？

前端不直接访问模型服务，而是调用自己的业务 API：

``` typescript
const response = await fetch("/api/ai/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    message: "请解释什么是 Vue computed"
  })
});

if (!response.ok) {
  throw new Error("AI 请求失败");
}

const result = await response.json();
console.log(result.answer);
```

后端负责：

1.  验证用户是否登录。
2.  校验输入长度和内容。
3.  判断用户是否有使用 AI 功能的权限。
4.  组织 Prompt 和上下文。
5.  调用模型 API。
6.  处理错误和费用。
7.  返回业务需要的数据。

## 四、什么是流式响应（Streaming）？⭐⭐⭐

普通请求通常是模型生成完成后，应用一次性收到完整结果。

流式响应则是模型生成一部分，应用就收到一部分。

``` text
普通请求：
用户发送问题
      ↓
等待模型完整生成
      ↓
一次性返回整段内容

流式请求：
用户发送问题
      ↓
模型生成第一段 → 立即返回
      ↓
模型生成第二段 → 继续返回
      ↓
模型生成第三段 → 继续返回
      ↓
生成结束
```

通俗理解：普通响应像等整封信写完再送来；流式响应像边写边传。

优点：

- 用户更早看到首段内容。
- 长回答的交互体验更自然。
- 可以实时展示生成状态。

需要注意：流式响应并不代表模型思考得更快，只是内容分批传输。

## 五、SSE 的基本原理

SSE（Server-Sent Events）是一种由服务器向浏览器持续推送事件的方式。

服务端通常设置：

``` text
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

消息格式示意：

``` text
data: {"delta":"你好"}

data: {"delta":"，我是 AI 助手"}

data: [DONE]
```

浏览器可以使用 `EventSource` 接收服务端事件，但 `EventSource`
的原生接口不适合直接发送任意 POST 请求体。常见做法是：

- 前端使用 `fetch` 发起 POST。
- 后端以 SSE 格式持续写入响应。
- 前端读取 `ReadableStream` 并解析事件。

如果选择 WebSocket 或其他流式协议，连接和消息处理方式会不同。

## 六、模型流式输出的后端示意

以下是简化逻辑，省略了 Express 路由、断开连接处理和异常分支：

``` typescript
const stream = await client.responses.create({
  model: process.env.OPENAI_MODEL!,
  input: question,
  stream: true
});

for await (const event of stream) {
  if (event.type === "response.output_text.delta") {
    // 把增量文本转发给前端 SSE 响应
    res.write(`data: ${JSON.stringify({ delta: event.delta })}\n\n`);
  }
}

res.end();
```

真实项目还要处理：

- 浏览器断开连接时停止或取消上游请求。
- 模型返回错误事件。
- 超时和连接中断。
- SSE 消息编码与前端解析。
- 防止并发请求过多。
- 记录响应耗时和 Token 用量。

## 七、Structured Outputs 结构化输出

有些业务不需要一段自由文本，而是需要固定字段。

例如让模型提取工单信息：

``` json
{
  "category": "账号问题",
  "priority": "high",
  "summary": "用户无法登录"
}
```

仅仅在 Prompt 中说“请返回 JSON”并不能保证格式始终正确。

更可靠的方式是使用平台提供的 Structured Outputs / JSON Schema
能力，再由应用执行业务校验。

示意 Schema：

``` json
{
  "type": "object",
  "properties": {
    "category": {
      "type": "string",
      "enum": ["账号问题", "订单问题", "其他"]
    },
    "priority": {
      "type": "string",
      "enum": ["low", "normal", "high"]
    },
    "summary": {
      "type": "string"
    }
  },
  "required": ["category", "priority", "summary"],
  "additionalProperties": false
}
```

Schema
约束的是数据结构，不保证模型判断出的业务分类一定正确。服务端仍然需要验证结果。

## 八、错误处理与成本控制

常见错误：

- API Key 无效。
- 账户额度或速率限制。
- 输入超过模型限制。
- 网络超时。
- 模型服务暂时不可用。
- 输出格式不符合业务要求。

建议：

1.  对临时网络错误和限流采用有限次数、带退避的重试。
2.  不要无限重试模型请求。
3.  设置合理超时和最大输出长度。
4.  限制单个用户的调用频率和用量。
5.  记录模型名称、请求耗时、Token 用量和错误码。
6.  对敏感数据进行脱敏，避免把完整隐私内容写入普通日志。
7.  通过预算、限额和告警防止费用失控。

## 九、常见误区与易错点

1.  不要把 API Key 写进 Vue 环境变量或浏览器代码。
2.  前端不能直接决定用户是否有权限使用某个业务工具。
3.  流式响应需要处理断开、超时和错误事件。
4.  SSE 是传输方式，不是模型生成能力。
5.  JSON 输出需要 Schema 和业务校验。
6.  模型名称、API 参数和 SDK 方法会变化，示例要对应当前文档。
7.  不要把用户完整隐私和敏感业务信息无必要地写入日志。
8.  重试要有次数上限，避免重复扣费或重复执行操作。

## 十、面试重点与自测

- [ ] 为什么模型 API 通常应该由后端调用？
- [ ] Vue 前端、Node.js 后端和模型服务分别负责什么？
- [ ] 什么是流式响应？它解决什么问题？
- [ ] SSE 的基本消息格式是什么？
- [ ] 为什么 EventSource 不适合直接发送任意 POST 请求体？
- [ ] Structured Outputs 解决什么问题？
- [ ] JSON Schema 校验和业务校验有什么区别？
- [ ] 模型 API 常见错误有哪些？如何设计重试和限流？
- [ ] 如何记录 AI 功能的成本和延迟？

## 十一、参考资料

- [OpenAI Responses
  API](https://developers.openai.com/api/reference/responses/overview)
- [OpenAI Quickstart](https://developers.openai.com/api/docs/quickstart)
- [OpenAI Streaming
  Responses](https://developers.openai.com/api/docs/guides/streaming-responses)
- [OpenAI Structured
  Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [MDN：Server-Sent
  Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
