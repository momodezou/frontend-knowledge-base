# Spring 事务管理

> Spring 事务是面试高频难点：重点不仅是 @Transactional 能回滚，还要理解代理、传播、隔离、提交、失效场景及跨服务一致性。

## 一、这是什么？为什么重要？

Spring 事务是面试高频难点：重点不仅是 @Transactional 能回滚，还要理解代理、传播、隔离、提交、失效场景及跨服务一致性。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. 本地事务与 ACID

一个数据库事务将多条 SQL 作为原子操作提交或回滚，ACID 涉及原子性、一致性、隔离性、持久性。事务保障的范围是同一个事务资源，不会自动包括 Redis、消息队列和第三方支付 API。

### 2. 声明式事务的机制

Spring `@Transactional` 通常由 AOP 拦截，通过事务管理器获取连接、绑定线程上下文、设置自动提交、提交或回滚。事务实际生效还依赖正确的 DataSource、代理入口与连接使用方式。

### 3. 传播行为

REQUIRED 加入已有事务或创建新事务；REQUIRES_NEW 暂停外层事务并开启独立事务；NESTED 在适用资源管理器下使用保存点语义。不同传播行为可能影响连接占用和异常范围。

### 4. 隔离级别与数据库特性

READ_COMMITTED、REPEATABLE_READ、SERIALIZABLE 等控制并发可见性，不能仅靠提高隔离级别解决所有业务竞争。Spring 设置的隔离级别是否生效依赖事务管理器和数据库实现。

### 5. 回滚规则

默认情况下运行时异常与 Error 常触发回滚；checked 异常默认不一定回滚，可用 rollbackFor 指定。捕获异常后不继续抛出，事务拦截器可能认为业务正常完成；try/catch 要结合标记 rollbackOnly 等机制设计。

### 6. 常见事务失效

this 自调用绕开代理、非受控对象、方法可代理性、错误的事务管理器、异常被吞掉、异步线程切换都可能使预期事务无效。特别注意线程绑定事务上下文不会自动跨 @Async 传播。

### 7. 长事务与锁竞争

事务中调用外部接口、等待用户或执行长时间计算会增加锁持有时间和连接占用。应缩短事务，仅包含一致性必要的数据库操作，支付等流程采用状态机和补偿。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
class TransferService {
    private final AccountRepository repo;
    TransferService(AccountRepository repo) { this.repo = repo; }
    @Transactional(rollbackFor = Exception.class)
    public void transfer(long from, long to, long amount) throws Exception {
        if (amount <= 0) throw new IllegalArgumentException();
        int affected = repo.decreaseIfEnough(from, amount);
        if (affected != 1) throw new IllegalStateException("余额不足");
        repo.increase(to, amount);
    }
}
interface AccountRepository {
    int decreaseIfEnough(long id,long amount);
    void increase(long id,long amount);
}
// decreaseIfEnough 应使用带余额条件的原子 UPDATE，避免并发超扣。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

订单创建后要发 MQ 消息：数据库提交成功却消息发送失败会造成不一致。可用事务 Outbox：订单和待发送事件同事务写入，再由可靠发布器重试投递；消费侧继续做幂等。单靠 @Transactional 无法跨数据库与 MQ 自动回滚。

## 七、常见误区与易错点

- 同类方法自调用常绕过 Spring AOP 事务代理。
- checked 异常默认回滚语义与运行时异常不同，应显式设计。
- REQUIRES_NEW 可能同时占用更多连接，连接池不足会引起死锁或排队。
- 不要在数据库事务中长时间等待外部 HTTP 接口。
- @Async 线程不自动共享调用线程的事务。
- 事务不是分布式全局锁，跨服务要考虑补偿和最终一致性。

## 八、高频面试问答（含参考答案）

**Q1：@Transactional 为什么会失效？**

**参考回答：** 先检查对象是否由 Spring 管理、是否走代理调用、目标方法是否可拦截、事务管理器是否对应正确资源，以及异常是否被吞掉。

**Q2：REQUIRED 和 REQUIRES_NEW 的区别？**

**参考回答：** REQUIRED 默认加入外层事务；REQUIRES_NEW 建独立事务并暂停外层，一个提交不由另一个回滚。需警惕连接资源和业务一致性。

**Q3：捕获异常后为什么没有回滚？**

**参考回答：** 如果异常在事务方法内部被完全处理，拦截器只看到正常返回，通常会提交；应决定重抛业务异常、显式标记回滚或以结果与状态机调整设计。

**Q4：Spring 事务能管理 Redis + MySQL + MQ 吗？**

**参考回答：** 普通数据库事务不能自动原子提交这些独立系统。采用本地事务加 Outbox、补偿、幂等、最终一致性或特定分布式事务方案。

**Q5：为什么事务要尽量短？**

**参考回答：** 长事务占用连接和锁，加剧等待、死锁与版本保留成本。将网络请求和复杂计算移出核心事务，并用状态变更保证正确性。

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
