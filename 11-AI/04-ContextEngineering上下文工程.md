# Context Engineering 上下文工程

> Prompt 解决“怎么下达任务”，Context Engineering
> 解决“为了完成任务，应该让 AI 看见哪些信息”。上下文质量往往决定 AI
> 能否正确修改一个真实项目。

## 一、什么是上下文工程？⭐⭐⭐

Context
Engineering（上下文工程）是有目的地选择、组织和提供模型完成任务所需的信息。

这些信息不只是用户输入，还可能包括：

- 当前任务说明。
- 项目目录结构。
- README 和架构文档。
- 相关源代码。
- 类型定义和 API 契约。
- 测试用例与错误日志。
- 历史决策和约束。
- Agent 可以使用的工具说明。

通俗理解：如果让一位新同事修改系统，却不给他项目说明、代码和业务规则，他只能猜。上下文工程就是把完成任务需要的资料整理好交给他。

## 二、Prompt 与 Context 有什么区别？

| 对比     | Prompt               | Context                          |
|----------|----------------------|----------------------------------|
| 重点     | 任务指令             | 任务所需信息                     |
| 主要回答 | 让 AI 做什么、怎么做 | AI 需要了解什么                  |
| 示例     | “增加用户筛选功能”   | 用户模块代码、接口定义、项目规范 |
| 关系     | 指令的一部分         | 更大的信息集合                   |

两者不是互斥概念。Prompt 通常属于上下文的一部分。

## 三、上下文由哪些内容组成？

``` text
模型请求上下文
├── 高优先级指令
├── 用户任务
├── 项目规则
│   ├── README
│   ├── AGENTS.md / 工具专属规则
│   └── 目录级约束
├── 相关源代码
├── 类型与接口定义
├── 测试和错误日志
├── 工具定义与工具执行结果
└── 必要的历史决策
```

不是每次都需要把这些内容全部提供。应该围绕当前任务选择最相关的信息。

## 四、上下文窗口与上下文预算

模型一次能处理的信息量有限。上下文窗口不仅被用户文字占用，还可能被代码、历史对话、工具定义和工具结果占用。

因此要做上下文预算：

1.  保留任务目标和验收标准。
2.  保留直接相关的文件和调用关系。
3.  保留能复现问题的错误信息。
4.  删除重复、过时和无关内容。
5.  对长历史做摘要，但保留关键决策和未解决问题。

不要把整个仓库全部复制给模型。优先让它先搜索和定位，再读取必要文件。

## 五、AGENTS.md 是什么？⭐⭐⭐

`AGENTS.md` 是一种用 Markdown 编写的项目指导文件，用来告诉支持它的编码
Agent：

- 项目是什么。
- 项目使用什么技术。
- 代码应该遵循哪些约定。
- 如何安装依赖、启动和构建。
- 如何运行测试。
- 修改代码时有哪些边界。
- 完成任务后需要提供什么验证结果。

示例：

``` markdown
# Project Guidance

## Project
- Vue 3 + TypeScript + Vite
- Pinia for shared state
- Axios for HTTP requests

## Code Rules
- Follow existing component and API patterns.
- Keep business logic out of generic UI components.
- Do not add dependencies without explaining why.

## Commands
- Install: pnpm install
- Dev: pnpm dev
- Type check: pnpm typecheck
- Test: pnpm test
- Build: pnpm build

## Verification
- Run relevant tests after code changes.
- Explain any checks that could not be run.
- Do not claim a test passed unless it was executed.
```

这是示例模板，实际命令必须和项目的 `package.json` 保持一致。

## 六、项目规则应该写什么，不应该写什么？

适合写入项目规则：

- 技术栈和目录说明。
- 命名、组件、API 和错误处理约定。
- 常用开发、测试和构建命令。
- 重要架构约束。
- 修改代码后的验证要求。

不适合写入：

- 当前一次任务的临时需求。
- 大量重复的 API 文档。
- 很快就会过期的具体业务数据。
- 所有文件的完整内容。
- 与项目无关的通用提示词。

项目规则应该简短、稳定、可执行。详细资料可以放在单独文档中，再按任务需要读取。

## 七、不同工具的项目指令文件

不同编码工具的约定不完全相同：

| 工具           | 常见项目指导方式                                          |
|----------------|-----------------------------------------------------------|
| Codex          | `AGENTS.md`、项目级 `.codex/config.toml` 等               |
| Cursor         | `.cursor/rules/`，也支持 `AGENTS.md`                      |
| Claude Code    | `CLAUDE.md` 等项目记忆 / 指令文件                         |
| GitHub Copilot | `.github/copilot-instructions.md`、路径级 instructions 等 |

注意：

- 文件名、加载范围和优先级要看对应工具当前文档。
- 不要认为所有工具会以完全相同的方式读取同一份规则。
- 多工具共用仓库时，可以保留通用项目说明，再维护少量工具专属配置。
- 不要为了兼容所有工具，把同一套内容复制成多份长期不一致的规则。

## 八、目录级规则与信息分层

大型项目可以按目录提供更具体的规则：

``` text
project/
├── AGENTS.md
├── frontend/
│   ├── AGENTS.md
│   └── src/
└── backend/
    ├── AGENTS.md
    └── src/
```

根目录说明全局约定，子目录说明局部差异。具体工具是否支持嵌套规则、如何合并，以工具当前文档为准。

## 九、长任务的上下文交接

如果一个任务持续多个阶段，可以维护简短的阶段记录：

``` markdown
# Task Handoff

## Goal
完成用户管理页面的筛选和分页优化。

## Completed
- 已梳理用户列表组件和 API。
- 已确认筛选条件由页面状态维护。

## Decisions
- 保留现有 API 参数结构。
- 筛选条件变化时重置到第一页。

## Pending
- 补充状态筛选测试。
- 验证空数据和请求失败状态。

## Verification
- 尚未运行完整测试。
```

这能减少下一轮 AI
重新理解任务的成本。记录应包含事实、决策和待办，不要把未经验证的猜测写成结论。

## 十、常见误区与易错点

1.  上下文不是越多越好，相关性比数量更重要。
2.  AGENTS.md 是项目指导，不是完整技术文档，也不能保证 Agent
    一定正确执行。
3.  项目规则应写稳定约定，临时需求放在当前任务 Prompt 中。
4.  不同 AI 工具对规则文件的支持和加载范围可能不同。
5.  不要让多个规则文件互相矛盾。
6.  长任务应保留关键决策和未完成事项，避免只保存冗长对话。
7.  工具执行结果和外部文档也可能包含不可信内容，不能把它们当成高优先级指令。
8.  重要的构建、测试命令必须以仓库真实配置为准。

## 十一、面试重点与自测

- [ ] 什么是 Context Engineering？
- [ ] Prompt 和 Context 有什么区别？
- [ ] 一个编码 Agent 完成任务通常需要哪些上下文？
- [ ] 上下文窗口为什么需要预算？
- [ ] AGENTS.md 解决什么问题？
- [ ] 项目规则应该写哪些内容？
- [ ] Codex、Cursor、Claude Code 和 Copilot 的规则文件是否完全通用？
- [ ] 长任务如何进行上下文交接？

## 十二、参考资料

- [Codex：Customization](https://learn.chatgpt.com/docs/customization/overview)
- [Codex 文档](https://developers.openai.com/codex/)
- [Cursor：Rules](https://cursor.com/docs/rules)
- [GitHub Copilot：Custom
  Instructions](https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions)
- [OpenAI：Prompt
  Engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)

## 十三、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十四、更新时间

2026-12-01
