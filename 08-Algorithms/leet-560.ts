// 给你一个整数数组 nums 和一个整数 k ，请你统计并返回 该数组中和为 k 的子数组的个数 。
// 子数组是数组中元素的连续非空序列。

function subarraySum(nums: number[], k: number): number {
  let count = 0
  let map = new Map()
  map.set(0, 1)
  let sum = 0
  for (const num of nums) {
    sum += num
    if (map.has(sum - k)) {
      count += map.get(sum - k)
    }
    map.set(sum, (map.get(sum) || 0) + 1)
  }

  return count
};

console.log(subarraySum([-1, -1, 1], 0));
console.log(subarraySum([1, 2, 3], 3));
