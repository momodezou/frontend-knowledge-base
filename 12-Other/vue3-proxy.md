Vue3 响应式原理是 Vue 最核心的知识点之一，也是理解 `ref`、`reactive`、`computed`、`watch` 和 Pinia 的基础。

我尽量用生活中的例子解释，再结合代码理解。你只需要先记住一句话：

**Vue3 响应式的本质就是：当数据发生变化时，Vue 能自动找到使用了这些数据的地方，并通知它们重新执行。**

# **一、先理解什么是响应式**

假设我们有一个普通 JavaScript 对象：

```
const user = {
  name: '张三',
  age: 20
}
```

现在我们修改年龄：

```
user.age = 21
```

JavaScript 不会自动通知其他地方：

- 页面需要更新。
- 某个计算结果需要重新计算。
- 某个函数需要重新执行。

因为普通 JavaScript 对象没有这种自动通知机制。

但是 Vue 不一样。

```
<script setup>
import { ref } from 'vue'

const age = ref(20)

function changeAge() {
  age.value = 21
}
</script>

<template>
  <div>年龄：{{ age }}</div>
  <button @click="changeAge">修改年龄</button>
</template>
```

当我们点击按钮：

1. `age.value` 从 20 变成 21。
2. Vue 检测到数据发生变化。
3. Vue 找到依赖这个数据的页面。
4. Vue 通知页面重新渲染。
5. 页面显示 21。

这就是响应式。

可以把它理解成一个自动通知系统。

## **响应式的核心流程**

**响应式数据**

age.value = 20

**依赖收集（Track）**

记录哪些地方使用了 age

**修改数据**

age.value = 21

**触发更新（Trigger）**

找到之前记录的依赖

**重新执行相关逻辑**

页面更新、计算属性重新计算等

这里有两个特别重要的概念：

- Track：依赖收集。
- Trigger：触发更新。

理解这两个概念，基本就理解了 Vue3 响应式原理的一半。

# **二、Vue3 是如何实现响应式的？**

Vue3 主要使用 JavaScript 的 `Proxy` 实现对象的响应式。

先认识一下 `Proxy`。

## **1. Proxy 是什么？**

`Proxy` 可以理解为给一个对象安装一个代理人。

以后你访问对象属性、修改对象属性，都可以先经过这个代理人。

例如：

```
const user = {
  name: '张三'
}

const proxyUser = new Proxy(user, {
  get(target, key) {
    console.log('有人读取了属性：', key)
    return target[key]
  },

  set(target, key, value) {
    console.log('有人修改了属性：', key)

    target[key] = value

    return true
  }
})

console.log(proxyUser.name)

proxyUser.name = '李四'
```

输出：

```
有人读取了属性：name
张三

有人修改了属性：name
```

注意：

- `get`：读取属性时触发。
- `set`：修改属性时触发。

这就是 Vue3 能够知道数据什么时候被读取、什么时候被修改的基础。

## **2. Vue3 如何利用 Proxy 实现响应式？**

我们用一个简化版的 Vue 响应式逻辑来理解。

```
const user = {
  name: '张三',
  age: 20
}

const proxyUser = new Proxy(user, {
  get(target, key) {
    // 读取数据时，收集依赖
    track(target, key)

    return target[key]
  },

  set(target, key, value) {
    // 修改数据
    target[key] = value

    // 通知依赖更新
    trigger(target, key)

    return true
  }
})
```

这里最重要的是：

```
track(target, key)
```

和：

```
trigger(target, key)
```

我们接着理解。

# **三、什么是依赖收集（Track）？**

假设有这样一段代码：

```
const state = reactive({
  count: 0
})

const double = computed(() => {
  return state.count * 2
})
```

`computed` 需要知道自己依赖了哪些数据。

当它执行：

```
state.count * 2
```

实际上访问了：

```
state.count
```

Vue 就会记录：

> double 这个计算属性依赖 state.count。

这就是依赖收集。

你可以把它想象成一个订阅登记表。

**依赖登记表（简化示意）**

**state.count**

被哪些地方使用？

computed double

已订阅

页面模板

已订阅

watchEffect

已订阅

这是帮助理解的示意图，实际依赖关系由 Vue 内部的依赖数据结构管理。

当 `state.count` 发生变化时，Vue 就知道应该通知哪些地方。

那么 Vue 是如何保存这些依赖的？

内部有一个非常重要的数据结构：

```
WeakMap
  └── target
       └── Map
            └── key
                 └── Set
                      └── effect
```

通俗理解：

| 数据结构    | 作用              |
| ------- | --------------- |
| WeakMap | 记录哪些对象有响应式依赖    |
| Map     | 记录对象的哪个属性有依赖    |
| Set     | 记录具体有哪些函数依赖这个属性 |

例如：

```
state.count
state.name
```

它们会分别建立对应的依赖关系。

注意：这只是概念结构。Vue3 实际实现中还包含依赖清理、调度和优化等机制。

# **四、什么是触发更新（Trigger）？**

继续上面的例子：

```
state.count = 10
```

这时候 Proxy 的 `set` 拦截器就会被触发。

Vue 会找到之前登记的依赖：

```
state.count
  ├── computed double
  ├── 页面模板
  └── watchEffect
```

然后通知它们进行更新。

这就是 Trigger。

举个生活中的例子：

- Track：你订阅了某个公众号。
- Trigger：公众号发布了新文章。
- Update：系统通知所有订阅者。

因此：

**Track 负责记录谁关心这个数据，Trigger 负责在数据变化时通知这些人。**

这就是 Vue3 响应式系统最核心的工作机制。

# **五、ref 和 reactive 有什么区别？**

这是日常开发中最常用的两个 API。

它们都可以创建响应式数据，但实现方式有所不同。

## **1. reactive**

`reactive` 主要用于创建对象类型的响应式数据。

```
import { reactive } from 'vue'

const user = reactive({
  name: '张三',
  age: 20
})

user.age = 21
```

特点：

- 返回一个 Proxy 代理对象。
- 直接通过属性访问和修改。
- 支持对象、数组以及其他可代理对象。
- 默认深层响应式，嵌套对象也会被转换为响应式代理。

例如：

```
const user = reactive({
  name: '张三',
  info: {
    age: 20
  }
})

user.info.age = 21
```

嵌套的 `info` 也具有响应式。

## **2. ref**

`ref` 可以用于基本数据类型，也可以用于对象类型。

```
import { ref } from 'vue'

const count = ref(0)

count.value = 10
```

为什么需要 `.value`？

因为 ref 实际上可以理解为创建了一个包装对象：

```
const count = {
  value: 0
}
```

当然，这只是帮助理解的简化示意。真正的 Ref 内部还有依赖管理等逻辑。

当访问：

```
count.value
```

Vue 可以通过 getter 收集依赖。

当修改：

```
count.value = 10
```

Vue 可以通过 setter 触发更新。

## **3. 两者对比**

| 对比       | reactive | ref                 |
| -------- | -------- | ------------------- |
| 主要用途     | 对象、数组    | 基本类型和对象             |
| 底层机制     | Proxy    | Ref 的 getter/setter |
| 访问数据     | 直接访问属性   | `.value`            |
| 是否深层响应式  | 是        | 对象值默认会转换为深层响应式      |
| 是否方便整体替换 | 不方便      | 方便                  |

实际开发中，我建议：

```
// 基本类型：优先 ref
const count = ref(0)
const name = ref('张三')

// 对象类型：可以使用 reactive
const user = reactive({
  name: '张三',
  age: 20
})

// 需要整体替换对象：使用 ref
const userInfo = ref({
  name: '张三',
  age: 20
})

userInfo.value = {
  name: '李四',
  age: 25
}
```

还有一个容易踩的坑：

```
const user = reactive({
  name: '张三'
})

let { name } = user

name = '李四'
```

这样不会修改 `user.name`，因为解构出来的是普通变量，已经脱离了原来的响应式属性访问。

如果希望解构后仍然保持响应式，可以使用：

```
import { reactive, toRefs } from 'vue'

const user = reactive({
  name: '张三',
  age: 20
})

const { name, age } = toRefs(user)
```

# **六、computed 为什么也是响应式的？**

`computed` 叫计算属性。

例如：

```
const price = ref(100)
const quantity = ref(2)

const total = computed(() => {
  return price.value * quantity.value
})
```

当：

```
price.value = 200
```

`total` 会自动变成 400。

它的原理是什么？

其实就是：

1. 执行计算函数。
2. 收集函数内部依赖的响应式数据。
3. 当依赖的数据变化时，将计算属性标记为需要重新计算。
4. 下次读取计算属性时，重新执行计算函数。

这里有一个非常重要的知识点：

**computed 具有缓存机制。**

例如：

```
const count = ref(10)

const double = computed(() => {
  console.log('执行计算')

  return count.value * 2
})

console.log(double.value)
console.log(double.value)
console.log(double.value)
```

输出：

```
执行计算
20
20
20
```

计算函数只执行了一次。

当 `count` 发生变化后，计算属性会变成 dirty（脏状态），下次读取时才重新计算。

这就是 computed 的缓存机制。

# **七、watch 和 watchEffect 又是什么？**

它们也是基于响应式依赖实现的。

但和 computed 有区别。

## **1. watch**

`watch` 用于监听指定的数据变化，并执行回调。

```
const count = ref(0)

watch(count, (newValue, oldValue) => {
  console.log('新值：', newValue)
  console.log('旧值：', oldValue)
})

count.value = 10
```

特点：

- 需要明确指定监听目标。
- 可以获取新值和旧值。
- 默认惰性监听，数据变化时才执行回调（除非配置 `immediate`）。

适合：

- 请求接口。
- 监听表单变化。
- 监听某个业务状态。
- 执行一些副作用操作。

## **2. watchEffect**

`watchEffect` 不需要指定监听目标。

Vue 会自动收集回调内部使用的响应式数据。

```
const count = ref(0)
const name = ref('张三')

watchEffect(() => {
  console.log(count.value)
  console.log(name.value)
})
```

它会自动知道自己依赖：

```
count
name
```

当这两个数据任意一个发生变化时，就会重新执行。

两者区别：

| 对比     | watch     | watchEffect |
| ------ | --------- | ----------- |
| 指定监听目标 | 需要        | 不需要         |
| 自动收集依赖 | 否（按指定源监听） | 是           |
| 获取新旧值  | 支持        | 不提供         |
| 默认执行时机 | 数据变化时     | 创建时立即执行     |

# **八、Vue3 为什么使用 Proxy，而不是 Vue2 的 Object.defineProperty？**

这是面试中非常常见的问题。

Vue2 主要使用：

```
Object.defineProperty()
```

Vue3 主要使用：

```
new Proxy()
```

两者最大的区别在于拦截能力。

例如：

```
const user = {
  name: '张三'
}
```

Vue2 的 `Object.defineProperty` 需要针对已有属性逐个定义 getter/setter。

而 Vue3 的 `Proxy` 可以直接代理整个对象，拦截对象属性的读取和修改等操作。

对比一下：

| 对比     | Vue2                  | Vue3        |
| ------ | --------------------- | ----------- |
| 核心机制   | Object.defineProperty | Proxy       |
| 代理方式   | 针对对象属性                | 代理整个对象      |
| 新增属性检测 | 需要特殊处理                | 可以直接拦截      |
| 删除属性检测 | 需要特殊处理                | 可以直接拦截      |
| 数组索引变化 | 存在检测限制                | 可以直接拦截相关操作  |
| 性能优化   | 属性级响应式转换              | 按需代理、依赖追踪优化 |

例如 Vue2 中：

```
this.user.age = 20
```

新增属性不能自动被检测，需要：

```
this.$set(this.user, 'age', 20)
```

而 Vue3 中：

```
const user = reactive({})

user.age = 20
```

就可以正常触发响应式更新。

# **九、把整个 Vue3 响应式原理串起来**

现在我们把上面所有知识点整合一下。

假设有一个 Vue 页面：

```
<script setup>
import { ref, computed, watch } from 'vue'

const count = ref(0)

const double = computed(() => {
  return count.value * 2
})

watch(count, (newValue) => {
  console.log('count 发生变化：', newValue)
})

function add() {
  count.value++
}
</script>

<template>
  <div>原始值：{{ count }}</div>
  <div>计算结果：{{ double }}</div>

  <button @click="add">增加</button>
</template>
```

点击按钮时，整个过程是这样的：

## **一次 count++ 背后发生了什么？**

1. **执行 add()**
   ```
   count.value++
   ```
2. **触发 ref 的 setter**

   Vue 检测到 count 的值发生变化。
3. **查找依赖**

   找到 computed、watch 和页面渲染所依赖的 count。
4. **通知依赖更新**

   computed 标记为需要重新计算，watch 被调度执行，组件安排重新渲染。
5. **重新计算和渲染**

   页面读取 double 时重新计算，最终显示最新数据。

这里再补充一个实际开发中很重要的细节：

Vue 通常不会在每次修改响应式数据时立即同步更新 DOM，而是会对组件更新任务进行调度和批处理。

例如：

```
count.value++
count.value++
count.value++
```

同一个更新周期内，Vue 通常会合并组件更新，避免不必要的重复渲染。

如果希望等待 DOM 更新完成后再执行某些操作，可以使用：

```
import { nextTick } from 'vue'

count.value++

await nextTick()

// 此时可以读取更新后的 DOM
```

# **十、最后总结：记住这 6 个关键词**

| 关键词      | 通俗理解         |
| -------- | ------------ |
| Proxy    | 给对象安装一个代理人   |
| ref      | 给数据套一个响应式包装  |
| Track    | 记录谁使用了这个数据   |
| Trigger  | 数据变化时通知相关依赖  |
| computed | 带缓存的响应式计算    |
| watch    | 监听数据变化并执行副作用 |

**如果面试官问你：Vue3 响应式原理是什么？**

可以这样回答：

> Vue3 主要通过 Proxy 实现对象的响应式，通过 getter 和 setter 实现 ref 的响应式。
>
> 当组件渲染、computed 或 watchEffect 等响应式副作用读取数据时，Vue 会进行依赖收集，也就是 Track，记录当前数据和副作用之间的关系。
>
> 当数据发生变化时，Vue 通过 Trigger 找到对应的依赖，通知相关副作用重新执行，从而实现页面自动更新。
>
> 同时 Vue 还通过依赖清理、调度队列、批量更新等机制优化响应式系统的性能。
