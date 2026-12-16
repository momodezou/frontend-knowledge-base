// 设计一个支持 push ，pop ，top 操作，并能在常数时间内检索到最小元素的栈。

// 实现 MinStack 类:

// MinStack() 初始化堆栈对象。
// void push(int value) 将元素 value 推入堆栈。
// void pop() 删除堆栈顶部的元素。
// int top() 获取堆栈顶部的元素。
// int getMin() 获取堆栈中的最小元素。

class MinStack {
    stack: number[][]
    constructor() {
        this.stack = [[0, Infinity]]
    }

    push(value: number): void {
        this.stack.push([value, Math.min(value, this.getMin())])
    }

    pop(): void {
        this.stack.pop()
    }

    top(): number {
        return this.stack[this.stack.length - 1][0]
    }

    getMin(): number {
        return this.stack[this.stack.length - 1][1]
    }
}
