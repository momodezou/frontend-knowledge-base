// 给你一个整数数组 nums ，数组中的元素 互不相同 。返回该数组所有可能的子集（幂集）。
// 解集 不能 包含重复的子集。你可以按 任意顺序 返回解集。

function subsets(nums: number[]): number[][] {
  let res: number[][] = [[]]

  const dfs = (pre: number[], index: number) => {
    res.push(pre)
    if (index === nums.length) return
    for (let i = index; i < nums.length; i++) {
      dfs([...pre, nums[i]], i + 1)
    }
  }

  for (let i = 0; i < nums.length; i++) {
    dfs([nums[i]], i + 1)
  }

  return res
};

console.log(subsets([0]));
