# Vite 工程配置

> Vite
> 提供现代前端项目的开发服务器和生产构建能力。它的目标是让开发启动更快、模块更新更及时，同时提供可配置的生产构建流程。

## 一、Vite 是什么？⭐⭐⭐

Vite 是面向现代前端项目的构建工具。开发阶段充分利用浏览器原生 ES
Modules，并对依赖进行预构建；生产阶段则将应用打包成适合部署的静态资源。

通俗理解：

- 开发阶段：尽量按需处理模块，修改一个文件时快速更新相关部分。
- 生产阶段：把源码、依赖和资源加工成浏览器可高效加载的产物。

Vite 本身不是 Vue 或 React 框架。它通过插件接入 Vue、React 等框架。

## 二、创建和启动项目

以 Vue + TypeScript 项目为例：

``` bash
npm create vite@latest my-app -- --template vue-ts
cd my-app
npm install
npm run dev
```

不同模板和 Vite 主版本可能略有差异，创建时应以官方向导为准。

常见 package.json 脚本：

``` json
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

这里 `vue-tsc -b` 是 Vue + TypeScript 项目的类型检查 /
项目构建示例。若项目使用普通 TypeScript，可使用适合项目的 `tsc --noEmit`
或 project references 检查命令。

## 三、vite.config.ts 的作用

配置文件用于定义插件、别名、开发服务器、构建输出和其他工程选项。

``` typescript
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: "dist",
    sourcemap: false
  }
});
```

说明：

- `plugins`：接入 Vue、React 或其他构建能力。
- `resolve.alias`：配置导入路径别名。
- `server`：本地开发服务器配置。
- `build`：生产构建配置。
- `outDir`：构建产物目录，默认通常为 dist。

## 四、开发代理 server.proxy ⭐⭐⭐

本地开发时，前端常运行在 `localhost:5173`，后端运行在
`localhost:3000`。浏览器直接跨源访问后端时，可能遇到跨域限制。

可以通过 Vite 开发服务器做代理：

``` typescript
export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true
      }
    }
  }
});
```

请求：

``` javascript
fetch("/api/users");
```

Vite 开发服务器收到请求后，会把它转发到后端。

**重点：** 这个代理只作用于 Vite
开发服务器，不会自动成为生产环境代理。生产环境需要由
Nginx、网关或部署平台配置相应转发。

## 五、环境变量与 mode

Vite 可以读取 `.env` 文件：

``` text
.env
.env.development
.env.production
.env.test
```

客户端代码中通过 `import.meta.env` 读取允许暴露的变量：

``` typescript
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
console.log(import.meta.env.MODE);
console.log(import.meta.env.DEV);
console.log(import.meta.env.PROD);
```

默认只有指定前缀（通常是 `VITE_`）的变量会暴露到客户端代码。

**不要把数据库密码、AccessKey、JWT Secret 等服务端秘密写成 `VITE_`
变量。** 客户端变量最终可能出现在浏览器资源中，用户可以查看。

mode 可以通过命令指定：

``` bash
vite --mode staging
vite build --mode staging
```

具体环境文件的加载优先级请查阅当前 Vite 版本文档。

## 六、静态资源：public 与 src/assets

### public 目录

适合不需要经过模块导入处理、希望保留固定文件名的资源。引用时通常以站点根路径为基准。

### src/assets 目录

适合在源码中导入、由构建工具处理的资源。构建时可能生成带 hash
的文件名，以便缓存和版本管理。

不要简单认为 public 一定更快、assets
一定更慢，应根据资源是否需要构建处理和引用方式选择。

## 七、base 与部署路径

如果网站部署在域名根路径，例如：

``` text
https://example.com/
```

通常可以使用默认根路径。

如果部署在子路径：

``` text
https://example.com/admin/
```

则需要正确配置 base，例如：

``` typescript
export default defineConfig({
  base: "/admin/"
});
```

否则构建产物中的 JS、CSS 或图片路径可能指向错误位置，导致页面白屏或资源
404。

## 八、build 与 preview 的区别

``` bash
npm run build
npm run preview
```

- build：执行生产构建，生成静态资源。
- preview：在本地启动一个预览服务器，查看构建结果。
- preview 适合验证产物，不应直接作为正式生产服务器。

生产部署通常是把 dist 目录发布到
Nginx、对象存储静态网站托管或其他静态托管服务。

## 九、常见问题排查

| 现象                 | 优先检查                                    |
|----------------------|---------------------------------------------|
| 页面引用模块失败     | import 路径、依赖安装、文件大小写           |
| API 本地请求失败     | server.proxy、target 地址、后端是否启动     |
| 生产环境资源 404     | base、部署目录、静态资源路径                |
| 环境变量为 undefined | 前缀、文件名、mode、重启开发服务器          |
| Vue 文件无法解析     | Vue 插件是否安装并配置                      |
| 构建通过但类型报错   | 单独运行 vue-tsc / tsc 类型检查             |
| 本地正常线上白屏     | 浏览器 Console、Network、资源路径和路由回退 |

## 十、常见误区与易错点

1.  Vite 是构建工具，不是 Vue 框架。
2.  开发代理不会自动作用于生产环境。
3.  `VITE_` 开头的环境变量可能进入客户端资源，不得放密钥。
4.  `vite build` 成功不等于 TypeScript 类型检查一定通过。
5.  子路径部署时必须核对 base 和服务器路由配置。
6.  public 与 assets 的处理方式不同，选择应看资源用途。
7.  `vite preview` 是预览工具，不是正式生产部署方案。
8.  修改 `.env` 后通常需要重新启动开发服务器才能让配置生效。

## 十一、面试重点与自测

- [ ] Vite 是什么？开发阶段和生产阶段分别做什么？
- [ ] Vite 为什么开发启动通常比较快？
- [ ] `vite.config.ts` 常见配置项有哪些？
- [ ] server.proxy 解决什么问题？为什么生产环境还要单独配置？
- [ ] `import.meta.env` 如何读取环境变量？
- [ ] 为什么不能把服务端密钥写进 VITE\_ 变量？
- [ ] public 与 src/assets 有什么区别？
- [ ] base 配错会出现什么问题？
- [ ] `vite build` 与 `vite preview` 分别是什么？

## 十二、参考资料

- [Vite 官方指南](https://vite.dev/guide/)
- [Vite 配置参考](https://vite.dev/config/)
- [Vite 环境变量与模式](https://vite.dev/guide/env-and-mode)
- [Vite 静态资源处理](https://vite.dev/guide/assets)

## 十三、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十四、更新时间

2026-12-01
