// 给定一个 n × n 的二维矩阵 matrix 表示一个图像。请你将图像顺时针旋转 90 度。
// 你必须在 原地 旋转图像，这意味着你需要直接修改输入的二维矩阵。请不要 使用另一个矩阵来旋转图像。

var rotate = function (matrix: number[][]) {
  const n = matrix.length;
  // 第一步：转置
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) { // 遍历对角线下方元素
      const tmp = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = tmp;
    }
  }

  // 第二步：行翻转
  for (const row of matrix) {
    row.reverse();
  }
};
