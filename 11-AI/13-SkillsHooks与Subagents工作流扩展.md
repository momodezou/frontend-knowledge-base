# Skills、Hooks 与 Subagents 工作流扩展

> 项目规则告诉 AI 应该遵守什么，Skill 告诉 AI 如何重复完成一类工作，Hook
> 在指定时机自动执行检查，Subagent 则把相对独立的任务交给专门的 Agent
> 处理。

## 一、为什么需要工作流扩展？⭐⭐⭐

当你经常让 AI 完成相似任务时，可能会反复解释：

- 项目使用什么技术。
- 如何运行测试。
- 代码审查要检查什么。
- 如何生成发布说明。
- 如何排查某一类问题。

把稳定、重复的工作方法沉淀下来，可以减少重复说明，让团队成员获得更一致的结果。

常见机制：

- 项目指令：说明项目约定和长期规则。
- Skills：封装可重复使用的任务流程和领域知识。
- Hooks：在工具执行的特定生命周期触发确定性操作。
- Subagents：把独立子任务委派给专门的 Agent。
- MCP：连接外部系统和工具。

## 二、项目指令、Skill、Hook、Subagent 和 MCP 有什么区别？⭐⭐⭐

| 机制     | 核心用途               | 通俗理解       |
|----------|------------------------|----------------|
| 项目指令 | 告诉 AI 项目规则       | 工作守则       |
| Skill    | 封装可复用流程         | 标准作业指导书 |
| Hook     | 在特定时机自动执行操作 | 自动检查开关   |
| Subagent | 委派独立任务           | 专项协作人员   |
| MCP      | 连接外部工具和数据     | 标准化连接接口 |

它们解决不同问题，可以组合使用，但不应该为了“功能齐全”而全部引入。

## 三、Skill 是什么？⭐⭐⭐

Skill 通常是一个可复用的工作流包，可能包含：

- 任务说明。
- 操作步骤。
- 参考资料。
- 模板文件。
- 辅助脚本。
- 必要的工具或配置说明。

例如可以建立一个“前端代码审查 Skill”，让 AI 按照固定步骤检查：

1.  读取本次 Git Diff。
2.  关注权限和数据安全。
3.  检查类型和异常处理。
4.  检查组件和状态管理边界。
5.  检查测试覆盖。
6.  按严重程度输出问题。

Skill 的目录形式会因工具生态而不同。一个通用示意结构：

``` text
frontend-review/
├── SKILL.md
├── references/
│   └── review-checklist.md
└── scripts/
    └── collect-diff.sh
```

`SKILL.md` 可以说明：

``` markdown
# Frontend Review Skill

## When to use
Review a frontend code change before merge.

## Steps
1. Inspect the changed files.
2. Read relevant surrounding code.
3. Check correctness, security and maintainability.
4. Run relevant tests when available.
5. Report findings by severity.

## Output
- Critical issues
- Major issues
- Minor suggestions
- Verification performed
```

这只是说明结构的示例，不代表所有工具都使用完全相同的 Skill 规范。

## 四、Skill 与项目指令有什么区别？

项目指令通常长期适用，例如：

- 使用 TypeScript。
- 遵循现有 API 封装。
- 修改后运行类型检查。
- 不随意增加依赖。

Skill 通常针对一类具体工作，例如：

- 如何进行代码审查。
- 如何生成接口文档。
- 如何分析线上错误日志。
- 如何为 Vue 组件补充测试。

不要把所有内容都塞进一个很长的项目规则文件。稳定约定放项目指令，重复流程放
Skill。

## 五、Hook 是什么？⭐⭐⭐

Hook 是在特定生命周期或事件发生时自动执行的逻辑。

例如：

- 工具调用前：检查是否允许执行某条命令。
- 文件修改后：触发格式检查。
- 测试结束后：整理测试结果。
- 任务结束时：提醒检查 Git Diff。

Hook 的价值在于把一部分规则变成确定性程序，而不是完全依赖模型记住
Prompt。

例如一个简单的提交前检查脚本：

``` bash
#!/usr/bin/env bash
set -e

npm run lint
npm run typecheck
```

这个脚本本身不是某个 AI 产品的 Hook
配置，只是说明“在某个事件发生时运行确定性检查”的思路。具体 Hook
名称、输入格式和配置方式以对应工具文档为准。

## 六、Subagent 是什么？

Subagent 是由主 Agent 委派出来的专门
Agent，通常负责一个范围明确的子任务。

例如开发一个新功能：

``` text
主 Agent：负责整体任务和最终整合
   ├── 子 Agent A：分析现有项目结构
   ├── 子 Agent B：检查 API 和类型定义
   ├── 子 Agent C：设计测试用例
   └── 子 Agent D：独立审查代码变更
```

主 Agent 需要：

- 说明子任务目标。
- 限定文件范围和权限。
- 指定结果格式。
- 汇总子 Agent 的发现。
- 处理不同子 Agent 之间的冲突。

适合拆分的任务：

- 彼此相对独立。
- 可以并行调查。
- 有清晰的输入和输出。
- 结果可以被主 Agent 验证。

不适合拆分的任务：

- 多个子任务会同时修改同一批文件。
- 子任务之间高度依赖。
- 任务本身很小，委派成本高于收益。
- 没有办法验证子 Agent 的输出。

## 七、Skills + MCP 如何组合？

例如一个“发布说明生成 Skill”需要访问 GitHub：

1.  Skill 说明如何整理提交记录和生成发布说明。
2.  MCP 提供读取 Pull Request 和 Issue 的能力。
3.  Agent 根据 Skill 步骤调用 MCP 工具。
4.  开发者检查生成内容后再发布。

简单说：

- Skill 提供工作方法。
- MCP 提供外部能力。
- Agent 负责在任务过程中选择和协调。

## 八、如何判断是否值得封装？

建议当一个流程满足以下条件时再封装：

- 经常重复执行。
- 操作步骤相对稳定。
- 输入和输出比较明确。
- 需要团队共享。
- 可以用样例验证结果。

不要为一次性小任务创建大量配置文件。封装的目的应该是减少维护成本，而不是增加概念数量。

## 九、常见误区与易错点

1.  Skill 不是简单的一段角色 Prompt，而是可复用的流程和相关资源。
2.  项目指令与 Skill 的职责不同，不要重复堆叠相同内容。
3.  Hook 应优先做确定性检查，不要让关键安全规则只依赖模型判断。
4.  不同工具的 Hook 事件和配置格式可能不同。
5.  Subagent 不一定提高效率，任务拆分和结果整合也有成本。
6.  多个 Subagent 同时修改相同文件容易产生冲突。
7.  MCP 提供连接能力，不等于 Skill，也不负责完整工作流。
8.  所有扩展配置都应纳入版本管理，并定期验证是否仍然有效。

## 十、面试重点与自测

- [ ] 项目指令和 Skill 有什么区别？
- [ ] Skill 通常可以包含哪些内容？
- [ ] Hook 解决什么问题？为什么它适合做确定性检查？
- [ ] Subagent 是什么？适合拆分什么任务？
- [ ] 如何避免多个 Subagent 同时修改相同文件？
- [ ] MCP 和 Skill 如何组合？
- [ ] 什么时候值得把一个 Prompt 封装成 Skill？
- [ ] 如何验证一个团队共享 Skill 是否有效？

## 十一、参考资料

- [Codex：Customization](https://learn.chatgpt.com/docs/customization/overview)
- [Codex 文档](https://developers.openai.com/codex/)
- [OpenAI：Rethinking Skills and
  Prompts](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)
- [Cursor 文档](https://cursor.com/docs)
- [Claude Code
  文档](https://docs.anthropic.com/en/docs/claude-code/overview)
- [Model Context Protocol](https://modelcontextprotocol.io/docs/)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
