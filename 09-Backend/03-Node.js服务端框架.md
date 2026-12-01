# Node.js 服务端框架：Express、Koa 与 MidwayJS

> Node.js 提供创建 HTTP 服务的底层能力，而 Express、Koa、MidwayJS
> 等框架帮我们组织路由、中间件、参数处理和业务代码。

## 一、为什么需要 Web 框架？⭐⭐⭐

直接使用 Node.js 的 http
模块也能创建服务器，但当接口变多后，就需要自己处理 URL 和 HTTP
方法匹配、请求参数解析、身份认证、权限校验、异常捕获、日志记录、响应格式和业务代码组织。

Web 框架把这些常见工作封装起来，让开发者把精力放在业务逻辑上。

## 二、Express：轻量、直接的 Web 框架

[Express 官方文档](https://expressjs.com/)

Express 的核心概念是路由和中间件，整体设计比较轻量。

``` javascript
import express from "express";

const app = express();

app.use(express.json());

app.get("/api/users", (req, res) => {
  res.json({ data: [{ id: 1, name: "小明" }] });
});

app.post("/api/users", (req, res) => {
  const user = req.body;
  res.status(201).json({ data: user });
});

app.listen(3000);
```

### Express 中间件

中间件是一个可以访问请求、响应和后续处理流程的函数。常用于日志、鉴权、参数解析和错误处理。

``` javascript
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});
```

如果中间件不调用 next()，也不结束响应，请求流程可能一直停在那里。

Express 的错误处理中间件通常使用四个参数：

``` javascript
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "服务器内部错误" });
});
```

## 三、Koa：以 async / await 和洋葱模型为特点

[Koa 官方文档](https://koajs.com/)

Koa 由 Express 团队成员创建，核心非常轻量，强调异步中间件和 Context。

### 1. Context（ctx）

Koa 把 request 和 response 相关能力封装到 ctx 中，开发时可以通过 ctx
读取请求、设置响应。

``` javascript
import Koa from "koa";

const app = new Koa();

app.use(async (ctx) => {
  ctx.body = { message: "Hello Koa" };
});

app.listen(3000);
```

### 2. 洋葱模型 ⭐⭐⭐

Koa 中间件通常按照“先进入、再回退”的方式执行：

``` javascript
app.use(async (ctx, next) => {
  console.log("中间件 A：进入");
  await next();
  console.log("中间件 A：结束");
});

app.use(async (ctx, next) => {
  console.log("中间件 B：进入");
  await next();
  console.log("中间件 B：结束");
});

app.use(async (ctx) => {
  console.log("业务处理");
  ctx.body = "OK";
});
```

执行顺序：

``` text
A 进入
  B 进入
    业务处理
  B 结束
A 结束
```

通俗理解：像洋葱一样一层层进入核心，再从核心一层层返回。日志计时、异常处理和响应后处理都可以利用这种结构。

**易错点：** Koa 中间件需要正确 await
next()，否则后续中间件的异步逻辑可能无法按预期完成。

## 四、MidwayJS：更强调工程组织的 Node.js 框架

[MidwayJS 官方文档](https://midwayjs.org/)

MidwayJS 是面向 Node.js
的应用框架，提供依赖注入、装饰器、组件化和多种运行形态的集成能力，适合需要统一规范和模块组织的项目。

常见概念：

- Controller：接收请求，定义路由入口。
- Service：封装业务逻辑。
- Middleware：处理请求前后的通用逻辑。
- Configuration：管理应用配置和启动过程。
- Dependency Injection（依赖注入）：由框架创建和管理对象依赖。

示意代码（具体装饰器和配置以项目使用的 Midway 版本为准）：

``` typescript
import { Controller, Get, Inject } from "@midwayjs/core";
import { UserService } from "../service/user.service";

@Controller("/users")
export class UserController {
  @Inject()
  userService: UserService;

  @Get("/")
  async list() {
    return this.userService.findAll();
  }
}
```

Service：

``` typescript
import { Provide } from "@midwayjs/core";

@Provide()
export class UserService {
  async findAll() {
    return [{ id: 1, name: "小明" }];
  }
}
```

Controller 不应该堆积大量数据库查询和复杂业务判断；通常把业务逻辑交给
Service，方便复用和测试。

## 五、依赖注入（DI）是什么？

假设 UserController 需要 UserService。

不使用依赖注入时，Controller 可能自己创建 Service：

``` typescript
const userService = new UserService();
```

这样 Controller 和具体实现绑定得比较紧。

使用依赖注入时，由框架创建对象并把需要的 Service 提供给
Controller。这样更方便替换实现、管理生命周期和编写测试。

通俗理解：你只需要告诉框架“我需要一个
UserService”，框架负责把它准备好并交给你。

## 六、三种框架如何选择？

| 对比       | Express            | Koa                | MidwayJS            |
|------------|--------------------|--------------------|---------------------|
| 核心风格   | 轻量、成熟         | 轻量、async 中间件 | 工程化、约定化      |
| 中间件     | 是                 | 是，洋葱模型       | 支持                |
| 依赖注入   | 不内置完整方案     | 不内置完整方案     | 核心能力之一        |
| 装饰器开发 | 非核心             | 非核心             | 常见开发方式        |
| 适合场景   | API 服务、轻量应用 | 定制化 Web 服务    | 中大型 Node.js 应用 |

选择框架时要考虑团队经验、生态、维护情况、项目复杂度和部署环境，不是框架越重越好。

## 七、服务端项目常见分层

``` text
src/
├── controller/     # 接收请求、返回响应
├── service/        # 业务逻辑
├── repository/     # 数据访问（可选）
├── middleware/     # 通用请求处理
├── config/         # 环境与应用配置
├── model/          # 数据模型
└── common/         # 公共工具、错误和常量
```

分层的目的不是增加目录，而是让每一层职责清晰。小项目可以简单，大项目再逐步抽象。

## 八、常见误区与易错点

1.  Express、Koa、MidwayJS 都是基于 Node.js 的框架，不是 JavaScript
    运行时。
2.  中间件的注册顺序通常会影响执行顺序。
3.  Koa 的洋葱模型依赖 await next() 的正确使用。
4.  Controller 负责 HTTP 入口，不应承载所有业务逻辑。
5.  依赖注入不是“自动创建所有对象”，而是由容器按配置管理对象及依赖。
6.  Express 和 Koa 本身不等于完整的数据库、认证和任务队列方案。
7.  代码示例中的 API
    可能随框架大版本变化，实际开发应查看项目对应版本文档。

## 九、面试重点与自测

- [ ] 为什么需要 Node.js Web 框架？
- [ ] Express 中间件是什么？next() 有什么作用？
- [ ] Koa 的洋葱模型是什么？执行顺序如何？
- [ ] Express 和 Koa 有什么区别？
- [ ] MidwayJS 的依赖注入解决什么问题？
- [ ] Controller 和 Service 应该如何分工？
- [ ] 为什么要进行分层设计？
- [ ] 如何选择 Express、Koa 或 MidwayJS？

## 十、参考资料

- [Express 官方文档](https://expressjs.com/)
- [Koa 官方文档](https://koajs.com/)
- [MidwayJS 官方文档](https://midwayjs.org/)

## 十一、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十二、更新时间

2026-12-01
