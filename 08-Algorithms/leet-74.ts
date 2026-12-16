// 给你一个满足下述两条属性的 m x n 整数矩阵：
// 每行中的整数从左到右按非严格递增顺序排列。
// 每行的第一个整数大于前一行的最后一个整数。
// 给你一个整数 target ，如果 target 在矩阵中，返回 true ；否则，返回 false 。
// 你必须编写一个时间复杂度为 O(log(m * n)) 的解决方案。

function searchMatrix(matrix: number[][], target: number): boolean {
  let m = matrix[0].length, n = matrix.length
  let left = -1, right = m * n

  while (left + 1 < right) {
    let mid = Math.floor((left + right) / 2)
    let midVal = matrix[Math.floor(mid / m)][mid % m]
    if (midVal === target) return true
    if (midVal < target) left = mid
    if (midVal > target) right = mid
  }
  return false
};

console.log(searchMatrix([[1, 3]], 1));
