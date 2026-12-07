// 给定一个含有 n 个正整数的数组和一个正整数 target 。

// 找出该数组中满足其总和大于等于 target 的长度最小的 子数组 [numsl, numsl+1, ..., numsr-1, numsr] ，并返回其长度。如果不存在符合条件的子数组，返回 0 。

/**
 * @param {number} target
 * @param {number[]} nums
 * @return {number}
 */
var minSubArrayLen = function (target: number, nums: number[]) {
  const n = nums.length;
  let ans = n + 1;
  let sum = 0; // 子数组元素和
  let left = 0; // 子数组左端点
  for (let right = 0; right < n; right++) { // 枚举子数组右端点
    sum += nums[right];
    while (sum - nums[left] >= target) { // 尽量缩小子数组长度
      sum -= nums[left];
      left++; // 左端点右移
    }
    if (sum >= target) {
      ans = Math.min(ans, right - left + 1);
    }
  }
  return ans <= n ? ans : 0;
};