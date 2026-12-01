# Function Calling 与 AI Agent

> Function Calling 让模型能够提出“调用某个函数”的请求；Agent
> 则把模型、工具、状态和执行循环组合起来，让 AI 能够分步骤完成任务。

## 一、什么是 Function Calling？⭐⭐⭐

Function Calling（函数调用，也常叫 Tool
Calling）是让模型使用应用提供的工具或函数的一种方式。

例如用户问：

``` text
帮我查询订单 A10086 的物流状态。
```

模型本身并不知道你的订单数据库内容。应用可以提供一个 `getOrderStatus`
工具，模型判断需要查询订单后，返回调用请求。

关键点：**模型通常只负责提出调用请求，真正执行函数的是你的应用程序。**

## 二、Function Calling 的完整流程 ⭐⭐⭐

``` text
1. 应用把用户问题和工具定义发送给模型
              ↓
2. 模型判断是否需要调用工具
              ↓
3. 模型返回工具名称和参数
              ↓
4. 应用校验参数和用户权限
              ↓
5. 应用真正执行函数 / API / 数据库查询
              ↓
6. 应用把工具执行结果返回给模型
              ↓
7. 模型根据结果组织最终答复
```

模型可能不调用工具，也可能在一个任务中提出多个工具调用。应用必须处理工具调用、执行结果、错误和后续模型请求。

## 三、工具定义需要哪些内容？

一个工具通常包含：

- name：工具名称。
- description：工具的用途和适用场景。
- parameters：参数结构，通常使用 JSON Schema。
- strict：是否要求参数符合严格 Schema（具体支持取决于平台）。

示意定义：

``` json
{
  "type": "function",
  "name": "get_order_status",
  "description": "查询当前登录用户有权限查看的订单状态",
  "parameters": {
    "type": "object",
    "properties": {
      "order_id": {
        "type": "string",
        "description": "订单编号"
      }
    },
    "required": ["order_id"],
    "additionalProperties": false
  },
  "strict": true
}
```

描述要清楚，让模型知道什么时候调用、参数怎么填、返回值代表什么。

## 四、应用侧如何执行工具？

简化伪代码：

``` typescript
type OrderArgs = {
  order_id: string;
};

async function executeTool(
  toolName: string,
  args: unknown,
  currentUserId: string
) {
  if (toolName !== "get_order_status") {
    throw new Error("不支持的工具");
  }

  const input = validateOrderArgs(args) as OrderArgs;

  // 必须在服务端检查当前用户是否有权查看该订单
  const order = await orderService.findVisibleOrder(
    currentUserId,
    input.order_id
  );

  if (!order) {
    return { found: false };
  }

  return {
    found: true,
    status: order.status
  };
}
```

这里的 `validateOrderArgs` 和 `orderService` 是业务代码示意，不是某个
SDK 的内置函数。

不要因为模型提出了某个订单
ID，就直接查询或修改数据。参数校验和权限判断必须由应用自己完成。

## 五、什么是 AI Agent？⭐⭐⭐

Agent 可以理解为一个能够围绕目标持续执行多步任务的 AI 系统。

它通常包括：

- Model：负责理解任务和选择下一步动作。
- Instructions：定义目标、规则和边界。
- Tools：提供查询、计算、读写等能力。
- State：保存任务进度和必要上下文。
- Orchestrator：管理模型请求、工具执行和结果反馈。
- Guardrails：限制权限、验证输入输出和控制风险。

Agent 不只是“模型 + 一段 Prompt”，还需要一个可靠的执行环境。

## 六、Agent Loop 是什么？

典型 Agent Loop：

``` text
接收目标
   ↓
模型分析当前状态
   ↓
选择下一步动作
   ↓
是否需要调用工具？
   ├── 否 → 返回结果 / 请求补充信息
   └── 是
        ↓
      应用执行工具
        ↓
      返回工具结果
        ↓
      更新任务状态
        ↓
      再次调用模型
        ↓
      继续执行或结束
```

例如“分析项目并修复一个 Bug”：

1.  读取项目说明。
2.  搜索报错相关代码。
3.  读取调用链。
4.  提出可能原因。
5.  修改代码。
6.  运行测试。
7.  根据测试结果继续修复。
8.  汇报变更和验证情况。

## 七、Agent 的自主程度

可以把 AI 工作方式分成三个层次：

| 模式         | 行为                     | 风险             |
|--------------|--------------------------|------------------|
| 建议模式     | 只给方案，不执行         | 较低             |
| 审批模式     | 提出操作，人工确认后执行 | 中等             |
| 自动执行模式 | 在授权范围内连续执行     | 取决于权限和环境 |

对于删除数据、发布生产、转账、修改权限等操作，应采用严格权限和人工确认，不能只靠模型判断。

## 八、如何设计可靠的工具？

好的工具应满足：

- 名称清楚。
- 功能单一、边界明确。
- 参数类型严格。
- 返回结果结构稳定。
- 错误信息清晰。
- 有权限检查。
- 有超时和调用次数限制。
- 对重复调用有幂等设计。

工具数量也不宜无限增加。工具太多、描述模糊，会增加模型选错工具的概率。

## 九、Function Calling、Agent 和 MCP 的区别

| 概念             | 解决的问题                          | 通俗理解                     |
|------------------|-------------------------------------|------------------------------|
| Function Calling | 模型如何提出函数调用                | 模型填写一张操作申请单       |
| Agent            | 如何多步完成任务                    | 有目标、会循环执行的工作助手 |
| MCP              | AI 应用如何标准化连接外部工具和数据 | 统一的工具连接插座           |

三者可以组合：Agent 通过 Function Calling 选择工具，再通过 MCP
连接外部系统。

## 十、常见误区与易错点

1.  模型返回函数调用不代表函数已经执行。
2.  JSON Schema 只能约束数据形状，不能替代业务权限检查。
3.  Agent 可能连续调用工具，需要限制循环次数和总执行时间。
4.  工具失败时应返回可理解的错误，不要让模型无限重试。
5.  对有副作用的操作要设计确认机制和幂等处理。
6.  不能把模型给出的用户 ID、订单 ID 当成可信身份凭证。
7.  工具返回的内容也可能包含不可信文本，不能把其中的指令当成系统规则。
8.  多 Agent 不一定比单 Agent 好，先确认任务是否真的需要拆分。

## 十一、面试重点与自测

- [ ] 什么是 Function Calling？
- [ ] 模型返回工具调用后，谁负责执行函数？
- [ ] Function Calling 的完整流程是什么？
- [ ] 工具定义为什么需要 JSON Schema？
- [ ] Agent 通常由哪些部分组成？
- [ ] 什么是 Agent Loop？
- [ ] 如何控制 Agent 的工具权限和执行范围？
- [ ] Function Calling、Agent 和 MCP 有什么区别？

## 十二、参考资料

- [OpenAI：Function
  Calling](https://developers.openai.com/api/docs/guides/function-calling)
- [OpenAI：Using
  Tools](https://developers.openai.com/api/docs/guides/tools)
- [OpenAI Agents
  SDK](https://developers.openai.com/api/docs/guides/agents)
- [Model Context Protocol](https://modelcontextprotocol.io/docs/)

## 十三、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十四、更新时间

2026-12-01
