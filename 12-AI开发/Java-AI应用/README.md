# Java AI 应用开发知识体系

> Java AI 岗位：Spring AI / LangChain4j、模型 API、流式交互、RAG、Agent、MCP、评估与安全。以能解释完整调用链和生产边界为验收目标。

## 一、目标与学习原则

本目录用于 **知识理解 + 代码验证 + 面试表达**，不是只有标题的题目清单。每篇文章有原理解析、示例、实际场景、常见误区、带参考答案的高频问答和动手清单。

- **P0：** 目标岗位高优先级，必须能解释原理并回答追问。
- **P1：** 中高级面试与真实工程中常见，建议掌握场景与方案。
- **P2：** 按招聘方向进一步扩展，不要求第一轮深入。
- 文档“已整理”只代表内容已创建，不等于自己已学会。个人进度在各文档末尾单独勾选。
- 所有 Java/Spring/AI 库的具体 API 以项目锁定依赖及其官方文档为准；规范原理与框架实现细节注意区分。

## 二、知识地图

### Java 与大模型集成

- [ ] [Java AI 应用架构与技术选型](./01-JavaAI应用架构与技术选型.md)（P0）
- [ ] [大模型 API 与流式交互](./02-大模型API与流式交互.md)（P0）
- [ ] [Spring AI 核心开发](./03-SpringAI核心开发.md)（P0）
- [ ] [LangChain4j 核心开发](./04-LangChain4j核心开发.md)（P1）
- [ ] [Prompt、上下文与会话记忆](./05-Prompt上下文与会话记忆.md)（P0）

### Embedding、向量检索与 RAG

- [ ] [Embedding、向量数据库与 PGVector](./06-Embedding向量数据库与PGVector.md)（P0）
- [ ] [RAG 知识库全流程与优化](./07-RAG知识库全流程与优化.md)（P0）

### 工具调用、Agent 与 MCP

- [ ] [Function Calling 与业务工具设计](./08-FunctionCalling与业务工具设计.md)（P0）
- [ ] [Agent 工作流与多 Agent 架构](./09-Agent工作流与多Agent架构.md)（P0）
- [ ] [MCP 客户端与服务端开发](./10-MCP客户端与服务端开发.md)（P0）

### 评估、安全与生产级治理

- [ ] [AI 应用安全与权限控制](./11-AI应用安全与权限控制.md)（P0）
- [ ] [AI 应用评估与可观测性](./12-AI应用评估与可观测性.md)（P0）
- [ ] [AI 应用性能优化与生产部署](./13-AI应用性能优化与生产部署.md)（P1）
- [ ] [AI 工作流平台与进阶技术](./14-AI工作流平台与进阶技术.md)（P2）

## 三、文档导航

| 序号 | 专题文档 | 学习重点 | 优先级 | 状态 |
|---:|---|---|---|---|
| 01 | [Java AI 应用架构与技术选型](./01-JavaAI应用架构与技术选型.md) | Java AI 开发的核心是把模型能力安全地放进现有业务架构：前端负责交互，Spring 后端负责身份、上下文、模型调度、数据访问、工具执行和治理。 | P0 | 已整理 |
| 02 | [大模型 API 与流式交互](./02-大模型API与流式交互.md) | 模型调用和普通 HTTP API 相似，但有高延迟、Token 成本、不确定输出、可能的工具请求和分片流式结果。 | P0 | 已整理 |
| 03 | [Spring AI 核心开发](./03-SpringAI核心开发.md) | Spring AI 将模型请求、Advisor、工具、向量检索与 Spring Boot 组件组合起来。 | P0 | 已整理 |
| 04 | [LangChain4j 核心开发](./04-LangChain4j核心开发.md) | LangChain4j 提供符合 Java 习惯的 AI Services 接口抽象，组合模型、工具、记忆和 RAG。 | P1 | 已整理 |
| 05 | [Prompt、上下文与会话记忆](./05-Prompt上下文与会话记忆.md) | 企业 AI 助手的准确度很大程度来自给模型的材料是否正确：指令、用户历史、检索片段与工具结果必须清晰分层且有长度预算。 | P0 | 已整理 |
| 06 | [Embedding、向量数据库与 PGVector](./06-Embedding向量数据库与PGVector.md) | Embedding 把文本转换成语义向量，向量数据库帮助找到语义相近的文档片段。 | P0 | 已整理 |
| 07 | [RAG 知识库全流程与优化](./07-RAG知识库全流程与优化.md) | RAG 是一个检索系统加生成系统的组合。 | P0 | 已整理 |
| 08 | [Function Calling 与业务工具设计](./08-FunctionCalling与业务工具设计.md) | Function Calling 把自然语言变成受控业务操作。 | P0 | 已整理 |
| 09 | [Agent 工作流与多 Agent 架构](./09-Agent工作流与多Agent架构.md) | Agent 把模型、状态、工具和运行控制组合成可执行流程。 | P0 | 已整理 |
| 10 | [MCP 客户端与服务端开发](./10-MCP客户端与服务端开发.md) | MCP 将外部工具、资源和 Prompt 通过统一协议连接到 AI 应用。 | P0 | 已整理 |
| 11 | [AI 应用安全与权限控制](./11-AI应用安全与权限控制.md) | AI 安全不仅是过滤不良文字，而是保护数据、工具、密钥和真实业务状态。 | P0 | 已整理 |
| 12 | [AI 应用评估与可观测性](./12-AI应用评估与可观测性.md) | AI 应用上线前需要评估“是否答对、有没有依据、工具是否成功、花费多少”。 | P0 | 已整理 |
| 13 | [AI 应用性能优化与生产部署](./13-AI应用性能优化与生产部署.md) | 生产 AI 应用的瓶颈可能来自模型请求、RAG 检索、工具调用和流式连接。 | P1 | 已整理 |
| 14 | [AI 工作流平台与进阶技术](./14-AI工作流平台与进阶技术.md) | Dify、Coze、Spring AI Alibaba、A2A、多模态和微调都是扩展方向，面试更重要的是清楚它们解决什么、何时值得引入，避免把平台名当技术能力。 | P2 | 已整理 |

## 四、推荐学习顺序

第一轮以 P0 为主，允许按照依赖关系补充 P1；第二轮结合代码验证补齐中间件和故障场景；第三轮集中练习追问。

**建议顺序：** 01 → 02 → 03 → 05 → 04 → 06 → 07 → 08 → 09 → 10 → 11 → 12 → 13 → 14

## 五、重点面试链路（不是单题背诵）

- Spring AI 与 LangChain4j 选型：API、Advisor 与 AI Services
- 文档解析、Chunk、向量检索、混合召回、Rerank 与引用
- 业务工具权限、Agent 循环终止、MCP Server 安全
- RAG 多租户、文档版本发布、索引一致性
- Evals、Token 成本、429、延迟、Prompt Injection

## 六、统一的专题学习方法

1. **一句话说清：** 这个技术解决什么问题，为什么存在。
2. **画出过程：** 指明关键对象、数据结构、线程或服务的执行顺序。
3. **动手验证：** 用最小代码、测试、SQL/EXPLAIN 或日志复现。
4. **说出边界：** 什么时候不适用、失败会产生什么后果。
5. **回答追问：** 先讲结论，再讲原理、场景与证据。
6. **对照目标岗位：** 对于岗位明确要求的中间件、框架或版本，再增加专项深入。

## 七、与现有知识库的关系

- 现有 [`11-AI开发/README.md`](../README.md) 保留通用 LLM、Prompt、Agent 和 RAG 的入门知识。
- 本目录重点是 Java/Spring 体系中的模型集成、向量检索、工具、权限和生产工程。
- Java 基础与 Spring 底层原理请阅读 [`09-Backend/Java`](../../09-Backend/Java/README.md)。

## 八、官方参考资料

- [Spring AI Reference](https://docs.spring.io/spring-ai/reference/)
- [LangChain4j Docs](https://docs.langchain4j.dev/)
- [MCP Specification](https://modelcontextprotocol.io/specification/)
- [pgvector](https://github.com/pgvector/pgvector)
- [OWASP LLM Security](https://genai.owasp.org/llm-top-10/)

---

> 整理日期：2026-12-25。开始个人复习时请保留知识地图未勾选状态，按照实际掌握进度更新。
