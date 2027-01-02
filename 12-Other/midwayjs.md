结合你实际开发的 **AI Knowledge Hub（AI 智能知识库）** 项目，我查看了你的 GitHub 仓库和后端源码，建议你从以下几个方面准备面试。

# 一、什么是 MidwayJS？

MidwayJS 是由阿里巴巴团队发起的、基于 TypeScript 开发的企业级 Node.js 服务端框架。

它的核心特点有：

- **IoC（控制反转）**：由框架管理对象的创建和生命周期。
- **DI（依赖注入）**：通过装饰器自动注入所需服务。
- **装饰器开发**：通过注解定义路由、服务、中间件等。
- **分层架构**：Controller、Service 等职责分离。
- **组件化生态**：支持 Koa、Express、数据库、缓存、消息队列等能力。
- **生命周期管理**：支持应用启动、运行和关闭阶段的资源管理。

如果你了解 Java 的 Spring Boot，可以类比理解 MidwayJS 的依赖注入和分层开发模式。[Midway](https://www.midwayjs.org/docs/intro?utm_source=chatgpt.com)

# 二、MidwayJS 的生态以及你项目中的应用

根据你项目实际的 `package.json`，主要使用了以下组件。

| 组件 | 作用 | 项目中的应用 |
|---|---|---|
| `@midwayjs/core` | 核心框架、依赖注入 | Controller、Service、装饰器 |
| `@midwayjs/koa` | HTTP Web 服务 | RESTful API、SSE 流式响应 |
| `@midwayjs/bootstrap` | 应用启动 | 生产环境启动入口 |
| `@midwayjs/logger` | 日志管理 | 异常日志、Worker 日志 |
| `@midwayjs/mock` | 测试辅助 | 接口测试、应用模拟 |
| Prisma 7 | ORM | PostgreSQL 数据访问 |
| ioredis | Redis 客户端 | 登录限流等 |
| BullMQ | 消息队列 | 文档异步索引、失败重试 |
| pgvector | 向量检索 | RAG 知识库语义搜索 |
| Mocha | 测试框架 | 后端自动化测试 |

需要注意，Prisma、BullMQ、ioredis 等属于你自行集成的第三方生态。

# 三、你在项目中具体是如何使用 MidwayJS 的？

## 1. 使用依赖注入实现分层开发

你的项目采用 Controller、Service、基础设施层的分层方式。

```mermaid
flowchart TD
    A[Vue3 前端] --> B[Koa HTTP 服务]
    B --> C[Middleware 中间件]
    C --> D[Controller 控制器]
    D --> E[Service 业务层]
    E --> F[PrismaProvider]
    E --> G[AI Provider]
    E --> H[任务队列]
    F --> I[(PostgreSQL)]
    G --> J[Embedding / LLM]
    H --> K[独立 Worker]
```

例如，你的会话控制器中使用了类似下面的代码，已简化。

```typescript
@Controller('/conversations')
export class ConversationController {
  @Inject()
  ctx: Context;

  @Inject()
  rag: RagService;

  @Post('/:id/messages')
  async ask(@Param('id') id: string) {
    // 参数处理及调用 RAG 服务
  }
}
```

Service 层：

```typescript
@Provide()
export class ConversationService {
  @Inject()
  prisma: PrismaProvider;
}
```

常用装饰器一定要记住。

| 装饰器 | 作用 |
|---|---|
| `@Controller()` | 定义控制器 |
| `@Get()`、`@Post()` | 定义请求路由 |
| `@Inject()` | 注入依赖 |
| `@Provide()` | 注册服务 |
| `@Middleware()` | 定义中间件 |
| `@Catch()` | 定义异常过滤器 |
| `@Configuration()` | 应用配置 |
| `@Scope()` | 定义对象作用域 |
| `@Logger()` | 注入日志实例 |

## 2. 使用中间件和过滤器处理公共逻辑

你的项目实际使用了：

- `AuthenticationMiddleware`：用户身份认证。
- `AuthRequestMiddleware`：认证相关请求检查。
- `MarkdownRequestMiddleware`：Markdown 请求处理。
- `ApiErrorFilter`：全局异常处理。

统一异常响应结构：

```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "服务内部异常"
  },
  "requestId": "xxx"
}
```

通过 requestId 关联异常日志，方便定位问题，同时避免向前端暴露内部异常信息。

## 3. 使用生命周期管理数据库等资源

这是你项目中比较值得讲的一个细节。

你在 `configuration.ts` 中使用了 MidwayJS 的生命周期钩子。

| 生命周期 | 项目中的应用 |
|---|---|
| `onReady()` | 初始化 Prisma、注册中间件和异常过滤器 |
| `onServerReady()` | 输出服务启动日志 |
| `onStop()` | 关闭 Redis、Prisma、清理 AI 日志资源 |

同时将 PrismaProvider 注册为单例。

```typescript
@Provide()
@Scope(ScopeEnum.Singleton)
export class PrismaProvider {
  // 管理 Prisma Client
}
```

这样可以在同一个 API 进程内复用 Prisma Client，避免每次请求重复创建数据库客户端和连接池。

## 4. 实现 SSE 流式问答

你的项目使用 MidwayJS + Koa 实现了 AI 流式响应。

```http
POST /api/v1/conversations/:id/messages/stream
```

主要流程：

1. 中间件验证用户身份。
2. Controller 接收问题。
3. RagService 执行向量检索。
4. 组装 Prompt，调用大模型。
5. 通过 Koa 的原生响应对象持续写入 SSE 数据。
6. 前端实时渲染回答。

你还实现了：

- `message.start`：开始生成。
- `message.delta`：增量内容。
- `message.done`：生成完成。
- `message.error`：生成异常。
- AbortController 中断上游请求。
- 15 秒心跳机制。

**这是你面试中非常值得重点讲的业务场景。**

## 5. 使用独立 Worker 处理异步任务

你的项目采用 API 与 Worker 独立进程架构。

```mermaid
flowchart TD
    A[MidwayJS API] --> B[文档发布]
    B --> C[(PostgreSQL + Outbox)]
    C --> D[任务投递]
    D --> E[Redis + BullMQ]
    E --> F[独立 Worker]
    F --> G[文档切分]
    G --> H[Embedding 向量化]
    H --> I[(pgvector)]
```

主要解决：

- 文档处理耗时较长。
- HTTP 请求等待时间过长。
- 任务失败需要重试。
- 数据库写入与消息投递一致性。
- 重复任务执行的幂等性。
- 旧版本索引覆盖新版本的问题。

你的 Worker 使用独立的 Node.js 启动入口，与 MidwayJS API 共享部分基础设施代码，分别构建和启动。

---

# 四、面试时可以直接这样回答（建议掌握）

如果面试官问：

**你了解 MidwayJS 吗？在项目中是怎么使用的？**

你可以这样回答：

> 我在 AI 智能知识库项目中使用的是 MidwayJS 4，搭配 Koa 和 TypeScript 进行后端开发。
>
> MidwayJS 是一个企业级 Node.js 框架，核心是 IoC 容器、依赖注入和装饰器机制，开发模式和 Java 的 Spring Boot 有一定相似性。
>
> 在项目中，我主要采用 Controller、Service 和基础设施层进行分层开发，通过依赖注入降低模块之间的耦合。同时使用中间件实现身份认证，通过全局异常过滤器统一处理错误和日志，并利用生命周期钩子管理数据库和 Redis 等资源。
>
> 数据库方面使用 Prisma 操作 PostgreSQL，结合 pgvector 实现向量检索。对于文档解析、向量化等耗时任务，使用 Redis 和 BullMQ，采用独立 Worker 异步处理，并通过 Outbox、任务重试和幂等机制保证任务处理的可靠性。
>
> 在 AI 问答方面，通过 MidwayJS 和 Koa 实现 SSE 流式响应，支持增量输出、客户端主动停止、连接断开处理以及异常管理。
>
> 整体上，我选择 MidwayJS 主要是考虑到 TypeScript 支持、代码可维护性、模块解耦和后续业务扩展能力。

---

# 五、面试官可能继续追问的问题

### 1. 为什么选择 MidwayJS，不直接使用 Koa？

Koa 比较轻量，主要提供 HTTP 请求处理和中间件机制。MidwayJS 在此基础上提供了依赖注入、装饰器路由、应用生命周期、组件管理和统一的工程组织方式，更适合业务模块较多的项目。

### 2. MidwayJS 和 NestJS 有什么区别？

| 对比 | MidwayJS | NestJS |
|---|---|---|
| 核心语言 | TypeScript | TypeScript |
| 依赖注入 | 支持 | 支持 |
| 装饰器 | 支持 | 支持 |
| HTTP 生态 | Koa、Express 等 | Express、Fastify 等 |
| 代码组织 | 组件化、依赖注入 | 强调 Module 模块体系 |
| 社区特点 | 国内生态、中文文档 | 国际社区、第三方生态丰富 |

### 3. 什么是依赖注入？

简单来说，就是将对象的创建和依赖关系交给框架管理。

例如 Controller 需要 UserService 时，通过 `@Inject()` 获取实例，省去了手动实例化的过程，也方便后续替换实现和单元测试。

### 4. 为什么将 Worker 独立出来？

文档解析、Embedding 向量化等任务耗时较长，而且涉及外部服务调用。独立 Worker 可以降低对 API 请求处理的影响，同时方便独立部署、并发控制、失败重试和后续横向扩展。

### 5. MidwayJS 中间件和异常过滤器有什么区别？

- **Middleware**：处理请求前后的公共逻辑，例如认证、请求校验。
- **Filter**：捕获异常，统一转换错误响应、记录异常日志。

---

**你面试前重点记住这六个关键词就够了：依赖注入、装饰器、分层架构、中间件与异常过滤器、生命周期、异步任务。**

再结合项目中的 **RAG + SSE 流式问答、BullMQ + Outbox 异步索引** 两个具体案例，就能够比较完整地体现你的 Node.js 后端开发能力。