在 JavaScript 和 Node.js 中，**Stream（流）是一种非常重要的数据处理机制**，尤其是在文件上传下载、网络请求、音视频处理、SSE 实时通信以及大模型流式输出等场景中。

你可以先记住一句话：

**Stream 的核心思想是：不必等所有数据准备好再处理，而是让数据一边产生、一边传输、一边处理。**

下面从概念、原理、API、实际应用几个方面讲解。

# **一、什么是 Stream？**

先通过一个生活中的例子理解。

假设你需要把一个 10GB 的文件从 A 地传输到 B 地。

有两种方式：

**方式一：传统方式（一次性读取）**

**10GB 完整文件**

全部读取到内存

**内存中存放完整的 10GB 数据**

开始传输

**B 地收到完整文件**

内存占用大，等待时间长

**方式二：Stream（流式处理）**

**10GB 完整文件**

**数据块 1**

1MB

**数据块 2**

1MB

**数据块 3**

1MB

边读取、边传输、边写入

**B 地逐步接收并保存**

内存占用更可控，可以更早开始处理

传统方式需要把完整数据加载到内存后再处理。

Stream 则把数据拆分成很多小块（Chunk），逐块处理。

例如：

```
原始数据：ABCDEFGHIJ

拆分成：
Chunk 1：ABC
Chunk 2：DEF
Chunk 3：GHI
Chunk 4：J

处理过程：

ABC → 处理
DEF → 处理
GHI → 处理
J   → 处理
```

这里有几个重要概念：

- Stream：数据流。
- Chunk：数据块。
- Producer：生产数据的一方。
- Consumer：消费数据的一方。

# **二、JavaScript 中的 Stream**

这里首先要区分一个概念：

JavaScript 语言本身没有内置一个叫 Stream 的核心数据类型。

我们平时说的 JavaScript Stream，通常指的是浏览器和现代 JavaScript 运行环境提供的 **Web Streams API**。

它主要包含三种类型。

**1. ReadableStream（可读流）**

数据可以从这里读取。

例如：从服务器下载文件、读取 Fetch 响应。

**2. WritableStream（可写流）**

数据可以写入这里。

例如：将数据写入某个支持流的目标。

**3. TransformStream（转换流）**

接收数据，经过处理后再输出。

例如：数据压缩、文本转换、数据格式处理。

## **2.1 ReadableStream**

先看一个最简单的例子：

```
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue("Hello");
    controller.enqueue("World");

    controller.close();
  }
});
```

这里发生了什么？

1. 创建一个可读流。
2. `start()` 在流初始化时执行。
3. `controller.enqueue()` 向流中放入数据。
4. `controller.close()` 表示数据生产结束。

可以理解为：

```
ReadableStream
      |
      |
  enqueue("Hello")
      |
  enqueue("World")
      |
    close()
      |
      v
  等待消费者读取
```

那么消费者如何读取？

```
const reader = stream.getReader();

while (true) {
  const { value, done } = await reader.read();

  if (done) {
    break;
  }

  console.log(value);
}
```

这里有两个非常重要的返回值：

| 属性    | 含义       |
| ----- | -------- |
| value | 当前读取到的数据 |
| done  | 是否已经读取结束 |

注意：`read()` 是异步操作，返回一个 Promise。

## **2.2 WritableStream**

WritableStream 用于写入数据。

```
const writable = new WritableStream({
  write(chunk) {
    console.log("收到数据：", chunk);
  },

  close() {
    console.log("写入结束");
  },

  abort(reason) {
    console.log("写入中止", reason);
  }
});

const writer = writable.getWriter();

await writer.write("Hello");
await writer.write("World");

await writer.close();
```

其中：

- `getWriter()`：获取写入器。
- `write()`：写入一块数据。
- `close()`：结束写入。
- `abort()`：中止写入。

## **2.3 TransformStream**

TransformStream 是实际开发中很常见的一种流。

它可以理解为一个中间处理器。

```
输入数据
   |
   v
TransformStream
   |
   | 处理数据
   v
输出数据
```

例如，把输入的字符串转换成大写：

```
const transform = new TransformStream({
  transform(chunk, controller) {
    controller.enqueue(chunk.toUpperCase());
  }
});
```

使用：

```
const readable = new ReadableStream({
  start(controller) {
    controller.enqueue("hello");
    controller.enqueue("world");
    controller.close();
  }
});

const result = readable.pipeThrough(transform);
```

最终输出：

```
HELLO
WORLD
```

这里涉及一个重要方法：

- `pipeThrough()`：通过一个转换流。
- `pipeTo()`：将可读流传输到可写流。

# **三、Node.js 中的 Stream**

接下来是重点。

Node.js 中的 Stream 与浏览器 Web Streams 有相同的设计思想，但是 API 和使用场景有所不同。

Node.js 提供了专门的 `stream` 模块。

```
import { Readable, Writable, Duplex, Transform } from "node:stream";
```

Node.js 中主要有四种 Stream。

**1. Readable（可读流）**

数据源

Readable

读取文件、接收 HTTP 请求数据。

**2. Writable（可写流）**

Writable

目标位置

写入文件、发送 HTTP 响应数据。

**3. Duplex（双工流）**

Duplex

数据源

同时支持读取和写入，例如 TCP Socket。

**4. Transform（转换流）**

输入

Transform

输出

输入数据经过处理后再输出，例如压缩、解压、加密。

## **3.1 Readable：可读流**

最典型的场景就是读取大文件。

传统方式：

```
import fs from "node:fs";

const data = fs.readFileSync("./large.txt");

console.log(data);
```

这里会把整个文件读入内存。

使用 Stream：

```
import fs from "node:fs";

const stream = fs.createReadStream("./large.txt");

stream.on("data", (chunk) => {
  console.log("读取到数据块：", chunk);
});

stream.on("end", () => {
  console.log("文件读取完成");
});

stream.on("error", (err) => {
  console.error("读取失败：", err);
});
```

这里有几个常用事件：

| 事件    | 含义       |
| ----- | -------- |
| data  | 有数据块可以读取 |
| end   | 数据读取完成   |
| error | 发生错误     |
| close | 流关闭      |

`chunk` 默认通常是 Buffer 类型。

```
stream.on("data", (chunk) => {
  console.log(chunk);
  console.log(chunk.toString());
});
```

为什么这里使用 Buffer？

因为 Node.js 经常处理二进制数据，例如：

- 图片
- 视频
- 音频
- PDF
- 压缩文件

Buffer 是 Node.js 中用于处理二进制数据的重要对象。

## **3.2 Writable：可写流**

例如，把数据写入文件：

```
import fs from "node:fs";

const writable = fs.createWriteStream("./output.txt");

writable.write("Hello ");
writable.write("Node.js ");

writable.end("Stream");
```

最终文件内容：

```
Hello Node.js Stream
```

这里需要注意：

- `write()`：写入数据。
- `end()`：表示不再写入更多数据。
- `finish`：所有数据都已经写入完成。

## **3.3 Duplex：双工流**

Duplex 可以同时读取和写入。

例如 TCP Socket：

```
import net from "node:net";

const socket = net.connect(3000, "localhost");

socket.on("data", (chunk) => {
  console.log("服务端返回：", chunk.toString());
});

socket.write("Hello Server");
```

这里：

- `socket.write()`：向服务器发送数据。
- `socket.on("data")`：接收服务器返回的数据。

所以它既是 Readable，也是 Writable。

## **3.4 Transform：转换流**

Transform 是 Duplex 的一种特殊形式。

它不仅支持读写，还可以在内部对输入数据进行转换。

例如，使用 Node.js 自带的 zlib 实现文件压缩：

```
import fs from "node:fs";
import zlib from "node:zlib";

const readable = fs.createReadStream("./large.txt");

const gzip = zlib.createGzip();

const writable = fs.createWriteStream("./large.txt.gz");

readable
  .pipe(gzip)
  .pipe(writable);
```

整个过程：

**large.txt**

原始文件

**Readable**

逐块读取文件

**Gzip Transform**

逐块压缩数据

**Writable**

逐块写入压缩文件

**large.txt.gz**

最终压缩文件

这里最重要的方法是 `.pipe()`。

```
readable.pipe(transform).pipe(writable);
```

它把多个流连接起来，形成一条数据处理管道。

# **四、Node.js Stream 最重要的原理：背压（Backpressure）**

这是 Stream 中非常重要、也是面试经常问到的知识点。

假设：

- 生产者每秒产生 100MB 数据。
- 消费者每秒只能处理 10MB 数据。

那么会发生什么？

如果没有流量控制：

```
生产者：100MB/s
       |
       v
   内存缓冲区
   100MB
   200MB
   300MB
   400MB
       |
       v
消费者：10MB/s
```

数据产生速度远大于消费速度，内存缓冲区会不断增加。

最终可能导致内存溢出。

这就是为什么需要 Backpressure（背压）。

**背压的本质就是：消费者处理不过来时，让生产者暂缓发送数据。**

Node.js Stream 已经内置了背压机制。

例如：

```
const canContinue = writable.write(chunk);

if (!canContinue) {
  // 暂停生产者
}
```

`write()` 有一个非常重要的返回值：

| 返回值   | 含义           |
| ----- | ------------ |
| true  | 可以继续写入       |
| false | 缓冲区达到阈值，应该等待 |

当消费者处理完一部分缓冲数据后，会触发 `drain` 事件。

```
import { once } from "node:events";

if (!writable.write(chunk)) {
  await once(writable, "drain");
}

// 缓冲区有空间后，再继续写入
```

不过实际开发中，通常不需要自己手动处理这个逻辑。

使用 `.pipe()` 时，Node.js 会自动处理可读流和可写流之间的背压。

```
readable.pipe(writable);
```

这是 Stream 非常重要的优势。

补充一个概念：`highWaterMark`。

它是流内部缓冲区的一个阈值，用来决定何时施加背压，并不是整个流的最大内存限制。

# **五、Node.js Stream 的现代使用方式**

除了前面讲的 `data` 事件和 `pipe()`，还需要掌握两种方式。

## **5.1 使用 for await...of**

Node.js Readable 支持异步迭代。

```
import fs from "node:fs";

const stream = fs.createReadStream("./large.txt");

for await (const chunk of stream) {
  console.log(chunk.toString());
}
```

相比：

```
stream.on("data", callback);
```

这种写法更接近普通的异步代码。

优势：

- 代码结构清晰。
- 可以使用 `await`。
- 可以配合 `try...catch` 处理异常。
- 消费速度可以自然地控制读取过程。

## **5.2 使用 pipeline**

实际项目中，我更推荐使用 `pipeline()`。

```
import fs from "node:fs";
import { pipeline } from "node:stream/promises";
import zlib from "node:zlib";

await pipeline(
  fs.createReadStream("./large.txt"),
  zlib.createGzip(),
  fs.createWriteStream("./large.txt.gz")
);
```

为什么推荐？

`pipe()` 虽然方便，但复杂管道中的错误传播和资源清理需要额外注意。

`pipeline()` 可以更好地处理：

- 错误传播
- 流的清理
- 结束和关闭
- 异常情况下的管道销毁

# **六、JavaScript Stream 和 Node.js Stream 有什么区别？**

这是一个需要明确区分的知识点。

| 对比   | Web Streams API    | Node.js Streams        |
| ---- | ------------------ | ---------------------- |
| 主要环境 | 浏览器、现代 JS 运行时      | Node.js                |
| 可读流  | ReadableStream     | Readable               |
| 可写流  | WritableStream     | Writable               |
| 转换流  | TransformStream    | Transform              |
| 双工流  | 没有对应的标准 Duplex 类型  | Duplex                 |
| 读取方式 | getReader()        | data 事件、async iterator |
| 数据传输 | pipeTo、pipeThrough | pipe、pipeline          |
| 典型场景 | Fetch 响应、浏览器文件处理   | 文件、HTTP、Socket、压缩      |

另外，现代 Node.js 同样支持 Web Streams API。

例如：

```
import { ReadableStream } from "node:stream/web";
```

也就是说，二者并不是完全独立的体系。

Node.js 还提供了转换适配器，可以在两种流之间转换：

```
import { Readable } from "node:stream";

// Node.js Readable 转 Web ReadableStream
const webStream = Readable.toWeb(nodeStream);

// Web ReadableStream 转 Node.js Readable
const nodeStream = Readable.fromWeb(webStream);
```

# **七、结合实际项目理解 Stream**

结合我们之前设计的 AI Knowledge Hub 项目，有几个地方非常值得理解。

## **场景一：AI 大模型流式输出（SSE）**

例如用户向 AI 发送一个问题：

```
用户提问
   |
   v
Node.js API
   |
   v
请求大模型
   |
   v
大模型逐步生成内容
   |
   v
Node.js 接收数据块
   |
   v
SSE 推送给浏览器
   |
   v
Vue 前端逐步展示答案
```

假设模型生成：

```
你好
我是
AI 助手
```

传统方式：

```
等模型全部生成完毕
       |
       v
一次性返回完整答案
```

流式方式：

```
生成「你好」 → 前端展示
生成「我是」 → 前端展示
生成「AI 助手」 → 前端展示
```

在 Node.js 中，调用上游模型时，可能会拿到一个 Web ReadableStream，例如 Fetch 的 `response.body`。

```
const response = await fetch(modelUrl, {
  method: "POST",
  body: JSON.stringify(params)
});

const reader = response.body.getReader();

while (true) {
  const { value, done } = await reader.read();

  if (done) break;

  // 解析模型返回的数据
  // 然后通过 SSE 写给浏览器
  ctx.res.write(value);
}
```

这里只是演示数据传输思路，真实项目还需要处理模型返回格式、SSE 帧解析、编码、取消请求和异常。

这里要注意：

**SSE 本身不是 Stream API，而是一种基于 HTTP 的服务器向客户端推送事件的通信机制。**

它可以利用流式传输，让客户端逐步收到事件。

## **场景二：文件上传和下载**

假设用户上传一个 2GB 的文件。

可以使用流式处理：

```
import fs from "node:fs";
import { pipeline } from "node:stream/promises";

await pipeline(
  requestStream,
  fs.createWriteStream("./uploads/file.zip")
);
```

下载也类似：

```
import fs from "node:fs";

const stream = fs.createReadStream("./uploads/file.zip");

stream.pipe(response);
```

这样就不需要先将完整文件读入内存。

## **场景三：文档解析与处理**

我们项目中涉及文档上传、解析、Embedding 和索引。

对于大型文件，可以考虑这样的处理过程：

```
原始文档
   |
   v
Readable Stream
   |
   v
文档解析
   |
   v
内容切分 Chunk
   |
   v
Embedding
   |
   v
向量数据库
```

不过要注意：Stream 负责数据传输和逐块处理，文档切分、Embedding 和任务队列是业务处理逻辑，并不是 Stream 自身的功能。

# **八、需要重点掌握的知识点总结**

如果从高级前端和 Node.js 全栈开发的角度考虑，我建议按照下面的优先级学习：

| 知识点             | 重要程度 | 需要掌握什么                             |
| --------------- | ---- | ---------------------------------- |
| Stream 基本概念     | 必须   | Readable、Writable、Chunk            |
| Node 四种流        | 必须   | Readable、Writable、Duplex、Transform |
| pipe / pipeline | 必须   | 流连接、错误处理                           |
| Buffer          | 必须   | 二进制数据处理                            |
| Backpressure    | 必须   | 背压原理、drain                         |
| 异步迭代            | 推荐   | for await...of                     |
| Web Streams API | 推荐   | ReadableStream、WritableStream      |
| 自定义 Stream      | 进阶   | 自定义 Readable、Transform             |
| Stream 与 HTTP   | 必须   | 文件上传下载、SSE                         |
| Stream 与性能      | 进阶   | 内存控制、缓冲区、流量控制                      |

## **九、动手练习**

建议你自己完成下面三个小练习，理解会比单纯看概念更深。

**Stream 实践任务**

0/3 已完成

**1. 使用 ReadableStream 读取数据**

手动创建一个可读流，放入 3 个字符串，并使用 getReader() 读取。

**2. 实现大文件复制**

使用 createReadStream 和 createWriteStream，通过 pipeline 复制一个大文件。

**3. 实现文件压缩**

使用 Readable + Gzip Transform + Writable，完成文件压缩。

**最后，记住三个核心关系：**

1. Readable：负责产生数据。
2. Writable：负责接收数据。
3. Transform：负责处理数据。

而 `pipe()` 将它们连接起来，Backpressure 保证数据不会因为生产速度过快而无限堆积。