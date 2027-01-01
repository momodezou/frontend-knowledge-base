// 给你一个 只包含正整数 的 非空 数组 nums 。请你判断是否可以将这个数组分割成两个子集，使得两个子集的元素和相等。

/**
 * @param {number[]} nums
 * @return {boolean}
 */
function canPartition(nums: number[]) {
  // 计算数组总和
  const sum = nums.reduce((a, b) => a + b, 0);

  // 奇数无法等分
  if (sum % 2 !== 0) return false;

  const target = sum / 2;

  // 初始化 dp 数组
  const dp = new Array(target + 1).fill(false);

  dp[0] = true;

  // 遍历物品
  for (const num of nums) {

    // 倒序遍历背包容量
    for (let j = target; j >= num; j--) {
      dp[j] = dp[j] || dp[j - num];
    }

    // 提前结束
    if (dp[target]) return true;
  }

  return dp[target];
}