# Java 异常、反射、注解与 IO

> 异常处理保证失败可控，反射与注解支撑框架扩展，IO/NIO 决定文件与网络数据如何高效传递；这些内容经常通过 Spring 原理或实际排障被追问。

## 一、这是什么？为什么重要？

异常处理保证失败可控，反射与注解支撑框架扩展，IO/NIO 决定文件与网络数据如何高效传递；这些内容经常通过 Spring 原理或实际排障被追问。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. 异常体系

Throwable 下包括 Error 与 Exception；Exception 中又有 checked 与 RuntimeException 等。受检异常要捕获或声明，运行时异常不强制声明；Error 常表示 JVM 等严重环境问题，不应作为普通业务异常使用。

### 2. try-with-resources

实现 AutoCloseable 的资源应尽可能使用 try-with-resources 自动释放，包括文件流、数据库连接等。异常处理要区分可恢复错误和不可恢复错误，不要无条件捕获 Exception 后返回成功。

### 3. 反射机制

反射允许在运行时查看类、字段、方法、构造器并进行动态调用，是 Spring IoC、ORM、序列化等技术的重要基础。反射能破坏封装，模块访问限制和性能开销应考虑；框架可能使用缓存或 MethodHandle 等优化。

### 4. 注解与元注解

`@Target`、`@Retention`、`@Inherited` 等描述注解的应用位置、保留周期和继承规则。注解本身只是元数据，真正功能取决于编译器、框架或运行时扫描处理逻辑。

### 5. SPI 与 ServiceLoader

Java SPI 是服务提供者发现机制：接口由框架定义，实现由第三方以约定方式注册，ServiceLoader 在运行时加载。适合 JDBC 驱动、日志或插件扩展，但需要理解类加载器和模块化配置。

### 6. 字节流与字符流

InputStream/OutputStream 面向字节，适合图片、压缩包和网络数据；Reader/Writer 面向字符，要指定字符集。把二进制当字符处理可能破坏数据；读文本时应明确 UTF-8 等编码。

### 7. BIO、NIO 与零拷贝

传统阻塞 IO 调用常等待数据就绪；NIO 通过 Channel、Buffer、Selector 支持多连接复用。`transferTo` 等路径在合适环境可减少用户态数据复制，但零拷贝的实际效果取决于操作系统和文件类型。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```java
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.lang.annotation.*;
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Audited {}
class IoDemo {
    @Audited public void save() {}
    static String read(Path p) throws java.io.IOException {
        try (var reader = Files.newBufferedReader(p, StandardCharsets.UTF_8)) {
            return reader.readLine();
        }
    }
    static boolean annotated() throws Exception {
        return IoDemo.class.getDeclaredMethod("save").isAnnotationPresent(Audited.class);
    }
}
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

导入大文件时，不能简单 `readAllBytes` 后把全部内容放入内存；可以用 BufferedReader 或 NIO 分块处理、限制文件大小并关闭资源。实现通用审计注解时，除了标记注解还需拦截器或 AOP 读取注解并执行记录逻辑。

## 七、常见误区与易错点

- 注解写在方法上并不会自行执行逻辑，必须有处理器。
- `finally` 中强行 return 可能掩盖原始异常，应避免。
- 捕获异常后只打印栈而不传播或返回失败，容易造成业务假成功。
- 不要用默认字符集解析跨平台文件。
- try-with-resources 会自动关闭资源，但要理解关闭失败可能成为 suppressed exception。
- NIO 并非任何场景都一定比 BIO 快，性能取决于连接模式和实现。

## 八、高频面试问答（含参考答案）

**Q1：checked 和 unchecked 异常如何区分？**

**参考回答：** checked 异常编译器要求捕获或声明，适合显式要求调用方处理的失败；RuntimeException 由框架和业务灵活传播，重点是统一异常边界，不能只靠类型决定业务语义。

**Q2：反射为什么能帮助 Spring 创建 Bean？**

**参考回答：** 框架获取类元数据、构造器或字段，再结合依赖定义实例化和装配对象；具体框架会结合缓存、代理和 BeanPostProcessor，而不只是简单调用 newInstance。

**Q3：注解 `@Retention(RUNTIME)` 的含义？**

**参考回答：** 注解保留到运行时，可通过反射读取；SOURCE 编译后丢弃，CLASS 保留到字节码但不保证运行时可见。

**Q4：BIO 和 NIO 的核心差别？**

**参考回答：** BIO 常按连接/操作阻塞等待，NIO 使用缓冲区、通道和可选多路复用，一个线程可以关注多个通道的就绪事件；NIO 也可能以阻塞模式运行。

**Q5：文件上传为什么应采用流式处理？**

**参考回答：** 大文件一次性加载会造成堆内存和 GC 压力，流式读写可限制内存占用，并可结合速率限制、文件签名校验和临时文件清理。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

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
