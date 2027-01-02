Vue3 的 Diff 算法是 Vue 面试中非常重要的知识点，也是理解 Vue 为什么能够高效更新页面的关键。

它涉及几个核心知识：
1. 虚拟 DOM（Virtual DOM）。
2. Diff 算法的基本原理。
3. key 的作用。
4. Vue3 的双端同步与最长递增子序列（LIS）。
5. Vue3 相比 Vue2 的 Diff 优化。
6. 编译时优化（PatchFlag、Block Tree）。
我会从简单例子开始，逐步讲到 Vue3 实际使用的 Diff 算法，并配合图解理解。
一、先理解什么是 Diff 算法
先看一个简单的 Vue 页面：
<script setup>
import { ref } from 'vue'

const count = ref(0)

function add() {
  count.value++
}
</script>

<template>
  <div>
    <h1>计数器</h1>
    <p>当前数量：{{ count }}</p>
    <button @click="add">增加</button>
  </div>
</template>


当我们点击按钮时：
count.value++


数据从 0 变成 1。

那么 Vue 接下来要做什么？

最简单的方式是：
1. 把整个页面删除。
2. 重新创建所有 DOM。
3. 把新页面放到浏览器中。
但是这样效率很低。

因为实际上只有一个地方发生了变化：
<p>当前数量：0</p>


变成：
<p>当前数量：1</p>


其他元素完全没有变化。

所以 Vue 想做的是：

找到新旧页面之间发生变化的部分，只更新发生变化的地方。

这就是 Diff 算法要解决的问题。
1. 用生活中的例子理解 Diff
假设你有一份旧菜单：
旧菜单
Old

宫保鸡丁

28 元

鱼香肉丝

25 元

麻婆豆腐

18 元


后来你修改了菜单：
新菜单
New

宫保鸡丁

28 元

鱼香肉丝

30 元

麻婆豆腐

18 元


你不需要重新打印整份菜单，只需要修改鱼香肉丝的价格。

Diff 算法就类似这个过程：
- 找到旧内容。
- 找到新内容。
- 对比两者。
- 找出差异。
- 执行必要的更新。
2. Vue3 Diff 比较的是什么？
这里有一个重要知识点：

Vue3 的 Diff 并不是直接比较新旧 DOM，而是比较新旧虚拟 DOM（VNode）。

什么是虚拟 DOM？

简单理解就是：使用 JavaScript 对象描述页面结构。

例如：
<div>
  <p>Hello</p>
</div>


可以简化理解为：
const vnode = {
  type: 'div',
  children: [
    {
      type: 'p',
      children: 'Hello'
    }
  ]
}


它只是一个 JavaScript 对象，并不是真正的浏览器 DOM。

当数据变化时，Vue 会重新执行组件渲染，得到新的 VNode，然后和旧 VNode 进行比较。
Vue3 Diff 的整体流程
响应式数据发生变化

例如 count 从 0 变成 1

重新执行组件 Render

生成新的 VNode

Old VNode
旧虚拟 DOM

之前的页面描述


New VNode
新虚拟 DOM

最新的页面描述



Diff / Patch

对比新旧 VNode，找出需要更新的部分

更新真实 DOM
页面完成更新


这里还要区分两个词：
- Diff：比较新旧 VNode，确定需要做什么。
- Patch：根据比较结果，执行 DOM 更新。
Vue3 内部通过 patch() 及其相关函数完成这套工作。
二、Vue3 Diff 的基本比较规则
在比较两个 VNode 时，Vue 首先需要判断：

新旧两个节点是不是同一个节点？

Vue3 内部有一个重要判断：
isSameVNodeType(n1, n2)


它主要比较两个条件：
n1.type === n2.type &&
n1.key === n2.key


也就是说：
- 节点类型相同。
- 节点 key 相同。
满足这两个条件，Vue 就可以复用原来的节点，再继续比较它们的属性和子节点。

如果不满足，就需要卸载旧节点，再创建新节点。
1. 类型相同，继续复用
旧节点：
<div>Hello</div>


新节点：
<div>World</div>


对比：
比较项目	旧节点	新节点
type	div	div
key	null	null
children	Hello	World
类型和 key 相同。

因此 Vue 不需要重新创建 div，只需要更新里面的文本。
节点复用
复用 DOM

旧节点
Hello


新节点
World



更新文本内容

不需要重新创建 div


2. 类型不同，需要替换
旧节点：
<div>Hello</div>


新节点：
<span>Hello</span>


因为：
'div' !== 'span'


所以 Vue 会：
1. 卸载旧 div。
2. 创建新 span。
3. 将新 span 插入 DOM。
节点替换
重新创建

旧节点
div


新节点
span



卸载旧节点，创建新节点

原 DOM 不再复用

3. key 不同，也需要替换
例如：
<div :key="1">Hello</div>


变成：
<div :key="2">Hello</div>


虽然两个节点都是 div，但 key 不一样。

Vue 会认为它们不是同一个 VNode，也就不会复用原来的节点。

因此记住：

Vue3 判断节点是否可以复用，主要看 type 和 key，而不只是看标签名。
三、Vue3 如何比较子节点？
这是 Diff 算法的核心内容。

假设旧页面：
<div>
  <p>A</p>
  <p>B</p>
  <p>C</p>
</div>


新页面：
<div>
  <p>A</p>
  <p>B</p>
  <p>D</p>
</div>


Vue 会发现：
- 第一个 p 没有变化。
- 第二个 p 没有变化。
- 第三个 p 的内容发生变化。
只需要更新第三个 p。

但是实际开发中，子节点不只是文本内容变化，还可能出现：
- 新增节点。
- 删除节点。
- 调整节点顺序。
- 替换节点。
因此 Vue3 会根据子节点的类型进行不同处理。
1. 子节点的三种情况
Vue 中的子节点大致有三种状态：
类型	示例
文本节点	children: 'Hello'
数组节点	children: [VNode, VNode]
空节点	children: null
我们看一下变化时怎么处理。
情况 A：文本变文本
旧：
<div>Hello</div>


新：
<div>World</div>


直接更新文本。
情况 B：数组变文本
旧：
<div>
  <p>A</p>
  <p>B</p>
</div>


新：
<div>Hello</div>


Vue 需要：
1. 卸载原来的 p 节点。
2. 设置新的文本内容。
情况 C：文本变数组
旧：
<div>Hello</div>


新：
<div>
  <p>A</p>
  <p>B</p>
</div>


Vue 需要：
1. 清除原来的文本。
2. 创建新的 p 节点。
3. 插入 div。
情况 D：数组变数组
旧：
<div>
  <p>A</p>
  <p>B</p>
</div>


新：
<div>
  <p>B</p>
  <p>C</p>
</div>


这时候才会涉及我们重点学习的数组 Diff 算法。

Vue3 主要通过：
patchKeyedChildren()


处理有 key 的子节点数组。
四、Vue3 的核心 Diff：Keyed Diff
这部分是整个 Vue3 Diff 算法最重要的知识。

首先理解为什么需要 key。

假设我们有一个列表：
<script setup>
import { ref } from 'vue'

const list = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' }
])
</script>

<template>
  <div>
    <div v-for="item in list" :key="item.id">
      {{ item.name }}
    </div>
  </div>
</template>


页面显示：
旧列表
1
张三
第 1 项
2
李四
第 2 项
3
王五
第 3 项

现在我们想把李四移动到第一位：
list.value = [
  { id: 2, name: '李四' },
  { id: 1, name: '张三' },
  { id: 3, name: '王五' }
]


新列表：
新列表
2
李四
第 1 项
1
张三
第 2 项
3
王五
第 3 项

如果没有 key，Vue 很难准确地知道：
- 原来的第一个节点是不是新列表的第一个节点？
- 原来的第二个节点是不是新列表的第一个节点？
- 哪些节点只是移动了位置？
而有了 key：
旧列表：1 → 2 → 3
新列表：2 → 1 → 3


Vue 就能通过 key 确认：
- 1 还是原来的节点。
- 2 还是原来的节点。
- 3 还是原来的节点。
只需要调整节点位置，而不是全部重新创建。

这就是 key 的重要作用。
五、Vue3 的 Diff 具体分为哪几个步骤？
Vue3 的 patchKeyedChildren() 使用了一种经过优化的算法。

它不是简单地从头到尾比较所有节点，而是分阶段处理。

主要分为五个步骤：
Vue3 Keyed Diff 五步流程
1. 从头部开始同步
   
   找到新旧列表开头连续相同的节点。
2. 从尾部开始同步
   
   找到新旧列表末尾连续相同的节点。
3. 处理新增和删除
   
   判断剩余节点是否全部需要新增，或者全部需要删除。
4. 处理中间未知区域
   
   使用 Map 根据 key 查找对应节点，建立新旧节点的位置关系。
5. 最长递增子序列 LIS
   
   找出可以不移动的节点，尽量减少真实 DOM 移动次数。

下面我们用具体例子理解。
第一步：从头部开始同步
旧列表：
A B C D E


新列表：
A B F D E


Vue 首先从左向右比较。
头部比较
Old
A

B

C

D

E



New
A

B

F

D

E




A、B 匹配成功
遇到 C 和 F 不同，停止头部同步。

此时：
已匹配：A B

旧剩余：C D E
新剩余：F D E


为什么要从头部开始？

因为如果两边开头相同，就没有必要继续对这些节点进行复杂的查找和移动操作。

直接复用即可。
第二步：从尾部开始同步
接下来 Vue 从右向左比较。
旧列表：A B C D E
新列表：A B F D E


从尾部开始：
- E 和 E 相同。
- D 和 D 相同。
- C 和 F 不同。
尾部比较
Old
A

B

C

D

E



New
A

B

F

D

E




D、E 匹配成功

现在：
已匹配：A B

未知区域：

旧：C
新：F

已匹配：D E


这时候其实已经很简单了。

旧列表中间是 C，新列表中间是 F。

Vue 只需要删除 C，创建 F。

这就进入第三步。
第三步：判断新增和删除
这个步骤主要处理两种简单情况。

情况一：旧节点已经处理完，新列表还有剩余节点。

例如：
旧：A B
新：A B C D


前面的 A、B 已经匹配成功。

旧列表没有剩余节点了。

那么 C、D 就是需要新增的节点。
新增节点
A

B

C

D


C、D 直接创建并插入 DOM。

情况二：新节点已经处理完，旧列表还有剩余节点。

例如：
旧：A B C D
新：A B


A、B 已经匹配成功。

新列表没有剩余节点了。

那么 C、D 就是需要删除的节点。
删除节点
A


B


C


D



卸载 C、D。

如果新旧列表都还有剩余节点，就需要进入最复杂的第四步。
第四步：处理未知区域
这是 Vue3 Diff 的核心优化之一。

假设：
旧列表：A B C D E F
新列表：A B E C G F


先进行头部同步：
A B


再进行尾部同步：
F


剩下：
旧：C D E
新：E C G


现在 Vue 需要搞清楚：
- C 是否还存在？
- D 是否还存在？
- E 是否还存在？
- G 是不是新增节点？
- 哪些节点需要移动？
Vue3 会使用一个 Map 记录新列表中的 key 和位置。

例如：
const keyToNewIndexMap = new Map([
  ['E', 0],
  ['C', 1],
  ['G', 2]
])


然后遍历旧列表：
旧节点	在新列表中找到吗？	处理方式
C	找到	复用
D	没找到	删除
E	找到	复用
最后得到一个位置映射：
新列表：E C G

旧位置：5 3 0


这里的数字表示新列表中的节点分别来自旧列表的什么位置，0 表示这个节点是新创建的。

为了和 Vue 内部实现保持一致，实际使用的是旧索引加 1：
新列表：E C G

映射：  5 3 0


其中：
- E 原来在第 5 个位置。
- C 原来在第 3 个位置。
- G 是新增节点。
这张映射表非常重要，因为它是下一步最长递增子序列的输入。
第五步：最长递增子序列（LIS）
这是 Vue3 Diff 中最容易让人困惑的知识点。

先不用担心，我们用生活中的例子理解。
1. 什么是最长递增子序列？
假设有一个数组：
const arr = [2, 3, 1, 5, 4, 6]


我们希望找到：
- 数字按照从小到大的顺序排列。
- 不要求连续。
- 尽可能包含更多数字。
其中一个最长递增子序列是：
2 → 3 → 5 → 6


长度为 4。

这就是最长递增子序列（Longest Increasing Subsequence，简称 LIS）。
2. Vue 为什么需要 LIS？
继续刚才的例子：
旧：A B C D E F

新：A B E C G F


经过头部和尾部同步：
旧：C D E

新：E C G


映射关系：
新节点：E C G
旧位置：5 3 0


其中 G 是新增节点。

我们先把新增节点去掉，只看已经存在的节点：
5 3


由于旧位置是：
5 → 3


说明新列表中的 E、C 顺序和旧列表不一样。

Vue 需要调整它们的位置。

LIS 的作用就是：

找出一批相对顺序没有变化的节点，让它们尽可能留在原地，只移动其他节点。

这能够减少 DOM 移动次数。
3. 用一个更直观的例子理解 LIS
假设：
旧列表：

A B C D


新列表：
B C D A


位置映射：
新旧节点的位置关系
新顺序	B	C	D	A
旧位置	2	3	4	1
位置数组：[2, 3, 4, 1]

最长递增子序列
2
保留
3
保留
4
保留
1
移动

LIS = [2, 3, 4]，对应 B、C、D。

这意味着：
- B 不需要移动。
- C 不需要移动。
- D 不需要移动。
- A 需要移动。
原来的：
A B C D


只需要把 A 移动到最后：
B C D A


最终 DOM 移动
修改前A

B

C

D



只移动 A，不重新创建 B、C、D

修改后B


C


D


A
移动




这就是 Vue3 使用 LIS 的原因。

它并不是为了让节点顺序正确，因为不使用 LIS 也能实现正确的顺序。

它是为了：

在保证最终 DOM 顺序正确的前提下，尽可能减少节点移动。
4. Vue3 如何使用 LIS？
Vue 内部会调用类似：
const increasingNewIndexSequence =
  getSequence(newIndexToOldIndexMap)


得到最长递增子序列的索引。

然后从新列表的尾部开始遍历：
1. 如果映射值为 0，说明是新增节点，创建并插入。
2. 如果当前节点不属于 LIS，说明需要移动。
3. 如果当前节点属于 LIS，说明可以保留原位置。
为什么从后往前？

因为从后往前可以方便地使用后一个节点作为插入锚点，确保移动后的顺序正确。

注意：LIS 返回的是位置映射数组中的索引，不是直接返回需要移动的节点。
六、Vue3 Diff 算法完整流程图
把刚才的知识串起来：
patchKeyedChildren() 核心流程
旧子节点数组 vs 新子节点数组

第一步：从头部同步

跳过相同的前缀节点

第二步：从尾部同步

跳过相同的后缀节点

第三步：判断剩余节点

旧节点没有了？新增。新节点没有了？删除。

第四步：处理中间未知区域

Map 建立 key 和新索引的映射，复用或删除节点

第五步：计算 LIS

找到尽量不需要移动的节点

从后向前新增和移动节点
完成 Diff


七、为什么 Vue3 要使用 key？不用 key 会怎么样？
这是面试高频题。

我们从实际开发场景理解。

假设有一个用户列表：
<template>
  <div v-for="(user, index) in users" :key="index">
    <input v-model="user.name" />
  </div>
</template>


旧数据：
[
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' }
]


页面：
位置 0：张三
位置 1：李四
位置 2：王五


现在我们把李四删除：
[
  { id: 1, name: '张三' },
  { id: 3, name: '王五' }
]


由于使用的是 index：

旧列表：
key：0 1 2


新列表：
key：0 1


Vue 会认为：
- key 0 还是原来的第一个节点。
- key 1 还是原来的第二个节点。
- key 2 被删除。
它会尽可能复用位置 1 的 DOM，而不是把原来的王五节点整体移动到位置 1。

这可能导致输入框、组件内部状态等跟着位置走，而不是跟着业务数据走。

因此，推荐：
<template>
  <div v-for="user in users" :key="user.id">
    <input v-model="user.name" />
  </div>
</template>


这样 Vue 就能根据真实业务 ID 识别节点身份。
key 类型	推荐程度	原因
数据库 ID	推荐	稳定且唯一
业务唯一 ID	推荐	能准确标识节点
index	谨慎	排序、插入、删除时可能错位
随机数	不推荐	每次渲染都可能导致节点重新创建
补充：index 并不是任何情况下都不能使用。如果列表是固定顺序、不会插入删除和重排，使用 index 通常没有问题。

key 最重要的作用不是单纯提升性能，而是帮助 Vue 正确识别节点身份。
八、Vue3 和 Vue2 的 Diff 有什么区别？
这是另一个高频面试题。

Vue2 和 Vue3 都使用虚拟 DOM 和 Diff 算法，但在实现和优化方面有明显区别。
1. Vue2：经典双端比较
Vue2 的经典列表 Diff 使用双端比较。

简单来说，就是同时从新旧列表的两端开始比较。

它维护四个位置：
- 旧列表头部。
- 旧列表尾部。
- 新列表头部。
- 新列表尾部。
然后进行四种主要比较：
1. 旧头 vs 新头。
2. 旧尾 vs 新尾。
3. 旧头 vs 新尾。
4. 旧尾 vs 新头。
如果匹配成功，就尽可能复用节点并移动位置。
Vue2 双端 Diff 示意
Old
A
oldStart
B

C

D
oldEnd


New
D
newStart
A

B

C
newEnd


通过头尾交叉比较，识别节点是否可以移动。

Vue2 的经典双端比较对很多列表调整场景都很有效。
2. Vue3：优化后的快速 Diff
Vue3 的 patchKeyedChildren() 不再简单使用 Vue2 的经典四端比较策略。

它采用：
- 头部同步。
- 尾部同步。
- 新增和删除快速处理。
- 中间区域通过 Map 建立映射。
- 使用最长递增子序列减少移动。
核心优化是：

先快速跳过不需要处理的节点，再重点处理真正发生变化的区域。
3. 对比总结
对比	Vue2	Vue3
Diff 思路	经典双端比较	快速 Diff
头尾比较	四端交叉比较	头部、尾部分别同步
中间节点查找	旧节点 key 索引等方式	Map 建立映射
LIS	不使用 Vue3 这套 LIS 优化	使用 LIS 减少移动
编译优化	相对有限	PatchFlag、Block Tree 等
这里需要注意：Vue3 的性能提升并不只是 Diff 算法改变，还包括编译器层面的优化。
九、Vue3 为什么比 Vue2 更快？编译时优化也很重要
这部分是很多人容易忽略的知识。

前面我们讲的是运行时 Diff。

但 Vue3 还有一套编译时优化机制。

例如：
<template>
  <div>
    <h1>欢迎使用 Vue</h1>
    <p>{{ message }}</p>
    <p>这是一个固定文本</p>
  </div>
</template>


这里：
- h1 是静态内容。
- 第一个 p 的文本是动态的。
- 第二个 p 是静态内容。
如果每次更新都重新比较所有节点，就会产生不必要的工作。

Vue3 编译器能够提前分析模板，知道哪些节点是动态的。

主要有三个重要优化。
1. PatchFlag：标记动态内容
Vue3 编译器会给动态节点添加标记。

例如：
<p>{{ message }}</p>


编译后的结果可以简化理解为：
createElementVNode(
  'p',
  null,
  message,
  PatchFlags.TEXT
)


其中：
PatchFlags.TEXT


告诉 Vue：
这个节点只有文本是动态的，更新时重点处理文本即可。

常见 PatchFlag：
标记	含义
TEXT	动态文本
CLASS	动态 class
STYLE	动态 style
PROPS	动态属性
FULL_PROPS	需要完整检查属性
KEYED_FRAGMENT	有 key 的动态子节点
UNKEYED_FRAGMENT	无 key 的动态子节点
这样 Vue 就不用每次都全面检查所有属性。
2. Static Hoisting：静态提升
例如：
<template>
  <div>
    <h1>固定标题</h1>
    <p>{{ message }}</p>
  </div>
</template>


h1 的内容永远不会变化。

Vue3 可以把静态节点提升到渲染函数外部，避免每次组件重新渲染都重新创建静态 VNode。

简化理解：
const _hoisted = createElementVNode(
  'h1',
  null,
  '固定标题'
)

function render() {
  return createElementVNode('div', null, [
    _hoisted,
    createElementVNode('p', null, message)
  ])
}


静态内容可以复用。
3. Block Tree：动态节点收集
这是 Vue3 编译优化中非常重要的一个机制。

假设：
<template>
  <div>
    <h1>固定标题</h1>
    <p>{{ name }}</p>
    <span>固定内容</span>
    <p>{{ age }}</p>
  </div>
</template>


普通理解是：

每次更新，都需要遍历整个 DOM 虚拟树。

但 Vue3 可以通过 Block Tree 收集动态节点。
普通 VNode 树
div

h1
静态


p
动态


span
静态



p · 动态 age
动态


Block 收集的动态节点
p（name）
需要更新

p（age）
需要更新


示意图省略了嵌套 Block、动态属性等实现细节。实际 Block Tree 收集的是动态 VNode，而不是只收集动态 DOM 文本。
这样更新时，Vue 就可以重点处理动态节点，减少对静态节点的重复遍历。

因此：

Vue3 的性能优化不仅是运行时 Diff 更聪明，还在于编译阶段提前知道哪些地方可能发生变化。
十、总结：Vue3 Diff 需要掌握哪些知识？
我帮你整理成一张知识地图。
Vue3 Diff 知识体系
Virtual DOM

使用 JavaScript 对象描述页面

Diff / Patch

比较新旧 VNode 并更新真实 DOM

节点比较

type、key、children


子节点比较

文本、数组、空节点



Keyed Diff

头尾同步、Map、LIS

编译时优化

PatchFlag、Static Hoisting、Block Tree


面试重点整理
知识点	掌握要求
什么是 Diff	必须掌握
什么是虚拟 DOM	必须掌握
key 的作用	必须掌握
Vue3 Keyed Diff 五个步骤	必须掌握
最长递增子序列 LIS	必须理解
Vue2 和 Vue3 Diff 区别	必须掌握
PatchFlag	了解原理
Block Tree	了解原理
