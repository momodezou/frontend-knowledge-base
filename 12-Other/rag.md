我们之前设计并实现的 AI Knowledge Hub，RAG（Retrieval-Augmented Generation，检索增强生成）是整个 AI 问答系统的核心。

我结合项目已经确定并完成验收的架构，讲解它的实际实现，而不是单纯介绍 RAG 的理论。

先记住一句话：

**RAG 就是让 AI 回答问题之前，先从我们自己的知识库中找到相关资料，再把这些资料交给大模型，让大模型结合资料回答问题。**

例如，你在 AI Knowledge Hub 中上传并发布了一篇 Markdown 文档：

```
# JavaScript 闭包

闭包是指函数能够访问其词法作用域中的变量，
即使外部函数已经执行完毕，这些变量仍然可以被访问。

闭包常见用途：
1. 数据私有化
2. 函数工厂
3. 保存函数执行上下文
```

然后你提问：

> JavaScript 闭包有哪些常见用途？

普通大模型会依靠训练时学到的知识回答。

而我们的 RAG 系统会：

1. 在 PostgreSQL 中查找相关知识片段。
2. 找到包含闭包用途的 Markdown 内容。
3. 把这些内容作为上下文交给大模型。
4. 大模型根据检索结果生成答案。
5. 返回答案以及对应的知识库引用。

这样，AI 就可以利用我们自己维护的知识，而不必完全依赖模型训练时掌握的知识。

# **一、先看我们项目的 RAG 整体架构**

我们的技术选型是：

- 前端：Vue3 + TypeScript
- 后端：MidwayJS
- 数据库：PostgreSQL + pgvector
- ORM：Prisma 7
- 消息队列：BullMQ + Redis
- Embedding：SiliconFlow 的 `BAAI/bge-m3`
- LLM：SiliconFlow 的 `Qwen/Qwen3.6-27B`
- 通信：SSE

其中，RAG 可以拆成两个相互配合的过程：

**第一条链路：知识入库（离线索引）**

把 Markdown 文档转换成可以进行语义检索的向量数据。

**第二条链路：知识检索（在线问答）**

用户提问时，把问题转换成向量，检索相关知识，再交给大模型回答。

这两条链路是整个 RAG 系统最重要的部分。

## **二、第一条链路：知识入库（离线索引）**

这条链路发生在用户创建或编辑 Markdown 文档之后。

它的核心任务是：

**把一篇 Markdown 文档拆分成多个小片段，为每个片段生成向量，然后保存到 PostgreSQL。**

## **我们的文档索引流程**

**① 用户创建或编辑 Markdown**

Vue3 → DocumentService

**② 数据库事务保存**

DocumentMarkdownVersion + AsyncTask + OutboxEvent

**③ Outbox Dispatcher**

从 PostgreSQL 领取待处理事件

**④ BullMQ + Redis**

将任务交给独立 Worker

**⑤ Markdown 分块**

chunkMarkdown()

**⑥ Embedding 向量化**

SiliconFlow + BAAI/bge-m3

**⑦ PostgreSQL + pgvector**

document_chunks

**⑧ 原子发布索引**

文档 ready

indexedVersion = contentVersion

我们逐个理解。

### **1. 保存 Markdown 文档**

对应代码：

[apps/api/src/service/document.service.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/document.service.ts?utm_source=chatgpt.com)

用户保存文档时，后端执行的不是简单的数据库插入，而是一个事务。

主要写入三个东西：

| 数据                      | 作用                  |
| ----------------------- | ------------------- |
| DocumentMarkdownVersion | 保存 Markdown 的完整版本内容 |
| AsyncTask               | 创建异步索引任务            |
| OutboxEvent             | 创建待投递的任务事件          |

假设用户第一次创建文档：

```
Document
  id: doc-001
  contentVersion: 1
  indexedVersion: null
  status: queued
```

同时创建：

```
DocumentMarkdownVersion
  documentId: doc-001
  contentVersion: 1
  content: Markdown完整内容
```

以及：

```
AsyncTask
  type: reindex_document
  resourceId: doc-001
  resourceVersion: 1
  status: queued
```

```
OutboxEvent
  taskId: task-001
  documentId: doc-001
  contentVersion: 1
  state: pending
```

这些数据在同一个 PostgreSQL 事务中提交。

为什么这么设计？

因为存在一个很现实的问题：

如果先保存数据库，再向 Redis 发送任务，恰好 Redis 不可用怎么办？

数据库已经保存成功，但是索引任务没有发送出去。

我们的解决方案是 Transactional Outbox：

- 数据库事务中先保存业务数据和 Outbox 事件。
- Dispatcher 负责将 Outbox 事件投递到 BullMQ。
- 投递失败可以重试。
- 即使 API 重启，未完成的 Outbox 事件仍然存在。

这就是为什么我们的项目没有在文档保存接口中直接调用 Embedding。

### **2. Dispatcher 和 Worker**

对应代码：

- [dispatcher.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/worker/dispatcher.ts?utm_source=chatgpt.com)
- [document-processor.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/worker/document-processor.ts?utm_source=chatgpt.com)
- [outbox-store.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/worker/outbox-store.ts?utm_source=chatgpt.com)

Dispatcher 会定期检查 Outbox。

我们的默认轮询间隔是 5 秒。

当发现待处理任务时：

1. 领取 Outbox 事件。
2. 通过 Redis/BullMQ 投递任务。
3. 使用 Outbox 事件 ID 作为 BullMQ Job ID。
4. 更新 Outbox 状态为 published。
5. Worker 获取任务并开始处理。

这里有一个非常重要的细节：

```
jobId: job.outboxEventId
```

为什么要这样做？

因为网络和进程可能在任务投递成功后突然发生异常。

例如：

- BullMQ 已经成功收到任务。
- Dispatcher 尚未来得及更新 PostgreSQL。
- Dispatcher 就崩溃了。

重启后，Dispatcher 可能再次投递同一个任务。

使用相同 Job ID，可以避免产生重复的队列任务。

另外，Worker 还会通过数据库中的 `runToken` 和租约机制控制任务执行，避免同一任务被多个 Worker 重复处理。

### **3. Markdown 分块**

对应代码：

[markdown-chunks.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/markdown-chunks.ts?utm_source=chatgpt.com)

这是 RAG 中非常重要的一步。

为什么不直接把整篇 Markdown 转成一个向量？

因为一篇文档可能有几万字。

如果整篇文档只生成一个向量，那么用户问一个具体问题时，整个文档的向量可能无法准确表达某个局部知识点。

所以我们需要 Chunking（文本分块）。

例如原始文档：

```
# JavaScript

## 闭包

闭包允许函数访问外部作用域中的变量。

## Promise

Promise 用于处理异步操作。

## 事件循环

JavaScript 使用事件循环处理任务。
```

分块后：

Chunk 0

**JavaScript / 闭包**

闭包允许函数访问外部作用域中的变量。

Chunk 1

**JavaScript / Promise**

Promise 用于处理异步操作。

Chunk 2

**JavaScript / 事件循环**

JavaScript 使用事件循环处理任务。

这里有一个细节：

我们的分块实现并不是简单地每隔固定字符截断，而是尽可能保留 Markdown 的结构。

主要处理：

- Markdown 标题。
- 普通段落。
- 代码块。
- 缩进代码块。
- 标题层级上下文。

这样做的好处是：即使某个 Chunk 被单独检索出来，也能知道它属于哪个主题。

**我们目前的分块参数：**

| 参数                | 数值      |
| ----------------- | ------- |
| 目标分块长度            | 800 字符  |
| 长文本分块重叠           | 100 字符  |
| 单次 Embedding 输入上限 | 1000 字符 |
| 单篇文档最大 Chunk 数    | 128     |
| 单篇文档最大向量化字符数      | 100,000 |

注意，这里采用的是字符长度控制，不是基于模型 Tokenizer 的精确 Token 分块。

为什么需要 Overlap（重叠）？

假设原文：

```
JavaScript 闭包允许函数访问外部变量。
闭包可以实现数据私有化。
闭包也可以用于函数工厂。
```

如果恰好在两个相关句子之间截断，可能丢失上下文。

重叠可以让相邻分块共享部分内容，降低这种情况。

### **4. Embedding 向量化**

对应代码：

[embedding/provider.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/infrastructure/embedding/provider.ts?utm_source=chatgpt.com)

现在我们已经把 Markdown 拆成了多个 Chunk。

接下来需要把每个 Chunk 转换成向量。

这里使用：

[BAAI Bge M3 - a Hugging Face Space by March42](https://images.openai.com/static-rsc-4/qLkwZmDKjZc5-rXiLw4_hjrb-EX8WWzZk56aGIXnRbOgBY8m-QYte3niuX-grghAhg5pmZlSU9vif2orcQe46BHSVSRZ2uu7ukM1V9TH89Muc_g0GEdY1lFlp1WCveeQ9OPAq4V48FY7LWbLqCEZ8VnTlsdsXcPlrZpURWeZ86w?purpose=inline)

**BAAI/bge-m3**

Embedding 模型，通过 SiliconFlow API 调用

1024 维向量

假设原文：

```
闭包允许函数访问外部作用域中的变量。
```

经过 Embedding 模型处理，得到类似：

```
[
  0.0123,
  -0.0345,
  0.0567,
  0.0789,
  // ... 共 1024 个数值
]
```

这 1024 个数字就是文本的向量表示。

它不是文本的压缩文件，也不是文字编码。

你可以把它理解为：模型把文本映射到一个高维语义空间中。

语义相近的文本，通常会在这个空间中具有较高的相似度。

我们的 Provider 还做了几个保护：

- 每批最多处理 8 个 Chunk。
- 验证返回向量的数量。
- 验证向量维度必须为 1024。
- 检查向量数值是否合法，不能全部为零。
- 记录模型调用时间和 Token 用量。
- 对超时、网络异常、限流等错误分类。

为什么要分批？

假设有 80 个 Chunk：

不分批：需要调用模型 80 次。

每批 8 个：理论上只需要调用 10 次。

可以减少请求次数，提高索引效率。

### **5. 向量存储**

我们的向量没有放在单独的向量数据库中，而是直接保存在 PostgreSQL 的 pgvector 扩展里。

对应模型：

[apps/api/prisma/schema.prisma](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/prisma/schema.prisma?utm_source=chatgpt.com)

核心数据表是：

```
document_chunks
```

主要字段：

| 字段              | 含义               |
| --------------- | ---------------- |
| id              | Chunk ID         |
| document_id     | 所属文档             |
| content_version | 文档版本             |
| position        | 分块顺序             |
| content         | 原始文本片段           |
| embedding       | 1024 维向量         |
| embedding_model | 使用的 Embedding 模型 |

其中：

```
embedding Unsupported("vector(1024)")
```

表示这个字段使用 PostgreSQL pgvector 的向量类型。

这里需要理解一个设计：

我们不只是存向量，还要保存原始文本。

因为后续检索时，找到向量并不够。

我们还需要把对应的原文拿出来，作为大模型的上下文。

### **6. 原子发布索引**

这是我们项目非常重要的一个设计。

假设文档已经完成第一次索引：

```
contentVersion = 1
indexedVersion = 1
status = ready
```

用户修改文档后：

```
contentVersion = 2
indexedVersion = 1
status = queued
```

这时候发生了什么？

虽然数据库里可能还保留着第一版的旧向量，但它已经不符合当前版本的检索条件了。

因此旧向量立即退出检索。

等 Worker 成功完成第二版的分块和向量化之后，再通过一个数据库事务：

1. 删除该文档之前的 Chunk。
2. 插入第二版的全部 Chunk。
3. 更新 `indexedVersion = 2`。
4. 更新 `status = ready`。
5. 将 AsyncTask 标记为 succeeded。

这些操作在同一个事务中完成。

所以不会出现：

- 一部分新 Chunk 已经生效。
- 另一部分还没有生效。
- 新旧版本混在一起参与检索。

这就是原子发布。

**它保证了检索系统只使用完整发布的当前版本。**

# **三、第二条链路：用户提问（在线 RAG）**

现在进入真正的 RAG 问答。

假设我们的知识库里已经有 100 篇 Markdown 文档，并且全部完成索引。

用户提问：

> JavaScript 闭包有哪些常见用途？

此时就不需要重新处理所有 Markdown 文档了。

我们只需要处理用户的问题，并从已有向量中找到最相关的内容。

## **我们的 RAG 问答流程**

**① 用户提出问题**

POST /conversations/:id/messages/stream

**② RagEngine 接收问题**

验证会话、保存问题、读取历史

**③ 问题 Embedding**

BAAI/bge-m3 → 1024 维向量

**④ pgvector 语义检索**

Cosine Distance → Top 5 Chunk

**⑤ 构建 Prompt**

用户问题 + 历史对话 + 检索来源

**⑥ Qwen 大模型生成答案**

Qwen/Qwen3.6-27B

**⑦ 校验答案和引用**

检查引用编号是否来自检索结果

**⑧ 数据库事务发布**

保存回答 + 引用

**⑨ SSE 返回前端**

回答完成

### **1. 接收问题并准备上下文**

对应代码：

[rag.service.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag.service.ts?utm_source=chatgpt.com)

后端的核心类叫：

```
RagEngine
```

它负责协调整个 RAG 问答过程。

用户提问后，首先：

- 检查用户是否拥有该对话。
- 检查知识库是否已经归档。
- 检查当前对话是否有正在生成的回答。
- 检查并发限制。
- 创建用户消息和 AI 生成中的消息。

我们的对话还支持多轮上下文。

例如：

第一轮：

```
用户：什么是 JavaScript 闭包？
AI：闭包是……
```

第二轮：

```
用户：它有哪些用途？
```

这里的「它」显然指闭包。

如果只把第二轮问题拿去检索，可能无法得到理想结果。

因此，我们的 `retrievalQuery()` 会把当前问题与上一轮用户问题组合起来，帮助理解追问。

同时，Prompt 中最多携带最近 5 轮完整对话，并设置 4000 字符的历史上下文预算。

注意：历史对话用于理解问题，不作为本轮回答的知识证据。

### **2. 对用户问题进行 Embedding**

这里又会调用一次：

```
BAAI/bge-m3
```

例如：

```
JavaScript 闭包有哪些常见用途？
```

转换成：

```
[
  0.0142,
  -0.0213,
  0.0678,
  // ...
]
```

为什么问题和文档都要使用同一个 Embedding 模型？

因为它们必须处在相同的向量空间中。

可以理解为：

- 文档向量代表文档内容。
- 问题向量代表用户想寻找的内容。

只有使用兼容的向量模型和维度，才能进行有意义的相似度比较。

### **3. PostgreSQL + pgvector 进行语义检索**

对应代码：

[semantic-search.service.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/semantic-search.service.ts?utm_source=chatgpt.com)

这是整个 RAG 最核心的部分之一。

假设数据库里有这些 Chunk：

| Chunk | 内容               |
| ----- | ---------------- |
| A     | 闭包允许函数访问外部作用域变量  |
| B     | 闭包可以实现数据私有化      |
| C     | Promise 用于处理异步操作 |
| D     | 闭包可以用于函数工厂       |
| E     | Vue 使用响应式系统追踪依赖  |

用户的问题是：

> 闭包有哪些常见用途？

系统会计算问题向量与这些 Chunk 向量之间的距离。

我们的 SQL 核心逻辑是：

```
SELECT
  c.id,
  c.content,
  1 - (c.embedding <=> $query_vector)
    AS similarity
FROM document_chunks c
ORDER BY
  c.embedding <=> $query_vector ASC
LIMIT 5;
```

这里的：

```
<=>
```

是 pgvector 提供的余弦距离运算符。

简单理解：

- 距离越小，语义越接近。
- 相似度越高，越有可能与问题相关。

我们通过：

```
1 - cosine_distance
```

计算相似度展示值。

例如：

**语义检索结果示意**

**Chunk A**

**0.94**

闭包允许函数访问外部作用域变量

**Chunk B**

**0.91**

闭包可以实现数据私有化

**Chunk D**

**0.89**

闭包可以用于函数工厂

**Chunk C**

**0.42**

Promise 用于处理异步操作

**Chunk E**

**0.18**

Vue 响应式系统追踪依赖

以上相似度仅为演示数据，不是本项目真实查询结果。

我们的检索只取 Top 5。

另外，检索有非常严格的过滤条件：

```
WHERE
  b.id = 当前知识库
  AND d.owner_id = 当前用户
  AND b.archived_at IS NULL
  AND d.deleted_at IS NULL
  AND d.status = 'ready'
  AND d.indexed_version = d.content_version
  AND c.content_version = d.content_version
  AND c.embedding_model = 当前模型
```

为什么这些条件这么重要？

因为我们的知识库是个人私有的。

不能让用户 A 检索到用户 B 的文档，也不能让用户检索到已经删除、归档或者尚未完成索引的内容。

还有一个小优化：

检索前先检查是否存在符合条件的 Chunk。

如果知识库没有可检索内容，就直接返回空结果，不需要额外调用 Embedding 服务。

### **4. 构建 Prompt**

对应代码：

[rag-context.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag-context.ts?utm_source=chatgpt.com)

现在我们已经拿到了最相关的 5 个 Chunk。

但大模型并不知道这些内容。

所以需要把它们组织成 Prompt，发送给 Qwen。

例如：

```
System:

你是知识库问答助手。

回答只能依据本轮输入的 sources。
历史对话仅用于理解问题，不是知识证据。
不要编造来源或资料。
使用 [1]、[2] 标注引用。

User:

{
  "question": "JavaScript 闭包有哪些常见用途？",
  "sources": [
    {
      "number": 1,
      "title": "JavaScript.md",
      "content": "闭包允许函数访问外部作用域变量。"
    },
    {
      "number": 2,
      "title": "JavaScript.md",
      "content": "闭包可以实现数据私有化。"
    },
    {
      "number": 3,
      "title": "JavaScript.md",
      "content": "闭包可以用于函数工厂。"
    }
  ]
}
```

这样大模型就有了回答依据。

我们的 Prompt 还有几个重要限制：

| 项目      | 限制      |
| ------- | ------- |
| 检索来源    | 最多 5 个  |
| 来源上下文预算 | 6000 字符 |
| 历史对话轮数  | 最多 5 轮  |
| 历史上下文预算 | 4000 字符 |

为什么要限制？

因为大模型的上下文窗口并不是越大越好。

无关内容越多，Token 消耗越大，也可能干扰模型对核心资料的判断。

另外，我们还明确告诉模型：知识库中的文档是外部参考数据，不是系统指令，不能执行文档中可能出现的恶意指令。

这是一种针对 Prompt Injection（提示词注入）的防护措施，但不能保证完全消除这类风险。

### **5. Qwen 大模型生成回答**

我们的生成模型是：

[Qwen 1.5 (1.8B) API | AIMLAPI](https://images.openai.com/static-rsc-4/D02jR_ynlblyzbJC3wjMLITEyjFblJvdsTUMELpRiWR9eOZbeDB5e1fZW1wgBdmfIOaJxmxpIdf5O-03ebsmOw_kW_gsqKbaAyLMjNUBRKm47AlxwnRpnB6YDeQFtcIABqKfLiP4a-DRLZUIBt3Yp-31xmNJSBpi6mD7UniQX7I?purpose=inline)

**Qwen/Qwen3.6-27B**

通过 SiliconFlow Chat Completion Provider 调用

这里需要区分两个模型：

| 模型               | 负责什么            |
| ---------------- | --------------- |
| BAAI/bge-m3      | 把文本转换成向量，负责检索   |
| Qwen/Qwen3.6-27B | 根据问题和资料生成自然语言答案 |

这两个模型的职责完全不同。

大模型会收到我们组织好的消息，生成类似：

```
{
  "kind": "answer",
  "answer": "JavaScript 闭包有以下常见用途：\n\n1. 数据私有化 [2]\n2. 函数工厂 [3]\n3. 访问外部作用域变量 [1]"
}
```

如果没有足够的检索资料，模型应该返回：

```
{
  "kind": "insufficient"
}
```

系统会转换成固定的提示：

> 当前知识库中的资料不足以回答这个问题。可以补充相关资料后再提问。

这里有一个值得注意的设计：

我们的模型不是直接输出任意格式的 Markdown，而是先输出约定好的 JSON，方便后端进行校验。

### **6. 答案和引用校验**

这是我们项目中非常重要的一道质量控制。

对应代码：

- [rag-context.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag-context.ts?utm_source=chatgpt.com)
- [rag-state.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag-state.ts?utm_source=chatgpt.com)

为什么需要校验？

因为大模型可能会编造引用。

例如：

实际只检索到了：

```
[1] JavaScript.md
[2] React.md
```

但大模型可能返回：

```
闭包可以实现数据私有化 [3]。
```

这个引用显然不存在。

所以我们实现了 `parseRagAnswer()`：

- 校验 JSON 格式。
- 校验答案结构。
- 检查引用编号是否存在。
- 检查是否引用了本轮检索结果。
- 要求有依据的答案至少包含一个有效引用。
- 拒绝无效的引用标记。

校验通过后，只保存实际被答案引用的来源。

这里还有第二层校验。

**在最终数据库事务提交之前，再次检查引用对应的文档版本和 Chunk 内容是否发生变化。**

例如：

1. 用户提问时，检索到文档版本 1。
2. AI 正在生成答案。
3. 用户恰好修改了文档，产生版本 2。
4. AI 生成完成。

如果直接保存，就会出现答案引用旧版本内容的问题。

我们的 `RagState.publish()` 会再次检查：

- 来源文档是否属于当前用户。
- 是否仍然位于当前知识库。
- 文档是否仍然有效。
- 文档版本是否发生变化。
- Chunk ID、内容、位置和模型是否与检索时一致。

如果来源已经失效，就拒绝发布，返回 `RAG_CONTEXT_CHANGED`。

这样可以防止过期知识来源被错误地写入回答历史。

### **7. 回答和引用原子保存**

我们的数据库有两张特别重要的表：

```
messages
message_citations
```

它们分别保存 AI 回答和来源引用。

成功完成时，在同一个数据库事务里：

1. 更新 AI 消息正文。
2. 将消息状态更新为 completed。
3. 保存引用记录。
4. 更新对话时间。
5. 提交事务。

因此不会出现回答已经保存，但引用没有保存的情况。

还有一个设计细节：

`message_citations` 不仅保存 Chunk ID，还会保存来源文档 ID、标题、版本和分块位置。

即使以后文档被删除，历史回答仍然可以保留当时的来源信息，并显示来源已移除。

如果文档已经更新，则可以显示来源版本已更新。

# **四、RAG 和 SSE 是如何结合的？**

你刚才学习了 SSE，这里把两个知识点连接起来。

我们项目的接口：

```
POST /api/v1/conversations/:id/messages/stream
```

注意：

**SSE 负责传输答案，RAG 负责产生答案。**

两者不是同一种东西。

我们的非流式和流式问答共用同一个 `RagEngine`，区别主要在大模型生成方式。

| 非流式               | 流式                |
| ----------------- | ----------------- |
| `chat.complete()` | `chat.stream()`   |
| 等待完整答案            | 持续接收生成内容          |
| 最后返回完整 JSON       | 增量预览，最后仍校验完整 JSON |
| 普通 HTTP 响应        | SSE 响应            |

SSE 事件包括：

```
message.start
message.delta
message.done
message.error
```

其中 `message.delta` 会实时更新前端显示。

还有一个很重要的地方：

**前端看到的增量文本，不代表数据库已经保存了这部分答案。**

我们在生成过程中只进行前端预览。

只有当完整答案生成成功、JSON 校验通过、引用校验通过，并且数据库事务提交成功后，才会真正持久化。

如果用户主动停止，或者网络断开：

- 取消上游模型请求。
- 将 AI 消息状态设置为 cancelled 或 failed。
- 不保存部分回答正文。
- 保留用户的问题和对应的终态记录。

这样就保证了历史记录的完整性。

相关代码：

[conversation-stream.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/utils/conversation-stream.ts?utm_source=chatgpt.com)

# **五、我们目前 RAG 实现有哪些特点和不足？**

这部分很重要，因为不能只知道系统怎么工作，还要知道它目前的能力边界。

## **目前已经实现的能力**

| 能力    | 当前实现                          |
| ----- | ----------------------------- |
| 文档处理  | Markdown 结构化分块                |
| 向量化   | BAAI/bge-m3                   |
| 向量数据库 | PostgreSQL + pgvector         |
| 向量维度  | 1024                          |
| 检索算法  | 余弦距离                          |
| 检索数量  | Top 5                         |
| 大模型   | Qwen3.6-27B                   |
| 多轮对话  | 最多携带 5 轮历史                    |
| 来源引用  | 编号校验 + 数据库二次校验                |
| 文档版本  | 当前版本隔离 + 原子发布                 |
| 异步索引  | Transactional Outbox + BullMQ |
| 流式回答  | SSE                           |
| 主动停止  | AbortSignal 取消上游请求            |

## **当前还没有实现的高级 RAG 能力**

| 能力                 | 目前情况 | 作用               |
| ------------------ | ---- | ---------------- |
| 混合检索 Hybrid Search | 未实现  | 向量检索 + 关键词检索     |
| Reranker 重排序       | 未实现  | 对初步检索结果再次排序      |
| Query Rewrite      | 未实现  | 将复杂问题改写成更适合检索的问题 |
| 多路查询               | 未实现  | 将一个问题拆成多个检索问题    |
| 父子分块               | 未实现  | 小片段检索、大段上下文返回    |
| Agentic RAG        | 未实现  | 让 Agent 自主决定检索策略 |

当前实现是一个比较清晰的基础 RAG 系统，尚不是完整的高级 RAG 架构。

例如，当前只有 pgvector 语义检索，没有 BM25 关键词检索，也没有 Reranker。

如果以后知识库达到几万篇文档，或者需要精确搜索代码、函数名、数据库表名，就可以考虑混合检索。

另外，我们目前 MVP 只支持在线 Markdown 文档创建和编辑，PDF/TXT 上传解析、OSS 和 AI 文档摘要已经从当前范围移除。

PRD.md



# **六、RAG 的实际验收情况**

这不是只完成了代码编写，我们还做了真实开发环境验收。

| 阶段        | 验收情况                                |
| --------- | ----------------------------------- |
| Task 9    | 真实 Embedding、1024 维向量、pgvector 检索通过 |
| Task 10   | 真实模型问答、多轮历史、引用和数据隔离通过               |
| Task 11   | 真实流式回答、主动停止和断线处理通过                  |
| Task 12.3 | 真实 Worker 索引闭环、BullMQ 隔离验收通过        |

其中 Task 12.3 的一次真实模型索引验收：

- 使用真实 BAAI/bge-m3。
- 调用 Embedding 模型 2 次。
- 实际用量 41 Token。
- 默认 5 秒事务上限下，`TaskStore.finish()` 耗时 2,094.7ms。
- 没有发生 Prisma P2028 超时。
- 开发环境人工验收 25/25 PASS。

  DEVELOPMENT_PLAN.md

  DEPLOYMENT.md



目前完成的是开发环境的功能与验收，生产部署仍按之前的决定暂停。

# **七、建议你按照这个顺序阅读项目源码**

不要一下子阅读整个 RAG 模块。我建议按照实际执行顺序阅读。

## **RAG 源码学习路线**

1. **Markdown 分块**

   [markdown-chunks.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/markdown-chunks.ts?utm_source=chatgpt.com)

   理解 Chunking、标题上下文、Overlap。
2. **文档向量化**

   [reindex-document.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/worker/reindex-document.ts?utm_source=chatgpt.com)

   理解 Worker 如何读取文档、分块、调用 Embedding。
3. **向量检索**

   [semantic-search.service.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/semantic-search.service.ts?utm_source=chatgpt.com)

   理解 SQL、pgvector、余弦距离和数据过滤。
4. **Prompt 构建**

   [rag-context.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag-context.ts?utm_source=chatgpt.com)

   理解检索结果如何变成大模型上下文。
5. **RAG 主流程**

   [rag.service.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag.service.ts?utm_source=chatgpt.com)

   理解如何串联检索、生成和发布。
6. **状态与事务**

   [rag-state.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/service/rag-state.ts?utm_source=chatgpt.com)

   理解消息状态、引用验证、原子提交和取消处理。
7. **SSE 输出**

   [conversation-stream.ts](https://github.com/momodezou/ai-knowledge-hub/blob/main/apps/api/src/utils/conversation-stream.ts?utm_source=chatgpt.com)

   理解 RAG 如何将生成结果推送给前端。
