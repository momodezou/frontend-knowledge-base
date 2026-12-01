# Monorepo 与工程复用

> Monorepo
> 是把多个应用和共享包放在同一个代码仓库中管理。它适合有多个项目需要共享组件、工具和类型的团队，但并不是所有项目都需要采用。

## 一、什么是 Monorepo？⭐⭐⭐

常见两种仓库组织方式：

### Multi-repo：多仓库

每个项目单独一个 Git 仓库：

``` text
admin-web/       # 独立仓库
mobile-web/      # 独立仓库
ui-library/      # 独立仓库
shared-utils/    # 独立仓库
```

优点：权限、发布和项目生命周期相对独立。

缺点：共享代码需要单独发布和升级，跨项目修改可能需要多个仓库协调。

### Monorepo：单仓库多项目

``` text
frontend-platform/
├── apps/
│   ├── admin-web/
│   └── mobile-web/
├── packages/
│   ├── ui/
│   ├── utils/
│   └── types/
├── package.json
└── pnpm-workspace.yaml
```

优点：共享代码可以在同一仓库中协同开发，统一依赖和工具配置。

缺点：仓库变大后，构建、权限、发布和依赖边界管理会更复杂。

## 二、什么时候适合 Monorepo？

适合考虑 Monorepo 的情况：

- 多个前端应用需要共享组件库。
- 多个项目共用工具函数、类型定义和设计系统。
- 团队希望一次提交同步修改多个包。
- 需要统一代码规范、测试和构建流程。
- 项目之间有明确的依赖关系。

不一定适合的情况：

- 项目完全独立，几乎不共享代码。
- 团队规模小，现有多仓库已经足够简单。
- 团队没有能力维护 Workspace、发布和构建缓存。
- 只是为了“看起来先进”而引入复杂工具。

## 三、pnpm Workspace 基础 ⭐⭐⭐

根目录 `pnpm-workspace.yaml`：

``` yaml
packages:
  - "apps/*"
  - "packages/*"
```

根目录 `package.json`：

``` json
{
  "name": "frontend-platform",
  "private": true,
  "scripts": {
    "build": "pnpm -r build",
    "test": "pnpm -r test"
  }
}
```

`-r`
表示递归执行工作区中符合条件的包脚本。实际项目可以使用过滤参数，只运行相关应用和依赖包。

## 四、Workspace 之间如何引用？

假设 `apps/admin-web` 依赖 `packages/ui`：

``` json
{
  "name": "admin-web",
  "dependencies": {
    "@company/ui": "workspace:*"
  }
}
```

共享包自己的 `package.json`：

``` json
{
  "name": "@company/ui",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts"
}
```

`workspace:*`
表示优先引用当前工作区中的对应包，而不是从远程仓库下载同名包。

组件库仍然需要明确入口文件、构建产物、类型声明和 peerDependencies
等发布约定。

## 五、如何设计 packages？

建议每个包有清晰的职责：

``` text
packages/
├── ui/          # 通用 UI 组件
├── utils/       # 无业务依赖的工具函数
├── types/       # 跨应用共享类型
├── eslint-config/
└── ts-config/
```

设计原则：

- 一个包解决一类明确问题。
- 包之间依赖方向清晰，尽量避免循环依赖。
- 公共 API 稳定，避免随意暴露内部实现。
- 共享类型要有版本和兼容性意识。
- 不要把某个业务应用的内部逻辑放进全局共享包。

## 六、Turborepo 与 Nx 是什么？

当仓库包含很多应用和包时，可能需要更高级的任务编排工具。

- Turborepo：帮助组织 Monorepo 任务依赖、并行执行和缓存。
- Nx：提供 Monorepo 项目图、任务编排、缓存和工程管理能力。

它们不是包管理器的替代品。通常仍需要 npm / pnpm / Yarn 负责依赖安装。

## 七、构建缓存与增量执行

例如一个仓库有 10
个包，修改了其中一个工具函数。如果其他包不依赖它，理论上不必每次都重新构建所有项目。

任务编排工具可以根据依赖关系、输入文件和缓存规则，跳过不需要重复执行的任务。

但缓存要配置正确：

- 输入文件要完整。
- 环境变量等影响构建结果的因素要纳入缓存考虑。
- 输出目录要准确声明。
- 不能把未纳入缓存键的外部状态当作稳定输入。

缓存配置错误可能导致“代码已经变了，却仍然使用旧构建结果”。

## 八、版本管理与发布

共享包可以选择：

- 固定版本：所有包一起使用同一个版本节奏。
- 独立版本：每个包按自己的变化单独发布。

Changesets 等工具可以帮助记录变更、生成版本号和更新 Changelog。

发布前需要确认：

- 包的入口文件和类型声明存在。
- peerDependencies 正确。
- 不会把源码之外的私有文件发布出去。
- 版本变更符合兼容性约定。
- 下游应用完成验证。

## 九、常见误区与易错点

1.  Monorepo
    不等于微前端，前者是代码仓库组织方式，后者是应用拆分和运行架构。
2.  Monorepo 不等于所有项目必须一起发布。
3.  Workspace 仍需要清晰的包边界和依赖方向。
4.  共享包不是把所有重复代码都搬进去，过度抽象会增加耦合。
5.  Turborepo / Nx 不替代 pnpm 等包管理器。
6.  构建缓存必须正确声明输入、输出和环境变量。
7.  组件库要考虑 peerDependencies，避免把框架运行时重复打包。
8.  仓库变大后要考虑权限、CI 运行时间和按需构建。

## 十、面试重点与自测

- [ ] Monorepo 和 Multi-repo 有什么区别？
- [ ] Monorepo 适合什么场景？什么情况下不值得引入？
- [ ] pnpm Workspace 如何组织多个应用和包？
- [ ] `workspace:*` 表示什么？
- [ ] 为什么共享包需要明确入口和 peerDependencies？
- [ ] Turborepo / Nx 与 pnpm 分别解决什么问题？
- [ ] 什么是增量构建和远程缓存？
- [ ] 如何避免 Monorepo 中的循环依赖和过度共享？
- [ ] 固定版本和独立版本发布有什么区别？

## 十一、参考资料

- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Turborepo 官方文档](https://turborepo.dev/docs)
- [Nx 官方文档](https://nx.dev/)
- [Changesets](https://github.com/changesets/changesets)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
