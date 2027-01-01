// 给你两个单词 word1 和 word2， 请返回将 word1 转换成 word2 所使用的最少操作数  。
// 你可以对一个单词进行如下三种操作：
// 插入一个字符
// 删除一个字符
// 替换一个字符

/**
 * @param {string} word1
 * @param {string} word2
 * @return {number}
 */
function minDistance(word1: string, word2: string) {
  const m = word1.length;
  const n = word2.length;

  // 1. 创建二维 DP 数组
  const dp = Array.from(
    { length: m + 1 },
    () => Array(n + 1).fill(0)
  );

  // 2. 初始化第一列，全部删除
  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
  }

  // 3. 初始化第一行，全部插入
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  // 4. 状态转移
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {

      // 当前字符相同
      if (word1[i - 1] === word2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        // 当前字符不同
        dp[i][j] = Math.min(
          dp[i - 1][j],     // 删除
          dp[i][j - 1],     // 插入
          dp[i - 1][j - 1]  // 替换
        ) + 1;
      }
    }
  }

  // 5. 返回最终结果
  return dp[m][n];
}