// 给定一个包含非负整数的 m x n 网格 grid ，请找出一条从左上角到右下角的路径，使得路径上的数字总和为最小。
// 说明：每次只能向下或者向右移动一步。

/**
 * @param {number[][]} grid
 * @return {number}
 */
function minPathSum(grid: number[][]): number {
  let m = grid.length, n = grid[0].length
  let dp = new Array(m).fill(null).map((item) => new Array(n).fill(Infinity))
  dp[0][0] = grid[0][0]

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== 0 || j !== 0) {
        dp[i][j] = Math.min(dp[i - 1]?.[j] ?? Infinity, dp[i]?.[j - 1] ?? Infinity) + grid[i][j]
      }
    }
  }
  return dp[m-1][n-1]
};

console.log(minPathSum([[1,2,3],[4,5,6]]));
