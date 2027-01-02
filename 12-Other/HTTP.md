HTTP/2 能够实现多路复用（Multiplexing），最核心的原因是引入了**二进制分帧层（Binary Framing Layer）和流（Stream）机制**。

它将 HTTP 请求和响应拆分成多个更小的帧（Frame），通过流 ID（Stream ID）区分不同的请求，使多个请求和响应可以在同一个 TCP 连接中交错传输。

想真正理解这个问题，我们需要先了解 HTTP/1.1 存在的问题。

# 一、HTTP/1.1 为什么不能实现真正的多路复用？

假设我们正在访问一个网页，需要请求三个资源。

```javascript
GET /app.js
GET /style.css
GET /logo.png
```

## 1. HTTP/1.0 短连接

传统 HTTP/1.0 默认情况下，每次请求都需要建立新的 TCP 连接，请求完成后关闭连接。

```mermaid
sequenceDiagram
    participant B as 浏览器
    participant S as 服务器

    B->>S: 建立 TCP 连接
    B->>S: 请求 app.js
    S-->>B: 返回 app.js
    Note over B,S: 关闭 TCP 连接

    B->>S: 建立 TCP 连接
    B->>S: 请求 style.css
    S-->>B: 返回 style.css
    Note over B,S: 关闭 TCP 连接

    B->>S: 建立 TCP 连接
    B->>S: 请求 logo.png
    S-->>B: 返回 logo.png
    Note over B,S: 关闭 TCP 连接
```

问题在于频繁建立和关闭 TCP 连接存在额外开销。

## 2. HTTP/1.1 长连接（Keep-Alive）

HTTP/1.1 默认支持持久连接，多个 HTTP 请求可以复用同一个 TCP 连接。

```mermaid
sequenceDiagram
    participant B as 浏览器
    participant S as 服务器

    B->>S: 建立 TCP 连接
    B->>S: 请求 app.js
    S-->>B: 返回 app.js
    B->>S: 请求 style.css
    S-->>B: 返回 style.css
    B->>S: 请求 logo.png
    S-->>B: 返回 logo.png

    Note over B,S: 复用同一个 TCP 连接
```

虽然解决了重复建立 TCP 连接的问题，但在常见的非管线化模式下，仍然需要等待上一个响应完成才能发送下一个请求。

假设：

| 请求资源 | 服务端处理耗时 |
|---|---:|
| app.js | 2000ms |
| style.css | 100ms |
| logo.png | 100ms |

在同一条连接上串行执行，忽略网络传输等其他开销，总耗时就是：

```text
2000 + 100 + 100 = 2200ms
```

## 3. HTTP/1.1 管线化（Pipelining）

HTTP/1.1 其实也支持连续发送多个请求，无须等待前一个请求的响应。

但是存在一个限制：

**服务器必须按照请求的顺序返回响应。** [rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9112.html?utm_source=chatgpt.com)

```mermaid
sequenceDiagram
    participant B as 浏览器
    participant S as 服务器

    B->>S: 请求 A，耗时 2000ms
    B->>S: 请求 B，耗时 100ms
    B->>S: 请求 C，耗时 100ms

    Note over S: B、C 已经处理完成
    Note over S: 但必须等待 A
    S-->>B: 返回 A
    S-->>B: 返回 B
    S-->>B: 返回 C
```

即使 B 和 C 已经处理完成，也必须等待 A 返回。

这个问题就叫作：

**队头阻塞（Head-of-Line Blocking，HOL Blocking）。**

因此，HTTP/1.1 时代的浏览器通常通过建立多条 TCP 连接来提高资源加载的并发能力。

---

# 二、HTTP/2 是如何解决这个问题的？

HTTP/2 引入了三个非常重要的概念。

| 概念 | 英文 | 含义 |
|---|---|---|
| 流 | Stream | TCP 连接中的独立逻辑通信通道 |
| 消息 | Message | 一个完整的 HTTP 请求或响应 |
| 帧 | Frame | HTTP/2 协议中的基本传输单元 |

它们之间的关系如下：

```mermaid
flowchart TD
    A["一个 TCP 连接"] --> B["Stream 1"]
    A --> C["Stream 3"]
    A --> D["Stream 5"]

    B --> E["app.js 请求与响应"]
    C --> F["style.css 请求与响应"]
    D --> G["logo.png 请求与响应"]

    E --> H["多个 Frame"]
    F --> I["多个 Frame"]
    G --> J["多个 Frame"]

    style A fill:#dbeafe,stroke:#2563eb,color:#1e40af
    style B fill:#dcfce7,stroke:#16a34a,color:#166534
    style C fill:#fef3c7,stroke:#f59e0b,color:#92400e
    style D fill:#f3e8ff,stroke:#9333ea,color:#6b21a8
```

一个 TCP 连接中可以同时存在多个流，不同流中的帧可以交错传输。[rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9113.html?utm_source=chatgpt.com)

# 三、核心原理一：二进制分帧

## 1. HTTP/1.1 的报文结构

HTTP/1.1 使用文本形式的起始行和请求头来描述请求。

例如：

```http
GET /user HTTP/1.1
Host: example.com
Content-Type: application/json
```

HTTP/1.1 在同一连接上传输响应时，需要保持完整的消息边界及响应顺序，无法任意交错不同响应的内容。

## 2. HTTP/2 的报文结构

HTTP/2 将消息拆分成二进制帧。

例如，一个请求或者响应可以包含：

- HEADERS 帧：传输 HTTP 头部信息。
- DATA 帧：传输消息正文。
- CONTINUATION 帧：传输未完成的头部字段块。

假设服务器需要返回三个文件：

| 文件 | 逻辑流 ID | 拆分后的数据帧（示意） |
|---|---|---|
| app.js | 1 | A1、A2、A3、A4 |
| style.css | 3 | B1、B2 |
| logo.png | 5 | C1、C2 |

HTTP/2 可以将不同流的数据帧交错发送。

### HTTP/1.1 传输方式

同一条连接上需要依次完成响应。

| 传输顺序 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| 数据 | 🔵 A1 | 🔵 A2 | 🔵 A3 | 🔵 A4 | 🟢 B1 | 🟢 B2 | 🟠 C1 | 🟠 C2 |

### HTTP/2 传输方式

同一条连接上可以交错传输。

| 传输顺序 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| 数据 | 🔵 A1 | 🟢 B1 | 🟠 C1 | 🔵 A2 | 🟢 B2 | 🟠 C2 | 🔵 A3 | 🔵 A4 |

可以看到：

- B 在第 5 个传输位置完成。
- C 在第 6 个传输位置完成。
- A 在第 8 个传输位置完成。

即使 A 是最先请求的资源，B 和 C 也可以先完成响应。

以上是简化示意，实际传输顺序由发送端调度决定。

---

# 四、核心原理二：Stream ID 流标识符

现在又出现了一个问题。

如果不同请求的数据都混在一条 TCP 连接中进行传输，浏览器怎么知道哪些数据属于哪个请求？

答案就是 **Stream ID**。

HTTP/2 每个帧都有一个固定长度为 9 字节的帧头。

| 字段 | 长度 | 作用 |
|---|---:|---|
| Length | 24 bit | 帧负载长度 |
| Type | 8 bit | 帧类型 |
| Flags | 8 bit | 帧标志 |
| Reserved | 1 bit | 保留位 |
| Stream ID | 31 bit | 标识所属的流 |

其中最关键的就是 Stream ID。

假设我们使用 JavaScript 对帧进行简化模拟：

```javascript
const frames = [
  { streamId: 1, data: 'A1' },
  { streamId: 3, data: 'B1' },
  { streamId: 5, data: 'C1' },
  { streamId: 1, data: 'A2' },
  { streamId: 3, data: 'B2' },
  { streamId: 5, data: 'C2' },
  { streamId: 1, data: 'A3' }
];
```

浏览器接收到这些数据后，可以根据 Stream ID 将其分发到对应的流。

```javascript
const streams = new Map();

for (const frame of frames) {
  const { streamId, data } = frame;

  if (!streams.has(streamId)) {
    streams.set(streamId, []);
  }

  streams.get(streamId).push(data);
}

console.log(streams);
```

结果：

```javascript
Map {
  1 => ['A1', 'A2', 'A3'],
  3 => ['B1', 'B2'],
  5 => ['C1', 'C2']
}
```

通过图解理解：

```mermaid
flowchart TD
    A["TCP 连接接收到交错的数据帧"] --> B["A1、B1、C1、A2、B2、C2、A3"]
    B --> C["解析帧头中的 Stream ID"]

    C -->|"ID = 1"| D["A1、A2、A3"]
    C -->|"ID = 3"| E["B1、B2"]
    C -->|"ID = 5"| F["C1、C2"]

    D --> G["app.js"]
    E --> H["style.css"]
    F --> I["logo.png"]

    style D fill:#dbeafe,stroke:#2563eb,color:#1e40af
    style E fill:#dcfce7,stroke:#16a34a,color:#166534
    style F fill:#ffedd5,stroke:#f97316,color:#9a3412
```

这就是多路复用中的：

- **复用（Multiplexing）**：发送端将多个流的数据交错放到同一条连接。
- **解复用（Demultiplexing）**：接收端根据流 ID 将数据分配给对应的流。

当然，真实的 HTTP/2 实现还需要处理流状态、帧类型、流量控制和消息结束标记等协议细节。

---

# 五、HTTP/2 多路复用完整执行流程

```mermaid
sequenceDiagram
    participant B as 浏览器
    participant S as 服务器

    B->>S: 建立 TCP 连接
    Note over B,S: 使用 HTTP/2

    B->>S: Stream 1 请求 app.js
    B->>S: Stream 3 请求 style.css
    B->>S: Stream 5 请求 logo.png

    S-->>B: Stream 1 数据帧 A1
    S-->>B: Stream 3 数据帧 B1
    S-->>B: Stream 5 数据帧 C1
    S-->>B: Stream 1 数据帧 A2
    S-->>B: Stream 3 数据帧 B2，结束
    Note over B: style.css 加载完成
    S-->>B: Stream 5 数据帧 C2，结束
    Note over B: logo.png 加载完成
    S-->>B: Stream 1 数据帧 A3，结束
    Note over B: app.js 加载完成
```

整个过程中：

1. 浏览器建立一条 TCP 连接。
2. 为不同请求创建独立的逻辑流。
3. 将请求和响应拆分成多个帧。
4. 每个帧携带对应的 Stream ID。
5. 不同流的数据帧交错传输。
6. 接收端根据 Stream ID 进行分发和处理。
7. 各个请求可以独立完成。

这就是 HTTP/2 多路复用的完整原理。

# 六、HTTP/2 的多路复用是真的并行吗？

这是中高级前端面试中一个很有价值的追问。

**HTTP/2 实现的是应用层多个请求的并发传输，底层仍然使用同一个 TCP 有序字节流。**

可以想象成一条高速公路上的运输车辆。

- HTTP/1.1：第一批货物全部运输完成，再运输第二批。
- HTTP/2：不同货物拆成多个小包裹，贴上编号，交错运输，到达后根据编号分发。

虽然多个请求可以同时处于进行中的状态，但它们仍然共享底层 TCP 连接的带宽、拥塞控制和传输能力。

因此，多路复用不会凭空增加网络带宽。

---

# 七、HTTP/2 为什么仍然存在队头阻塞？

这是这道面试题最重要的延伸知识点。

前面我们已经知道，HTTP/2 解决了 HTTP/1.1 应用层的队头阻塞问题。

但是 HTTP/2 底层依然使用 TCP。

TCP 有一个非常重要的特性：

**可靠、有序地交付字节流。**

假设不同 HTTP/2 流的数据经过 TCP 传输时，出现了以下情况（简化示意）。

| TCP 数据段顺序 | 携带的数据 | 接收状态 |
|---|---|---|
| 1 | 🔵 A1 | ✅ 收到 |
| 2 | 🟢 B1 | ❌ 丢失 |
| 3 | 🟠 C1 | ✅ 收到 |
| 4 | 🔵 A2 | ✅ 收到 |
| 5 | 🟢 B2 | ✅ 收到 |

虽然第 3、4、5 个数据段已经到达，但是由于第 2 个数据段丢失，TCP 需要等待缺失字节重传，才能继续向上层按序交付后续数据。

```mermaid
flowchart TD
    A["TCP 数据传输"] --> B["数据段 1 正常到达"]
    B --> C["数据段 2 丢失"]
    C --> D["数据段 3、4、5 已到达"]
    D --> E["等待缺失数据重传"]
    E --> F["后续多个 HTTP 流受到阻塞"]
    F --> G["数据段 2 重传成功"]
    G --> H["继续按序交付数据"]

    style C fill:#fee2e2,stroke:#ef4444,color:#991b1b
    style E fill:#fef3c7,stroke:#f59e0b,color:#92400e
    style F fill:#fee2e2,stroke:#ef4444,color:#991b1b
    style H fill:#dcfce7,stroke:#16a34a,color:#166534
```

即使丢失的数据属于 Stream 3，Stream 1 和 Stream 5 的后续数据也可能受到影响。

这就是 **TCP 传输层的队头阻塞**。HTTP/2 官方规范也明确指出，它没有解决 TCP 队头阻塞问题。[rfc-editor.org](https://www.rfc-editor.org/rfc/rfc9113.html?utm_source=chatgpt.com)

需要注意，HTTP/2 帧和 TCP 数据段并非一一对应，一个 TCP 数据段可能包含多个帧的内容，一个 HTTP/2 帧也可能跨越多个 TCP 数据段。

## HTTP/3 如何解决这个问题？

HTTP/3 使用基于 UDP 的 QUIC 协议。

QUIC 在传输层实现了独立的流，每个流拥有自己的有序数据交付机制。

当某个流发生丢包时，其他不依赖这些丢失数据的流通常仍然可以继续交付。

| 对比 | HTTP/2 | HTTP/3 |
|---|---|---|
| 底层协议 | TCP | QUIC（基于 UDP） |
| 多路复用 | HTTP 层 | QUIC 传输层 |
| 数据有序性 | 整条 TCP 字节流有序 | 每个 QUIC 流分别有序 |
| 丢包影响 | 可能阻塞所有流 | 通常仅阻塞相关流的数据交付 |
| 跨流传输层队头阻塞 | 存在 | 已解决 TCP 式跨流队头阻塞 |

---

# 八、HTTP/2 多路复用与 Keep-Alive 的区别

这两个概念非常容易混淆。

| 对比 | HTTP/1.1 Keep-Alive | HTTP/2 多路复用 |
|---|---|---|
| 复用 TCP 连接 | 支持 | 支持 |
| 同一连接多个未完成请求 | 管线化时支持 | 支持 |
| 不同响应交错传输 | 不支持 | 支持 |
| 响应必须按请求顺序返回 | 是 | 否 |
| 多个独立逻辑流 | 不支持 | 支持 |
| 应用层队头阻塞 | 存在 | 解决了响应顺序导致的阻塞 |
| TCP 队头阻塞 | 存在 | 存在 |

可以这样记忆：

- **Keep-Alive 解决的是 TCP 连接重复建立的问题。**
- **多路复用解决的是同一 TCP 连接中多个 HTTP 请求和响应如何并发传输的问题。**

# 九、HTTP/2 对前端性能优化有什么影响？

结合你平时使用的 Vue 3、Vite 和前端工程化开发，HTTP/2 也改变了一些传统的性能优化策略。

| 优化手段 | HTTP/1.1 时代 | HTTP/2 时代 |
|---|---|---|
| 合并 JS 文件 | 减少请求数量很重要 | 更注重合理拆包 |
| CSS 雪碧图 | 减少图片请求 | 必要性降低 |
| 域名分片 | 增加并发连接数 | 通常不再推荐 |
| 路由懒加载 | 有必要 | 仍然有必要 |
| CDN | 有必要 | 仍然有必要 |
| 浏览器缓存 | 有必要 | 仍然有必要 |
| Gzip、Brotli | 有必要 | 仍然有必要 |

例如 HTTP/2 支持大量资源在同一条连接上并发传输，前端可以更加合理地进行模块拆分，以提高缓存利用率。

但也不能无限制地拆分资源，因为每个请求依然存在调度、请求头、服务器处理和模块依赖等成本。

---

# 十、面试应该怎么回答？

如果面试官问你：**HTTP/2 为什么能够实现多路复用？**

建议使用下面这段回答：

> HTTP/2 实现多路复用的核心是二进制分帧机制和 Stream 流机制。
>
> HTTP/2 在一个 TCP 连接上可以建立多个逻辑流，每个请求和对应的响应通过独立的 Stream ID 进行标识。
>
> HTTP 消息会被拆分成多个二进制帧，不同流的数据帧可以在同一条 TCP 连接中交错传输，接收端再根据 Stream ID 将数据分发到对应的流。
>
> 这样多个请求就可以并发进行，响应也可以独立完成，从而解决 HTTP/1.1 中由于响应顺序限制导致的应用层队头阻塞问题。
>
> 不过 HTTP/2 底层仍然使用 TCP，由于 TCP 要求数据按序交付，一旦发生丢包，仍然可能出现传输层的队头阻塞问题。HTTP/3 通过 QUIC 的独立流机制进一步解决了这一问题。

**最后记住五个核心关键词：**

- 二进制分帧（Frame）
- 逻辑流（Stream）
- 流标识符（Stream ID）
- 交错传输
- 按流分发与重组

其中，**分帧解决如何拆分数据，Stream ID 解决如何区分数据，交错传输实现多个请求的并发复用。**