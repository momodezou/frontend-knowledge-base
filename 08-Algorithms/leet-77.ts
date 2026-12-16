// 给定两个整数 n 和 k，返回范围 [1, n] 中所有可能的 k 个数的组合。
// 你可以按 任何顺序 返回答案。

function combine(n: number, k: number): number[][] {
  let res: number[][] = []

  const dfs = (cur: number[], i: number) => {
    if (cur.length === k) {
      res.push(cur)
      return
    }
    for (let j = i + 1; j < n + 1; j++) {
      dfs([...cur, j], j)
    }
  }

  for (let i = 1; i < n + 1; i++) {
    dfs([i], i)
  }

  return res
};

console.log(combine(1, 1));
