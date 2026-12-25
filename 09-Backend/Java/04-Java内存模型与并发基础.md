# Java 内存模型与并发基础

> 并发面试考察可见性、原子性、有序性及锁的实现，而不只是会写 synchronized。要用线程交错执行的具体例子解释竞态。

## 一、这是什么？为什么重要？

并发面试考察可见性、原子性、有序性及锁的实现，而不只是会写 synchronized。要用线程交错执行的具体例子解释竞态。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. 线程安全的三要素

可见性指一个线程修改后其他线程何时可见；原子性指操作不可被中途切分观察；有序性指操作之间受哪些重排序约束。`count++` 是读、加、写三个步骤，不是原子操作。

### 2. JMM 与 happens-before

Java 内存模型定义线程之间的内存可见性与合法重排序。happens-before 是推断可见性与顺序的规则，例如监视器解锁先于后续对同一监视器加锁、volatile 写先于后续对应读、Thread.start/join 建立关系。

### 3. volatile

对变量的 volatile 写与读建立特定可见性与顺序保证，适合状态标志和满足条件的单写多读场景；不为 `x++` 这种读改写提供原子性，也不能修复多个字段之间的不变式。

### 4. synchronized 与监视器锁

进入 synchronized 代码块需要获得对象监视器，离开时释放；互斥保护临界区，并建立相应可见性关系。实例方法锁 this，静态同步方法锁 Class 对象；锁范围越大，争用可能越强。

### 5. ReentrantLock 与 Condition

显式锁支持可中断获取、尝试获取、可选公平策略及多个 Condition。必须在 finally 解锁；条件等待要放在 while 循环检查条件，不可假设唤醒后条件始终成立。

### 6. CAS 与 ABA

Compare-And-Set 依据期望值与当前值是否相同决定是否更新，常用来构建无锁或低锁开销算法。ABA 指数值从 A 变 B 又回 A，普通比较可能无法发现中间变化；版本戳或原子引用等方案可缓解。

### 7. AQS、死锁与并发容器

AQS 是 ReentrantLock、Semaphore 等同步器的重要基础，依靠状态与队列协调等待线程。死锁需具备互斥、请求保持、不可剥夺、循环等待等条件；设计固定锁顺序和超时获取可降低风险。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import java.util.concurrent.atomic.AtomicInteger;
class Counter {
    private final AtomicInteger value = new AtomicInteger();
    void increment() { value.incrementAndGet(); }
    int get() { return value.get(); }
}
class Flags {
    private volatile boolean stopped;
    void stop() { stopped = true; }
    void work() { while (!stopped) { Thread.onSpinWait(); } }
}
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

订单库存扣减不能仅靠把某个库存字段标成 volatile。高并发下既要原子检查“余额或库存足够”，又要进行状态更新；单 JVM 可使用锁或 CAS，跨实例则优先依赖数据库条件更新、唯一约束、事务和幂等机制。

## 七、常见误区与易错点

- volatile 只解决特定的可见性和有序性问题，不保证复合读改写的原子性。
- synchronized 锁的是对象监视器，不是 Java 源码文件。
- AQS 不是所有锁的唯一实现，且不是“自旋等于永不阻塞”。
- 原子变量只能保障其支持的单变量操作，不是跨表事务。
- Condition.await 必须在持有锁时调用且等待条件用 while 重检。
- 不要把死锁与线程饥饿、活锁混为一谈。

## 八、高频面试问答（含参考答案）

**Q1：volatile 能让 count++ 线程安全吗？**

**参考回答：** 不能。volatile 只保证对该变量读写的可见性和必要排序，count++ 包含多个操作；用 AtomicInteger.incrementAndGet 或锁保护。

**Q2：happens-before 是什么？**

**参考回答：** 它是 JMM 定义的偏序关系，若 A happens-before B，A 的结果对 B 的相关读取可见且有顺序约束；不是简单的实际时间先后。

**Q3：synchronized 与 ReentrantLock 的区别？**

**参考回答：** 都能互斥与建立可见性；ReentrantLock 提供 tryLock、lockInterruptibly、Condition 等显式控制，需要 finally 解锁；synchronized 自动释放监视器锁。

**Q4：CAS 是什么，为什么可能有 ABA？**

**参考回答：** CAS 比较期望值与当前值后更新，避免部分互斥开销。若值 A→B→A，比较仍成立却忽略发生过的变化；可用带版本号的引用与业务幂等设计。

**Q5：如何定位死锁？**

**参考回答：** 观察线程 dump 或 JFR，寻找线程持锁与等待关系及锁环；修复可统一锁顺序、缩小临界区、使用 tryLock 超时并避免持锁访问不可靠外部服务。

**Q6：为什么多线程访问 HashMap 有风险？**

**参考回答：** 非线程安全容器缺少并发读写协调，可能造成数据竞争或结构不一致；选 ConcurrentHashMap 并正确使用原子复合操作。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Java Concurrency API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html)
- [Java Virtual Threads](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)
- [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se25/html/index.html)
- [Java SE API](https://docs.oracle.com/en/java/javase/25/docs/api/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
