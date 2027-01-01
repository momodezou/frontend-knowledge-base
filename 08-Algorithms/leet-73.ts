// 给定一个 m x n 的矩阵，如果一个元素为 0 ，则将其所在行和列的所有元素都设为 0 。请使用 原地 算法。
function setZeroes(matrix: number[][]): void {
  let hangZero: number[] = []
  let lieZero: number[] = []

  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < matrix[0].length; j++) {
      if (matrix[i][j] === 0) {
        hangZero.push(i)
        lieZero.push(j)
      }
    }
  }
  console.log(hangZero, lieZero);

  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < matrix[0].length; j++) {
      if (hangZero.includes(i) || lieZero.includes(j)) {
        matrix[i][j] = 0
      }
    }
  }
  console.log(matrix);

};

setZeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]])
