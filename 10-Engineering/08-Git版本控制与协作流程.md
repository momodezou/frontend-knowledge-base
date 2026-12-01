# Git 版本控制与协作流程

> Git
> 不只是保存代码历史的工具，也是多人协作、代码评审、版本发布和问题回溯的基础。

## 一、Git 是什么？⭐⭐⭐

Git
是分布式版本控制系统。它可以记录文件变化，帮助开发者查看历史、创建分支、合并代码和回退版本。

通俗理解：Git
像一本带时间记录的项目档案。每次提交都会形成一个可追踪的版本节点。

## 二、工作区、暂存区和本地仓库 ⭐⭐⭐

Git 常见的三个区域：

| 区域                 | 含义                             |
|----------------------|----------------------------------|
| Working Directory    | 工作区，正在编辑的文件           |
| Staging Area / Index | 暂存区，下一次提交准备包含的内容 |
| Repository           | 本地仓库，已经提交的版本历史     |

常见流程：

``` bash
# 查看文件状态
git status

# 把指定文件放入暂存区
git add src/App.vue

# 提交暂存区内容
git commit -m "feat: add dashboard"

# 推送到远程仓库
git push
```

`git add` 并不是直接提交，而是把当前文件内容加入下一次提交的候选集合。

## 三、分支是什么？为什么需要分支？

分支可以让开发者在不直接影响主线代码的情况下完成独立功能或修复。

常见分支：

- main / master：稳定主线。
- develop：部分团队用于集成开发。
- feature/\*：功能分支。
- bugfix/\*：问题修复分支。
- release/\*：发布准备分支。
- hotfix/\*：线上紧急修复分支。

这些名称只是常见约定，不是 Git 强制要求。团队可以选择 GitHub
Flow、GitLab Flow 或其他适合自身节奏的工作流。

## 四、merge 与 rebase 有什么区别？⭐⭐⭐

### merge：合并分支

``` bash
git switch main
git merge feature/user-search
```

merge 会把两个分支的历史合并，必要时生成一个合并提交。

优点：保留分支合并的历史关系。缺点：频繁合并可能产生较多合并节点。

### rebase：变基

``` bash
git switch feature/user-search
git rebase main
```

rebase
会把当前分支的提交重新放到目标分支最新提交之后，形成更线性的历史。

优点：历史较直观。风险：会重写提交历史。

**重要规则：** 不要随意 rebase
已经被其他人共同使用的公共分支。因为提交哈希会变化，容易给协作者带来同步问题。

## 五、常用命令

``` bash
# 创建并切换分支
git switch -c feature/user-search

# 查看分支
git branch

# 查看提交历史
git log --oneline --graph --decorate

# 暂存当前未提交的修改
git stash

# 恢复最近一次 stash
git stash pop

# 把某个提交应用到当前分支
git cherry-pick <commit-hash>

# 创建标签
git tag v1.0.0

# 推送标签
git push origin v1.0.0
```

## 六、reset、revert 与 restore 的区别 ⭐⭐⭐

| 命令          | 主要作用                       | 常见用途                       |
|---------------|--------------------------------|--------------------------------|
| `git restore` | 恢复工作区或暂存区文件         | 撤销未提交的文件修改           |
| `git reset`   | 移动当前分支指针，可调整暂存区 | 回退本地提交或取消暂存         |
| `git revert`  | 新增一个反向提交               | 安全撤销已共享历史中的某次提交 |

`reset` 常见模式：

- `--soft`：移动 HEAD，保留暂存区和工作区修改。
- `--mixed`：移动 HEAD，重置暂存区，保留工作区修改（常见默认行为）。
- `--hard`：重置 HEAD、暂存区和工作区，可能丢失未保存修改。

使用 `reset --hard` 前一定确认没有需要保留的内容。

对于已经推送并被他人使用的提交，通常优先考虑
`revert`，避免强行改写共享历史。

## 七、Git 冲突是什么？如何解决？

当两个分支修改了同一段内容，Git
无法自动判断应该保留哪一边，就会产生冲突。

处理流程：

1.  执行 merge 或 rebase。
2.  `git status` 查看冲突文件。
3.  打开文件，比较不同版本内容。
4.  结合业务逻辑决定最终代码。
5.  删除冲突标记，保留正确内容。
6.  运行测试。
7.  按当前操作完成 merge 或 rebase。

冲突标记示例：

``` text
<<<<<<< HEAD
当前分支内容
=======
合并进来的分支内容
>>>>>>> feature
```

不要机械地选择“全部保留当前”或“全部接受传入”，需要理解两边修改的目的。

## 八、团队协作的 Pull Request 流程

常见流程：

``` text
从主分支创建功能分支
        ↓
本地开发与自测
        ↓
提交并推送远程分支
        ↓
创建 Pull Request / Merge Request
        ↓
CI 自动检查
        ↓
同事代码评审
        ↓
修改问题并通过检查
        ↓
合并到主分支
        ↓
发布或部署
```

代码评审重点：

- 业务逻辑是否正确。
- 是否有安全和权限问题。
- 是否有明显性能风险。
- 是否有重复代码或不合理耦合。
- 是否补充必要测试和文档。
- 是否影响兼容性。

## 九、常见误区与易错点

1.  `git add` 只是加入暂存区，不等于提交。
2.  `git commit` 默认提交的是暂存区内容，不是所有工作区修改。
3.  merge 和 rebase 都能整合分支，但历史表现不同。
4.  rebase 会重写提交历史，不要随意用于共享分支。
5.  `reset --hard` 可能丢失本地修改，执行前先检查状态。
6.  revert 是新增反向提交，适合撤销已经共享的变更。
7.  冲突解决不能只看代码，还要理解业务意图。
8.  不要把 `.env`、密钥、构建缓存和无关依赖目录提交到仓库。

## 十、面试重点与自测

- [ ] Git 的工作区、暂存区和仓库分别是什么？
- [ ] git add、commit、push 分别做什么？
- [ ] 为什么要使用分支？
- [ ] merge 和 rebase 有什么区别？
- [ ] cherry-pick 适合什么场景？
- [ ] reset、revert、restore 有什么区别？
- [ ] Git 冲突通常如何产生和解决？
- [ ] 为什么不建议随意 rebase 公共分支？
- [ ] Pull Request 代码评审主要检查什么？

## 十一、参考资料

- [Git 官方文档](https://git-scm.com/doc)
- [Pro Git 中文版](https://git-scm.com/book/zh/v2)
- [GitHub：About pull requests](https://docs.github.com/pull-requests)
- [GitHub：Resolving merge
  conflicts](https://docs.github.com/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts)

## 十二、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十三、更新时间

2026-12-01
