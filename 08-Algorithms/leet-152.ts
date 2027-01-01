// 给你一个整数数组 nums ，请你找出数组中乘积最大的非空连续 子数组（该子数组中至少包含一个数字），并返回该子数组所对应的乘积。
/**
 * @param {number[]} nums
 * @return {number}
 */
function maxProduct(nums: number[]) {
  const n = nums.length;

  // 定义两个状态
  const maxDp = new Array(n);
  const minDp = new Array(n);

  // 初始化
  maxDp[0] = nums[0];
  minDp[0] = nums[0];

  let result = nums[0];

  for (let i = 1; i < n; i++) {
    const num = nums[i];

    // 记录最大乘积
    maxDp[i] = Math.max(
      num,
      maxDp[i - 1] * num,
      minDp[i - 1] * num
    );

    // 记录最小乘积
    minDp[i] = Math.min(
      num,
      maxDp[i - 1] * num,
      minDp[i - 1] * num
    );

    // 更新全局最大值
    result = Math.max(result, maxDp[i]);
  }

  return result;
}