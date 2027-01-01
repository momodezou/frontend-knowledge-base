// 数字 n 代表生成括号的对数，请你设计一个函数，用于能够生成所有可能的并且 有效的 括号组合

function generateParenthesis(n: number): string[] {
  let res: string[] = []
  const dfs = (left: number, right: number, str: string) => {
    if (str.length === 2 * n) res.push(str)

    if (left > 0) {
      dfs(left - 1, right, `${str}(`)
    }
    if (left < right) {
      dfs(left, right - 1, `${str})`)
    }
  }
  dfs(n, n, '')

  return res
};

console.log(generateParenthesis(3));
