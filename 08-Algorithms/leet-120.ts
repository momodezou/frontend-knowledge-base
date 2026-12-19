// 给定一个三角形 triangle ，找出自顶向下的最小路径和。
// 每一步，你可以移动到下一行中相邻的数字。更准确地说，如果你当前位于某一行的下标 i 处，那么你可以移动到下一行的下标 i 或 i + 1 处。

function minimumTotal(triangle: number[][]): number {
  let dp = new Array(triangle.length).fill(null).map(() => new Array().fill(0));
  dp[0][0] = triangle[0][0]
  for (let i = 1; i < triangle.length; i++) {
    for (let j = 0; j < triangle[i].length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] ?? Infinity, dp[i - 1][j - 1] ?? Infinity) + triangle[i][j]
    }
  }

  return Math.min(...dp[triangle.length - 1])
};

// console.log(minimumTotal([[2],[3,4],[6,5,7],[4,1,8,3]]));
console.log(minimumTotal([[1],[-5,-2],[3,6,1],[-1,2,4,-3]]));
