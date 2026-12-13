// 给定一个未排序的整数数组 nums ，找出数字连续的最长序列（不要求序列元素在原数组中连续）的长度。
// 请你设计并实现时间复杂度为 O(n) 的算法解决此问题。

/**
 * @param {number[]} nums
 * @return {number}
 */
var longestConsecutive = function (nums: number[]) {
  let numsSet = new Set(nums)
  let max = 0

  for (const num of numsSet) {
    let x = num
    if (numsSet.has(x - 1)) continue

    let y = num
    while (numsSet.has(y + 1)) {
      y++
    }

    max = Math.max(max, y - x + 1)
  }

  return max
};

console.log(longestConsecutive([100,4,200,1,3,2]));
