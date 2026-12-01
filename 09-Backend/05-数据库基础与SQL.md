# 数据库基础与 SQL

> 数据库负责长期保存业务数据。理解表结构、SQL、事务和索引，是开发可靠后端接口的基础。

## 一、数据库是什么？⭐⭐⭐

数据库是按照一定规则组织、保存和管理数据的系统。后端服务收到请求后，通常需要从数据库查询或修改用户、订单、商品等业务数据。

常见数据库类型：

- 关系型数据库：PostgreSQL、MySQL。以表、行、列和关系组织数据。
- NoSQL 数据库：Redis、MongoDB 等。数据模型和适用场景各有不同。

本知识库重点学习关系型数据库，并在 Redis 专题中学习常见缓存与数据结构。

## 二、关系型数据库的基本概念

以用户表为例：

| id  | name | email            |
|-----|------|------------------|
| 1   | 小明 | ming@example.com |
| 2   | 小红 | hong@example.com |

- 数据库（Database）：存放一组相关数据。
- 表（Table）：存放某类实体的数据。
- 行（Row）：一条记录。
- 列（Column）：一个字段。
- 主键（Primary Key）：唯一标识一行数据。
- 外键（Foreign Key）：表达表之间的引用关系。
- 约束（Constraint）：保证数据满足规则，例如 NOT NULL、UNIQUE、CHECK。

## 三、常用 SQL 操作 ⭐⭐⭐

### 1. 创建表

``` sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 2. 新增数据

``` sql
INSERT INTO users (id, name, email)
VALUES (1, '小明', 'ming@example.com');
```

### 3. 查询数据

``` sql
SELECT id, name, email
FROM users
WHERE id = 1;
```

### 4. 更新数据

``` sql
UPDATE users
SET name = '小明同学'
WHERE id = 1;
```

### 5. 删除数据

``` sql
DELETE FROM users
WHERE id = 1;
```

**易错点：** UPDATE 和 DELETE 一定要认真检查 WHERE 条件。缺少 WHERE
可能会修改或删除整张表的数据。

## 四、JOIN：如何查询多张表的数据？⭐⭐⭐

假设 users 表保存用户，orders 表保存订单。订单表中的 user_id 指向用户
id。

``` sql
SELECT
  users.name,
  orders.id AS order_id,
  orders.amount
FROM users
INNER JOIN orders ON users.id = orders.user_id;
```

常见 JOIN：

- INNER JOIN：只返回两张表能够匹配上的记录。
- LEFT JOIN：返回左表全部记录，右表匹配不到时字段为 NULL。
- RIGHT JOIN：返回右表全部记录。
- FULL OUTER JOIN：返回两边所有记录，未匹配部分用 NULL
  补齐（不同数据库支持情况不同）。

## 五、GROUP BY 与聚合查询

例如统计每个用户的订单数量：

``` sql
SELECT user_id, COUNT(*) AS order_count
FROM orders
GROUP BY user_id;
```

常见聚合函数：

- COUNT：计数。
- SUM：求和。
- AVG：平均值。
- MAX / MIN：最大值 / 最小值。

HAVING 用于筛选分组后的结果；WHERE 通常用于分组前筛选行。

## 六、数据库事务与 ACID ⭐⭐⭐

事务是把多个数据库操作作为一个整体执行。比如转账：

1.  从 A 账户扣除 100 元。
2.  给 B 账户增加 100 元。
3.  两步都成功才提交；中途失败则回滚。

ACID 四个特性：

| 特性               | 含义                               | 通俗理解             |
|--------------------|------------------------------------|----------------------|
| Atomicity 原子性   | 一组操作要么全部成功，要么全部失败 | 不能只扣钱不加钱     |
| Consistency 一致性 | 事务前后数据满足约束               | 数据不能违反业务规则 |
| Isolation 隔离性   | 并发事务之间按隔离规则相互影响     | 多人同时操作不能乱套 |
| Durability 持久性  | 提交成功的数据能够持久保存         | 成功后不能无故消失   |

事务示意：

``` sql
BEGIN;

UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;

COMMIT;
```

如果中途出现错误，应在应用中回滚事务。实际业务还要检查余额是否足够、账户是否存在以及并发更新问题。

## 七、索引是什么？为什么能提高查询速度？⭐⭐⭐

索引可以理解为书籍的目录。没有目录时，需要从第一页逐页寻找；有目录时，可以更快定位目标内容。

例如：

``` sql
CREATE INDEX idx_users_email ON users(email);
```

按 email 查询时，数据库可以考虑使用这个索引。

索引的代价：

- 占用额外磁盘空间。
- 插入、更新、删除时需要维护索引。
- 索引不是越多越好。
- 查询条件、数据分布和统计信息都会影响优化器是否使用索引。

## 八、数据库范式与表结构设计

规范化设计主要是减少重复数据和更新异常。

例如，不要在每条订单记录里重复保存用户的所有个人信息，而是用 user_id
关联 users 表。

但实际项目并不是越拆越细越好。为了查询性能，有时会进行适度冗余或反规范化，需要根据业务和查询模式权衡。

## 九、SQL 注入与参数化查询

危险写法：把用户输入直接拼接到 SQL 字符串中。

``` javascript
// 错误示意：不要把用户输入直接拼接进 SQL
const sql = "SELECT * FROM users WHERE name = '" + name + "'";
```

攻击者可能构造特殊输入，改变 SQL 原本的含义。

正确做法是使用参数化查询：

``` javascript
// 以支持占位符的数据库驱动为例，具体占位符语法按驱动而定
const result = await db.query(
  "SELECT * FROM users WHERE name = $1",
  [name]
);
```

参数化查询让用户输入作为数据处理，而不是 SQL 代码的一部分。

## 十、常见误区与易错点

1.  主键用于唯一标识记录，外键用于表达关联，不要混淆。
2.  LEFT JOIN 会保留左表全部记录，右表没有匹配时字段为 NULL。
3.  WHERE 和 HAVING 的筛选阶段不同。
4.  事务不等于所有并发问题都自动解决，还要理解隔离级别和锁。
5.  索引能加速部分查询，但会增加写入和存储成本。
6.  不要把用户输入直接拼接到 SQL 中。
7.  金额字段要使用合适的精确数值类型，避免直接用浮点类型造成精度问题。
8.  删除和更新前要确认 WHERE 条件，生产环境操作应有备份和审查机制。

## 十一、面试重点与自测

- [ ] 关系型数据库中的表、行、列分别是什么？
- [ ] 主键和外键有什么区别？
- [ ] INNER JOIN 和 LEFT JOIN 有什么区别？
- [ ] WHERE 和 HAVING 有什么区别？
- [ ] 什么是事务？ACID 分别代表什么？
- [ ] 数据库索引为什么能提高查询效率？有什么代价？
- [ ] 什么是 SQL 注入？如何防范？
- [ ] 为什么金额字段不建议使用普通浮点数？

## 十二、参考资料

- [PostgreSQL：SQL
  教程](https://www.postgresql.org/docs/current/tutorial-sql.html)
- [MySQL：SQL
  Statements](https://dev.mysql.com/doc/refman/8.4/en/sql-statements.html)
- [OWASP：SQL Injection
  Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)

## 十三、掌握情况

- [ ] 尚未学习
- [ ] 已理解
- [ ] 能够独立讲解
- [ ] 熟练掌握

## 十四、更新时间

2026-12-01
