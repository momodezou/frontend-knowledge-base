Vue3 的 `effect`（副作用函数）是理解 Vue3 响应式原理最关键的一个知识点。

前面我们学习了：

- `Proxy`：拦截对象属性的读取和修改。
- `Track`：依赖收集。
- `Trigger`：触发更新。

但这里还有一个问题：

**Vue 收集的依赖到底是什么？数据变化后，Vue 又要通知谁重新执行？**

答案就是：**effect（响应式副作用）。**

先记住一句话：

> effect 就是一个会自动记录自己使用了哪些响应式数据，并且在这些数据发生变化时重新执行的函数。

# **一、先通过一个生活例子理解 effect**

假设你开了一家奶茶店。

你有一个数据：

```
const milkTeaCount = 10
```

现在你需要做两件事情：

1. 根据奶茶数量计算今日销售额。
2. 在页面上展示当前奶茶数量。

这两个地方都依赖 `milkTeaCount`。

你可以把它们理解为两个订阅者：

**奶茶店的数据订阅关系**

**milkTeaCount = 10**

被多个地方使用的数据

**计算销售额**

依赖 milkTeaCount

**页面展示数量**

依赖 milkTeaCount

数量发生变化时，通知相关订阅者

**重新执行相关逻辑**

如果奶茶数量从 10 变成 20：

- 销售额需要重新计算。
- 页面需要重新展示。

Vue3 的 effect 就是管理这些自动执行逻辑的机制。

例如：

```
const state = reactive({
  milkTeaCount: 10
})

// effect A：依赖奶茶数量
function effectA() {
  console.log('销售额：', state.milkTeaCount * 15)
}

// effect B：也依赖奶茶数量
function effectB() {
  console.log('奶茶数量：', state.milkTeaCount)
}
```

上面两个函数本身只是普通函数。

但如果它们在 Vue 的响应式追踪环境中执行，就可以成为响应式副作用。

当数据发生变化时，Vue 就可以自动重新执行它们。

这就是 effect 的核心思想。

# **二、effect 到底是什么？**

我们用 Vue 的 `watchEffect` 来观察一下。

```
import { reactive, watchEffect } from 'vue'

const state = reactive({
  count: 0
})

watchEffect(() => {
  console.log('当前 count：', state.count)
})
```

运行结果：

```
当前 count：0
```

然后修改数据：

```
state.count = 1
```

输出：

```
当前 count：1
```

再修改：

```
state.count = 2
```

输出：

```
当前 count：2
```

你会发现：

我们没有手动调用 `watchEffect`，但是里面的函数自动重新执行了。

这就是响应式副作用。

注意区分：

- `watchEffect()`：Vue 提供给开发者使用的 API。
- `ReactiveEffect`：Vue 内部管理响应式副作用的核心机制。
- `effect`：我们经常用来描述这种响应式执行机制的概念，也可以指底层的 effect API。

三者有关联，但不是完全相同的东西。

# **三、effect 是如何实现依赖收集的？**

这是最重要的部分。

我们先看一个简化版的 Vue 响应式实现。

## **1. 首先定义一个 activeEffect**

```
let activeEffect = null
```

这个变量是什么意思？

你可以把它理解成一个**当前正在执行的副作用函数的记录器**。

例如：

```
watchEffect(() => {
  console.log(state.count)
})
```

当这个函数开始执行时，Vue 会记录：

```
activeEffect = 当前执行的副作用函数
```

这样，当函数读取：

```
state.count
```

Vue 就知道：

> 当前这个副作用函数使用了 count，需要建立依赖关系。

## **2. effect 执行时，记录当前函数**

我们自己模拟一个简化版的 effect：

```
let activeEffect = null

function effect(fn) {
  const runner = () => {
    activeEffect = runner

    fn()

    activeEffect = null
  }

  // 首次执行
  runner()

  return runner
}
```

这里有几个关键点：

**第一：接收一个函数。**

```
function effect(fn)
```

这个 `fn` 就是我们需要自动追踪依赖的业务函数。

**第二：首次执行。**

```
runner()
```

为什么要立即执行？

因为只有执行函数，Vue 才知道这个函数读取了哪些响应式数据。

**第三：记录当前副作用。**

```
activeEffect = runner
```

告诉 Vue：

> 现在正在执行的函数是 runner，接下来读取的响应式数据都需要记录到它的依赖关系中。

## **3. 读取数据时，进行依赖收集**

接下来看看 Proxy：

```
const state = new Proxy(
  {
    count: 0
  },
  {
    get(target, key) {
      track(target, key)

      return target[key]
    },

    set(target, key, value) {
      target[key] = value

      trigger(target, key)

      return true
    }
  }
)
```

当我们执行：

```
effect(() => {
  console.log(state.count)
})
```

实际发生了什么？

执行顺序：

1. 调用 `effect()`。
2. 设置 `activeEffect`。
3. 执行传入的函数。
4. 读取 `state.count`。
5. 触发 Proxy 的 `get`。
6. 执行 `track()`。
7. 记录当前 effect 对 count 的依赖。

我们可以把依赖收集简化成：

```
const bucket = new WeakMap()

function track(target, key) {
  // 没有正在执行的 effect，不需要收集
  if (!activeEffect) return

  // 获取当前对象对应的依赖表
  let depsMap = bucket.get(target)

  if (!depsMap) {
    depsMap = new Map()
    bucket.set(target, depsMap)
  }

  // 获取当前属性对应的依赖集合
  let effects = depsMap.get(key)

  if (!effects) {
    effects = new Set()
    depsMap.set(key, effects)
  }

  // 收集当前 effect
  effects.add(activeEffect)
}
```

这段代码可能看起来有点复杂，我们用一个结构图理解。

**Vue 依赖收集结构（简化示意）**

**WeakMap**

保存响应式对象与依赖的对应关系

**Map**

区分对象的不同属性

**Set**

存放依赖这个属性的 effect

**effect A**

已收集

**effect B**

已收集

例如：

```
effect(() => {
  console.log(state.count)
})

effect(() => {
  console.log(state.count * 2)
})
```

两个 effect 都读取了 `state.count`。

因此，count 对应的 Set 中就会有两个副作用函数。

## **4. 修改数据时，触发 effect**

接下来，当我们执行：

```
state.count = 10
```

Proxy 的 `set` 就会执行：

```
trigger(target, key)
```

简化实现：

```
function trigger(target, key) {
  const depsMap = bucket.get(target)

  if (!depsMap) return

  const effects = depsMap.get(key)

  if (!effects) return

  effects.forEach(effect => {
    effect()
  })
}
```

它做了什么？

1. 找到当前对象的依赖表。
2. 找到 count 属性对应的依赖集合。
3. 遍历集合中的 effect。
4. 重新执行这些函数。

这样就完成了整个过程。

**读取数据时 Track，修改数据时 Trigger。**

# **四、把 effect、Track、Trigger 串起来**

我们用一个完整的例子看一下。

```
const state = new Proxy(
  { count: 0 },
  {
    get(target, key) {
      track(target, key)
      return target[key]
    },

    set(target, key, value) {
      target[key] = value
      trigger(target, key)
      return true
    }
  }
)

effect(() => {
  console.log('当前数量：', state.count)
})
```

执行：

```
state.count = 10
```

整个过程：

## **effect 完整执行流程**

1. **执行 effect()**

   把业务函数注册为响应式副作用。
2. **设置 activeEffect**

   Vue 记录当前正在执行的 effect。
3. **读取 state.count**

   Proxy 的 get 被触发。
4. **执行 track()**

   将当前 effect 收集到 count 对应的依赖集合。
5. **修改 state.count = 10**

   Proxy 的 set 被触发。
6. **执行 trigger()**

   找到 count 对应的依赖集合。
7. **重新执行 effect**

   输出最新的数量。

到这里，你应该能理解：

effect 并不是一个神秘的 API，而是 Vue 用来管理和执行响应式逻辑的核心机制。

# **五、Vue3 中哪些地方使用了 effect？**

这部分非常重要，因为我们平时写 Vue 代码，其实一直在间接使用 effect。

主要有三个地方。

## **1. watchEffect 使用 effect**

```
const count = ref(0)

watchEffect(() => {
  console.log(count.value)
})
```

它的特点：

- 创建时立即执行。
- 自动收集函数内部读取的响应式依赖。
- 依赖发生变化时重新执行。

可以理解为：开发者自己创建了一个响应式副作用。

## **2. computed 使用 effect**

```
const count = ref(10)

const double = computed(() => {
  return count.value * 2
})
```

computed 内部也需要追踪依赖。

例如：

```
count.value = 20
```

Vue 知道 double 依赖 count，因此会让 computed 失效，等待下一次读取时重新计算。

这里有个区别：

普通 effect 通常在创建时立即执行，而 computed 是惰性计算的，通常在首次读取时才计算。

并且 computed 有缓存，不会每次读取都重新计算。

## **3. Vue 组件渲染使用 effect**

这是最值得理解的地方。

例如：

```
<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div>{{ count }}</div>
  <button @click="count++">
    增加
  </button>
</template>
```

你可能会想：

我们没有写 `watchEffect`，为什么页面也会自动更新？

因为 Vue 在内部为组件创建了一个负责渲染更新的响应式副作用。

可以简化理解为：

```
effect(() => {
  // 执行组件渲染
  renderComponent()

  // 渲染过程中读取 count
  // 自动收集 count 的依赖
})
```

当：

```
count.value++
```

Vue 就会知道：

> 这个组件的渲染依赖 count，需要安排组件重新更新。

所以页面就会更新。

**组件渲染与 effect 的关系**

**组件 Render Effect**

执行组件渲染函数

**读取 count、name、list 等响应式数据**

自动 Track

**建立组件与数据之间的依赖关系**

数据变化时 Trigger

**调度组件更新，重新渲染**

这也解释了为什么 Vue 不需要我们手动操作 DOM。

Vue 已经通过组件的 Render Effect 建立了数据与页面之间的关系。

# **六、一个重要问题：effect 为什么需要清理依赖？**

这是稍微深入一点的知识，也是理解 Vue3 源码很重要的地方。

看一个例子：

```
const state = reactive({
  ok: true,
  name: '张三',
  age: 20
})

watchEffect(() => {
  if (state.ok) {
    console.log(state.name)
  } else {
    console.log(state.age)
  }
})
```

第一次执行：

```
state.ok === true
```

执行的是：

```
console.log(state.name)
```

因此，当前 effect 依赖：

```
state.ok
state.name
```

接下来：

```
state.ok = false
```

effect 重新执行。

这次执行的是：

```
console.log(state.age)
```

那么问题来了：

现在 effect 应该依赖哪些数据？

正确答案是：

```
state.ok
state.age
```

不应该继续依赖 `state.name`。

因此 Vue 需要在 effect 重新执行时，清理旧的依赖关系，再根据本次执行实际读取的数据建立新的依赖关系。

**动态依赖变化示意**

第一次执行：ok = true

**已收集的依赖**

- state.ok
- state.name

修改 state.ok = false

重新执行 effect

清理不再使用的依赖

\- state.name ~~移除~~

第二次执行：ok = false

**最新依赖**

- state.ok
- state.age

这就是为什么 Vue 的依赖收集不能只是简单地往 Set 里面添加函数，还需要处理旧依赖的清理。

# **七、effect 为什么还需要 Scheduler（调度器）？**

我们再看一个例子：

```
const count = ref(0)

watchEffect(() => {
  console.log(count.value)
})

count.value++
count.value++
count.value++
```

如果每次数据修改都立即重新执行 effect，就可能产生多次不必要的计算和更新。

Vue 因此提供了调度机制。

可以简单理解为：

> 数据变化时，不一定立即执行副作用，而是先把更新任务放入队列，合适的时候再统一执行。

例如 Vue 组件更新通常会进行批量调度。

这样可以减少重复渲染，提高性能。

不过要注意：

- `watchEffect` 默认使用 pre 调度。
- `watchEffect` 可以通过 `flush: 'sync'` 改成同步执行。
- 组件更新会被调度和合并。
- computed 有自己的失效和重新计算机制。

例如：

```
watchEffect(
  () => {
    console.log(count.value)
  },
  {
    flush: 'sync'
  }
)
```

这样副作用就会同步执行，而不是采用默认的调度时机。

# **八、把 effect 与 Vue3 常用 API 联系起来**

这张表建议记住：

| Vue API       | 与 effect 的关系           |
| ------------- | ---------------------- |
| `watchEffect` | 自动收集依赖的副作用             |
| `watch`       | 监听指定数据源，触发回调           |
| `computed`    | 惰性计算、带缓存的响应式副作用        |
| 组件渲染          | Vue 内部使用 Render Effect |
| Pinia         | 通过 Vue 响应式系统实现状态更新     |

特别注意：`watch` 的回调并不是简单地把回调函数作为普通 effect 自动收集所有读取的数据。它主要追踪你指定的监听源。

# **九、最后做一个小练习**

通过下面这个交互实验，看看自己是否理解了 effect 的依赖变化。

## **Effect 动态依赖模拟器**

模拟前面 watchEffect 的条件依赖收集过程。

**当前条件**

state.ok

false

切换 ok

state.name：张三

修改 name

state.age：20

修改 age

**当前 effect 执行结果**

# **20**

相当于执行：console.log(state.age)

**依赖关系**

state.ok

state.name 未依赖

state.age 已依赖

**执行日志**

Trigger：ok 变为 false

清理旧依赖，重新执行 effect

Track：收集 ok 和 age

effect 首次执行：读取 ok 和 name

重置实验

这是用于理解依赖关系的模拟器，不是实际运行 Vue 内部的 ReactiveEffect。

## **十、面试时如何回答 effect？**

你可以这样回答：

> Effect 是 Vue3 响应式系统中的副作用机制。
>
> 它本质上是一个能够被 Vue 追踪和重新执行的函数。
>
> 当 effect 执行时，Vue 会设置当前活动的 effect。函数内部读取响应式数据时，通过 Proxy 的 getter 或 Ref 的 getter 触发 Track，将当前 effect 收集到对应依赖中。
>
> 当响应式数据发生变化时，通过 Trigger 找到相关依赖，再通过调度器安排 effect 重新执行。
>
> 在重新执行时，Vue 还会清理不再使用的旧依赖，重新建立当前执行路径上的依赖关系。
>
> Vue 的 watchEffect、computed 和组件渲染，都建立在这套响应式副作用机制之上。
