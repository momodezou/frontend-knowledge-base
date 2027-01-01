
// 给你一个整数 n ，返回 和为 n 的完全平方数的最少数量 。
// 完全平方数 是一个整数，其值等于另一个整数的平方；换句话说，其值等于一个整数自乘的积。例如，1、4、9 和 16 都是完全平方数，而 3 和 11 不是

/**
 * @param {number} n
 * @return {number}
 */
function numSquares(n: number) {
  // 初始化 dp 数组
  const dp = new Array(n + 1).fill(Infinity);

  dp[0] = 0;

  // 遍历目标整数
  for (let i = 1; i <= n; i++) {

    // 遍历所有可用的完全平方数
    for (let j = 1; j * j <= i; j++) {
      dp[i] = Math.min(
        dp[i],
        dp[i - j * j] + 1
      );
    }
  }

  return dp[n];
}