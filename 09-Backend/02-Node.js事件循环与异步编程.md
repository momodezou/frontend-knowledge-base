# Node.js 事件循环与异步编程

> Node.js 能够用较少的 JavaScript 执行线程处理大量 I/O
> 请求，关键在于事件循环和异步
> I/O。理解它，才能解释为什么一个慢操作可能拖慢整个服务。

## 一、为什么需要事件循环？⭐⭐⭐

假设服务器同时收到 100 个请求，每个请求都要查询数据库。如果每次查询都让
JavaScript 线程一直等待，后面的请求就只能排队。

Node.js 通常采用这样的思路：

1.  JavaScript 发起一个 I/O 操作。
2.  把具体 I/O 工作交给操作系统或 Node.js 的底层机制处理。
3.  JavaScript 线程继续处理其他代码。
4.  I/O 完成后，相关回调或 Promise 后续任务在合适时机执行。

通俗理解：餐厅服务员接单后，不会站在厨房门口一直等菜，而是先接待其他客人；菜做好后再把它送到对应桌子。

## 二、Node.js 是单线程吗？⭐⭐⭐

更准确的说法是：**Node.js 的 JavaScript 主执行通常运行在一个主线程上，但
Node.js 整体并不只有一个线程。**

- JavaScript 主线程执行代码。
- libuv 提供事件循环和部分异步 I/O 支持。
- libuv 线程池处理部分文件系统、DNS（如特定解析路径）、加密等任务。
- Worker Threads 可以创建额外的 JavaScript 工作线程。
- 操作系统也会参与网络 I/O 等任务。

因此，“Node.js 是单线程”是便于入门的简化说法，不能据此认为 Node.js
所有工作都只有一个线程。

## 三、事件循环的主要阶段

Node.js 事件循环包含多个阶段，常见阶段如下：

| 阶段              | 通俗理解                                 |
|-------------------|------------------------------------------|
| timers            | 执行到期的 setTimeout / setInterval 回调 |
| pending callbacks | 执行部分延迟到下一轮的 I/O 回调          |
| idle / prepare    | Node.js 内部使用                         |
| poll              | 获取新的 I/O 事件并执行相关回调          |
| check             | 执行 setImmediate 回调                   |
| close callbacks   | 执行部分关闭事件回调                     |

不必死记所有内部细节，但要理解事件循环不是简单的“同步代码 → 所有微任务 →
所有宏任务”无限重复。

## 四、Promise 微任务与 process.nextTick ⭐⭐⭐

Node.js 中常见的异步任务包括：

- Promise 的 then / catch / finally 回调。
- queueMicrotask 创建的微任务。
- process.nextTick 创建的 nextTick 回调。
- setTimeout / setInterval。
- setImmediate。
- I/O 回调。

在常见的 CommonJS 示例中，当前 JavaScript 调用栈结束后，Node.js
会优先处理 nextTick 队列，再处理 Promise 等微任务队列。但 ESM
模块求值上下文、Node.js
版本和具体调度位置会影响观察到的顺序，不能把某一个示例的打印顺序当成所有场景的绝对规则。

``` javascript
console.log("start");

process.nextTick(() => console.log("nextTick"));

Promise.resolve().then(() => console.log("promise"));

setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));

console.log("end");
```

先能确定同步代码先执行。至于 timer 和 immediate
谁先输出，不应在所有运行环境和代码位置下做绝对保证。

## 五、setTimeout 和 setImmediate 的区别

- setTimeout(fn, 0)：表示在指定最小延迟后具备执行资格，不是保证 0
  毫秒后立即执行。
- setImmediate(fn)：安排在事件循环的 check 阶段执行。
- 两者的相对执行顺序可能受到调用位置、I/O 回调和 Node.js 版本影响。

在 I/O 回调内部安排二者时，常见情况下 setImmediate 会先于 setTimeout(0)
执行；但不要脱离上下文背诵一个固定顺序。

## 六、异步编程方式

### 1. 回调函数

``` javascript
import { readFile } from "node:fs";

readFile("./a.txt", "utf8", (error, data) => {
  if (error) {
    console.error(error);
    return;
  }
  console.log(data);
});
```

缺点是多层异步依赖时容易出现回调嵌套，错误处理也容易分散。

### 2. Promise

``` javascript
import { readFile } from "node:fs/promises";

readFile("./a.txt", "utf8")
  .then((data) => console.log(data))
  .catch((error) => console.error(error));
```

Promise 把异步操作的最终结果表示为一个对象，便于链式组织和统一处理错误。

### 3. async / await

``` javascript
async function loadConfig() {
  try {
    const content = await readFile("./config.json", "utf8");
    return JSON.parse(content);
  } catch (error) {
    console.error("读取配置失败", error);
    throw error;
  }
}
```

async / await 是基于 Promise
的语法形式，让异步代码更接近同步代码的阅读方式。

## 七、为什么 CPU 密集型任务会拖慢 Node.js？⭐⭐⭐

例如一个接口需要计算非常大的斐波那契数，如果直接在主线程执行大量循环，JavaScript
主线程就无法及时处理其他请求的回调。

解决思路：

- 优化算法，减少不必要计算。
- 将计算拆分为可让出执行权的小任务（适合的场景）。
- 使用 Worker Threads 执行 CPU 密集型 JavaScript。
- 将重计算交给独立服务或任务系统。

**注意：** Promise 和 async / await 不会自动把 CPU
密集型代码放到其他线程。下面的代码仍然会占用当前线程：

``` javascript
await Promise.resolve();
for (let i = 0; i < 1e9; i++) {
  // 大量同步计算仍会阻塞主线程
}
```

## 八、Worker Threads 适合什么场景？

Worker Threads 可以在独立线程中执行 JavaScript，适合 CPU
密集型任务，例如图片处理、复杂计算、数据压缩等。

它不是每个普通接口都应该使用的工具。对于常规网络请求，Node.js 的异步 I/O
模型通常已经足够。

## 九、常见误区与易错点

1.  Node.js 的 JavaScript 主线程通常是单线程执行，但 Node.js
    进程不等于只有一个线程。
2.  async / await 不会让同步 CPU 计算自动并行。
3.  setTimeout(0) 不等于立即执行。
4.  setTimeout 与 setImmediate 的顺序不能脱离上下文判断。
5.  Promise 回调属于微任务，但 process.nextTick 是 Node.js
    自己的调度队列。
6.  不要在高频请求路径中执行大量同步文件操作或长时间循环。
7.  不要用浏览器事件循环的简单口诀解释 Node.js 的所有调度细节。

## 十、面试重点与自测

- [ ] Node.js 为什么适合处理大量 I/O 请求？
- [ ] Node.js 是单线程吗？libuv 线程池有什么作用？
- [ ] Node.js 事件循环有哪些主要阶段？
- [ ] process.nextTick 和 Promise 微任务有什么区别？
- [ ] setTimeout(0) 和 setImmediate 谁先执行？
- [ ] async / await 是否会创建新线程？
- [ ] 为什么 CPU 密集型任务会阻塞 Node.js？
- [ ] 什么场景适合使用 Worker Threads？

## 十一、参考资料

- [Node.js：The Node.js Event
  Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Node.js：Don’t Block the Event
  Loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)
- [Node.js：Worker Threads](https://nodejs.org/api/worker_threads.html)
- [Node.js：Timers](https://nodejs.org/api/timers.html)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
