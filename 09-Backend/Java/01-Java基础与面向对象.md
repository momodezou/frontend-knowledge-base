# Java 基础与面向对象

> Java 基础决定你能否写出语义明确、行为可预测的业务代码。面试通常从语法入门，追问对象模型、相等性、字符串、泛型及版本特性。

## 一、这是什么？为什么重要？

Java 基础决定你能否写出语义明确、行为可预测的业务代码。面试通常从语法入门，追问对象模型、相等性、字符串、泛型及版本特性。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. 基本类型与引用类型

Java 有 byte、short、int、long、float、double、char、boolean 八种基本类型；引用变量保存对象引用而不是对象内容。方法参数始终按值传递：传基本类型会复制值，传引用类型则复制引用值，因而能修改其指向对象的状态，却不能通过重赋值改变调用者的引用。

### 2. 包装类与自动装箱

Integer 等包装类是对象，可用于泛型与集合；自动装箱把 int 转为 Integer，拆箱反向转换。Integer 对象比较用 equals 比较数值，不应依赖 ==，因为缓存范围、对象身份和 null 拆箱都会造成陷阱。高频计算场景也要考虑装箱开销。

### 3. 封装、继承、多态

封装让状态通过受控方法维护；继承表达 is-a 关系；多态是父类型引用在运行时分派到实际对象的重写方法。优先用接口和组合降低耦合，继承层级太深会使子类依赖基类实现细节。

### 4. 重载、重写与动态绑定

重载发生在同一类型中，方法名相同、参数列表不同，主要由编译期选择；重写要求子类覆盖可重写实例方法，运行时根据对象实际类型分派。static 方法属于隐藏而非重写；private 和 final 方法也不会被正常重写。

### 5. equals、hashCode 与 ==

== 对基本类型比较数值，对引用比较同一对象；equals 可以定义业务相等性。若 a.equals(b) 为 true，两者 hashCode 必须相等，否则在 HashMap/HashSet 中会出现找不到键等问题；反过来哈希相等不代表对象相等。

### 6. String、StringBuilder、StringBuffer

String 不可变，拼接可能产生新对象；StringBuilder 可变且不提供线程安全保证，适合局部构建字符串；StringBuffer 常见操作带同步开销。字符串常量池与 intern 可复用部分字符串对象，但不能凭池化推断所有字符串的 == 结果。

### 7. 接口、抽象类与现代 Java

接口更适合定义能力契约，抽象类适合复用状态与部分实现；Java 17/21/25 等版本带来 record、sealed class、模式匹配、虚拟线程等能力，面试需分清特性进入正式版的版本。record 适合表达不可重新赋值组件的值载体，但其组件引用指向的对象未必深度不可变。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import java.util.*;
record UserId(long value) {}
class Account {
    private long cents;
    Account(long cents) { if (cents < 0) throw new IllegalArgumentException(); this.cents=cents; }
    void deposit(long amount) { if (amount <= 0) throw new IllegalArgumentException(); cents += amount; }
    long balance() { return cents; }
}
class Demo {
    static void replace(Account a) { a.deposit(100); a = new Account(0); }
    public static void main(String[] args) {
        Account a = new Account(100); replace(a);
        System.out.println(a.balance()); // 200：引用变量按值传递
        System.out.println(new UserId(1).equals(new UserId(1))); // true
    }
}
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

业务实体的状态不应靠公开字段随意修改。例如订单状态应通过 `pay()`、`cancel()` 等受控行为变更，并检查是否允许重复支付。对于用户 ID、订单号这样的值对象可考虑 record；集合里的键如果可能改变参与哈希计算的字段，会导致查找异常。

## 七、常见误区与易错点

- `==` 与 equals 不是同义词，尤其要小心包装类、字符串与 null。
- equals 一旦按业务字段重写，必须同步重写 hashCode。
- Java 不存在“引用传递”，传入对象引用仍属于按值传递。
- String 不可变不代表任何与 String 关联的对象都不可变。
- record 不是自动深度不可变，引用成员仍可能变更。
- 除非有明确 is-a 关系，不要为了复用代码滥用继承。

## 八、高频面试问答（含参考答案）

**Q1：Java 是值传递还是引用传递？**

**参考回答：** 始终是值传递。传入对象时复制的是引用本身，方法中可以改变同一个对象状态，但将形参指向新对象不会修改实参变量；可用修改对象与重新赋值两个实验区分。

**Q2：重载与重写如何区分？**

**参考回答：** 重载看参数列表，由编译器依据静态类型和参数匹配选择；重写在继承体系中覆盖实例方法，执行时根据运行对象动态分派。static 方法不能体现相同的实例多态。

**Q3：为什么重写 equals 必须重写 hashCode？**

**参考回答：** 哈希容器先通过 hashCode 缩小查找范围，再用 equals 判断。两个相等对象若哈希不同，可能落入不同桶而查找失败，因此必须维护相等性契约。

**Q4：String 为什么设计为不可变？**

**参考回答：** 利于共享、线程间安全地传递字符串值以及哈希缓存，也让字符串池可行。但对大量循环拼接应优先用 StringBuilder，避免中间对象和不必要开销。

**Q5：接口与抽象类怎么选？**

**参考回答：** 接口主要暴露可替换的能力契约，抽象类便于复用状态和实现；如果只有复用需求且不满足继承关系，通常组合比深继承更灵活。

**Q6：record 是否绝对不可变？**

**参考回答：** record 组件字段不能重新赋值，但内部 List 等对象仍可被修改；需要防止外部篡改时，应做防御性拷贝，例如 List.copyOf。

## 九、动手练习与复习清单

- [ ] 用 IntelliJ IDEA 或 VS Code 创建 Java 21+ 小程序，演示引用值传递。
- [ ] 实现一个 Money 值对象（以分为单位），验证 equals/hashCode 契约。
- [ ] 比较 StringBuilder 与 String 在循环拼接下的行为及性能。

## 十、官方与可靠参考资料

- [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se25/html/index.html)
- [Java SE API](https://docs.oracle.com/en/java/javase/25/docs/api/)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
