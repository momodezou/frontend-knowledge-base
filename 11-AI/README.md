# 11-AI开发 —— AI辅助软件开发与AI应用开发

> 系统整理大语言模型基础、Prompt 与上下文工程、AI
> 编码工具、Agent、MCP、大模型 API、RAG，以及 AI
> 辅助测试和软件交付的方法。

## 一、分类介绍

本目录关注两件事：

1.  **如何使用 AI 开发软件：** 让 Codex、Cursor、Claude Code、GitHub
    Copilot
    等工具理解项目、分析需求、编写代码、执行测试、定位问题和审查变更。
2.  **如何开发 AI 应用：** 在自己的产品中接入大语言模型，使用
    Prompt、结构化输出、工具调用、Agent 和 RAG
    等能力，构建智能问答、知识助手和自动化工作流。

可以把 AI 开发理解成两条互相连接的路线：

``` text
路线 A：AI 辅助软件开发
需求描述
   ↓
提供项目上下文与开发约束
   ↓
AI 分析与制定计划
   ↓
AI 修改代码 / 执行工具
   ↓
开发者检查 Diff、运行测试
   ↓
人工确认并交付

路线 B：AI 应用开发
用户输入
   ↓
业务后端组织 Prompt 和上下文
   ↓
调用大语言模型
   ↓
模型生成文本 / 结构化结果 / 工具调用
   ↓
业务系统执行工具或检索知识
   ↓
模型整理结果并返回用户
   ↓
评估、安全控制和持续优化
```

本目录不是机器学习数学、模型训练或深度学习算法的完整课程，而是面向软件工程师的
AI 开发知识体系。重点是理解原理、会用工具、能接入 API、能控制风险，并把
AI 能力落到真实软件开发流程中。

学习主线以 TypeScript、Vue 3 和 Node.js 为例；AI 编码工具实践以
Windows + VS Code + Codex 为主，同时了解 Cursor、Claude Code 和 GitHub
Copilot
的定位。工具名称、配置文件和功能会随版本变化，实际使用时以各工具当前官方文档为准。

## 二、学习目标

- 理解大语言模型、Token、上下文窗口、推理、Embedding
  和多模态等基础概念。
- 掌握 Prompt Engineering，能把模糊需求写成清晰、可验证的任务说明。
- 理解 Context Engineering，知道如何向 AI
  提供项目结构、代码约束、文档和必要上下文。
- 能够使用 AI 编码工具完成代码理解、功能开发、Bug 定位、测试和代码审查。
- 理解 AI Agent 的组成、工具调用循环、权限控制和人工确认机制。
- 理解 MCP 的 Host、Client、Server，以及 Tools、Resources、Prompts
  等核心概念。
- 能够通过 Node.js 后端安全地接入大模型 API，处理流式响应和结构化输出。
- 理解 RAG 的文档切分、Embedding、检索、重排和答案生成流程。
- 掌握 AI 应用的效果评估、日志追踪、成本控制和安全防护。
- 能够使用 AGENTS.md、Skills、Hooks 和 Subagents
  等机制改进重复开发流程。

## 三、知识地图

### 1. AI 开发概述与技术全景

- [ ] AI 辅助软件开发与 AI 应用开发的区别
- [ ] 大语言模型、AI 助手、Coding Agent 和 AI 应用
- [ ] AI 在需求、设计、编码、测试和交付中的作用
- [ ] AI 开发的典型架构与完整生命周期
- [ ] AI 能做什么、不能做什么
- [ ] 如何选择适合当前任务的 AI 能力

### 2. 大语言模型基础

- [ ] LLM 的基本工作方式
- [ ] Token 与 Tokenization
- [ ] 上下文窗口与输入 / 输出 Token
- [ ] 模型推理、温度和随机性
- [ ] 幻觉、知识时效和模型局限
- [ ] Embedding 向量表示
- [ ] 多模态模型：文本、图片、音频和视频
- [ ] Prompt、RAG、微调分别解决什么问题

### 3. Prompt Engineering 提示词工程

- [ ] 什么是 Prompt，为什么提示词会影响结果
- [ ] 角色、目标、背景、约束和输出格式
- [ ] Zero-shot 与 Few-shot
- [ ] 任务拆解和分步骤提问
- [ ] 通过示例约束输出
- [ ] Markdown / XML 等结构化提示组织
- [ ] JSON Schema 与结构化输出
- [ ] Prompt 版本管理和效果验证

### 4. Context Engineering 上下文工程

- [ ] Prompt 与 Context 的区别
- [ ] 上下文窗口、上下文预算和信息优先级
- [ ] 项目结构、README、接口文档和代码上下文
- [ ] AGENTS.md / 项目规则文件
- [ ] 全局指令、项目指令和目录级指令
- [ ] 如何减少无关上下文和过期信息
- [ ] 长任务的阶段记录与上下文交接
- [ ] 上下文质量如何影响 AI 编码效果

### 5. AI 编码工具与工作模式

- [ ] 代码补全、Chat、Agent 和 CLI Coding Agent
- [ ] Codex 的基本工作模式
- [ ] Cursor 的基本工作模式
- [ ] Claude Code 的基本工作模式
- [ ] GitHub Copilot 的基本工作模式
- [ ] IDE 内工作与终端 / CLI 工作的区别
- [ ] 工具选择：代码库访问、终端、测试、权限和成本
- [ ] 如何建立适合团队的 AI 编码工具使用规范

### 6. AI 辅助软件开发工作流

- [ ] 让 AI 先理解项目，再修改代码
- [ ] 需求澄清、任务拆解和实施计划
- [ ] 小步修改与明确变更范围
- [ ] AI 编码过程中的人机协作
- [ ] Diff 检查、测试验证和人工验收
- [ ] 长任务的阶段推进与进度记录
- [ ] 如何避免 AI 擅自扩大改动范围
- [ ] 从需求到提交的完整工作流

### 7. Function Calling 与 AI Agent

- [ ] Tool Calling / Function Calling 是什么
- [ ] 模型提出调用请求与应用实际执行的区别
- [ ] 工具名称、描述、参数 Schema 和返回结果
- [ ] Agent 的基本组成
- [ ] Agent Loop：选择工具 / 执行 / 反馈
- [ ] 单 Agent、多 Agent 和任务编排
- [ ] 工具权限、人工审批、超时和重试
- [ ] Function Calling、Agent 和 MCP 的区别

### 8. MCP 协议与工具生态

- [ ] MCP 解决什么问题
- [ ] Host、Client、Server 的关系
- [ ] Tools、Resources、Prompts 的区别
- [ ] JSON-RPC 与能力发现
- [ ] stdio 与 Streamable HTTP 传输
- [ ] MCP Server 的接入和配置思路
- [ ] 认证、授权和最小权限
- [ ] MCP 与 Function Calling、插件的关系

### 9. 大模型 API 集成与流式交互

- [ ] 前端、业务后端和模型服务的分层
- [ ] API Key 与服务端密钥管理
- [ ] Responses API / Chat Completions 等接口形态
- [ ] 请求参数、消息输入和模型输出
- [ ] SSE / 流式响应的基本原理
- [ ] JSON Schema 与 Structured Outputs
- [ ] 超时、限流、重试和错误处理
- [ ] Token 用量、成本和日志追踪

### 10. RAG 检索增强生成

- [ ] RAG 是什么，解决什么问题
- [ ] 文档加载、清洗和切分
- [ ] Embedding 与向量检索
- [ ] 向量数据库和 Vector Store
- [ ] Top-K、相似度和元数据过滤
- [ ] 混合检索与 Rerank 重排
- [ ] 检索结果如何进入 Prompt
- [ ] 引用来源、权限过滤和知识更新
- [ ] RAG、Prompt 和微调的适用场景

### 11. AI 应用评估与质量保障

- [ ] 为什么 AI 应用不能只靠人工“感觉不错”
- [ ] 测试数据集与标准答案
- [ ] 正确性、相关性、完整性和可追溯性
- [ ] 检索质量与生成质量分开评估
- [ ] LLM-as-a-Judge 与人工评审
- [ ] 回归评估和 Prompt / 模型版本对比
- [ ] 延迟、Token 成本、失败率和工具成功率
- [ ] 线上反馈、日志和持续改进

### 12. AI 开发安全与风险控制

- [ ] Prompt Injection 提示词注入
- [ ] RAG 文档中的不可信指令
- [ ] 敏感数据、隐私和密钥保护
- [ ] Agent 工具权限与最小权限原则
- [ ] 代码执行、文件操作和外部请求风险
- [ ] 模型输出校验与业务权限校验
- [ ] 人工审批、审计日志和可回滚设计
- [ ] AI 生成代码的安全与许可证检查

### 13. Skills、Hooks 与 Subagents 工作流扩展

- [ ] 项目指令与可复用工作流的区别
- [ ] Skill 的用途和基本结构
- [ ] Hook 的触发时机和确定性
- [ ] Subagent 的职责拆分与结果交接
- [ ] MCP 与 Skills 的组合方式
- [ ] Codex / Cursor / Claude Code 的配置差异
- [ ] 什么时候应该封装工作流
- [ ] 如何维护和验证团队共享的 AI 规则

### 14. AI 辅助测试、调试、重构与代码审查

- [ ] 使用 AI 生成测试用例
- [ ] 使用 AI 定位 Bug 和分析错误日志
- [ ] 让 AI 提出假设并逐项验证
- [ ] AI 辅助重构与行为保持
- [ ] AI Code Review 的检查范围
- [ ] 前端页面、接口和状态逻辑的 AI 测试
- [ ] 如何验证 AI 修改没有引入回归
- [ ] 人工审查与最终责任边界

## 四、文档导航

| 文件                                                                               | 主要内容                                   | 优先级 | 状态   |
|------------------------------------------------------------------------------------|--------------------------------------------|--------|--------|
| [01-AI开发概述与技术全景.md](./01-AI开发概述与技术全景.md)                         | AI 开发分类、能力边界和完整流程            | ⭐⭐⭐ | 已整理 |
| [02-大语言模型基础.md](./02-大语言模型基础.md)                                     | LLM、Token、上下文窗口、Embedding          | ⭐⭐⭐ | 已整理 |
| [03-PromptEngineering提示词工程.md](./03-PromptEngineering提示词工程.md)           | 提示词结构、示例、任务拆解和输出约束       | ⭐⭐⭐ | 已整理 |
| [04-ContextEngineering上下文工程.md](./04-ContextEngineering上下文工程.md)         | 上下文管理、AGENTS.md 和项目规则           | ⭐⭐⭐ | 已整理 |
| [05-AI编码工具与工作模式.md](./05-AI编码工具与工作模式.md)                         | Codex、Cursor、Claude Code、Copilot        | ⭐⭐⭐ | 已整理 |
| [06-AI辅助软件开发工作流.md](./06-AI辅助软件开发工作流.md)                         | 需求分析、计划、编码、验证和交付           | ⭐⭐⭐ | 已整理 |
| [07-FunctionCalling与Agent.md](./07-FunctionCalling与Agent.md)                     | 工具调用、Agent Loop 和权限控制            | ⭐⭐⭐ | 已整理 |
| [08-MCP协议与工具生态.md](./08-MCP协议与工具生态.md)                               | MCP 架构、Tools、Resources、Prompts        | ⭐⭐⭐ | 已整理 |
| [09-大模型API集成与流式交互.md](./09-大模型API集成与流式交互.md)                   | Node.js 接入模型 API、流式输出和结构化结果 | ⭐⭐⭐ | 已整理 |
| [10-RAG检索增强生成.md](./10-RAG检索增强生成.md)                                   | 文档切分、Embedding、检索和答案生成        | ⭐⭐⭐ | 已整理 |
| [11-AI应用评估与质量保障.md](./11-AI应用评估与质量保障.md)                         | 数据集、评估指标、回归和线上观测           | ⭐⭐   | 已整理 |
| [12-AI开发安全与风险控制.md](./12-AI开发安全与风险控制.md)                         | 提示词注入、权限、隐私和安全边界           | ⭐⭐⭐ | 已整理 |
| [13-SkillsHooks与Subagents工作流扩展.md](./13-SkillsHooks与Subagents工作流扩展.md) | 可复用技能、钩子和子 Agent                 | ⭐⭐   | 已整理 |
| [14-AI辅助测试调试重构与代码审查.md](./14-AI辅助测试调试重构与代码审查.md)         | AI 在软件质量流程中的实战方法              | ⭐⭐⭐ | 已整理 |

## 五、推荐学习顺序

### 第一阶段：先学会把 AI 用好

1.  AI 开发概述与技术全景。
2.  大语言模型基础。
3.  Prompt Engineering。
4.  Context Engineering。
5.  AI 编码工具与工作模式。
6.  AI 辅助软件开发工作流。

目标：让 AI
正确理解现有项目，按要求完成一个范围明确的功能，并通过测试和人工检查。

### 第二阶段：理解 Agent 和工具连接

7.  Function Calling 与 Agent。
8.  MCP 协议与工具生态。
9.  Skills、Hooks 与 Subagents。

目标：理解 AI
如何调用外部工具、访问项目之外的数据，以及如何把重复流程封装起来。

### 第三阶段：具备 AI 应用开发能力

10. 大模型 API 集成与流式交互。
11. RAG 检索增强生成。
12. AI 应用评估与质量保障。
13. AI 开发安全与风险控制。

目标：能够通过 Node.js
后端接入模型，构建有上下文、有工具、有评估和安全边界的 AI 功能。

### 第四阶段：形成工程化实践能力

14. AI 辅助测试、调试、重构与代码审查。

结合实际项目，把 AI
应用到需求分析、编码、测试、排错和代码评审中，持续记录有效工作流。

## 六、文档编写与学习规范

每篇知识文档尽量遵循统一结构：

1.  **核心概念：** 解释是什么、解决什么问题，先用通俗语言说明。
2.  **工作原理：** 用流程图、生活化比喻或分步骤方式说明。
3.  **配置 / 代码示例：** 提供可理解的示例，标明语言、运行环境和前提。
4.  **实际场景：** 说明前端开发、Node.js 后端或 AI 应用中何时使用。
5.  **易错点：** 解释常见误区、边界条件和错误原因。
6.  **面试自测：** 用问题检验是否真正理解。
7.  **参考资料：** 优先使用官方文档，工具功能以当前版本为准。

维护时注意：

- AI 产品、模型名称、API
  和配置方式变化很快，示例应注明适用范围，不把某个版本的参数说成永久规则。
- 模型输出具有不确定性，不能把“回答看起来合理”当成正确性证明。
- AI 生成代码必须经过 Diff 检查、测试和人工验收。
- Prompt、项目规则和 Skill 都需要版本管理，重要变更应回归验证。
- Agent 工具调用必须经过应用侧参数校验、权限检查和必要的人工确认。
- MCP 是连接协议，不等于 Agent，也不会自动赋予模型安全权限。
- RAG 能提供外部知识，但检索结果可能不完整、过时或包含恶意指令。
- API Key、用户隐私和业务数据不能直接暴露在浏览器或公开仓库中。
- AI 评估应结合自动化指标、真实样例和人工判断，不能只看单一分数。

## 七、与其他目录的边界

- JavaScript 语言机制 → `02-JavaScript/`。
- TypeScript 类型系统 → `03-TypeScript/`。
- Vue / React 框架原理与 API → `04-Vue/`、`05-React/`。
- 浏览器、HTTP、SSE、网络协议基础 → `07-Browser-Network/`。
- Node.js 运行机制、服务端基础、数据库和 Redis → `09-Backend/`。
- 通用构建、Git、自动化测试、CI/CD 和部署 → `10-Engineering/`。
- **本目录 `11-AI开发/`：** 关注 AI 编码工具、Prompt /
  Context、Agent、MCP、大模型 API、RAG 和 AI 质量安全。
- 具体 AI 项目的需求、架构、代码实现、问题记录和复盘 →
  `12-Project-Practice/`。
- 高频面试题汇总 → `13-Interview/`。

## 八、官方参考资料

- [OpenAI API 文档](https://developers.openai.com/api/docs/)
- [OpenAI Prompt
  Engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)
- [OpenAI Function
  Calling](https://developers.openai.com/api/docs/guides/function-calling)
- [OpenAI Responses
  API](https://developers.openai.com/api/reference/responses/overview)
- [OpenAI Structured
  Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [OpenAI
  Retrieval](https://developers.openai.com/api/docs/guides/retrieval)
- [OpenAI Evaluation Best
  Practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)
- [Codex 文档](https://developers.openai.com/codex/)
- [Cursor 文档](https://cursor.com/docs)
- [Claude Code
  文档](https://docs.anthropic.com/en/docs/claude-code/overview)
- [GitHub Copilot 文档](https://docs.github.com/en/copilot)
- [Model Context Protocol
  官方文档](https://modelcontextprotocol.io/docs/)
- [OWASP Top 10 for LLM
  Applications](https://genai.owasp.org/llm-top-10/)

------------------------------------------------------------------------

**学习原则：先会用，再理解原理；先验证，再相信结果；把有效方法沉淀成可复用工作流。**
