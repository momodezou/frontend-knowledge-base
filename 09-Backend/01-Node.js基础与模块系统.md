# Node.js 基础与模块系统

> Node.js 让 JavaScript
> 不只运行在浏览器里，也可以运行在服务器上，处理请求、读写文件、访问数据库和执行后台任务。

## 一、Node.js 是什么？⭐⭐⭐

Node.js 是一个基于 V8 JavaScript 引擎的 JavaScript 运行时环境。它让
JavaScript 可以脱离浏览器运行，并提供文件系统、网络、进程等服务端能力。

通俗理解：

- JavaScript 是一门编程语言。
- V8 负责执行 JavaScript 代码。
- Node.js 在 V8 之外提供操作系统、文件、网络等能力。
- 服务器程序可以用 Node.js 接收请求、处理业务并返回结果。

Node.js 不是一门新语言，也不等于 Express、Koa 这样的 Web 框架。

## 二、Node.js 与浏览器有什么区别？⭐⭐⭐

两者都可以执行 JavaScript，但运行环境提供的 API 不同。

| 对比            | 浏览器                      | Node.js                        |
|-----------------|-----------------------------|--------------------------------|
| JavaScript 引擎 | 通常使用 V8 等引擎          | 默认使用 V8                    |
| DOM / BOM       | 有浏览器页面环境时可用      | 没有浏览器 DOM                 |
| 文件系统        | 受浏览器安全限制            | 可通过 fs 等 API 访问          |
| 网络能力        | fetch、WebSocket 等 Web API | http、net、fetch 等 Node API   |
| 全局对象        | window（传统浏览器页面）    | globalThis                     |
| 常见用途        | 页面交互和 UI               | API 服务、脚本、工具、任务处理 |

**易错点：** Node.js 中没有 window 和 document。如果后端代码直接使用 DOM
API，通常会报错。

## 三、Node.js 的主要组成

可以先从三个部分理解：

1.  **V8：** 执行 JavaScript 代码，负责编译和运行。
2.  **Node.js 核心 API：** 提供 fs、http、path、crypto、process 等能力。
3.  **libuv：** 提供事件循环和异步 I/O 支持，并通过线程池处理部分任务。

不要把 libuv 理解成“所有异步任务都在线程池里执行”。网络 I/O、文件
I/O、定时器和线程池任务的实现方式并不完全相同。

## 四、模块系统：CommonJS 与 ES Modules ⭐⭐⭐

模块化是把代码拆分成多个文件，每个文件负责相对独立的功能。

### 1. CommonJS（CJS）

Node.js 传统模块系统，使用 require 导入，使用 module.exports 或 exports
导出。

``` javascript
// math.cjs
function add(a, b) {
  return a + b;
}

module.exports = { add };

// app.cjs
const { add } = require("./math.cjs");
console.log(add(1, 2));
```

### 2. ES Modules（ESM）

JavaScript 标准模块系统，使用 import 和 export。

``` javascript
// math.js
export function add(a, b) {
  return a + b;
}

// app.js
import { add } from "./math.js";
console.log(add(1, 2));
```

Node.js 如何识别模块格式，取决于文件扩展名、package.json 中的 type
字段及相关配置。

``` json
{
  "type": "module"
}
```

设置 type: module 后，该 package 范围内的普通 .js 文件按 ESM 解释；使用
.cjs 可以明确表示 CommonJS，.mjs 可以明确表示 ESM。

### 3. CJS 与 ESM 的主要区别

| 对比       | CommonJS       | ES Modules                  |
|------------|----------------|-----------------------------|
| 导入       | require        | import                      |
| 导出       | module.exports | export                      |
| 加载特点   | 传统上同步加载 | 静态结构，支持异步加载      |
| 导入分析   | 运行时调用     | 可静态分析                  |
| 顶层 await | 不支持         | 支持（在适用的 ESM 环境中） |

**易错点：** exports = {} 不等于 module.exports =
{}。前者只是改变局部变量指向，不会替换真正导出的对象。

## 五、package.json 有什么作用？

package.json 是项目的说明和配置文件，常见字段：

``` json
{
  "name": "demo-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js"
  },
  "dependencies": {},
  "devDependencies": {}
}
```

- scripts：项目命令。
- dependencies：运行项目需要的依赖。
- devDependencies：主要用于开发、测试和构建的依赖。
- type：影响 Node.js 对 .js 文件模块格式的解释。
- engines：可以声明建议使用的 Node.js 等运行时版本。

npm、pnpm、yarn 都是包管理工具，负责安装、更新和管理项目依赖。

## 六、常用 Node.js 内置模块

### 1. process

获取当前 Node.js 进程信息，例如环境变量、命令行参数和退出状态。

``` javascript
const port = process.env.PORT || 3000;
console.log("当前进程 ID：", process.pid);
console.log("服务端口：", port);
```

### 2. path

处理文件路径，避免手动拼接不同操作系统的路径分隔符。

``` javascript
import path from "node:path";

const filePath = path.join(process.cwd(), "uploads", "avatar.png");
console.log(filePath);
```

### 3. fs

读写文件和目录。

``` javascript
import { readFile } from "node:fs/promises";

const content = await readFile("./config.json", "utf8");
console.log(content);
```

### 4. http

创建基础 HTTP 服务。真实项目通常使用 Express、Koa 或 MidwayJS
等框架封装路由和中间件。

``` javascript
import { createServer } from "node:http";

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Hello Node.js");
});

server.listen(3000);
```

## 七、Buffer 与 Stream 是什么？

### Buffer：处理二进制数据

JavaScript
字符串适合表示文本，而文件、图片、音频和网络数据通常是二进制内容。Buffer
是 Node.js 中处理二进制数据的重要对象。

``` javascript
const buffer = Buffer.from("Hello", "utf8");
console.log(buffer);
console.log(buffer.toString("utf8"));
```

### Stream：分段处理数据

如果一个文件有几个 GB，一次性读取到内存可能造成内存压力。Stream
可以像水管一样分段读取和处理数据。

``` javascript
import { createReadStream, createWriteStream } from "node:fs";

const readStream = createReadStream("./large.log");
const writeStream = createWriteStream("./copy.log");

readStream.pipe(writeStream);
```

常见类型包括 Readable、Writable、Duplex 和 Transform。

## 八、同步 API 与异步 API

``` javascript
import fs from "node:fs";
import { readFile } from "node:fs/promises";

// 同步读取：执行期间会阻塞当前 JavaScript 执行线程
const text1 = fs.readFileSync("./a.txt", "utf8");

// 异步读取：通过 Promise 等待结果，不需要同步阻塞当前执行流程
const text2 = await readFile("./a.txt", "utf8");
```

服务端处理请求时，通常优先使用异步
API，避免一个慢操作长时间阻塞事件循环。

## 九、常见误区与易错点

1.  Node.js 不是 JavaScript 语言，而是运行时环境。
2.  Node.js 没有浏览器 DOM，不能直接操作页面元素。
3.  CommonJS 和 ESM 的导入导出语法不能不加区分地混用。
4.  exports 最初是 module.exports 的引用，重新给 exports 赋值不会替换
    module.exports。
5.  同步文件操作可能阻塞服务端请求处理。
6.  大文件处理应考虑 Stream，避免一次性读入内存。
7.  环境变量属于运行配置，不要把数据库密码、密钥直接写进代码并提交到仓库。

## 十、面试重点与自测

- [ ] Node.js 是什么？它与 JavaScript、V8 有什么关系？
- [ ] Node.js 和浏览器运行环境有什么区别？
- [ ] V8、Node.js 核心 API 和 libuv 分别负责什么？
- [ ] CommonJS 和 ES Modules 有什么区别？
- [ ] module.exports 和 exports 有什么区别？
- [ ] package.json 中 dependencies 和 devDependencies 有什么区别？
- [ ] Buffer 和 Stream 分别解决什么问题？
- [ ] 为什么服务端通常应该避免同步 I/O？

## 十一、参考资料

- [Node.js 官方文档](https://nodejs.org/docs/latest/api/)
- [Node.js：Modules](https://nodejs.org/api/modules.html)
- [Node.js：ECMAScript Modules](https://nodejs.org/api/esm.html)
- [Node.js：Buffer](https://nodejs.org/api/buffer.html)
- [Node.js：Streams](https://nodejs.org/api/stream.html)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
