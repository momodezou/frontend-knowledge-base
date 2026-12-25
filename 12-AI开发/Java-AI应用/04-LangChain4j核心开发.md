# LangChain4j 核心开发

> LangChain4j 提供符合 Java 习惯的 AI Services 接口抽象，组合模型、工具、记忆和 RAG。重点理解声明式代理背后的消息组织、调用链和故障边界。

## 一、这是什么？为什么重要？

LangChain4j 提供符合 Java 习惯的 AI Services 接口抽象，组合模型、工具、记忆和 RAG。重点理解声明式代理背后的消息组织、调用链和故障边界。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. ChatModel 与低级 API

ChatModel 等低层接口适合显式控制消息、工具和结果；需要手工管理会话、系统 Prompt 和回调。复杂应用中可结合高层 AI Services，避免大量重复编排。

### 2. AI Services

把 AI 功能定义为 Java 接口，运行时由框架创建实现；方法输入、注解和输出类型用于构造提示词与解析结果。类似声明式客户端，调用看似普通方法，但背后仍是网络模型请求。

### 3. SystemMessage / UserMessage

通过注解和模板组织系统约束与用户输入，避免把外部资料注入成高优先级指令。模板中的变量要校验和限制长度，防止恶意输入抬升为规则。

### 4. Chat Memory

保留多轮对话消息以支持上下文；内存长度需受控，持久化要按 conversation/user 维度隔离。工具消息、系统规则和对话摘要之间也要维持一致。

### 5. Tools 与接口声明

标记 Java 方法为工具供模型提出调用，应用负责实际执行。不能让工具直接使用用户提交的 arbitrary SQL 或文件路径，所有副作用经服务端权限与状态校验。

### 6. RAG 与 EmbeddingStore

使用内容检索器、EmbeddingModel、EmbeddingStore 等组合入库与搜索；复杂场景可把检索拆成查询变换、检索和上下文增强，结合元数据过滤/重排。

### 7. 框架与 Spring Boot 集成

可以直接构建 AI Services 或使用 Spring 集成注入；避免在一个应用中重复创建连接池、模型客户端和会话存储。版本兼容要参考当前 LangChain4j 文档。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import dev.langchain4j.service.AiServices;
// 其余模型实现与凭证由实际依赖版本提供
interface SupportAssistant {
    String chat(String question);
}
class App {
    static SupportAssistant build(dev.langchain4j.model.chat.ChatModel model) {
        return AiServices.create(SupportAssistant.class, model);
    }
}
// AI Service 是运行时创建的代理；调用 chat 通常意味着模型网络请求。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

在 Java 客服系统中，AI Service 的 chat() 可以提取业务意图，再调用受控订单查询工具；遇到历史错乱先检查 memoryId 是否与用户绑定、是否跨会话共享，避免从工具框架层面误判为模型不理解上下文。

## 七、常见误区与易错点

- AI Services 的 Java 接口方法不是本地纯函数，仍需超时和重试。
- Memory 不能按全局单例键共享所有用户。
- Tool 注解不会免除鉴权、审计和幂等。
- 输出映射成 Java 类型不保证语义正确。
- LangChain4j 与 Python LangChain 不是相同版本周期的项目。
- 底层模型供应商特性可能不能被统一接口完整抽象。

## 八、高频面试问答（含参考答案）

**Q1：AI Services 是什么？**

**参考回答：** 用 Java 接口声明 AI 能力，LangChain4j 生成运行时实现，将方法调用转成模型请求并解析响应，能组合 tools、memory 和 RAG。

**Q2：何时使用低级 ChatModel API？**

**参考回答：** 需要完整控制消息和工具循环、实现自定义调用策略时使用；普通助手和文本提取可从 AI Services 起步。

**Q3：LangChain4j 如何保持多轮上下文？**

**参考回答：** 通过 ChatMemory 及用户/会话标识存储历史，在发给模型时按上下文预算裁剪；仍需防止跨租户访问。

**Q4：LangChain4j 的 RAG 怎么搭？**

**参考回答：** 文档解析、切分、Embedding、EmbeddingStore 检索，再通过内容检索器将相关片段注入对话；要记录来源并评测召回。

**Q5：为什么 Spring AI 和 LangChain4j 不建议同时无边界混用？**

**参考回答：** 重复模型客户端、记忆、工具和自动配置会增加维护复杂度；可在清晰模块边界渐进迁移，但同一功能最好只有一套权威编排。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Spring AI Reference](https://docs.spring.io/spring-ai/reference/)
- [LangChain4j Docs](https://docs.langchain4j.dev/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
