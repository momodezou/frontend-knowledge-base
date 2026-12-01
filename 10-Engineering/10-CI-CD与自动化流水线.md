# CI/CD 与自动化流水线

> CI/CD
> 把代码检查、测试、构建和发布串成自动化流程，让每次代码变更都能按统一标准验证和交付。

## 一、CI 与 CD 是什么？⭐⭐⭐

### CI：持续集成（Continuous Integration）

开发者频繁把代码合并到共享分支，系统自动执行检查、测试和构建，尽早发现集成问题。

### CD：持续交付 / 持续部署

- Continuous
  Delivery（持续交付）：代码通过自动验证后，具备随时发布的条件，正式发布通常仍需要人工确认。
- Continuous
  Deployment（持续部署）：通过验证的变更可以自动部署到生产环境。

不同团队对 CD
的缩写含义可能不同，讨论时要说明指的是持续交付还是持续部署。

## 二、流水线的基本组成

| 概念           | 含义                         |
|----------------|------------------------------|
| Pipeline       | 一整条自动化流程             |
| Stage          | 流程阶段                     |
| Job            | 一组执行任务                 |
| Step           | Job 中的具体步骤             |
| Runner / Agent | 真正执行任务的机器或运行环境 |
| Artifact       | 构建或测试产生的文件         |
| Cache          | 可复用的缓存数据             |

常见流程：

``` text
提交代码 / 创建 PR
       ↓
拉取仓库代码
       ↓
安装依赖
       ↓
Lint / Type Check
       ↓
自动化测试
       ↓
生产构建
       ↓
上传构建制品
       ↓
部署测试或生产环境
       ↓
验证、通知和回滚
```

## 三、为什么 CI 还要重新执行本地检查？

本地检查依赖开发者自己的环境，可能存在：

- 没有安装完整依赖。
- Node 版本不同。
- 忘记运行测试。
- 本地有未提交的配置或缓存。
- Hook 被跳过或没有正确安装。

CI
在统一、干净的环境中重新安装依赖和执行检查，形成团队共同认可的质量门禁。

## 四、GitHub Actions 基础示例 ⭐⭐⭐

在 `.github/workflows/ci.yml` 中配置：

``` yaml
name: Frontend CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run typecheck

      - name: Test
        run: npm run test:run

      - name: Build
        run: npm run build
```

这是示意配置。Node 版本、Actions
版本和脚本名称应与项目一致；真实项目还要配置权限、缓存策略和可能需要的环境变量。

## 五、Secrets 与环境变量

CI 流水线可能需要访问私有包仓库、云平台或部署服务，因此需要凭证。

安全原则：

- 使用平台提供的 Secrets / Variables 功能。
- 不要把 Token、密码和私钥写进 YAML 或仓库。
- 只给流水线最小必要权限。
- 对生产环境发布设置审批和分支保护。
- 避免在日志中输出敏感值。
- 定期轮换凭证，人员离职或权限变化时及时调整。

## 六、缓存与 Artifact 的区别

### Cache

用于复用可重新生成的数据，例如依赖下载缓存，以缩短下一次流水线运行时间。

### Artifact

用于保存本次构建或测试的结果，例如 dist 目录、测试报告和覆盖率报告。

通俗理解：

- Cache 像仓库里可重复使用的工具。
- Artifact 像这次生产完成后交付的成品。

不要把缓存当作唯一的构建产物保存方式。

## 七、部署策略

常见策略：

- 直接发布：适合简单静态站点或小型系统。
- 分阶段发布：先部署测试环境，验证后再生产。
- 蓝绿发布：准备两套环境，切换流量。
- 金丝雀发布：先让少量流量使用新版本，观察后再扩大。
- 回滚：发现问题后恢复到已知稳定版本。

前端静态站点可以通过版本目录或对象存储版本控制实现较简单的回滚。涉及前后端接口变更时，还要考虑接口兼容性和数据库变更顺序。

## 八、流水线失败如何排查？

按顺序检查：

1.  失败发生在哪个 Job / Step。
2.  是否为依赖安装失败。
3.  Node、包管理器和操作系统版本是否一致。
4.  环境变量和 Secrets 是否缺失。
5.  Lint、类型检查、测试还是构建失败。
6.  部署权限、网络和目标服务是否正常。
7.  构建产物是否生成、路径是否正确。

不要只看到“Pipeline
Failed”就重新运行。先找到第一个真正失败的步骤和日志。

## 九、常见误区与易错点

1.  CI 是持续集成，不等于自动部署生产。
2.  持续交付和持续部署的发布控制方式不同。
3.  本地检查通过不代表 CI 一定通过，环境可能不同。
4.  Cache 和 Artifact 的用途不同。
5.  Secrets 不能写入仓库或打印到日志。
6.  流水线通过不代表业务发布验证完成，还要做部署后检查。
7.  自动部署要考虑失败回滚、权限和数据库兼容。
8.  不要只依赖一个“绿色勾”，应确认每个质量门禁真正执行了。

## 十、面试重点与自测

- [ ] CI、持续交付和持续部署分别是什么？
- [ ] Pipeline、Job、Step、Runner 分别代表什么？
- [ ] 为什么 CI 中要使用干净安装？
- [ ] GitHub Actions 的 workflow 一般包含哪些内容？
- [ ] Cache 和 Artifact 有什么区别？
- [ ] CI Secrets 应该如何管理？
- [ ] 蓝绿发布和金丝雀发布有什么区别？
- [ ] 流水线失败时如何定位问题？

## 十一、参考资料

- [GitHub Actions 文档](https://docs.github.com/actions)
- [GitLab CI/CD 文档](https://docs.gitlab.com/ee/ci/)
- [Jenkins 文档](https://www.jenkins.io/doc/)
- [12 Factor App](https://12factor.net/)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
