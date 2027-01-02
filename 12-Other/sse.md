SSE（Server-Sent Events，服务器发送事件）是一种非常适合 AI 聊天、实时数据推送的通信技术。

结合你正在开发的 **AI Knowledge Hub**，我从原理、通信流程、前后端实现、代码解析、异常处理几个方面讲解。

先理解一句话：

**SSE 就是客户端发送一次请求，服务器保持连接，然后不断把生成的内容分批推送给客户端。**

例如，你向 AI 提问：

> 请解释一下 JavaScript 的闭包。

AI 并不是必须等到整段答案生成完毕才返回，而是可以这样推送：

```
第 1 次：闭包是 JavaScript 中的一种机制。
第 2 次：它允许函数访问外部作用域中的变量。
第 3 次：即使外部函数已经执行完毕……
第 4 次：这些变量仍然可以被内部函数访问。
```

前端每收到一部分，就立即显示一部分。

这就是 AI 聊天中常见的打字机效果。

# **一、SSE 的基本原理**

先看普通 HTTP 请求和 SSE 的区别。

## **1. 普通 HTTP 请求**

普通请求通常是这样的：

**普通 HTTP 请求**

**客户端**

发送请求

**服务器处理请求**

处理完成后返回完整结果

**客户端接收完整响应**

响应结束，连接释放

例如：

```
POST /api/users
Content-Type: application/json

{
  "name": "Tom"
}
```

服务器处理完成后返回：

```
{
  "id": 1,
  "name": "Tom"
}
```

客户端一次性接收完整 JSON。

## **2. SSE 请求**

SSE 则不一样。

**SSE 长连接通信**

**客户端发送请求**

**服务器开始生成 AI 答案**

持续推送数据

**事件 1**

已接收

闭包是 JavaScript 中的一种机制。

**事件 2**

已接收

它允许函数访问外部作用域变量。

**事件 3**

已接收

即使外部函数执行完毕……

**客户端实时展示内容**

服务器发送结束事件后关闭响应

这里有一个关键区别：

普通 HTTP 是请求一次、返回一次完整结果。

SSE 是请求一次、服务器可以连续发送多个事件，直到响应结束。

严格来说，SSE 是基于 HTTP 的单向服务器推送机制：数据从服务器流向客户端，而不是双向实时通信。

# **二、SSE 的通信协议是什么？**

SSE 并不是随便返回一段文本，它有自己的数据格式。

例如服务器发送：

```
event: message.delta
data: {"delta":"闭包是 JavaScript 中的一种机制"}

event: message.delta
data: {"delta":"它允许函数访问外部作用域的变量"}

event: message.completed
data: {"messageId":"123","finishReason":"stop"}
```

这段内容有几个重要部分。

| 字段      | 作用               |
| ------- | ---------------- |
| `event` | 事件名称，用来区分不同类型的消息 |
| `data`  | 具体传输的数据          |
| `id`    | 事件 ID，可用于断线恢复    |
| `retry` | 建议客户端断线后等待多久再重连  |

特别注意：

**每个事件必须以一个空行结束，也就是&#x20;**`\n\n`**。**

例如：

```
data: 第一条消息\n\n
data: 第二条消息\n\n
```

如果没有最后的空行，客户端可能不会立即触发事件。

另外，SSE 支持注释形式的心跳：

```
: ping
```

它可以帮助保持连接活跃，避免某些代理或网络设备因为长时间没有数据而关闭连接。

这些都是 SSE 协议本身的规定。

[image](https://www.google.com/s2/favicons?domain=https://developer.mozilla.org\&sz=32)

MDN+1



# **三、为什么 AI 项目使用 fetch，而不是 EventSource？**

这是实际开发中很容易遇到的问题。

浏览器原生提供了 `EventSource` API：

```
const eventSource = new EventSource('/api/stream');

eventSource.onmessage = (event) => {
  console.log(event.data);
};

eventSource.onerror = (error) => {
  console.error(error);
};

// 关闭连接
eventSource.close();
```

看起来很简单，但它有一些限制：

| 对比      | EventSource | Fetch + ReadableStream |
| ------- | ----------- | ---------------------- |
| GET 请求  | 支持          | 支持                     |
| POST 请求 | 不支持         | 支持                     |
| 自定义请求头  | 不支持         | 支持                     |
| 请求 Body | 不支持         | 支持                     |
| 接收流式数据  | 支持          | 支持                     |
| 自动重连    | 支持          | 需要自己实现                 |
| 主动取消    | close()     | AbortController        |

原生 EventSource 适合简单的服务端消息推送。

但 AI 聊天通常需要：

- POST 提交用户问题。
- 携带对话 ID。
- 携带用户身份认证信息。
- 传递附件、模型参数等请求内容。
- 控制请求取消。

因此，你的 AI Knowledge Hub 使用 `fetch + ReadableStream` 更合适。

[image](https://www.google.com/s2/favicons?domain=https://developer.mozilla.org\&sz=32)

MDN+1



# **四、结合你的项目实现 SSE**

你的项目目前采用的接口设计是：

```
POST /api/v1/conversations/:id/messages/stream
```

我们按照这个接口来理解整个实现。

## **1. 前端发送请求**

首先，用户在聊天页面输入：

```
什么是 JavaScript 闭包？
```

Vue 前端调用接口：

```
const controller = new AbortController();

const response = await fetch(
  `/api/v1/conversations/${conversationId}/messages/stream`,
  {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream',
      'Authorization': `Bearer ${token}`,
    },

    body: JSON.stringify({
      content: '什么是 JavaScript 闭包？',
    }),

    signal: controller.signal,
  }
);
```

这里重点理解三个东西。

**① Accept**

```
'Accept': 'text/event-stream'
```

告诉服务器：我希望接收 SSE 格式的数据。

**② body**

```
body: JSON.stringify({
  content: '什么是 JavaScript 闭包？',
})
```

把用户问题传递给服务器。

**③ signal**

```
signal: controller.signal
```

用于控制请求。

例如用户点击停止按钮：

```
controller.abort();
```

浏览器会取消当前请求。

## **2. 前端读取流式数据**

这是 SSE 前端实现最核心的部分。

普通 Fetch 请求通常这样获取结果：

```
const result = await response.json();
```

但 SSE 不能这样做。

因为 `response.json()` 会等待整个响应体读取完成并解析，而 AI 生成可能需要几十秒。

我们需要使用：

```
response.body.getReader();
```

完整示例：

```
async function readSSE(response: Response) {
  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error('当前浏览器不支持响应流');
  }

  const decoder = new TextDecoder();

  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();

    if (done) {
      break;
    }

    // 将二进制数据转换为字符串
    buffer += decoder.decode(value, {
      stream: true,
    });

    // 统一换行符
    buffer = buffer.replace(/\r\n/g, '\n');

    // 一个数据块可能包含多个事件
    let boundary: number;

    while ((boundary = buffer.indexOf('\n\n')) !== -1) {
      const frame = buffer.slice(0, boundary);

      buffer = buffer.slice(boundary + 2);

      if (!frame.trim()) {
        continue;
      }

      handleSSEEvent(frame);
    }
  }

  // 刷新解码器中可能残留的字节
  buffer += decoder.decode();
}
```

这里有三个特别重要的知识点。

**第一：ReadableStream。**

```
const reader = response.body.getReader();
```

`ReadableStream` 是浏览器提供的流式读取接口。

它允许我们逐步读取服务器传输的数据，而不需要等待整个响应结束。

**第二：TextDecoder。**

```
const decoder = new TextDecoder();
```

服务器传输的是 UTF-8 字节数据，需要解码成 JavaScript 字符串。

为什么需要：

```
decoder.decode(value, {
  stream: true,
});
```

因为一个中文字符可能被拆分在两个网络数据块中。

如果每个数据块都独立解码，就可能产生乱码。

**第三：buffer。**

```
let buffer = '';
```

这是一个非常重要的设计。

你不能认为服务器每发送一次数据，前端就一定收到一个完整事件。

例如服务器发送：

```
data: {"delta":"你好"}\n\n
```

网络可能将它拆成：

```
第一次收到：

data: {"del
```

```
第二次收到：

ta":"你好"}\n
```

```
第三次收到：

\n
```

因此，必须先把收到的数据累积到 `buffer`，再判断有没有完整的事件。

这就是为什么要使用：

```
buffer.indexOf('\n\n')
```

找到完整事件的边界。

这也是 SSE 实现中很容易出 Bug 的地方。

[image](https://www.google.com/s2/favicons?domain=https://www.server-sent-events.com\&sz=32)

Server-Sent Events+1



## **3. 解析 SSE 事件**

刚才我们只负责读取数据，现在需要解析数据。

```
interface SSEEvent {
  event: string;
  data: unknown;
}

function parseSSEFrame(frame: string): SSEEvent | null {
  let event = 'message';

  const dataLines: string[] = [];

  for (const line of frame.split('\n')) {
    if (!line || line.startsWith(':')) {
      continue;
    }

    const index = line.indexOf(':');

    const field = index === -1
      ? line
      : line.slice(0, index);

    let value = index === -1
      ? ''
      : line.slice(index + 1);

    if (value.startsWith(' ')) {
      value = value.slice(1);
    }

    if (field === 'event') {
      event = value;
    }

    if (field === 'data') {
      dataLines.push(value);
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  return {
    event,
    data: JSON.parse(dataLines.join('\n')),
  };
}
```

例如收到：

```
event: message.delta
data: {"delta":"你好"}
```

解析结果：

```
{
  event: 'message.delta',
  data: {
    delta: '你好'
  }
}
```

注意：这里是适合项目自定义 SSE 协议的简化解析器。如果需要兼容所有 SSE 标准边界情况，还需要处理独立 `CR` 换行、`id`、`retry` 等字段。

## **4. 前端更新聊天内容**

解析完毕后，根据事件类型执行不同操作。

例如：

```
function handleSSEEvent(frame: string) {
  const result = parseSSEFrame(frame);

  if (!result) return;

  switch (result.event) {
    case 'message.start':
      console.log('AI 开始回答');
      break;

    case 'message.delta':
      // 将新生成的文本追加到当前消息
      appendMessage(result.data);
      break;

    case 'message.completed':
      // 当前回答完成
      finishMessage(result.data);
      break;

    case 'message.error':
      // 处理生成异常
      handleMessageError(result.data);
      break;
  }
}
```

其中：

```
appendMessage(result.data);
```

实际就是把新生成的文本追加到 Vue 的响应式消息对象中。

例如：

```
const answer = ref('');

function appendMessage(data: any) {
  answer.value += data.delta;
}
```

这样每次收到新的文本，页面都会自动更新。

# **五、后端如何实现 SSE？**

接下来讲 MidwayJS + Koa。

后端是整个 SSE 实现中更重要的部分。

前端负责读取数据，后端负责持续产生数据并推送。

## **1. 设置响应头**

首先告诉浏览器，这不是普通 JSON 响应，而是 SSE。

核心响应头：

```
ctx.status = 200;

ctx.type = 'text/event-stream';

ctx.set({
  'Cache-Control': 'no-cache, no-transform',
  'Connection': 'keep-alive',
  'X-Accel-Buffering': 'no',
});
```

这些配置分别有什么作用？

| 响应头               | 作用              |
| ----------------- | --------------- |
| Content-Type      | 告诉客户端响应是 SSE    |
| Cache-Control     | 避免缓存和不必要的转换     |
| Connection        | HTTP/1.1 下保持连接  |
| X-Accel-Buffering | 提示 Nginx 不要缓冲响应 |

注意：HTTP/2 不使用 `Connection` 这个逐跳请求头，因此实际部署时需要按 HTTP 版本和代理配置处理。

特别是 `X-Accel-Buffering: no`，如果 Nginx 开启了响应缓冲，可能出现服务器已经生成了很多内容，但浏览器迟迟收不到的情况。

## **2. 后端发送 SSE 事件**

发送 SSE 本身其实很简单。

```
function writeSSE(
  stream: NodeJS.WritableStream,
  event: string,
  data: unknown,
) {
  const message = [
    `event: ${event}`,
    `data: ${JSON.stringify(data)}`,
    '',
    '',
  ].join('\n');

  stream.write(message);
}
```

调用：

```
writeSSE(stream, 'message.delta', {
  delta: '你好',
});
```

最终发送：

```
event: message.delta
data: {"delta":"你好"}
```

注意，这只是发送数据的函数，真正的 SSE 还需要正确处理响应流的生命周期。

## **3. MidwayJS 中如何保持响应流？**

Koa 支持将 Node.js 可读流作为 `ctx.body`。

对于你的项目，可以使用 `PassThrough`：

```
import { PassThrough } from 'node:stream';

const output = new PassThrough();

ctx.status = 200;
ctx.type = 'text/event-stream';

ctx.set({
  'Cache-Control': 'no-cache, no-transform',
  'X-Accel-Buffering': 'no',
});

ctx.body = output;
```

`PassThrough` 可以理解成一个中转管道：

- 后端向里面写入数据。
- Koa 将管道中的数据传给浏览器。
- 浏览器持续读取数据。

这里有个细节：Koa 的响应流是在中间件处理完成后发送的，因此不要在 Controller 中同步等待整个 AI 生成过程结束。应该设置好 `ctx.body` 后启动后台生产过程，让 Controller 尽快返回，Koa 才能开始向客户端传输数据。

Koa 官方文档也说明了响应流的处理方式，以及请求提前关闭时流的销毁行为。

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



## **4. 结合 AI 模型实现流式输出**

假设你的 AI 模型提供异步迭代器：

```
for await (const chunk of llmStream) {
  // 获取 AI 生成的一小段文本
}
```

那么整个业务流程可以理解为：

```
async function generateAnswer() {
  let fullAnswer = '';

  try {
    writeSSE(output, 'message.start', {
      messageId,
    });

    for await (const chunk of llmStream) {
      const text = chunk.text;

      // 1. 累积完整答案
      fullAnswer += text;

      // 2. 推送增量内容
      writeSSE(output, 'message.delta', {
        delta: text,
      });
    }

    // 3. 生成结束后，保存完整答案和引用
    await prisma.$transaction(async (tx) => {
      await tx.message.create({
        data: {
          content: fullAnswer,
          conversationId,
        },
      });

      // 在同一事务中保存引用
    });

    // 4. 通知前端生成完成
    writeSSE(output, 'message.completed', {
      messageId,
    });

  } catch (error) {
    writeSSE(output, 'message.error', {
      message: 'AI 生成失败',
    });

  } finally {
    output.end();
  }
}
```

这是一个简化的业务示意，省略了模型服务调用、异常分类和背压处理。

这里有一个非常重要的设计：

为什么要同时维护：

```
let fullAnswer = '';
```

以及：

```
writeSSE(output, 'message.delta', {
  delta: text,
});
```

因为两者用途不同。

| 操作                   | 目的          |
| -------------------- | ----------- |
| `fullAnswer += text` | 在服务器端累积完整答案 |
| `writeSSE()`         | 将增量内容推送给前端  |

前端负责实时展示，后端负责完整数据的持久化。

# **六、SSE 最容易出现的几个问题**

实际开发中，SSE 并不是能发送数据就算完成了。

真正困难的是异常处理和连接管理。

## **1. 用户主动停止生成**

例如用户点击停止按钮：

```
controller.abort();
```

前端会取消 Fetch 请求。

后端需要监听连接是否断开：

```
const abortController = new AbortController();

const onDisconnect = () => {
  if (!ctx.res.writableFinished) {
    abortController.abort();
  }
};

ctx.req.once('aborted', onDisconnect);
ctx.res.once('close', onDisconnect);
```

然后把这个信号传递给 AI 模型请求：

```
const llmStream = llm.generateStream({
  prompt,
  signal: abortController.signal,
});
```

这样就形成了：

**停止生成的完整过程**

用户点击停止

前端 AbortController.abort()

后端检测到连接断开

AbortController.abort()

取消上游 AI 模型请求

不保存未完成的答案

注意：

- 正常完成响应时，`close` 事件也可能触发，所以要区分正常结束和异常断开。
- `AbortController` 必须真正传递到模型 SDK 或 HTTP 请求中，否则可能只是关闭了浏览器连接，模型还在后台继续生成。
- 前端主动取消后，通常收不到服务端的取消事件，因为连接已经关闭。前端应该自行更新 UI 状态。

这与你之前设计的项目规则是一致的：主动停止或断线时取消上游请求，部分回答不进入历史记录。

## **2. AI 生成过程中发生异常**

假设 AI 已经生成了一半：

```
JavaScript 闭包允许函数访问外部作用域中的变量……
```

突然模型服务出现错误。

此时不能再返回普通 JSON：

```
{
  "error": "AI 服务异常"
}
```

因为 SSE 响应已经开始了，HTTP 响应头已经发送。

应该发送一个 SSE 错误事件：

```
event: message.error
data: {"code":"LLM_ERROR","message":"AI 生成失败"}
```

然后关闭响应流。

因此要记住：

- SSE 建立前：使用 HTTP 状态码处理错误。
- SSE 建立后：使用 SSE 事件传递业务错误。

## **3. 网络断开与自动重连**

原生 EventSource 有自动重连机制。

但是你的项目使用 Fetch，因此需要自己决定重连策略。

对于 AI 问答，不能简单地在网络断开后重新 POST 一次。

因为可能产生：

- 重复调用 AI 模型。
- 重复扣除 Token 费用。
- 重复生成答案。
- 数据库中出现重复消息。

如果未来需要支持断线恢复，可以设计：

```
event: message.delta
id: 1001
data: {"delta":"第一段"}

event: message.delta
id: 1002
data: {"delta":"第二段"}
```

服务端记录事件序号，客户端恢复时携带最后接收到的事件 ID。

但这需要额外的事件持久化和恢复机制，不是简单地重新建立 SSE 连接就能实现。

# **七、SSE、WebSocket、HTTP 轮询有什么区别？**

| 对比       | SSE      | WebSocket | HTTP 轮询 |
| -------- | -------- | --------- | ------- |
| 通信方向     | 单向       | 双向        | 请求-响应   |
| 连接       | HTTP 长响应 | 持久连接      | 多次请求    |
| 服务端主动推送  | 支持       | 支持        | 需要反复请求  |
| 实现复杂度    | 较低       | 较高        | 较低      |
| 断线恢复     | 可支持      | 需自行实现     | 重新请求    |
| 适合 AI 输出 | 非常适合     | 适合        | 不推荐     |

我的建议：

- AI 问答、代码生成、文本生成：SSE。
- 实时协作编辑、多人在线通信、双向实时交互：WebSocket。
- 简单状态查询：普通 HTTP 请求或轮询。

# **八、你应该真正掌握的 SSE 知识点**

我把整个实现浓缩成一张知识地图：

## **SSE 技术知识地图**

**1. 协议层**

- text/event-stream
- event / data / id / retry
- `\n\n` 事件边界
- 心跳机制

**2. 浏览器层**

- Fetch
- ReadableStream
- getReader()
- TextDecoder
- AbortController
- Buffer 与事件解析

**3. 服务端层**

- Koa Response Stream
- PassThrough
- 流式数据写入
- 连接生命周期
- 错误处理

**4. 业务层**

- AI Token 增量输出
- 消息状态管理
- 用户主动停止
- 断线取消
- 消息持久化
- 引用数据保存

**5. 生产环境**

- Nginx 响应缓冲
- 心跳与超时
- 背压处理
- 并发连接控制
- 断线恢复
- 资源清理

## **九、建议你在 AI Knowledge Hub 中这样学习 SSE**

不要仅仅让 Codex 帮你实现 SSE，然后直接进入下一个任务。

我建议你分成三个小任务：

| 任务    | 学习目标             | 验收要求                   |
| ----- | ---------------- | ---------------------- |
| SSE-1 | 前后端建立流式连接        | 浏览器能够持续收到文本            |
| SSE-2 | 实现 AI Token 流式输出 | AI 回答逐字或逐段展示           |
| SSE-3 | 取消、异常和资源清理       | 停止生成后模型请求真正取消，部分答案不入历史 |

每完成一个任务，你都应该能够独立解释对应的代码。

**最终你需要掌握的不是&#x20;**`reader.read()`**&#x20;或&#x20;**`stream.write()`**&#x20;这两个 API，而是整个数据链路：**

用户提问 → Fetch 请求 → 后端接收 → AI 模型生成 → 后端流式推送 → 前端解析 → Vue 响应式更新 → 数据库持久化。

这条链路理解透彻以后，你就真正掌握了 AI 聊天系统中的 SSE 实现。

下一步可以直接针对你现有的 `POST /api/v1/conversations/:id/messages/stream` 接口，让 Codex 按照这套原理逐个检查 Controller、Service、前端 SSE 客户端和取消机制，确保你理解现有实现，而不是重新写一套代码。