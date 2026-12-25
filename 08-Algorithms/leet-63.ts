// 给定一个 m x n 的整数数组 grid。一个机器人初始位于 左上角（即 grid[0][0]）。机器人尝试移动到 右下角（即 grid[m - 1][n - 1]）。机器人每次只能向下或者向右移动一步。
// 网格中的障碍物和空位置分别用 1 和 0 来表示。机器人的移动路径中不能包含 任何 有障碍物的方格。
// 返回机器人能够到达右下角的不同路径数量。
// 测试用例保证答案小于等于 2 * 109。

function uniquePathsWithObstacles(obstacleGrid: number[][]): number {
  if (obstacleGrid[0][0] === 1) return 0
  let m = obstacleGrid.length, n = obstacleGrid[0].length
  let dp = new Array(m).fill(null).map(item => new Array(n).fill(0))
  dp[0][0] = 1

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || obstacleGrid[i][j] === 1) continue
      dp[i][j] = (dp[i]?.[j - 1] || 0) + (dp[i - 1]?.[j] || 0)
    }
  }
  return dp[m - 1][n - 1]
};

console.log((uniquePathsWithObstacles([[0, 1], [0, 0]])));
