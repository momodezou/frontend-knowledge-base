// 给定一个不含重复数字的数组 nums ，返回其 所有可能的全排列 。你可以 按任意顺序 返回答案。
function permute(nums: number[]): number[][] {
  let res: number[][] = []
  const dfs = (cur: number[]) => {
    if (cur.length === nums.length) {
      res.push(cur)
      return
    }
    for (const item of nums) {
      if (!cur.includes(item)) {
        dfs([...cur, item])
      }
    }
  }

  dfs([])
  return res
};

console.log(permute([1, 2, 3]));
