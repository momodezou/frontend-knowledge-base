# Spring AI 核心开发

> Spring AI 将模型请求、Advisor、工具、向量检索与 Spring Boot 组件组合起来。面试不能只会调用 `content()`，还要理解 Advisor 何时改变上下文和如何控制工具执行。

## 一、这是什么？为什么重要？

Spring AI 将模型请求、Advisor、工具、向量检索与 Spring Boot 组件组合起来。面试不能只会调用 `content()`，还要理解 Advisor 何时改变上下文和如何控制工具执行。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. ChatClient 与 ChatModel

ChatModel 是底层模型调用抽象，ChatClient 提供链式 Prompt 构建和调用/流式操作。使用 Builder 注入时要知道当前模型服务与自动配置如何创建对应 Bean。

### 2. System/User 输入组织

系统指令用于描述固定业务任务，用户内容属于较低信任层级；将动态用户文本放到 user 输入，不要直接拼接成高权限规则。Prompt 模板需要防止未转义的数据误当模板变量。

### 3. Advisor Chain

Advisor 可围绕模型调用修改请求、响应或执行其他逻辑；RAG、记忆、日志与安全检查常通过 Advisor 组合。顺序可能影响检索、工具循环和历史内容，需对照当前 Spring AI 文档及测试。

### 4. Tool Calling

@Tool 可暴露受控 Java 方法供模型选择，框架负责把工具定义传给模型并协调执行；真正的权限、参数校验和业务幂等必须在 Tool 方法/服务层完成。

### 5. VectorStore 与 RAG

Spring AI 提供统一向量存储接口，可用 `similaritySearch` 与 metadata filter 检索文档。入库的 embedding 维度要匹配库索引，租户权限要在检索前过滤。

### 6. Chat Memory 与会话隔离

将 conversationId 与登录用户和租户绑定，限制历史长度并存储可恢复状态。仅传对话 ID 不等于已授权，需防 IDOR；带工具调用的对话应保留必要的工具消息以避免上下文不一致。

### 7. 自动配置与版本兼容

Spring AI Starter、Advisor、MCP 依赖会随版本迭代，使用 BOM 管理兼容版本。不要在同一项目混用不兼容的 preview 和 release API，升级前通过核心流程的回归测试。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
@Service
class AssistantService {
    private final ChatClient chat;
    AssistantService(ChatClient.Builder builder) {
        this.chat = builder.defaultSystem("回答应简洁，缺少依据要承认不知道").build();
    }
    String answer(String question) {
        return chat.prompt().user(question).call().content();
    }
}
// Maven/Gradle 依赖和 Provider 认证需按 Spring AI 当前版本配置。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

实现 FAQ 助手时，先使用 ChatClient 提供聊天，再加入基于 VectorStore 的检索 Advisor。出现“记不住历史”时检查会话标识、记忆存储和 Advisor 顺序；“引用其他租户文档”时应先修复服务端检索权限，而不是改 Prompt。

## 七、常见误区与易错点

- ChatClient 不等于模型本身，它是调用与编排 API。
- Advisor 调用顺序影响结果，不能以为任意组合总是交换律。
- Tool 方法仍是后端代码，需要鉴权和业务参数校验。
- Spring AI 封装不保证模型输出事实正确。
- 会话 ID 是查找线索，不是授权令牌。
- Starter 坐标和 Advisor 类名需要与实际 Spring AI 版本一致。

## 八、高频面试问答（含参考答案）

**Q1：ChatClient 与 ChatModel 区别？**

**参考回答：** ChatModel 提供较底层模型调用抽象，ChatClient 为构造 Prompt、调用、流式、Advisor 与 Tool 组合提供更方便的链式 API。

**Q2：Advisor 解决什么问题？**

**参考回答：** 把检索、记忆、日志、输入输出检查等横切逻辑接入模型调用流程；顺序和循环位置会改变行为，需要测试实际链。

**Q3：Spring AI 如何调用自己的 Java 方法？**

**参考回答：** 可用 @Tool 或 ToolCallback 暴露工具，模型给出调用参数，应用侧真正执行并回传结果；要限制权限与副作用。

**Q4：如何在 Spring AI 中做 RAG？**

**参考回答：** 准备文档、切分和 Embedding，写入 VectorStore；查询时经过检索 Advisor 或自定义服务根据相关片段增强输入，再要求模型引用来源。

**Q5：Spring AI 升级最容易发生哪些问题？**

**参考回答：** Starter 依赖坐标、配置属性、Advisor API 和自动配置行为变化；固定 BOM 版本，读迁移说明并运行聊天、工具、RAG、SSE 等回归样例。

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
