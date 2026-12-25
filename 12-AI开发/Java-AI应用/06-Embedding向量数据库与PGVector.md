# Embedding、向量数据库与 PGVector

> Embedding 把文本转换成语义向量，向量数据库帮助找到语义相近的文档片段。面试要讲清距离、索引、维度和权限过滤，而不只是“存向量再搜索”。

## 一、这是什么？为什么重要？

Embedding 把文本转换成语义向量，向量数据库帮助找到语义相近的文档片段。面试要讲清距离、索引、维度和权限过滤，而不只是“存向量再搜索”。

**通俗理解：** 面试官往往并不只问定义，而是想确认你知道这项技术解决什么问题、运行时怎么工作，以及出错后怎么定位。可以先用一句话解释，再通过代码和真实场景验证。

## 二、核心知识点与原理

### 1. Embedding 的本质

EmbeddingModel 将文本映射为固定维度向量，语义相近文本在某些距离度量下更接近。模型不同、版本不同可能生成不兼容向量，不建议在同一索引中混用。

### 2. 距离与相似度

余弦相似度衡量方向接近，内积受向量长度影响，欧氏距离衡量几何距离；索引操作符需与训练和归一化策略匹配。距离值不能直接当成通用概率。

### 3. PGVector 存储

PostgreSQL pgvector 扩展提供 vector 类型和相似度操作符，可与业务表、权限元数据和事务共同使用。适合已有 PostgreSQL、数据量与并发可控的系统，不是所有规模下都优于专门向量库。

### 4. 精确检索与 ANN

精确检索扫描更完整，ANN（近似最近邻）借助 HNSW、IVFFlat 等索引加速，牺牲部分召回。HNSW 构建与内存成本较高，IVFFlat 需训练/聚类，参数需要依据真实检索集验证。

### 5. 索引与过滤的相互影响

Top-K + tenantId/documentStatus/filter 的组合可能让 ANN 检索在过滤后剩余结果太少；需要合适过滤策略、分区/局部索引或提高候选数并评估召回。

### 6. Embedding 维度与迁移

数据库 vector 列维度必须与模型输出一致；更换模型应考虑全量重新 embedding、双写迁移或新列新索引，不能直接把旧向量当新模型结果比较。

### 7. 向量库与原始文档关联

存储 chunkId、documentId、version、tenantId、text、metadata 和向量，检索后可定位到原文并验证权限；删除或修改源文档时必须同步处理旧 chunk 与索引。

## 三、关键机制串联

学习这一专题时，可以按 **入口 → 核心对象或数据结构 → 执行过程 → 边界条件 → 排查与验证** 的顺序复述，避免只记名词。

## 四、代码或配置示例

以下代码主要用于说明知识点；运行前应结合项目依赖版本、业务约束和测试环境确认。

```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE document_chunks (
  id BIGSERIAL PRIMARY KEY,
  tenant_id BIGINT NOT NULL,
  document_id BIGINT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536)
);
-- cosine 距离（<=>），越小越相近；维度按实际模型修改。
SELECT id, document_id, content
FROM document_chunks
WHERE tenant_id = 7
ORDER BY embedding <=> $1::vector LIMIT 5;
-- 参数绑定、索引和过滤计划须结合驱动与真实数据验证。
```

## 五、把原理讲给面试官

推荐回答结构：**先给结论 → 说明底层原理 → 补充适用边界 → 给出业务例子 → 说明如何验证**。不知道源码细节时不要编造；可以讲清自己理解的执行链路与实践证据。

## 六、实际业务场景与排查思路

多个租户共享一个知识库：每条 Chunk 关联 tenantId 和文档 ACL，查询时先由后端校验调用者，再在 SQL/vector 检索阶段过滤可见范围。若只在生成 Prompt 中要求模型不要透露他人资料，检索阶段仍可能把敏感内容传给模型。

## 七、常见误区与易错点

- 向量相似度分数不是回答正确率。
- 不同 Embedding 模型的向量通常不可互换。
- ANN 索引会有召回与速度权衡，不是永远精确 Top-K。
- 权限过滤必须发生在检索阶段，不能只在模型提示中声明。
- 向量库文档更新后旧 chunk 要失效或删除。
- pgvector 中索引类型和距离操作符需要匹配。

## 八、高频面试问答（含参考答案）

**Q1：Embedding 与 Chat Model 区别？**

**参考回答：** Embedding 产生用于检索或聚类的向量，Chat Model 生成文本/工具调用，两者任务和 API 不同。

**Q2：余弦距离与欧氏距离如何选？**

**参考回答：** 结合 embedding 模型推荐度量和向量是否归一化决定，必须统一入库和检索的度量，并通过召回评估验证。

**Q3：PGVector 与专用向量数据库怎么选？**

**参考回答：** 已有 PostgreSQL、希望业务数据和向量统一管理且规模适中时 PGVector 简洁；超大规模或复杂分布式索引可评估专用产品。

**Q4：HNSW 与 IVFFlat 的关键区别？**

**参考回答：** HNSW 建多层图索引，查询通常较快但内存/构建成本高；IVFFlat 使用聚类倒排表，需考虑训练数据与探测参数；都需评测召回率。

**Q5：换 Embedding 模型需要做什么？**

**参考回答：** 新模型版本可能改变维度和语义空间，建议重算向量、构建新索引并分阶段切换，监控检索效果与回滚路径。

## 九、动手练习与复习清单

- [ ] 不看答案，独立解释核心原理和边界。
- [ ] 用本篇示例写一份最小可运行验证，并记录实际输出。
- [ ] 选择一个异常场景，列出排查步骤和验证手段。
- [ ] 将任一高频问答用 2 分钟讲清楚，并接受追问。

## 十、官方与可靠参考资料

- [pgvector 官方文档](https://github.com/pgvector/pgvector)
- [PostgreSQL Docs](https://www.postgresql.org/docs/current/)
- [Spring AI Vector Stores](https://docs.spring.io/spring-ai/reference/api/vectordbs.html)

## 十一、掌握状态

- [ ] 理解概念
- [ ] 能解释底层原理
- [ ] 能独立写代码或配置
- [ ] 能回答追问和场景题
- [ ] 有项目或实验验证记录

> 更新日期：2026-12-25。涉及工具版本、框架 API 和依赖坐标，请以项目锁定版本的官方文档为准。
