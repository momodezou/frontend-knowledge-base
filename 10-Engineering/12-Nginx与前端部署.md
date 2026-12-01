# Nginx 与前端部署

> 前端项目构建后通常会生成 HTML、JavaScript、CSS
> 和图片等静态文件。部署的工作，就是让这些文件在正确的域名和路径下被稳定、安全地访问。

## 一、前端项目如何部署？⭐⭐⭐

典型流程：

``` text
前端源码
  ↓
npm run build
  ↓
生成 dist/
  ↓
将 dist 上传到服务器 / 静态托管平台
  ↓
Nginx 或 CDN 提供静态资源
  ↓
用户通过浏览器访问
```

前端静态站点与 Node.js 后端服务不同：静态站点通常不需要 Node.js
进程持续运行，Node.js 主要在构建阶段参与；如果项目包含 SSR
服务，则需要额外运行服务端进程。

## 二、Nginx 是什么？

Nginx 是常见的 Web 服务器和反向代理服务器。

它可以：

- 返回 HTML、JS、CSS、图片等静态资源。
- 把 `/api` 请求转发给后端服务。
- 根据域名和路径路由请求。
- 配置 HTTPS、压缩和缓存策略。
- 作为多个应用前面的统一入口。

通俗理解：Nginx 像大楼前台，根据来访者要找的部门，把请求交给正确的服务。

## 三、最简单的静态站点配置

假设构建产物放在 `/var/www/admin/dist`：

``` nginx
server {
    listen 80;
    server_name example.com;

    root /var/www/admin/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

说明：

- `listen`：监听端口。
- `server_name`：匹配域名。
- `root`：静态文件目录。
- `index`：默认首页。
- `try_files`：按顺序查找文件，找不到时回退到 index.html。

## 四、为什么 SPA 需要 History 路由回退？⭐⭐⭐

假设 Vue Router 使用 History 模式，用户打开：

``` text
https://example.com/users/100
```

浏览器刷新时，会向服务器请求
`/users/100`。但服务器上通常没有这个真实文件，于是可能返回 404。

SPA 的页面路由由前端应用负责，因此 Nginx 需要把未匹配的页面路径回退到
`index.html`：

``` nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

这样浏览器拿到入口 HTML 后，前端路由再根据当前 URL 展示对应页面。

**注意：** 不能把所有请求都无条件回退到 index.html。API
路径、静态资源路径应单独配置，否则接口错误也可能返回
HTML，导致前端解析异常。

## 五、反向代理：把 API 转发到后端 ⭐⭐⭐

假设后端服务运行在 `127.0.0.1:3000`：

``` nginx
server {
    listen 80;
    server_name example.com;

    root /var/www/admin/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

`proxy_pass` 末尾是否带 `/` 会影响 URI
转发拼接结果。实际配置时要确认后端期望收到的路径，避免 `/api`
被重复添加或意外去掉。

## 六、静态资源缓存

前端构建工具常为带内容 hash 的资源生成文件名，例如：

``` text
assets/index.abc123.js
assets/index.def456.css
```

这类文件内容变化时文件名通常也会变化，因此可以配置较长缓存时间。

HTML 入口文件通常需要较短缓存或重新验证，避免用户一直引用旧版本资源。

示意：

``` nginx
location /assets/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

location = /index.html {
    add_header Cache-Control "no-cache";
}
```

缓存策略应结合构建文件名是否带
hash、发布流程和资源更新方式确定。不要给所有文件一律设置一年缓存。

## 七、HTTPS 与证书

HTTPS 通过 TLS 保护浏览器与服务器之间的通信。

常见部署做法是由 Nginx 或云平台在入口处处理
TLS，再把请求转发给内部服务。

生产环境要关注：

- 证书是否有效、域名是否匹配。
- 证书到期提醒和续期。
- HTTP 到 HTTPS 的跳转。
- 代理到后端时是否正确传递协议和客户端信息。
- Cookie 的 Secure 等安全属性。

TLS 握手和证书原理属于
`07-Browser-Network`，本篇重点讨论部署位置和配置职责。

## 八、部署与回滚

简单部署方式：

1.  执行生产构建。
2.  备份当前发布目录。
3.  上传新 dist。
4.  检查 Nginx 配置并 reload。
5.  验证首页、路由、静态资源和 API。
6.  如果异常，切回上一版本。

更稳妥的方式是使用版本化目录：

``` text
/var/www/admin/
├── releases/
│   ├── 2026-12-01-1200/
│   └── 2026-11-28-0900/
└── current -> releases/2026-12-01-1200/
```

通过切换 `current`
指向的版本完成发布和回滚。具体实现要考虑操作系统权限、文件原子切换和缓存刷新。

## 九、常见线上问题排查

| 现象               | 常见原因                        | 排查方向                  |
|--------------------|---------------------------------|---------------------------|
| 首页 403           | 目录权限、默认首页或 Nginx 配置 | Nginx error log、文件权限 |
| 刷新子路由 404     | SPA 没有配置回退                | try_files                 |
| JS / CSS 404       | base、root、部署路径不一致      | Network、构建产物路径     |
| API 返回 404       | proxy_pass 路径拼接错误         | Nginx 与后端访问日志      |
| 页面白屏           | JS 加载失败、运行时报错         | Console、Network          |
| 更新后仍显示旧页面 | HTML 或 CDN 缓存未更新          | Cache-Control、缓存刷新   |
| HTTPS 证书错误     | 证书过期或域名不匹配            | 证书链、域名和续期        |

## 十、常见误区与易错点

1.  `vite preview` 适合预览，不等于生产服务器。
2.  SPA History 模式需要服务器回退到 index.html。
3.  API 路径应与前端路由回退规则区分。
4.  `proxy_pass` 的 URI 拼接规则要核对，末尾斜杠可能改变结果。
5.  带 hash 的静态资源可以长缓存，入口 HTML 通常需要更谨慎的缓存策略。
6.  部署成功不代表页面可用，还要验证子路由、静态资源和 API。
7.  Nginx 配置修改后要先检查语法，再 reload。
8.  生产发布应保留上一版本，提前设计回滚路径。

## 十一、面试重点与自测

- [ ] 前端 SPA 构建后通常如何部署？
- [ ] Nginx 的 Web Server 和反向代理作用分别是什么？
- [ ] 为什么 History 路由刷新会 404？
- [ ] try_files 如何解决 SPA 路由回退？
- [ ] 如何配置 `/api` 反向代理？
- [ ] proxy_pass 末尾斜杠为什么需要特别注意？
- [ ] HTML 和带 hash 的 JS 文件为什么缓存策略不同？
- [ ] 线上白屏、资源 404 和 API 404 分别如何排查？
- [ ] 如何设计前端静态资源发布和回滚？

## 十二、参考资料

- [Nginx 官方文档](https://nginx.org/en/docs/)
- [Nginx Beginner’s
  Guide](https://nginx.org/en/docs/beginners_guide.html)
- [Vite：Building for Production](https://vite.dev/guide/build)
- [MDN：HTTP
  缓存](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Caching)

## 十三、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十四、更新时间

2026-12-01
