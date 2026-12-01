# MCP 协议与工具生态：Model Context Protocol

> MCP 是一种让 AI
> 应用以统一方式连接外部工具和数据的开放协议。它解决的是“不同 AI
> 客户端如何接入不同外部能力”的问题。

## 一、为什么需要 MCP？⭐⭐⭐

假设你希望 AI 助手可以：

- 查询 GitHub Issue。
- 读取本地项目文件。
- 查询数据库结构。
- 搜索企业知识库。
- 获取设计稿信息。

如果每个 AI
客户端都要为每种外部服务单独开发一套连接方式，开发和维护成本会很高。

MCP 希望通过统一协议，让支持 MCP 的客户端能够连接不同 MCP Server。

通俗理解：以前每个设备都要使用不同规格的插头，MCP
类似制定了一种统一接口标准。

## 二、MCP 的核心架构 ⭐⭐⭐

MCP 常见架构包含三个角色：

| 角色   | 作用                          | 举例                            |
|--------|-------------------------------|---------------------------------|
| Host   | 承载 AI 交互和整体管理的应用  | AI IDE、桌面 AI 应用            |
| Client | 在 Host 中负责连接 MCP Server | MCP 客户端                      |
| Server | 对外提供工具、资源或提示模板  | GitHub、数据库或文件服务 Server |

结构示意：

``` text
AI Host
├── MCP Client A ─── MCP Server A（GitHub）
├── MCP Client B ─── MCP Server B（数据库）
└── MCP Client C ─── MCP Server C（文件系统）
```

一个 Host 可以管理多个 Client，每个 Client 通常负责与一个 Server
的连接。

## 三、MCP 提供哪些核心能力？⭐⭐⭐

### 1. Tools：工具

让模型或 AI 应用执行某种操作。

例如：

- 搜索 Issue。
- 创建工单。
- 查询数据库。
- 读取文件。
- 调用业务 API。

Tools 通常具有参数结构和执行结果。

### 2. Resources：资源

向 AI 应用提供上下文数据。

例如：

- 项目说明。
- 数据库 Schema。
- 文档内容。
- 某个业务对象的信息。

可以理解为“让 AI 读取资料”。

### 3. Prompts：提示模板

Server 可以提供可复用的 Prompt 模板，帮助客户端按特定方式组织交互。

三者区别：

| 能力      | 主要目的     | 通俗理解             |
|-----------|--------------|----------------------|
| Tools     | 执行操作     | 帮我做一件事         |
| Resources | 提供数据     | 给我看一份资料       |
| Prompts   | 提供交互模板 | 按这个模板提问或处理 |

## 四、MCP 底层通信方式

MCP 的数据层基于 JSON-RPC 2.0 消息结构，负责请求、响应、通知和能力交互。

常见传输方式：

- **stdio：** 通过标准输入输出在本地进程间通信，常用于本地启动的 MCP
  Server。
- **Streamable HTTP：** 通过 HTTP 与远程 Server 通信，并可支持流式消息。

协议会持续演进，具体版本、消息方法、授权要求和传输细节应以官方规范为准。不要把早期教程中的旧传输方式直接当成当前唯一标准。

## 五、MCP 的典型工作流程

``` text
1. AI Host 启动 MCP Client
             ↓
2. Client 与 MCP Server 建立连接
             ↓
3. 双方协商协议版本和能力
             ↓
4. Client 发现 Server 提供的 Tools / Resources / Prompts
             ↓
5. AI 应用根据用户任务选择能力
             ↓
6. Client 发起对应请求
             ↓
7. Server 执行操作或返回资源
             ↓
8. 结果交给 AI 应用继续处理
```

注意：MCP
负责连接和交换数据，不负责决定模型最终如何推理。是否调用某个工具，通常仍由
AI 应用和模型交互流程决定。

## 六、MCP Server 能做什么？

可以把现有服务包装成 MCP Server：

``` text
MCP Server
├── Tools
│   ├── search_users
│   ├── get_order
│   └── create_ticket
├── Resources
│   ├── project://architecture
│   └── database://schema
└── Prompts
    ├── analyze_bug
    └── summarize_issue
```

这只是能力组织示意。真实 Server
需要实现协议交互、参数校验、身份认证、权限判断和错误处理。

## 七、MCP 与 Function Calling 的关系

Function Calling 是模型与应用之间的一种工具调用机制；MCP 是 AI
应用连接外部工具和数据的一种标准协议。

例如：

1.  MCP Client 从 Server 发现 `search_users` 工具。
2.  AI 应用将这个工具描述提供给模型。
3.  模型通过 Function Calling 提出调用请求。
4.  AI 应用通过 MCP Client 调用 MCP Server。
5.  Server 返回查询结果。
6.  AI 应用把结果交回模型。

所以二者可以协同工作，不是互相替代的技术。

## 八、接入 MCP 时的安全要求

- 只连接可信来源的 Server。
- 检查 Server 实际会访问哪些文件、服务和数据。
- 使用最小权限，不要默认开放整个磁盘或生产数据库。
- 远程连接要正确配置身份认证和授权。
- 对创建、删除、发布等有副作用的工具设置确认机制。
- 不要把 API Key 写入公开配置或提交到 Git。
- 将 Server 返回的文本视为外部数据，防范提示词注入。
- 记录重要操作的执行人、时间、参数和结果。

## 九、常见误区与易错点

1.  MCP 不是大语言模型，也不是 Agent 框架。
2.  MCP Server 提供能力，但不意味着 AI 自动拥有所有权限。
3.  Tools、Resources 和 Prompts 的用途不同。
4.  MCP 不等于某个固定产品的插件系统。
5.  MCP Server 的工具描述和参数仍需要清楚、准确。
6.  本地 stdio Server 与远程 HTTP Server 的部署和安全方式不同。
7.  不能因为 Server 能连接成功，就认为它的权限配置安全。
8.  协议持续演进，学习时要核对当前规范和 SDK 版本。

## 十、面试重点与自测

- [ ] MCP 是什么？主要解决什么问题？
- [ ] Host、Client 和 Server 分别是什么？
- [ ] Tools、Resources 和 Prompts 有什么区别？
- [ ] MCP 为什么使用 JSON-RPC？
- [ ] stdio 与 Streamable HTTP 有什么区别？
- [ ] MCP 与 Function Calling 有什么关系？
- [ ] MCP Server 接入时要考虑哪些安全问题？
- [ ] 为什么 MCP 不等于 Agent？

## 十一、参考资料

- [MCP 官方文档](https://modelcontextprotocol.io/docs/)
- [MCP
  Architecture](https://modelcontextprotocol.io/docs/learn/architecture)
- [MCP Specification](https://modelcontextprotocol.io/specification/)
- [OpenAI：Using Tools / Remote
  MCP](https://developers.openai.com/api/docs/guides/tools)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
