# MCP 客户端与服务端开发

> MCP 将外部工具、资源和 Prompt 通过统一协议连接到 AI 应用。Java 岗位要能描述 Host/Client/Server、协议发现、传输与认证，以及如何把 Spring 业务能力安全暴露出去。

## 一、这是什么？为什么重要？

MCP 将外部工具、资源和 Prompt 通过统一协议连接到 AI 应用。Java 岗位要能描述 Host/Client/Server、协议发现、传输与认证，以及如何把 Spring 业务能力安全暴露出去。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. Host、Client、Server

Host 是承载模型交互的应用，Client 维护与某个 Server 的协议会话，Server 提供 Tools/Resources/Prompts。一个 Host 可以连接多个 Server；MCP 不负责决定模型如何推理。

### 2. Tools、Resources、Prompts

Tool 是可执行操作，Resource 是可读取的上下文数据，Prompt 是可复用交互模板。它们由协议描述并发现，真正权限边界由服务端授权和业务逻辑实现。

### 3. JSON-RPC 与能力协商

MCP 基于 JSON-RPC 进行请求、响应、通知，连接初始化交换协议版本与能力。客户端不能假设所有 Server 都支持所有特性，需发现后调用。

### 4. stdio 与 Streamable HTTP

stdio 适用于本地启动的子进程，通过标准输入输出收发；Streamable HTTP 适合远程连接，需正确设计鉴权、会话、Origin 校验等。旧版 SSE 传输与新协议版本之间不要混淆。

### 5. Spring AI MCP 集成

Spring AI 可使用 MCP Client 消费外部 Server 的工具，也可使用 Spring Boot Starter 暴露服务端工具。具体 Starter 名称、注解、授权配置随版本更新，需与 BOM 对齐。

### 6. 工具名冲突与权限

多个 Server 可能暴露同名工具，需要明确命名空间或冲突校验；不要直接把所有外部工具自动开放给任意用户。为租户/角色配置白名单和审计策略。

### 7. 连接可靠性与安全

远程 MCP 需要认证授权、超时、速率限制、日志脱敏与失败隔离。工具返回文本属于不可信数据，可能包含 Prompt Injection；执行写操作需要业务确认和幂等。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```text
Java Spring AI 应用（Host/Client）
      ├── MCP Client ──HTTP──> 工单 MCP Server
      │                           └── create_ticket Tool
      └── MCP Client ──HTTP──> 文档 MCP Server
                                  └── read_policy Resource

调用流：发现能力 → 模型提出工具调用 → Java 服务鉴权
       → MCP Client 发送请求 → Server 再鉴权并执行 → 返回结果
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

对接企业 CRM：把只读 `findCustomer` 和写入 `createTicket` 分成不同工具，按角色分别开放。内网 MCP Server 不等于天然可信，仍需请求鉴权、调用审批、请求日志和跨租户过滤。

## 七、常见误区与易错点

- MCP 不是模型、不是 Agent，也不是 Function Calling 的同义词。
- 工具描述在 MCP 中可被发现，但服务器不应因此绕过授权。
- stdio 适合本地子进程，远程 HTTP 要处理网络与认证。
- 不同协议版本不能假定同样支持所有传输或能力。
- 多个工具名冲突可能导致调用错误，需要校验或加前缀。
- 资源返回和工具文本结果均应视为不可信输入。

## 八、高频面试问答（含参考答案）

**Q1：Host/Client/Server 怎么区分？**

**参考回答：** Host 管理 AI 交互与工具使用，Client 与某个 Server 建立协议会话，Server 提供工具/资源/提示模板，应用决定是否调用。

**Q2：MCP 与 Function Calling 有什么关系？**

**参考回答：** MCP 标准化 AI 应用与外部系统的连接；Function Calling 让模型提出调用请求，应用可经 MCP 把请求发到工具提供方。

**Q3：stdio 与 Streamable HTTP 怎么选？**

**参考回答：** 本地进程和终端集成通常使用 stdio；跨网络服务使用 Streamable HTTP，同时要明确认证、会话及权限。

**Q4：Spring AI 如何接入 MCP？**

**参考回答：** 依赖版本匹配的 MCP Client Starter 消费 Server 的 Tools，或用 Server Starter 暴露 ToolCallback；遵循当前参考文档配置认证和传输。

**Q5：如何保护企业 MCP Server？**

**参考回答：** 使用鉴权和最小权限、工具级审批、审计、超时、速率限制、命名冲突校验与输出安全边界，并验证租户隔离。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [MCP Specification](https://modelcontextprotocol.io/specification/)
- [Spring AI MCP](https://docs.spring.io/spring-ai/reference/mcp/index.html)
- [Spring AI Reference](https://docs.spring.io/spring-ai/reference/)
- [LangChain4j Docs](https://docs.langchain4j.dev/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
