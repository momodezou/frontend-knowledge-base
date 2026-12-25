# 大模型 API 与流式交互

> 模型调用和普通 HTTP API 相似，但有高延迟、Token 成本、不确定输出、可能的工具请求和分片流式结果。必须设计稳定的服务端边界。

## 一、这是什么？为什么重要？

模型调用和普通 HTTP API 相似，但有高延迟、Token 成本、不确定输出、可能的工具请求和分片流式结果。必须设计稳定的服务端边界。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. 请求与消息结构

一次请求通常包含模型、系统/开发者规则、用户内容、历史与参数。不同 API 的 messages/input 格式不完全相同，模型选择决定工具、JSON 输出和多模态支持。

### 2. 输入与输出 Token

输入包括规则、用户文本、检索上下文和工具定义，输出包含生成文本等；Token 影响延迟、成本和窗口容量。限制 max output 并按用户设置预算可防止费用超支。

### 3. 流式输出与 SSE

模型增量输出通常通过流事件，Spring 可使用 ServerSentEvent、Flux 或 MVC SseEmitter 转发；每次事件应定义 delta、error、done 等业务格式。浏览器断开后应取消上游请求避免继续扣费。

### 4. 背压与资源清理

流式连接占用线程、套接字和上游配额，必须考虑客户端断开、下游消费速度、缓冲区增长和服务关闭。不要把所有模型文本累积成大字符串后才返回。

### 5. 结构化输出

让模型按 JSON Schema 返回分类/字段，可降低解析不稳定性，但仍需 Bean Validation、业务范围与权限校验。拒绝响应、无输出或截断时不能强行反序列化为成功对象。

### 6. 超时、429 与重试

连接、首 Token、整体响应需要不同超时；429/暂时性 5xx 使用有限重试和指数退避抖动。已触发工具副作用或消费模型费用的请求要特别关注重复执行。

### 7. 服务端 API 网关与审计

统一记录 requestId、model、耗时、输入输出 token、成功率和错误码，脱敏日志；不要记录完整秘密或无必要的私人会话内容。按租户/用户限制流量和额度。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
// Spring AI + WebFlux 示例，需项目已有 spring-webflux 等依赖
@RestController
class ChatController {
    private final org.springframework.ai.chat.client.ChatClient client;
    ChatController(org.springframework.ai.chat.client.ChatClient.Builder builder) {
        this.client = builder.build();
    }
    @GetMapping(value="/ai/stream", produces="text/event-stream")
    reactor.core.publisher.Flux<String> stream(@RequestParam String q) {
        return client.prompt().user(q).stream().content();
    }
}
// 真正的产品应使用 POST + 鉴权/限额，并处理客户端取消、错误事件。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

前端用户关闭对话页后，服务端检测断连并取消模型上游流；若模型中途超时，SSE 应返回明确错误事件而非静默结束。生产排查时区分首 Token 延迟和总耗时，观测下游网络与模型服务限流。

## 七、常见误区与易错点

- SSE 是单向事件传输机制，不代表模型计算更快。
- 浏览器 EventSource 只原生 GET，POST 流通常用 fetch 读取流。
- `Content-Type: text/event-stream` 不等于业务协议完整，要定义结束与错误事件。
- JSON Schema 只能约束形状，不保证事实判断正确。
- 重试模型调用可能造成重复成本和工具副作用。
- 模型密钥只能保存在服务端，不能用 VITE_ 环境变量下发。

## 八、高频面试问答（含参考答案）

**Q1：Java 如何实现模型流式响应？**

**参考回答：** 通过模型 SDK 的流式接口获取增量，再以 Spring Flux/SseEmitter 等向浏览器转发，处理编码、断连、取消、超时和业务结束事件。

**Q2：SSE 和 WebSocket 怎么选？**

**参考回答：** 只需服务器持续推送聊天文本时 SSE 简单且易经过 HTTP 基础设施；需要双向实时交互时考虑 WebSocket。两者都要设计鉴权与重连语义。

**Q3：如何控制模型费用？**

**参考回答：** 限制每次输入和输出 Token、用户配额、并发以及模型路由，记录实际 usage，并对缓存和长历史摘要做效果评估。

**Q4：模型返回 JSON 就可以直接入库吗？**

**参考回答：** 不能。先做 JSON Schema/Bean Validation，再检查字段含义、权限、业务状态和幂等条件，尤其是金额、角色和资源 ID。

**Q5：模型调用超时如何处理？**

**参考回答：** 合理设置首字节/整体超时，记录是否已有部分输出和工具副作用；只对明确可重试、具有幂等语义的操作有限重试。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Spring AI Reference](https://docs.spring.io/spring-ai/reference/)
- [LangChain4j Docs](https://docs.langchain4j.dev/)
- [MDN SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
