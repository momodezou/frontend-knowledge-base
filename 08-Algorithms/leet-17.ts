// 给定一个仅包含数字 2-9 的字符串，返回所有它能表示的字母组合。答案可以按 任意顺序 返回。
// 给出数字到字母的映射如下（与电话按键相同）。注意 1 不对应任何字母。

function letterCombinations(digits: string): string[] {
  let numToChar: Record<number, string[]> = {
    2: ['a', 'b', 'c'],
    3: ['d', 'e', 'f'],
    4: ['g', 'h', 'i'],
    5: ['j', 'k', 'l'],
    6: ['m', 'n', 'o'],
    7: ['p', 'q', 'r', 's'],
    8: ['t', 'u', 'v'],
    9: ['w', 'x', 'y', 'z'],
  }
  if (digits.length === 0) return []

  let res: string[] = []
  const dfs = (curStr: string, i: number) => {
    if (curStr.length === digits.length) {
      res.push(curStr)
      return
    }

    for (const item of numToChar[Number(digits[i])]) {
      dfs(curStr + item, i + 1)
    }
  }

  dfs('', 0)

  return res
};

console.log(letterCombinations('23'));
