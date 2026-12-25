# Java 工程化、测试、部署与排障

> 从开发机到生产环境，Java 应用需要可复现构建、自动化测试、容器化、日志、监控和回滚。中高级面试常通过“你如何保证可上线”来综合考察。

## 一、这是什么？为什么重要？

从开发机到生产环境，Java 应用需要可复现构建、自动化测试、容器化、日志、监控和回滚。中高级面试常通过“你如何保证可上线”来综合考察。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. Maven 与 Gradle

Maven 以 pom.xml 与生命周期管理依赖/构建，Gradle 用 DSL 和任务图组织构建。多模块项目需处理 BOM、依赖冲突、插件版本与 reproducible builds。引入依赖后应检查传递依赖与漏洞。

### 2. 单元与集成测试

JUnit 5 用于单元测试；Mockito 模拟外部依赖；Spring Boot Test 可创建容器验证 MVC、事务和仓库集成。测试金字塔强调大量快速单元测试与少量必要的集成/E2E 测试，不应把所有测试都 @SpringBootTest。

### 3. Testcontainers 与数据一致性

集成测试用真实数据库容器比完全 Mock SQL 更能发现方言、事务与索引问题；测试需隔离数据并保证可重跑。Docker 不可用时可以用隔离的测试数据库或 CI 环境。

### 4. Docker 多阶段构建

第一阶段 Maven/Gradle 构建 jar，第二阶段使用合适 JRE 镜像执行应用，减少构建工具进入生产环境。固定基础镜像、限制非 root 权限、管理环境变量和健康检查。

### 5. 日志与 Trace

结构化日志包含 requestId/traceId、耗时与业务错误码，避免记录密码、Token 或完整用户隐私。Micrometer、OpenTelemetry、日志聚合与指标共同定位慢请求。

### 6. 应用部署与回滚

发布前执行测试、生成制品并进行环境配置校验；通过滚动、蓝绿或金丝雀策略逐步切流，验证健康检查和关键接口，保留上个稳定镜像用于回滚。

### 7. Linux/JVM 故障定位

CPU/内存/磁盘/网络先看系统指标，JVM 问题使用 jcmd、JFR、线程 dump，数据库问题看慢查询和连接池；尽量根据可观察证据做出结论。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```xml
<!-- Maven 常用测试依赖坐标示意：版本由项目 BOM 管理 -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-test</artifactId>
  <scope>test</scope>
</dependency>
```
```java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class PriceTest {
    @Test void cents() { assertEquals(300, 100 * 3); }
}
```
```bash
mvn -B -DskipTests=false verify
java -jar target/app.jar
# 真实文件名和命令依据 pom.xml 配置确定
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

从 Git commit 到上线：CI 干净安装依赖 → 测试与代码扫描 → 构建 jar 和镜像 → 推送镜像仓库 → 部署预发 → 健康与接口检查 → 分批发布生产 → 监控 P99/错误率 → 异常回滚。对数据库迁移要采用向前兼容的演进顺序。

## 七、常见误区与易错点

- 测试通过不代表系统一定无故障；仍需观测和回滚。
- @SpringBootTest 可能启动大量上下文，不是每个单元测试都需要。
- 不要把生产密钥写进 Dockerfile 或 Git 仓库。
- 容器内存上限、JVM heap 与非堆内存要统一规划。
- 日志中不要记录密码或完整访问令牌。
- 数据库 schema 迁移与旧版本应用必须考虑发布期间兼容性。

## 八、高频面试问答（含参考答案）

**Q1：Maven 与 Gradle 有什么区别？**

**参考回答：** 两者都是 Java 构建与依赖管理工具；Maven 约定生命周期与 XML，Gradle 以任务和 DSL 组织构建，选型要看团队维护、缓存和多模块需求。

**Q2：JUnit 与 Mockito 分别负责什么？**

**参考回答：** JUnit 提供测试执行和断言，Mockito 可创建 Mock 并验证交互；数据库行为最好通过适当的集成测试验证，不能全部用 Mock 代替。

**Q3：Java 服务 Docker 化有哪些注意点？**

**参考回答：** 多阶段镜像、固定 JDK/JRE 版本、非 root 用户、内存限制、健康检查、配置与秘密外置，以及优雅关闭和日志输出。

**Q4：线上 Java 接口慢如何排查？**

**参考回答：** 先看 trace、P99 和错误率，再沿调用链定位 CPU、GC、线程池、SQL、连接池、Redis 或第三方服务，最终通过实验验证修复。

**Q5：为什么发布需要回滚策略？**

**参考回答：** 新版本可能在真实流量和数据下暴露未覆盖问题，应保留可恢复制品与监控阈值，数据库变更尽量可向前兼容。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Spring Framework Reference](https://docs.spring.io/spring-framework/reference/)
- [Spring Boot Reference](https://docs.spring.io/spring-boot/reference/)
- [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/)
- [Maven Docs](https://maven.apache.org/guides/)
- [Docker Docs](https://docs.docker.com/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
