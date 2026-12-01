# 10-Engineering —— 前端工程化与交付体系

> 系统整理前端项目从初始化、依赖管理、开发构建、代码质量、版本协作、自动化测试，到持续集成、容器化和线上部署的完整工程流程。

## 一、分类介绍

本目录关注的不是某个 JavaScript 语法或 Vue / React
API，而是**如何把代码组织成一个可开发、可协作、可测试、可构建、可发布、可维护的工程项目**。

可以把前端工程化理解为一条生产线：

``` text
需求与代码
   ↓
项目结构与依赖管理
   ↓
本地开发与构建
   ↓
代码规范与自动化测试
   ↓
Git 提交与代码评审
   ↓
CI 持续集成
   ↓
构建产物与部署
   ↓
监控、回滚与持续维护
```

学习目标：

- 理解前端工程化解决的问题，以及项目目录和模块边界如何设计。
- 掌握 npm / pnpm 等包管理工具、依赖版本和 lockfile。
- 理解 Vite、Webpack 等构建工具的基本原理和使用场景。
- 能够配置开发服务器、路径别名、代理、环境变量和生产构建。
- 掌握 ESLint、Prettier、Git Hooks 等代码质量工具。
- 理解 Git 分支、合并、变基、冲突处理和团队协作流程。
- 掌握单元测试、组件测试和端到端测试的基本思路。
- 理解 CI/CD 流水线如何自动检查、测试、构建和发布项目。
- 掌握 Docker、Nginx 和前端静态资源部署的基本知识。
- 能够理解 Monorepo 和共享组件 / 工具包的工程组织方式。

本目录重点记录通用工程原理和工具链。真实项目的完整技术选型、流水线配置、上线过程和问题复盘，放到
`12-Project-Practice`。

## 二、知识地图

### 1. 前端工程化与项目结构

- [ ] 工程化是什么，解决哪些协作和维护问题
- [ ] 从源码到线上资源的完整流程
- [ ] 项目目录结构与职责划分
- [ ] 业务代码、公共组件、工具函数和基础设施的边界
- [ ] 配置文件、脚本和文档管理
- [ ] 可维护性、可扩展性和约定优于随意组织

### 2. 包管理与依赖管理

- [ ] package.json 的常见字段
- [ ] dependencies 与 devDependencies
- [ ] npm、pnpm、yarn 的定位
- [ ] SemVer 版本规则：major、minor、patch
- [ ] package-lock.json / pnpm-lock.yaml 的作用
- [ ] npm install 与 npm ci 的区别
- [ ] peerDependencies、optionalDependencies
- [ ] 依赖升级、漏洞审计和重复依赖排查

### 3. 构建工具与模块打包

- [ ] 为什么浏览器项目需要构建工具
- [ ] 模块依赖图与打包流程
- [ ] 转换、解析、打包、压缩和产物输出
- [ ] 开发服务器与生产构建的区别
- [ ] HMR 热更新的基本原理
- [ ] Tree Shaking 与代码分割
- [ ] Source Map 的作用和风险
- [ ] Vite、Webpack、Rollup、esbuild 的定位

### 4. Vite 工程配置

- [ ] Vite 的开发与生产构建流程
- [ ] vite.config 配置结构
- [ ] 插件机制与常用插件
- [ ] 路径别名与资源引用
- [ ] server.proxy 开发代理
- [ ] base、publicDir、build.outDir
- [ ] .env 环境变量与 mode
- [ ] build、preview 和类型检查的分工

### 5. Webpack 核心原理与配置

- [ ] Entry、Output、Loader、Plugin
- [ ] 模块解析与资源处理
- [ ] Loader 链式执行
- [ ] Plugin 生命周期与扩展机制
- [ ] mode、devtool 和 devServer
- [ ] HMR 与开发体验
- [ ] SplitChunks 与公共代码提取
- [ ] 常见构建错误的排查

### 6. 多环境配置与环境变量

- [ ] development、test、staging、production 环境
- [ ] .env 文件的加载规则
- [ ] Vite 环境变量与 import.meta.env
- [ ] 环境变量前缀与客户端暴露边界
- [ ] 构建时配置与运行时配置
- [ ] API 地址、功能开关和环境差异
- [ ] 密钥管理与配置校验
- [ ] 如何让同一构建产物部署到不同环境

### 7. 代码规范与质量工具

- [ ] ESLint 代码质量检查
- [ ] Prettier 代码格式化
- [ ] Stylelint 样式检查
- [ ] EditorConfig 编辑器统一配置
- [ ] Husky 与 Git Hooks
- [ ] lint-staged 增量检查
- [ ] Commitlint 与提交信息规范
- [ ] 规范工具如何集成到开发流程

### 8. Git 版本控制与协作流程

- [ ] 工作区、暂存区和本地仓库
- [ ] add、commit、push、pull
- [ ] 分支管理与功能分支
- [ ] merge 与 rebase 的区别
- [ ] cherry-pick、stash、reset、revert
- [ ] 冲突产生原因与解决方法
- [ ] Pull Request / Merge Request
- [ ] Tag、版本发布与回滚

### 9. 自动化测试与质量保障

- [ ] 单元测试、组件测试、集成测试和 E2E
- [ ] 测试金字塔与测试范围选择
- [ ] Vitest / Jest 基础
- [ ] Mock、Stub 与测试数据
- [ ] Vue / React 组件测试思路
- [ ] Playwright / Cypress 端到端测试
- [ ] 覆盖率的含义和局限
- [ ] 测试如何接入 CI

### 10. CI/CD 与自动化流水线

- [ ] CI 与 CD 分别解决什么问题
- [ ] Pipeline、Job、Step、Runner
- [ ] 自动安装依赖、Lint、Type Check、Test、Build
- [ ] GitHub Actions / GitLab CI / Jenkins 的定位
- [ ] 缓存、制品和构建日志
- [ ] 环境变量与 CI Secrets
- [ ] 自动部署、审批和发布策略
- [ ] 失败通知、回滚与流水线排查

### 11. Docker 与容器化基础

- [ ] 镜像与容器的区别
- [ ] Dockerfile 常见指令
- [ ] 构建上下文与 .dockerignore
- [ ] 多阶段构建
- [ ] 端口映射、环境变量和 Volume
- [ ] Docker Compose
- [ ] 容器网络与服务通信
- [ ] 镜像体积、安全和运行时配置

### 12. Nginx 与前端部署

- [ ] 静态资源部署的基本流程
- [ ] Nginx 的基本作用
- [ ] SPA History 路由回退
- [ ] 反向代理与 API 转发
- [ ] HTTPS 终止与证书配置的基本概念
- [ ] 静态资源缓存和压缩
- [ ] 部署目录、版本目录和回滚
- [ ] 线上 404、白屏和资源路径问题排查

### 13. Monorepo 与工程复用

- [ ] Monorepo 与多仓库的区别
- [ ] pnpm Workspace
- [ ] packages 与 apps 的目录组织
- [ ] 公共组件、工具库和类型包
- [ ] workspace 依赖与包边界
- [ ] 版本管理与变更记录
- [ ] Turborepo / Nx 的基本定位
- [ ] 何时值得引入 Monorepo

## 三、文档导航

| 文件                                                               | 主要内容                                   | 优先级 | 状态   |
|--------------------------------------------------------------------|--------------------------------------------|--------|--------|
| [01-前端工程化概述与项目结构.md](./01-前端工程化概述与项目结构.md) | 工程化概念、开发交付流程、目录组织         | ⭐⭐⭐ | 已整理 |
| [02-包管理与依赖管理.md](./02-包管理与依赖管理.md)                 | package.json、SemVer、lockfile、npm / pnpm | ⭐⭐⭐ | 已整理 |
| [03-构建工具与模块打包.md](./03-构建工具与模块打包.md)             | 模块打包、HMR、Tree Shaking、工具选型      | ⭐⭐⭐ | 已整理 |
| [04-Vite工程配置.md](./04-Vite工程配置.md)                         | Vite 配置、插件、代理、构建和预览          | ⭐⭐⭐ | 已整理 |
| [05-Webpack核心原理与配置.md](./05-Webpack核心原理与配置.md)       | Entry、Loader、Plugin、开发服务器          | ⭐⭐   | 已整理 |
| [06-多环境配置与环境变量.md](./06-多环境配置与环境变量.md)         | 环境区分、.env、配置安全和运行时配置       | ⭐⭐⭐ | 已整理 |
| [07-代码规范与质量工具.md](./07-代码规范与质量工具.md)             | ESLint、Prettier、Husky、Commitlint        | ⭐⭐⭐ | 已整理 |
| [08-Git版本控制与协作流程.md](./08-Git版本控制与协作流程.md)       | 分支、合并、变基、冲突与代码评审           | ⭐⭐⭐ | 已整理 |
| [09-自动化测试与质量保障.md](./09-自动化测试与质量保障.md)         | 单元、组件、E2E 测试与覆盖率               | ⭐⭐⭐ | 已整理 |
| [10-CI-CD与自动化流水线.md](./10-CI-CD与自动化流水线.md)           | 自动检查、构建、制品、部署与回滚           | ⭐⭐⭐ | 已整理 |
| [11-Docker与容器化基础.md](./11-Docker与容器化基础.md)             | Dockerfile、镜像、容器和 Compose           | ⭐⭐   | 已整理 |
| [12-Nginx与前端部署.md](./12-Nginx与前端部署.md)                   | 静态部署、SPA 回退、反向代理和发布         | ⭐⭐⭐ | 已整理 |
| [13-Monorepo与工程复用.md](./13-Monorepo与工程复用.md)             | Workspace、共享包和大型仓库组织            | ⭐⭐   | 已整理 |

## 四、推荐学习顺序

1.  **建立整体认识：** 前端工程化概述与项目结构。
2.  **理解项目依赖：** 包管理与依赖管理。
3.  **掌握开发和构建：** 构建工具与模块打包 → Vite 工程配置 → Webpack
    核心原理。
4.  **统一项目配置：** 多环境配置与环境变量 → 代码规范与质量工具。
5.  **团队协作：** Git 版本控制与协作流程。
6.  **质量保障：** 自动化测试与质量保障。
7.  **自动交付：** CI/CD 与自动化流水线。
8.  **部署基础：** Docker 与容器化基础 → Nginx 与前端部署。
9.  **进阶扩展：** Monorepo 与工程复用。

建议先以 Vite + Vue 3 项目完成一条完整流程：安装依赖 → 本地开发 →
代码检查 → 自动化测试 → 生产构建 → 部署预览。Webpack 和 Monorepo
可以在理解基本流程后再深入。

## 五、文档编写与学习规范

每篇知识文档尽量遵循统一结构：

1.  **核心概念：** 解释是什么、解决什么问题。
2.  **工作原理：** 用流程或生活化例子说明运行过程。
3.  **配置 / 代码示例：** 提供清晰示例，并说明运行前提。
4.  **实际场景：** 说明项目中什么时候使用。
5.  **易错点：** 解释常见误区、边界条件和错误原因。
6.  **面试自测：** 用问题检验是否真正理解。
7.  **参考资料：** 优先使用官方文档。

维护时注意：

- 工具版本会变化，示例要注明适用工具和版本范围，避免把某个版本的配置说成永久规则。
- 构建成功不等于类型检查、测试和业务逻辑都正确。
- 环境变量不等于安全密钥管理，客户端可见变量不能保存服务端秘密。
- Git Hook 可以改善流程，但不能代替 CI 上的检查。
- Docker 能统一运行环境，但不会自动解决应用安全、数据持久化和监控问题。
- 部署成功不代表发布完成，还要验证路由、静态资源、接口代理和回滚方案。

## 六、与其他目录的边界

- JavaScript 语言机制 → `02-JavaScript/`。
- TypeScript 类型系统和 tsconfig 细节 → `03-TypeScript/`。
- Vue / React 框架原理与 API → `04-Vue/`、`05-React/`。
- CSS 语法、布局和样式性能 → `06-CSS/`。
- HTTP、DNS、TLS、浏览器缓存和 Web 性能指标 → `07-Browser-Network/`。
- Node.js 服务端运行机制、API、数据库和 Redis → `09-Backend/`。
- **本目录 `10-Engineering/`：**
  关注工具链、项目规范、版本协作、测试、构建、CI/CD、容器和部署流程。
- 真实项目的完整工程架构、流水线实践和故障复盘 →
  `12-Project-Practice/`。
- 高频面试题汇总 → `13-Interview/`。

## 七、官方参考资料

- [Vite 官方文档](https://vite.dev/guide/)
- [Webpack 官方文档](https://webpack.js.org/concepts/)
- [npm 文档](https://docs.npmjs.com/)
- [pnpm 文档](https://pnpm.io/)
- [Git 官方文档](https://git-scm.com/doc)
- [ESLint 文档](https://eslint.org/docs/latest/)
- [Prettier 文档](https://prettier.io/docs/)
- [Vitest 文档](https://vitest.dev/guide/)
- [Playwright 文档](https://playwright.dev/docs/intro)
- [GitHub Actions 文档](https://docs.github.com/actions)
- [Docker 文档](https://docs.docker.com/)
- [Nginx 文档](https://nginx.org/en/docs/)

------------------------------------------------------------------------

**学习原则：理解原理、动手实践、总结归纳、持续复习。**
