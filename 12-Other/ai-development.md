在实际大型项目中，多人协同使用 Agent 开发，会比一个人管理多个 Agent 复杂得多。

假设一个项目有 20 名开发人员，每个人都使用 Codex、Claude Code 或 Cursor，并且平均同时运行 3 个 Agent，那么整个项目就可能存在 60 个 Agent 同时分析代码、修改文件、执行测试和提交代码。

这时候，传统团队协作中已经存在的问题会被放大，同时也会出现 Agent 特有的问题。

**我认为最核心的矛盾是：代码生产效率大幅提升，但团队的需求协调、架构治理、代码审查、集成测试和交付能力没有同步提升。**

下面站在一个大型项目技术负责人、架构师的角度，分析这些问题以及具体解决方案。

---

# 一、大型项目多人使用 Agent 开发的主要问题

| 问题 | 严重程度 | 解决方案 |
|---|---|---|
| Agent 之间缺乏上下文共享 | 极高 | 统一项目知识库、AGENTS.md |
| 多人重复开发相同功能 | 高 | 统一任务管理、开发前检索 |
| 多个 Agent 修改相同文件 | 高 | Git Worktree、模块职责划分 |
| 代码没有冲突但业务逻辑冲突 | 极高 | 契约测试、集成测试 |
| 技术方案和代码风格不统一 | 高 | 架构约束、Lint、统一规范 |
| Agent 擅自扩大修改范围 | 高 | 任务边界、Diff 审查 |
| 前后端接口不一致 | 高 | API 契约优先、类型生成 |
| 数据库迁移冲突 | 极高 | 独立数据库、迁移管理 |
| 测试环境相互污染 | 高 | 独立环境、数据隔离 |
| Agent 生成低质量代码 | 高 | 质量门禁、独立审查 |
| 代码审查成为瓶颈 | 高 | 分级审查、自动化 Review |
| Agent 越权和敏感数据泄露 | 极高 | 沙箱、最小权限、审计 |
| Agent 开发成本失控 | 中高 | Token 预算、模型分级 |
| 开发人员逐渐失去对代码的掌控 | 高 | 人工验收、技术责任制 |
| Agent 使用过期的项目知识 | 高 | 文档版本管理、上下文更新 |

其中，有些问题通过 Git 就能部分解决，有些需要依赖软件工程体系，还有些必须重新设计团队的研发流程。

# 二、最核心的十个问题及解决方案

## 1. 不同开发人员的 Agent 缺乏统一的项目认知

这是我认为最容易被忽视的问题。

假设一个团队有以下成员：

| 开发人员 | 使用工具 | 负责模块 |
|---|---|---|
| 张三 | Codex | 用户管理 |
| 李四 | Claude Code | 订单管理 |
| 王五 | Cursor | 商品管理 |
| 赵六 | Codex | 公共组件 |
| 孙七 | Claude Code | 后端服务 |

每个人都在自己的电脑上与 Agent 进行独立对话。

```mermaid
flowchart TD
    A[张三] --> B[Codex]
    C[李四] --> D[Claude Code]
    E[王五] --> F[Cursor]
    G[赵六] --> H[Codex]

    B --> I[独立上下文 A]
    D --> J[独立上下文 B]
    F --> K[独立上下文 C]
    H --> L[独立上下文 D]

    I --> M[共同代码仓库]
    J --> M
    K --> M
    L --> M
```

张三可能已经告诉自己的 Agent：

- 项目统一使用 Axios。
- 所有接口通过统一请求封装调用。
- 所有异常交由全局处理器处理。

但是李四的 Agent 并不知道这些约定。

于是项目中可能同时出现：

```typescript
// 张三的 Agent
const result = await request.get("/users");
```

```typescript
// 李四的 Agent
const result = await axios.get("/orders");
```

```typescript
// 王五的 Agent
const result = await fetch("/products");
```

长期下来，项目会出现大量不一致的技术实现。

### 解决方案：建立团队共享的 Agent 上下文

将团队共识沉淀到代码仓库中，并纳入 Git 版本管理。

建议目录结构如下：

```text
project/
├── AGENTS.md
├── CLAUDE.md
├── .cursor/
│   └── rules/
├── docs/
│   ├── architecture/
│   │   ├── overview.md
│   │   ├── frontend.md
│   │   └── backend.md
│   ├── standards/
│   │   ├── coding.md
│   │   ├── api.md
│   │   ├── database.md
│   │   └── testing.md
│   ├── decisions/
│   │   ├── ADR-001.md
│   │   └── ADR-002.md
│   └── business/
│       ├── user.md
│       └── order.md
├── apps/
│   ├── web/
│   │   └── AGENTS.md
│   └── api/
│       └── AGENTS.md
└── packages/
    └── shared/
```

其中，`AGENTS.md` 可以存放以下内容。

```markdown
# 项目开发规范

## 技术栈

- Vue 3 + TypeScript
- Pinia
- Element Plus
- Node.js + MidwayJS
- PostgreSQL + Prisma

## 开发约束

- 优先复用已有组件和工具函数。
- 所有 HTTP 请求使用统一的 request 封装。
- 所有接口遵循统一响应结构。
- 禁止随意引入新的第三方依赖。
- 禁止修改与当前需求无关的代码。
- 公共模块变更需要提供影响范围分析。

## 开发流程

1. 阅读相关架构文档。
2. 检索已有功能和类似实现。
3. 分析需求影响范围。
4. 实现当前任务。
5. 执行类型检查、Lint 和测试。
6. 输出修改说明和潜在风险。
```

Codex 官方支持通过项目根目录和工作目录路径上的 `AGENTS.md` 加载分层指令。不同 AI 编程工具的规则加载机制存在差异，可以让各工具的配置文件引用同一套公共规范，减少重复维护。[ChatGPT Learn](https://learn.chatgpt.com/docs/agent-configuration/agents-md?utm_source=chatgpt.com)

这里有一个非常重要的原则：

**个人对话中的项目决策，一旦影响其他开发人员，就应该沉淀为团队可访问、可版本管理的文档。**

例如之前我们在 AI Knowledge Hub 中设计的 `logs/decisions`，就可以承担部分这样的职责。

---

## 2. 多个 Agent 重复造轮子

### 实际场景

一个大型后台管理系统中，三个开发人员分别提出需求。

- 张三让 Agent 开发用户管理表格。
- 李四让 Agent 开发商品管理表格。
- 王五让 Agent 开发订单管理表格。

最后代码仓库中出现：

```text
components/
├── CommonTable.vue
├── BaseTable.vue
├── CustomTable.vue
├── BusinessTable.vue
└── DataTable.vue
```

五个组件都实现了：

- 分页。
- 排序。
- 筛选。
- 多选。
- Loading。
- 导出。

由于 Agent 可以快速生成完整代码，重复实现一个组件所需要的时间甚至可能比理解已有组件还短。

这会导致项目代码迅速膨胀。

### 解决方案

建立统一的公共能力目录。

| 公共能力 | 统一实现 |
|---|---|
| 表格 | BaseTable |
| 表单 | BaseForm |
| 弹窗 | BaseDialog |
| 文件上传 | FileUploader |
| 接口请求 | request |
| 权限控制 | usePermission |
| 分页逻辑 | usePagination |
| 文件下载 | downloadFile |

同时要求 Agent 在开发之前执行以下步骤。

```text
1. 检索当前代码仓库中是否存在类似功能。
2. 查找已有公共组件、Hooks、工具函数。
3. 评估现有能力能否直接复用。
4. 评估是否可以扩展现有能力。
5. 确有必要时再创建新的公共能力。
6. 说明新增实现的原因。
```

企业规模进一步扩大后，还可以建设：

- 内部组件库。
- Storybook 组件文档。
- 内部 npm 包。
- 企业代码检索系统。
- 基于 RAG 的研发知识库。

这也是你之前开发知识库项目可以延伸出的一个真实企业应用场景。

---

## 3. 多个 Agent 同时修改相同代码

假设三个开发人员同时开发不同的功能。

| 开发人员 | 需求 | 可能修改的文件 |
|---|---|---|
| 张三 | 新增订单模块 | router/index.ts |
| 李四 | 新增商品模块 | router/index.ts |
| 王五 | 新增权限控制 | router/index.ts |

如果每个 Agent 都顺便对路由文件做一次整理、重构、格式化，最终就可能发生大量 Git 冲突。

### 解决方案一：模块化拆分

原来的结构：

```text
router/
└── index.ts
```

优化后：

```text
router/
├── index.ts
└── modules/
    ├── user.ts
    ├── order.ts
    ├── product.ts
    └── permission.ts
```

公共入口可以通过统一的模块注册机制加载路由，减少多人频繁修改同一个入口文件。

### 解决方案二：独立分支和 Git Worktree

```mermaid
flowchart TD
    A[main 主分支] --> B[feature/user]
    A --> C[feature/order]
    A --> D[feature/product]

    B --> E[独立工作目录 A]
    C --> F[独立工作目录 B]
    D --> G[独立工作目录 C]

    E --> H[Agent A]
    F --> I[Agent B]
    G --> J[Agent C]

    H --> K[PR 与集成检查]
    I --> K
    J --> K
```

例如，同一个开发人员需要在本地同时启动多个 Agent：

```bash
git worktree add ../project-user -b feature/user main

git worktree add ../project-order -b feature/order main

git worktree add ../project-product -b feature/product main
```

每个 Agent 在自己的工作目录中进行开发。

不过需要注意，Git Worktree 能够隔离工作目录，但无法自动解决最终合并时的代码冲突和业务逻辑冲突。

### 解决方案三：模块负责人制度

可以引入 GitHub 的 `CODEOWNERS`。

```text
/apps/web/             @org/frontend-team
/apps/api/             @org/backend-team
/packages/shared/      @org/architecture-team
/prisma/               @org/database-team
/.github/workflows/    @org/devops-team
```

配合分支保护规则，要求相关负责人审批后才能合并。

GitHub 支持通过 CODEOWNERS 和分支保护规则实现指定代码所有者审查。[GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners?utm_source=chatgpt.com)

---

## 4. Git 没有冲突，但是业务逻辑产生冲突

**这是大型项目中比普通 Git 冲突更加危险的问题。**

举一个与你的 AI Knowledge Hub 非常相关的例子。

假设两个开发人员同时开发功能。

### Agent A：实现文档版本管理

```typescript
await prisma.document.update({
  where: { id },
  data: {
    content,
    contentVersion: {
      increment: 1
    }
  }
});
```

### Agent B：实现文档向量化任务

```typescript
await prisma.document.update({
  where: { id },
  data: {
    indexStatus: "SUCCESS"
  }
});
```

两个 Agent 修改的是不同文件。

- Git 合并成功。
- TypeScript 编译成功。
- 各自的单元测试成功。
- CI 检查也可能成功。

但是运行过程中可能出现以下情况。

```mermaid
sequenceDiagram
    participant U as 用户
    participant A as API
    participant W as Worker
    participant D as PostgreSQL

    U->>A: 上传文档 V1
    A->>D: 保存 V1
    A->>W: 开始向量化 V1
    U->>A: 修改文档为 V2
    A->>D: 保存 V2
    W->>D: V1 向量化完成
    W->>D: 将当前文档标记为索引成功
    Note over W,D: V2 被错误标记为索引成功
```

最终用户看到的是 V2 文档，但系统可能检索到 V1 内容。

这属于典型的**语义冲突、业务一致性问题和并发问题**。

### 解决方案

首先，在架构层明确业务不变量。

例如：

```markdown
# 文档索引业务约束

1. 只有当前文档版本允许发布索引。
2. 历史版本任务不得覆盖新版本状态。
3. Worker 必须支持幂等执行。
4. 删除后的文档不得重新发布索引。
5. RAG 只能检索当前已发布版本。
```

然后通过代码保证约束，例如使用版本条件更新。

```typescript
const result = await prisma.document.updateMany({
  where: {
    id: documentId,
    contentVersion: jobVersion
  },
  data: {
    indexStatus: "SUCCESS"
  }
});

if (result.count === 0) {
  // 当前任务已经过期
  return;
}
```

这里演示的是状态更新保护，实际项目还需要保证向量索引发布与当前版本校验的一致性。

最后建立跨模块集成测试。

- V1 任务执行期间更新为 V2。
- 文档删除后旧任务完成。
- 同一个任务重复执行。
- 多个 Worker 同时处理同一个文档。
- 任务失败后重新执行。

BullMQ 官方也建议将支持重试的任务设计为幂等任务，确保重试成功后的最终状态与首次执行成功一致。[BullMQ](https://docs.bullmq.io/patterns/idempotent-jobs?utm_source=chatgpt.com)

---

## 5. Agent 擅自扩大修改范围

这是实际使用 AI Coding 时非常常见的问题。

例如，你给 Agent 一个需求：

> 修复用户列表分页异常。

Agent 最后可能完成了：

- 修复分页异常。
- 重构用户列表组件。
- 修改公共分页 Hook。
- 调整请求封装。
- 升级 Axios。
- 格式化整个项目。
- 修改部分测试用例。

对于单人项目，可能只是增加了一些审查成本。

对于多人项目，其他开发人员的工作可能受到影响。

Spotify 在实际使用后台编程 Agent 时，也遇到过 Agent 擅自重构代码、禁用不稳定测试等问题。他们引入独立验证机制和 LLM 评审器，在数千次 Agent 会话中，约四分之一曾被评审器否决，其中约一半能够自行纠正。[Spotify Engineering](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3?utm_source=chatgpt.com)

### 解决方案：限制开发范围

给每个任务明确以下信息。

```yaml
taskId: USER-1024

objective: 修复用户列表分页异常

allowedPaths:
  - apps/web/src/views/user/
  - apps/web/tests/user/

restrictedPaths:
  - packages/shared/
  - apps/api/
  - prisma/

constraints:
  - 禁止升级依赖
  - 禁止无关重构
  - 禁止修改公共请求封装
  - 禁止删除已有测试

acceptance:
  - 切换页码后正确加载数据
  - 修改每页数量后重新加载
  - 原有筛选条件保持不变
```

可以将任务范围划分为三个等级。

| 操作类型 | 处理方式 |
|---|---|
| 当前业务模块内部修改 | Agent 自主执行 |
| 公共组件、公共方法修改 | 相关负责人审批 |
| 数据库迁移、基础设施、权限体系修改 | 专项审查与人工授权 |

还需要注意，提示词中的限制属于行为约束。真正的强制限制需要通过文件权限、沙箱、CI 检查以及仓库权限实现。

---

## 6. 前后端 Agent 对接口的理解不一致

例如，前后端人员拿到相同的需求。

> 实现用户列表分页查询。

前端 Agent 认为接口是：

```typescript
interface UserQuery {
  page: number;
  pageSize: number;
}
```

后端 Agent 认为接口是：

```typescript
interface UserQuery {
  current: number;
  size: number;
}
```

前端预期：

```json
{
  "data": {
    "list": [],
    "total": 100
  }
}
```

后端实际返回：

```json
{
  "records": [],
  "totalCount": 100
}
```

双方都可能完成自己的任务，直到联调阶段才发现问题。

### 解决方案：契约优先开发（Contract First）

```mermaid
flowchart TD
    A[需求评审] --> B[确定 API 契约]
    B --> C[OpenAPI / 共享类型]
    C --> D[前端 Agent]
    C --> E[后端 Agent]
    C --> F[测试 Agent]
    D --> G[接口契约验证]
    E --> G
    F --> G
    G --> H[前后端集成]
```

常用的解决方式：

- OpenAPI。
- Swagger。
- Zod。
- JSON Schema。
- 共享 TypeScript 类型。
- 自动生成 API Client。
- 契约测试。

对于你的 Monorepo 项目，可以充分利用 `packages/shared`。

```text
packages/shared/
└── src/
    ├── contracts/
    │   ├── auth.ts
    │   ├── user.ts
    │   └── document.ts
    ├── enums/
    ├── schemas/
    └── types/
```

统一定义请求参数、响应结构、枚举值和运行时校验规则。

接口变更时，前端、后端、测试 Agent 都以同一份契约为依据。

---

## 7. 数据库及测试环境相互污染

这个问题在多人使用 Agent 时非常严重，尤其是 Agent 拥有终端执行权限的情况下。

假设所有开发人员共享同一个开发数据库。

```mermaid
flowchart TD
    A[Agent A 新增字段] --> D[(共享开发数据库)]
    B[Agent B 执行数据迁移] --> D
    C[Agent C 清理测试数据] --> D
    E[Agent D 执行集成测试] --> D
```

可能出现：

- A 修改数据库结构，导致 B 的代码无法运行。
- B 执行迁移，导致 C 的测试失败。
- C 清理测试数据，删除了 D 创建的数据。
- 多个 Agent 同时执行迁移，造成迁移历史不一致。

像你的项目正在使用 Neon + Prisma，就需要特别注意这一点。

### 解决方案：开发环境隔离

```mermaid
flowchart TD
    A[(开发环境基准数据库)] --> B[(开发人员 A 分支)]
    A --> C[(开发人员 B 分支)]
    A --> D[(临时 PR 测试分支)]

    B --> E[Agent A]
    C --> F[Agent B]
    D --> G[CI 测试]

    E --> H[迁移文件审查]
    F --> H
    G --> H
    H --> I[(集成环境)]
```

建议隔离以下资源。

| 资源 | 隔离方式 |
|---|---|
| Git 代码 | Branch / Worktree |
| PostgreSQL | 独立数据库或数据库分支 |
| Prisma Shadow DB | 独立影子数据库 |
| Redis | 独立实例或明确的资源前缀 |
| BullMQ | 独立队列名称或前缀 |
| 文件上传 | 独立存储目录 |
| HTTP 服务 | 独立端口 |
| 测试账号 | 独立测试数据 |
| 向量数据库 | 独立测试数据范围 |

Neon 官方支持独立数据库分支和仅复制 Schema 的分支。对于涉及敏感数据的项目，可以采用 Schema-only 分支搭配模拟数据。[Neon Docs](https://neon.com/docs/introduction/branching?utm_source=chatgpt.com)

尤其要注意 Prisma 的影子数据库。手动配置的 Shadow Database 在执行 `prisma migrate dev` 时会被重置，因此多人并行开发时共享同一个影子数据库存在相互干扰的风险。[prisma.io](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database?utm_source=chatgpt.com)

数据库结构变更还应采用兼容性的渐进迁移策略。

例如，将 `username` 替换为 `displayName`：

1. 新增 `displayName` 字段。
2. 新旧字段兼容读写。
3. 迁移历史数据。
4. 所有相关服务切换到新字段。
5. 确认旧版本服务退出。
6. 删除旧字段。

这种 Expand-and-Contract 模式能够降低多人并行开发和分批部署过程中的兼容性风险。[prisma.io](https://www.prisma.io/blog/working-with-data-in-large-teams?utm_source=chatgpt.com)

---

## 8. 代码审查成为整个团队的瓶颈

假设一个团队有 10 名开发人员。

以下是一个简单的假设模型，用于说明问题。

| 指标 | 传统开发 | Agent 辅助开发 |
|---|---:|---:|
| 每人每天提交 PR | 1 个 | 4 个 |
| 团队每天提交 PR | 10 个 | 40 个 |
| 每个 PR 审查时间 | 20 分钟 | 20 分钟 |
| 每天总审查时间 | 3.3 小时 | 13.3 小时 |

如果代码生产速度提高了四倍，而代码审查能力保持不变，就会出现大量待审核 PR。

长时间堆积还会带来：

- 分支逐渐过期。
- 合并冲突增加。
- 开发人员频繁切换上下文。
- 审查人员逐渐疲劳。
- 人工 Review 流于形式。

CircleCI 在实际使用编程 Agent 的过程中，也遇到了 PR 生成速度超过人工审查速度的问题，并为此建设了自动化审查和后续协作系统。[CircleCI](https://circleci.com/blog/chunk-factory/?utm_source=chatgpt.com)

### 解决方案：多层质量门禁

```mermaid
flowchart TD
    A[Agent 完成开发] --> B[第一层 静态检查]
    B --> C[第二层 自动化测试]
    C --> D[第三层 Agent Review]
    D --> E[第四层 人工风险审查]
    E --> F[第五层 合并队列]
    F --> G[集成环境验证]
    G --> H[发布]
```

| 层级 | 检查内容 |
|---|---|
| 第一层 | ESLint、TypeScript、格式化 |
| 第二层 | 单元测试、集成测试、E2E |
| 第三层 | 业务逻辑、性能、并发、异常处理 |
| 第四层 | 架构、业务正确性、重大风险 |
| 第五层 | 多分支合并后的整体正确性 |

同时建立风险分级制度。

| 风险级别 | 示例 | 建议审批方式 |
|---|---|---|
| L1 低风险 | 文案、简单样式 | 自动检查、抽样审查 |
| L2 普通风险 | 常规业务 CRUD | AI Review + 开发人员审查 |
| L3 高风险 | 公共组件、共享接口 | 模块负责人审查 |
| L4 极高风险 | 支付、数据迁移、权限、生产配置 | 专项人工审查、多方确认 |

### 引入 Merge Queue（合并队列）

假设 PR A 和 PR B 都基于同一个 main 分支开发。

单独执行测试：

- Main + A，通过。
- Main + B，通过。

但是：

- Main + A + B，失败。

GitHub Merge Queue 可以基于最新目标分支以及队列中排在前面的 PR 组合执行必要检查，从而发现部分单独测试无法识别的集成问题。[GitHub Docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue?utm_source=chatgpt.com)

这一点对于多人高频使用 Agent 提交代码的大型项目尤其重要。

---

## 9. Agent 的权限、安全和数据泄露问题

传统开发过程中，程序员可能拥有：

- Git 仓库权限。
- 数据库连接权限。
- 云服务器权限。
- 内部接口权限。
- 企业文档权限。
- CI/CD 权限。

当程序员将这些能力接入 Agent 后，就需要考虑 Agent 能够执行哪些操作。

例如：

- Agent 读取 `.env` 中的数据库凭据。
- 将敏感业务数据提交给未经允许的模型服务。
- 将密钥意外写入代码或日志。
- 执行错误的数据迁移。
- 在处理不可信 Issue 或外部文档时受到提示词注入影响。
- 错误修改部署流程。

GitHub 官方也将敏感信息泄露和提示词注入列为编程 Agent 的重要风险，并通过网络限制、工具权限控制等方式进行缓解。[GitHub Docs](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/risks-and-mitigations?utm_source=chatgpt.com)

### 解决方案：最小权限原则

建议企业建立 Agent 权限矩阵。

| 操作 | 开发 Agent | Review Agent | 部署 Agent |
|---|---|---|---|
| 读取授权源码 | 允许 | 允许 | 按需 |
| 修改业务代码 | 允许 | 禁止 | 禁止 |
| 执行测试 | 允许 | 允许 | 允许 |
| 读取开发数据库 | 受限 | 按需 | 按需 |
| 修改开发数据库 | 受限 | 禁止 | 受限 |
| 读取生产密钥 | 禁止 | 禁止 | 通过受控凭据机制 |
| 直接推送 main | 禁止 | 禁止 | 禁止 |
| 发布生产环境 | 禁止 | 禁止 | 审批后执行 |
| 删除生产数据 | 禁止 | 禁止 | 默认禁止 |

同时配置：

- 企业批准的模型和数据处理范围。
- 独立 Agent 身份。
- 短期访问凭据。
- MCP 工具白名单。
- 网络访问控制。
- 沙箱执行环境。
- 敏感信息扫描。
- 操作审计日志。

特别需要强调，不能仅仅在提示词中写一句“禁止操作生产环境”，然后依然把生产环境的完整权限交给 Agent。

---

## 10. 开发人员逐渐失去对项目代码的掌控

这个问题可能是未来企业最需要关注的问题之一。

假设半年后，一个项目中存在大量由不同 Agent 生成的代码。

当线上出现问题时，可能出现下面的情况：

- 开发人员不知道为什么采用当前设计。
- 不清楚某些代码的执行路径。
- 不知道某个字段的业务意义。
- 不知道为什么引入某个依赖。
- Agent 原始对话记录已经丢失。
- 重新启动 Agent 后得到另外一种解释。

最终形成大量难以维护的技术债务。

### 解决方案：建立代码责任制

建议明确：

**每个由 Agent 完成的开发任务，都必须有一名明确的人工责任人。**

责任人需要能够回答以下问题：

1. 这次修改解决了什么问题？
2. 为什么选择这种技术方案？
3. 修改了哪些核心模块？
4. 对其他模块有什么影响？
5. 存在哪些异常场景？
6. 如何验证修改正确？
7. 上线后出现问题如何回滚？

对于重要技术决策，使用 ADR（Architecture Decision Record）记录。

例如：

```markdown
# ADR-012 使用 BullMQ 进行文档异步处理

## 背景
大型文档解析耗时较长，阻塞 HTTP 请求。

## 决策
使用 BullMQ 处理文档解析和向量化任务。

## 备选方案
- HTTP 同步处理
- Worker Threads
- RabbitMQ

## 选择原因
- 支持任务重试
- 支持并发控制
- 与现有 Node.js 技术栈兼容

## 影响
- 引入 Redis 依赖
- 需要处理任务幂等性
- 需要处理数据库和队列的一致性
```

这样的文档既服务于团队成员，也能为后续 Agent 提供可靠的项目背景。

---

# 三、如何解决多个开发人员之间的 Agent 协调问题？

前面的问题大多可以通过项目规范和软件工程方法解决。

但是，当团队达到一定规模后，还需要考虑一个问题。

**张三的 Agent 如何知道李四的 Agent 正在开发什么？**

例如：

- 张三的 Agent 正准备重构公共请求模块。
- 李四的 Agent 正在基于旧请求模块开发订单功能。
- 王五的 Agent 正准备替换请求拦截器。
- 三个人都不知道其他人的 Agent 正在做什么。

这时候就需要引入团队级 Agent 协调机制。

## 方案一：利用现有项目管理系统

这是最容易落地的方案。

使用已有的：

- Jira。
- 禅道。
- 飞书项目。
- GitHub Issues。
- Linear。
- TAPD。

给每个任务增加关联信息。

| 字段 | 示例 |
|---|---|
| 任务编号 | TASK-1024 |
| 负责人 | 张三 |
| 使用 Agent | Codex |
| 当前状态 | 开发中 |
| 目标模块 | 用户管理 |
| 影响范围 | 用户页面、用户接口 |
| 公共模块变更 | 无 |
| 依赖任务 | TASK-1020 |
| 开发分支 | feature/user-management |
| 当前基准版本 | Git Commit SHA |
| 验收标准 | 对应测试用例 |
| 关联 PR | #256 |

Agent 开发前查询任务状态，判断是否存在重复开发和依赖冲突。

OpenAI Symphony 就采用了类似思路，通过项目任务管理系统组织 Agent 工作，并根据前置任务是否完成决定哪些任务可以并行执行。[OpenAI](https://openai.com/index/open-source-codex-orchestration-symphony/?utm_source=chatgpt.com)

## 方案二：建设统一的 Agent 协调平台

适合大型研发团队。

```mermaid
flowchart TD
    A[开发人员 A] --> D[Codex]
    B[开发人员 B] --> E[Claude Code]
    C[开发人员 C] --> F[Cursor]

    D --> G[统一 Agent 协调平台]
    E --> G
    F --> G

    G --> H[任务与依赖管理]
    G --> I[项目知识库]
    G --> J[权限与审计]
    G --> K[冲突检测]

    H --> L[(研发数据中心)]
    I --> L
    J --> L
    K --> L

    L --> M[代码仓库]
    L --> N[CI/CD]
    L --> O[测试环境]
```

这个平台可以提供以下能力。

| 模块 | 功能 |
|---|---|
| Agent 注册 | 记录 Agent 身份、所属人员、能力 |
| 任务管理 | 任务领取、分配、状态同步 |
| 依赖管理 | 维护任务之间的依赖关系 |
| 冲突检测 | 识别多人修改相同模块 |
| 共享上下文 | 提供项目架构、业务规则、技术决策 |
| 资源协调 | 管理测试环境和共享资源占用 |
| 消息通知 | 通知其他 Agent 接口或依赖发生变化 |
| 版本管理 | 检测 Agent 使用的代码版本是否过期 |
| 成本统计 | 记录 Token、模型调用和执行耗时 |
| 权限管理 | 控制工具调用和数据访问 |
| 审计管理 | 记录操作、审批、执行结果 |

需要注意，团队协调不一定要让所有 Agent 直接互相发送消息。通过共享任务状态、接口契约和事件通知，同样可以实现有效协作，而且更容易追踪和审计。

---

# 四、如何解决 Agent 之间的资源抢占问题？

这里就涉及你之前在 BullMQ、Outbox 方案中接触过的一些分布式系统知识。

假设两个 Agent 同时需要修改公共权限模块。

可以引入资源声明与租约机制（Lease）。

```mermaid
sequenceDiagram
    participant A as Agent A
    participant S as 协调服务
    participant B as Agent B

    A->>S: 申请修改权限模块
    S-->>A: 分配有效期内的租约
    B->>S: 申请修改权限模块
    S-->>B: 模块正在变更，返回关联任务
    A->>S: 定期续约
    A->>S: 完成变更并释放
    S-->>B: 通知可以继续处理
```

例如，可以设计一条资源占用记录。

```json
{
  "resource": "packages/shared/permission",
  "taskId": "TASK-1024",
  "agentId": "agent-001",
  "owner": "developer-a",
  "status": "IN_PROGRESS",
  "leaseVersion": 12,
  "expiresAt": "2026-12-30T16:30:00+08:00"
}
```

如果 Agent 异常退出，可以通过租约超时回收资源。

对于严格互斥的操作，还需要在实际执行端校验租约版本，防止已过期的 Agent 恢复运行后继续写入。

不过我不建议给所有业务文件都加锁，会严重降低并行开发能力。

更合理的方式是分级协调。

| 资源 | 推荐协调方式 |
|---|---|
| 普通业务页面 | Git 分支并行开发 |
| 公共工具函数 | 修改范围声明、冲突提醒 |
| 共享 API 契约 | 负责人协调、版本管理 |
| 数据库 Schema | 迁移顺序管理 |
| 公共组件库 | 指定维护人员审查 |
| 生产环境部署 | 严格互斥、审批 |
| 共享测试资源 | 租约或资源池 |

这实际上会涉及：

- 分布式锁。
- 乐观锁。
- 租约机制。
- 任务队列。
- 幂等性。
- 状态机。
- DAG 任务调度。
- 事件驱动架构。

这些都是可以使用 Node.js 技术栈实现的能力。

---

# 五、如果我是技术负责人，会如何制定大型项目的 Agent 开发流程？

我会将整个流程设计成下面这样。

```mermaid
flowchart TD
    A[产品需求] --> B[人工需求评审]
    B --> C[架构分析与任务拆分]
    C --> D[确定接口契约与业务约束]
    D --> E[任务登记与冲突检测]
    E --> F{是否存在依赖冲突}
    F -->|存在| G[协调或等待]
    G --> E
    F -->|不存在| H[创建独立开发环境]
    H --> I[开发人员与 Agent 协作]
    I --> J[本地检查与自动化测试]
    J --> K[独立 Agent Review]
    K --> L[开发人员验收]
    L --> M[提交 PR]
    M --> N[CI 与负责人审查]
    N --> O{是否通过}
    O -->|否| I
    O -->|是| P[Merge Queue]
    P --> Q[集成测试]
    Q --> R[灰度发布]
    R --> S[监控与反馈]
```

在这个流程中，人员和 Agent 的职责可以这样划分。

| 工作内容 | 人类开发人员 | Agent |
|---|---|---|
| 需求理解 | 主导 | 辅助分析 |
| 技术选型 | 决策 | 提供方案 |
| 架构设计 | 主导 | 辅助设计 |
| 任务拆分 | 审核 | 执行 |
| 代码编写 | 监督、处理难点 | 主要执行 |
| 单元测试 | 制定标准 | 编写与执行 |
| Code Review | 核心决策 | 自动化审查 |
| Bug 排查 | 判断根因 | 收集和分析证据 |
| 数据库变更 | 审批 | 生成迁移方案 |
| 生产发布 | 最终负责 | 受控执行 |
| 故障处理 | 决策 | 辅助分析 |

---

# 六、企业应该如何衡量 Agent 开发是否真的提高了效率？

我认为未来团队引入 AI Coding 后，不能只关注代码生成数量、代码行数或者 PR 数量。

建议建立以下指标。

| 指标 | 衡量目的 |
|---|---|
| 需求平均交付周期 | 整体研发效率 |
| PR 平均等待时间 | 审查是否成为瓶颈 |
| PR 首次通过率 | Agent 输出质量 |
| 代码返工率 | 需求理解是否准确 |
| 合并冲突率 | 多人协作质量 |
| 重复代码率 | 项目可维护性 |
| 自动化测试通过率 | 代码稳定性 |
| 线上缺陷率 | 实际交付质量 |
| 变更失败率 | 发布可靠性 |
| 平均故障恢复时间 | 故障处理能力 |
| 单需求 AI 成本 | Agent 使用成本 |
| 人工审查耗时 | 实际节省的人力 |

例如，下面是一组假设数据。

| 指标 | 引入 Agent 前 | 引入 Agent 后 |
|---|---:|---:|
| 单需求开发时间 | 16h | 5h |
| Code Review 时间 | 1h | 3h |
| 联调时间 | 2h | 4h |
| 测试与返工时间 | 3h | 6h |
| 总投入 | 22h | 18h |

虽然编码时间降低了约 69%，但总投入只降低了约 18%。

所以，企业引入 Agent 时应该关注从需求到上线的完整研发周期。
