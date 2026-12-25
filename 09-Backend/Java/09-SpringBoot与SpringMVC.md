# Spring Boot 与 Spring MVC

> Spring Boot 帮助快速装配 Spring 应用，Spring MVC 负责 Web 请求处理。面试会从 Starter 和自动配置追问到 DispatcherServlet、参数绑定、异常处理和接口线程模型。

## 一、这是什么？为什么重要？

Spring Boot 帮助快速装配 Spring 应用，Spring MVC 负责 Web 请求处理。面试会从 Starter 和自动配置追问到 DispatcherServlet、参数绑定、异常处理和接口线程模型。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. Spring Boot 的定位

Spring Boot 通过约定、Starter、自动配置与嵌入式服务器简化应用启动。它没有取代 Spring Framework，而是建立在 Spring 之上；新版本可能改变 Starter 命名和依赖划分，需对照版本文档。

### 2. 自动配置原理

自动配置通过导入候选配置类、@Conditional 条件判断、Bean 注册等方式按 classpath 和配置动态生效。看到自动生成 Bean，应能定位对应 AutoConfiguration、条件报告和属性，而不是只知道“约定大于配置”。

### 3. Starter 的作用

Starter 常用于聚合常见依赖，使一类能力可以一次引入。添加 Starter 不等于所有功能都立即可用，配置类仍可能受条件和外部环境约束。

### 4. DispatcherServlet 请求链

请求进入 Servlet Filter → DispatcherServlet → HandlerMapping 找处理器 → HandlerAdapter 调用 Controller → 参数解析与校验 → 返回值处理/消息转换 → 响应。异常可以交由 HandlerExceptionResolver 或 @ControllerAdvice 处理。

### 5. Filter、Interceptor、AOP

Filter 属于 Servlet 容器链，更靠近 HTTP 原始请求；HandlerInterceptor 围绕 MVC Handler 处理；AOP 以 Bean 方法执行为切点，适合业务级横切逻辑。它们的执行时机、错误覆盖范围不同。

### 6. 参数校验与响应协议

用 Bean Validation 约束请求字段，Controller 层保持轻薄；业务逻辑放 Service，统一异常返回 HTTP 状态和业务码。不要把全部错误映射为 200，也不要把数据库栈直接返回客户端。

### 7. 配置、Actuator 与生产准备

使用 `application.yml`、环境变量和配置属性类组织环境；Actuator 可提供健康、指标等运维端点。必须限制敏感端点访问，结合认证、观测与部署策略，不要默认暴露所有管理接口。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
record CreateUser(@NotBlank String name, @Email String email) {}
record UserView(long id, String name) {}
@RestController
@RequestMapping("/api/users")
class UserController {
    @PostMapping
    UserView create(@Valid @RequestBody CreateUser cmd) {
        return new UserView(1L, cmd.name()); // 实际项目交给 Service 并返回 201
    }
}
// Spring MVC 启动依赖与 jakarta.* 版本应匹配当前 Spring Boot。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

用户注册接口出现 400 时，先检查 JSON、Content-Type、字段校验和异常处理；若整个应用启动失败，可开启自动配置条件报告分析哪个 Bean 缺失或冲突。发布前还要确认 Actuator 的暴露范围。

## 七、常见误区与易错点

- `@RestController` 返回对象通常经消息转换器序列化，不是直接把对象字符串化。
- Spring Boot 自动配置生效取决于条件和 classpath。
- Filter、Interceptor、AOP 三者并非可以任意替换。
- 参数格式校验不等于业务授权校验。
- 生产 Actuator 管理端点不能无权限暴露。
- Spring MVC Servlet 模型与 WebFlux 响应式模型不同，不要混用执行假设。

## 八、高频面试问答（含参考答案）

**Q1：Spring Boot 的自动配置怎么实现？**

**参考回答：** 配置候选类经自动配置机制加载，使用 `@ConditionalOnClass`、`@ConditionalOnMissingBean` 等条件判断后注册 Bean，用户显式配置可改变默认结果。

**Q2：Spring MVC 一次请求怎么走？**

**参考回答：** Filter → DispatcherServlet → HandlerMapping → HandlerAdapter → Controller → Service → 返回值/异常处理 → HttpMessageConverter 生成响应。

**Q3：Filter、Interceptor 和 AOP 区别？**

**参考回答：** Filter 是 Servlet 层请求链，Interceptor 是 MVC Handler 维度拦截，AOP 是 Bean 方法横切代理；应按目标层次选择。

**Q4：为什么 @Valid 没有效果？**

**参考回答：** 核对校验依赖、注解所在参数和字段、是否通过 MVC 参数解析触发、是否存在嵌套 @Valid 和分组条件。

**Q5：如何排查 Bean 自动装配失败？**

**参考回答：** 查看启动日志的 NoSuchBeanDefinition/冲突信息、条件评估报告、包扫描与 Profile、依赖版本和配置属性，减少靠猜测添加注解。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Spring Framework Reference](https://docs.spring.io/spring-framework/reference/)
- [Spring Boot Reference](https://docs.spring.io/spring-boot/reference/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
