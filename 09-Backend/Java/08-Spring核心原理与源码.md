# Spring 核心原理与源码

> Spring 是 Java 企业开发最重要的基础框架。面试重点在于 Bean 从定义到实例化的生命周期、依赖注入、AOP 代理与循环依赖问题，掌握机制比背注解更有价值。

## 一、这是什么？为什么重要？

Spring 是 Java 企业开发最重要的基础框架。面试重点在于 Bean 从定义到实例化的生命周期、依赖注入、AOP 代理与循环依赖问题，掌握机制比背注解更有价值。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. IoC 与 DI

IoC 是把对象创建和依赖管理的控制权交给容器；DI 是容器把所需对象注入目标对象的实现方式。构造器注入利于不可变依赖与单元测试，字段注入简洁但隐藏依赖，不适合所有设计。

### 2. BeanDefinition 与容器刷新

BeanDefinition 描述类型、作用域、构造参数与生命周期等；ApplicationContext 启动时扫描/注册定义，完成 BeanFactoryPostProcessor 等处理，再按需实例化单例 Bean。理解容器刷新过程有助于定位配置顺序问题。

### 3. Bean 生命周期

通常经历实例化、属性填充、Aware 回调、BeanPostProcessor 前置、初始化回调、后置处理、可供使用和销毁阶段。AOP 代理常在后置处理器参与创建，注入对象可能是代理而非原始实例。

### 4. Bean 作用域

singleton 是每个容器中共享实例，prototype 每次按需获取新实例；request/session 等依赖 Web 上下文。单例不意味着线程安全，若 Bean 保存可变请求状态则容易发生并发污染。

### 5. AOP 与动态代理

AOP 将日志、事务、鉴权等横切关注点从业务代码分离。Spring 常用 JDK 动态代理（接口）或基于子类的代理，代理只能拦截通过代理入口发生的方法调用；自调用绕过代理是事务失效典型原因。

### 6. 循环依赖问题

A→B→A 构成循环依赖；部分单例 setter/字段注入场景可能通过提前暴露引用缓解，但构造器互相依赖通常无法正常解决，AOP 代理及框架版本会使情形更复杂。最好调整设计消除循环依赖，而不是依赖容器特性。

### 7. BeanFactoryPostProcessor 与 BeanPostProcessor

前者通常在 Bean 实例化前修改 BeanDefinition 或容器配置，后者围绕具体 Bean 初始化进行处理，可创建代理、注入能力等。面试要区分“修改定义”和“处理实例”。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import org.springframework.stereotype.*;
import org.springframework.context.annotation.*;
@Service
class PriceService { long cents(int qty, long unit) { return qty * unit; } }
@Service
class OrderService {
    private final PriceService prices;
    OrderService(PriceService prices) { this.prices = prices; }
    long quote(int qty) { return prices.cents(qty, 100); }
}
@Configuration
@ComponentScan(basePackageClasses = OrderService.class)
class AppConfig {}
// 容器按构造器依赖创建 PriceService，再装配 OrderService。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

订单服务中不要把用户名、当前订单等请求级状态保存进 singleton 字段。检查事务不生效时，先确认方法是否经 Spring 代理入口调用、目标是否被容器管理、异常是否触发回滚，而不是直接把传播行为改成 REQUIRES_NEW。

## 七、常见误区与易错点

- `@Component` 不保证任何类都被扫描；要看包扫描范围与条件配置。
- 默认 singleton Bean 不是线程安全的代名词。
- AOP 主要基于代理方式实现，this 自调用可能绕过代理。
- 构造器循环依赖不要靠“三级缓存”强行解决。
- JDK 代理、类代理与 final 方法支持存在边界。
- Spring 是对象管理框架，不会自动替你完成领域建模。

## 八、高频面试问答（含参考答案）

**Q1：IoC 和 DI 是什么关系？**

**参考回答：** IoC 是控制反转的设计原则，DI 是其常见实现：对象声明依赖，容器决定如何创建、管理与注入依赖。

**Q2：Bean 的生命周期怎么讲？**

**参考回答：** 先由定义确定创建方式，实例化与装配属性后经过 Aware、BeanPostProcessor、初始化回调，再对外提供 Bean；容器关闭时执行适用的销毁回调。代理可能改变外部获得的对象。

**Q3：Spring AOP 为什么会出现自调用失效？**

**参考回答：** 代理只拦截经代理对象进入的方法调用，this.someMethod() 在目标对象内部执行通常绕开代理。可以重构服务边界，或通过明确的代理调用机制处理，不应随意滥用。

**Q4：BeanFactoryPostProcessor 与 BeanPostProcessor 的区别？**

**参考回答：** 一个作用于 Bean 定义/工厂配置阶段，另一个处理具体实例初始化前后；后者常用于 AOP 自动代理等。

**Q5：什么是循环依赖？如何修复？**

**参考回答：** Bean A 依赖 B、B 又依赖 A；最稳妥办法是拆分共同职责、引入事件/接口或调整模块边界，而不是依赖容器提前暴露引用。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Spring Framework Reference](https://docs.spring.io/spring-framework/reference/)
- [Spring Boot Reference](https://docs.spring.io/spring-boot/reference/)
- [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se25/html/index.html)
- [Java SE API](https://docs.oracle.com/en/java/javase/25/docs/api/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
