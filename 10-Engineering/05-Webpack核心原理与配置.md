# Webpack 核心原理与配置

> Webpack 是一个高度可配置的模块打包工具。它从入口出发分析依赖，把
> JavaScript、样式、图片等资源组织成浏览器可以加载的产物。

## 一、Webpack 是什么？⭐⭐⭐

Webpack
会从一个或多个入口文件开始，递归分析模块之间的依赖关系，形成依赖图，再根据配置加载、转换、优化并输出文件。

它常用于已有 Webpack 项目、复杂构建流程和需要较多自定义插件的工程。

## 二、Webpack 的四个核心概念 ⭐⭐⭐

| 概念   | 作用                 | 通俗理解                       |
|--------|----------------------|--------------------------------|
| Entry  | 指定构建入口         | 从哪本书开始整理               |
| Output | 指定输出位置和文件名 | 整理后放到哪里                 |
| Loader | 转换不同类型的模块   | 把不同格式原料加工成可处理内容 |
| Plugin | 扩展整个构建流程     | 在生产线上增加额外工序         |

### 1. Entry

``` javascript
module.exports = {
  entry: "./src/main.js"
};
```

入口可以是单入口，也可以是多入口。多入口常见于多个独立页面或需要分别输出的应用。

### 2. Output

``` javascript
const path = require("node:path");

module.exports = {
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "assets/[name].[contenthash].js",
    clean: true
  }
};
```

- path：输出目录，通常使用绝对路径。
- filename：输出文件名。
- contenthash：内容变化时生成不同文件名，有助于缓存更新。
- clean：构建前清理输出目录（需确认该目录确实是构建产物目录）。

### 3. Loader

Webpack 原生主要理解 JavaScript 模块。Loader 用于转换其他资源。

CSS 示例：

``` javascript
module.exports = {
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"]
      }
    ]
  }
};
```

Loader 通常从右向左执行：

1.  css-loader 解析 CSS 中的依赖关系。
2.  style-loader 将处理后的 CSS 注入页面。

真实生产项目也可能使用 MiniCssExtractPlugin 把 CSS 提取成独立文件。

### 4. Plugin

Plugin 可以参与更广泛的构建生命周期，扩展构建行为。

例如 HtmlWebpackPlugin 可以根据模板生成 HTML：

``` javascript
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html"
    })
  ]
};
```

## 三、一个简化的 Webpack 配置示例

下面示例需要安装
webpack、webpack-cli、webpack-dev-server、html-webpack-plugin、css-loader
和 style-loader：

``` bash
npm install -D webpack webpack-cli webpack-dev-server html-webpack-plugin css-loader style-loader
```

`webpack.config.js`：

``` javascript
const path = require("node:path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  mode: "development",
  entry: "./src/main.js",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "assets/[name].js",
    clean: true
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"]
      }
    ]
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html"
    })
  ],
  devServer: {
    static: "./dist",
    port: 8080,
    hot: true,
    historyApiFallback: true
  },
  devtool: "eval-source-map"
};
```

生产配置应单独考虑压缩、缓存、Source
Map、资源路径和环境变量，不建议把开发配置原样用于生产。

## 四、Loader 与 Plugin 的区别 ⭐⭐⭐

- Loader 更偏向“如何读取和转换某一类模块”。
- Plugin 更偏向“在构建流程中增加能力或改变构建行为”。

举例：

- 处理 CSS、图片、TypeScript：通常使用 Loader 或相应转换工具。
- 自动生成 HTML、提取 CSS、分析构建产物：通常使用 Plugin。

不要简单理解为 Loader 只能处理文件、Plugin
只能处理整个项目；核心差异在于它们参与构建的方式和扩展点不同。

## 五、mode 与 devtool

`mode` 常见值：

- development：开发模式，通常保留更多调试信息。
- production：生产模式，默认启用一系列优化。
- none：不应用默认优化集合，适合需要完全自定义的情况。

`devtool` 控制 Source Map
的生成方式。开发时通常希望定位方便；生产环境要权衡错误定位能力和源码暴露风险。

## 六、代码分割与 SplitChunks

Webpack 可以把入口和公共依赖拆分为不同
Chunk，避免多个页面重复打包相同依赖。

简化示例：

``` javascript
module.exports = {
  optimization: {
    splitChunks: {
      chunks: "all"
    }
  }
};
```

真实项目需要根据页面访问路径、依赖大小和缓存策略调整，不能认为 chunks:
all 对所有项目都是最优配置。

## 七、HMR 与开发服务器

Webpack Dev Server 提供本地开发服务器；HMR
可以在模块变化时尝试更新局部模块，而不是整页刷新。

如果 HMR 无法安全应用更新，开发服务器可能退回到整页刷新。框架的 HMR
能力还依赖对应插件或运行时。

## 八、常见问题排查

| 现象                  | 优先检查                                |
|-----------------------|-----------------------------------------|
| Module parse failed   | 对应文件是否配置 Loader                 |
| Cannot resolve module | 依赖是否安装、路径大小写和 resolve 配置 |
| CSS 没有生效          | Loader 顺序、样式入口、提取插件         |
| 图片路径错误          | asset/resource 配置、publicPath         |
| 页面刷新后路由 404    | historyApiFallback 和线上服务器回退配置 |
| 构建产物过大          | 分析依赖、代码分割、重复依赖和副作用    |
| Source Map 定位错误   | devtool、发布的 map 与 JS 是否匹配      |

## 九、常见误区与易错点

1.  Loader 和 Plugin 的作用范围与扩展方式不同。
2.  Loader 的执行顺序通常是从右向左。
3.  `mode: production` 会启用默认优化，但不代表所有性能问题都自动解决。
4.  开发服务器的 historyApiFallback 不会自动配置到线上 Nginx。
5.  Source Map 可能暴露源码，生产发布要谨慎。
6.  `output.clean` 只应清理专门的构建输出目录。
7.  不要照搬旧项目中的 Webpack 配置，插件和配置选项可能随主版本变化。

## 十、面试重点与自测

- [ ] Webpack 的基本构建流程是什么？
- [ ] Entry、Output、Loader、Plugin 分别做什么？
- [ ] Loader 和 Plugin 有什么区别？
- [ ] Loader 为什么通常从右向左执行？
- [ ] Webpack 的 mode 有哪些？
- [ ] HMR 是什么？为什么有时会退回整页刷新？
- [ ] SplitChunks 解决什么问题？
- [ ] 如何排查 Module parse failed？

## 十一、参考资料

- [Webpack Concepts](https://webpack.js.org/concepts/)
- [Webpack Configuration](https://webpack.js.org/configuration/)
- [Webpack Loaders](https://webpack.js.org/loaders/)
- [Webpack Plugins](https://webpack.js.org/concepts/plugins/)
- [Webpack Dev Server](https://webpack.js.org/configuration/dev-server/)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
