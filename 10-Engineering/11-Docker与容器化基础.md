# Docker 与容器化基础

> Docker
> 把应用和运行所需的环境封装成镜像，再用镜像创建容器。这样可以减少“本地能跑、服务器不能跑”的环境差异。

## 一、为什么需要 Docker？⭐⭐⭐

不同电脑和服务器可能存在 Node 版本、系统依赖、环境变量和运行配置差异。

Docker 通过镜像描述应用运行环境，让开发、测试和部署更容易保持一致。

通俗理解：

- 镜像像一份可以反复使用的安装模板。
- 容器像根据模板启动的一次运行实例。

## 二、镜像与容器的区别

| 对比     | Image 镜像               | Container 容器           |
|----------|--------------------------|--------------------------|
| 本质     | 不可变的分层模板         | 镜像启动后的运行实例     |
| 用途     | 保存应用和依赖环境       | 运行应用进程             |
| 关系     | 一个镜像可以启动多个容器 | 每个容器基于某个镜像创建 |
| 生命周期 | 可以长期保存和分发       | 可以启动、停止、删除     |

## 三、常见 Docker 命令

``` bash
# 查看 Docker 版本
docker version

# 拉取镜像
docker pull nginx:alpine

# 查看本地镜像
docker images

# 启动容器，将宿主机 8080 映射到容器 80
docker run -d --name web -p 8080:80 nginx:alpine

# 查看运行中的容器
docker ps

# 查看容器日志
docker logs web

# 进入容器
docker exec -it web sh

# 停止并删除容器
docker stop web
docker rm web
```

## 四、Dockerfile 是什么？⭐⭐⭐

Dockerfile 是构建镜像的说明文件。

常见指令：

| 指令       | 作用                 |
|------------|----------------------|
| FROM       | 指定基础镜像         |
| WORKDIR    | 设置工作目录         |
| COPY       | 复制文件到镜像       |
| RUN        | 构建镜像时执行命令   |
| ENV        | 设置环境变量         |
| EXPOSE     | 声明容器服务端口信息 |
| CMD        | 设置默认启动命令     |
| ENTRYPOINT | 设置容器主执行程序   |

## 五、前端项目多阶段构建示例

``` dockerfile
# 第一阶段：构建前端静态资源
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# 第二阶段：用 Nginx 提供静态文件
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
```

这个方案把 Node 构建环境留在第一阶段，最终镜像只保留 Nginx
和构建产物，通常能减少最终镜像体积。

注意：

- 示例假设项目输出目录为 dist。
- 如果项目使用 pnpm 或 yarn，安装步骤应改为对应命令并复制正确 lockfile。
- 生产项目应固定合适的基础镜像版本，按安全流程更新镜像。
- Nginx 的 SPA 路由配置通常还需要单独提供。

## 六、构建上下文与 .dockerignore

Docker 构建时会把指定目录作为构建上下文发送给构建引擎。

如果上下文包含 node_modules、Git
历史或本地缓存，会增加构建时间和不必要的内容。

`.dockerignore` 示例：

``` text
node_modules
dist
.git
.env
*.log
```

不要把真正构建需要的文件误忽略，也不要把含有密钥的文件复制进镜像。

## 七、端口映射、Volume 与环境变量

### 端口映射

``` bash
docker run -d -p 8080:80 nginx:alpine
```

表示宿主机 8080 端口转发到容器 80 端口。

### Volume

容器删除后，其可写层数据通常不会自动保留。需要持久化的数据可以通过
Volume 或绑定挂载保存。

``` bash
docker run -d \
  -v app-data:/var/lib/app \
  my-app:latest
```

前端静态资源容器通常不需要保存用户上传数据；数据库、日志或业务文件需要单独考虑持久化。

### 环境变量

``` bash
docker run -e APP_ENV=production my-app:latest
```

环境变量可以在启动时传入，但不要把密钥硬编码进 Dockerfile 或镜像层。

## 八、Docker Compose

当一个项目需要同时运行前端、后端和数据库时，可以使用 Compose
描述多个服务。

示意：

``` yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"

  api:
    image: my-api:latest
    environment:
      NODE_ENV: production
```

真实项目还要考虑网络、健康检查、依赖启动顺序、数据卷和秘密管理。`depends_on`
本身不一定意味着依赖服务已经可以正常处理请求。

## 九、常见误区与易错点

1.  镜像是模板，容器是运行实例。
2.  EXPOSE 主要用于声明端口，不等于自动把端口发布到宿主机；需要 `-p`
    等端口映射。
3.  容器删除后，可写层数据可能丢失，持久化要使用 Volume 等方案。
4.  多阶段构建可以把构建工具与运行环境分开。
5.  `.dockerignore` 可以减少构建上下文，但不能忽略必要源码。
6.  不要把 `.env` 和长期密钥复制到镜像。
7.  容器不是虚拟机，容器通常共享宿主机内核。
8.  容器化不等于自动具备高可用、监控和数据备份能力。

## 十、面试重点与自测

- [ ] Docker 镜像和容器有什么区别？
- [ ] Dockerfile 常见指令有哪些？
- [ ] RUN、CMD 和 ENTRYPOINT 有什么区别？
- [ ] EXPOSE 与 `-p` 有什么区别？
- [ ] 什么是多阶段构建？前端项目为什么适合使用？
- [ ] .dockerignore 解决什么问题？
- [ ] Volume 为什么重要？
- [ ] Docker Compose 适合解决什么问题？

## 十一、参考资料

- [Docker 官方文档](https://docs.docker.com/)
- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Docker Build](https://docs.docker.com/build/)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
