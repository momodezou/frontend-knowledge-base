# Java 集合框架与泛型

> 集合是业务数据处理最常用的容器。面试重点是不同容器的数据结构、时间复杂度、相等性规则、扩容和线程安全边界。

## 一、这是什么？为什么重要？

集合是业务数据处理最常用的容器。面试重点是不同容器的数据结构、时间复杂度、相等性规则、扩容和线程安全边界。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. List、Set、Map 的语义

List 保持元素序列且允许重复；Set 强调元素唯一；Map 按键映射值，键的唯一性依赖具体实现的相等规则。选择容器先看业务语义，再考虑查找与修改成本，不是所有情况都用 HashMap。

### 2. ArrayList 与 LinkedList

ArrayList 基于动态数组，随机访问 O(1)，末尾追加摊销 O(1)，中间插入删除通常需要移动元素；LinkedList 基于双向链表，定位元素通常 O(n)，定位节点后增删便宜，但对象和指针开销较大。实践中普通业务列表常优先 ArrayList。

### 3. HashMap 原理

HashMap 根据键的 hash 计算桶位置，碰撞时使用链表与满足条件时的树结构；容量、负载因子和扩容影响性能。Java 8+ 的常见实现使用数组+链表+红黑树，但树化还与桶数量等条件有关；不应硬背某一实现细节为所有 JDK 的规范。

### 4. HashSet 与 TreeMap

HashSet 底层通常利用 HashMap 存储键，因此元素唯一性取决于 hashCode/equals。TreeMap 通常基于平衡搜索树，按自然顺序或 Comparator 排序，常见查询是 O(log n)；排序比较器必须与业务等价性要求一致。

### 5. ConcurrentHashMap

用于并发键值访问，支持多个线程并发操作；其实现并不等于给整个 Map 加一把大锁。`compute` 等原子方法可以避免读取后修改的竞态，但复合跨键业务事务仍需要外部协调。

### 6. Iterator 与 fail-fast

常见集合迭代器使用修改计数尽早发现并发结构修改，抛 ConcurrentModificationException 是问题检测机制而非可靠同步机制。迭代期间删除要使用 iterator.remove 或安全的并发集合操作，而非直接修改原集合。

### 7. 泛型与类型擦除

Java 泛型主要在编译期检查类型，运行时泛型类型实参通常被擦除，所以不能 `new T()` 或直接 `instanceof List<String>`。通配符遵循 PECS：生产者 extends，消费者 super；泛型数组创建受到类型安全限制。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
class CollectionExample {
    static void demo() {
        Map<String, Integer> counts = new ConcurrentHashMap<>();
        counts.merge("java", 1, Integer::sum); // 原子更新一个 key
        List<String> names = new ArrayList<>(List.of("A", "B", "C"));
        Iterator<String> it = names.iterator();
        while (it.hasNext()) if (it.next().equals("B")) it.remove();
        System.out.println(names); // [A, C]
    }
    static double total(List<? extends Number> values) {
        return values.stream().mapToDouble(Number::doubleValue).sum();
    }
}
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

构建热点商品计数时，多个请求同时 `get(key)+put(key,n+1)` 会丢失更新，应使用 ConcurrentHashMap 的 `merge` 或 Redis 原子计数。维护分页列表要考虑 ArrayList 的顺序和高频随机访问，去重时再用 Set。

## 七、常见误区与易错点

- HashMap 非线程安全，不能在并发写入场景下直接代替 ConcurrentHashMap。
- HashMap 键应保持与 equals/hashCode 相关的字段稳定。
- LinkedList 并非所有插入都 O(1)，先定位节点通常要 O(n)。
- ConcurrentModificationException 不等于线程安全保证。
- `List<? extends Number>` 通常不能直接 add 新 Number，除 null 外受限制。
- TreeMap 使用比较器判断键等价，比较器不一致可能覆盖看似不同的键。

## 八、高频面试问答（含参考答案）

**Q1：ArrayList 与 LinkedList 怎么选？**

**参考回答：** 随机访问和普通业务列表优先 ArrayList；链表仅在已持有节点并频繁局部增删等场景可能占优，还要衡量内存、CPU 缓存和遍历代价。

**Q2：HashMap put 的整体流程？**

**参考回答：** 先计算键 hash 与桶索引；若为空直接放入，否则处理相同键覆盖或碰撞结构插入；达到阈值可能扩容。面试要说明 equals/hashCode 和负载因子，而非只背 O(1)。

**Q3：HashMap 什么时候树化？**

**参考回答：** Java 8 典型实现在桶链较长且表容量足够时树化，否则优先扩容；具体阈值是实现细节，面试应先说树化为降低极端碰撞下的查找退化。

**Q4：ConcurrentHashMap 能保证复合操作原子吗？**

**参考回答：** 单个 `putIfAbsent`、`compute`、`merge` 等提供对应的原子操作语义，但 `get` 后独立 `put` 无法整体保证原子，也不保证跨多个键的业务事务。

**Q5：什么是泛型擦除？**

**参考回答：** Java 编译器按边界替换泛型类型参数并插入必要的转换，因此运行时通常看不到 `List<String>` 的类型实参。类型安全主要在编译阶段保证。

**Q6：HashSet 为什么能去重？**

**参考回答：** 元素作为底层 Map 的键，先按哈希定位再按 equals 判断逻辑相等；若不正确实现 equals/hashCode，会出现逻辑上相同对象无法去重的问题。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se25/html/index.html)
- [Java SE API](https://docs.oracle.com/en/java/javase/25/docs/api/)
- [Java Concurrency API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html)
- [Java Virtual Threads](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
