// 给你一个整数数组 nums ，请你找出一个具有最大和的连续子数组（子数组最少包含一个元素），返回其最大和。
// 子数组是数组中的一个连续部分。

function maxSubArray(nums: number[]): number {
  let max: number = Number.MIN_SAFE_INTEGER
  let sum = 0
  let minSum = 0

  for (let i = 0; i < nums.length; i++) {
    sum += nums[i]
    max = Math.max(max, sum - minSum)
    minSum = Math.min(minSum, sum)
  }
  return max
};

console.log((maxSubArray([-1]))); 
