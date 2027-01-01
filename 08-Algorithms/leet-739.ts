// 给定一个整数数组 temperatures ，表示每天的温度，返回一个数组 answer ，其中 answer[i] 是指对于第 i 天，下一个更高温度出现在几天后。如果气温在这之后都不会升高，请在该位置用 0 来代替
/**
 * @param {number[]} temperatures
 * @return {number[]}
 */
function dailyTemperatures(temperatures: number[]) {
  const n = temperatures.length;

  // 初始化结果数组
  const result = new Array(n).fill(0);

  // 单调栈，存储下标
  const stack = [];

  for (let i = 0; i < n; i++) {

    // 当前温度大于栈顶对应的温度
    while (
      stack.length > 0 &&
      temperatures[i] > temperatures[stack[stack.length - 1]]
    ) {
      // 弹出之前等待升温的日期
      const index = stack.pop() as number;

      // 计算等待天数
      result[index] = i - index;
    }

    // 当前日期入栈
    stack.push(i);
  }

  return result;
}