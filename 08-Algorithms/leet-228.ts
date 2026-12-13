// 给定一个  无重复元素 的 有序 整数数组 nums 。

// 区间 [a,b] 是从 a 到 b（包含）的所有整数的集合。

// 返回 恰好覆盖数组中所有数字 的 最小有序 区间范围列表 。也就是说，nums 的每个元素都恰好被某个区间范围所覆盖，并且不存在属于某个区间但不属于 nums 的数字 x 。

// 列表中的每个区间范围 [a,b] 应该按如下格式输出：

// "a->b" ，如果 a != b
// "a" ，如果 a == b

/**
 * @param {number[]} nums
 * @return {string[]}
 */
var summaryRanges = function (nums: number[]) {
  let res = []
  let i = 0
  let numsSet = new Set(nums)

  while (i < nums.length) {
    let j = nums[i] + 1
    let index = i
    while (numsSet.has(j)) {
      j++
      index++
    }

    res.push(j === nums[i] + 1 ? `${nums[i]}` : `${nums[i]}->${j - 1}`)
    i = index + 1
  }

  return res
};

console.log(summaryRanges([0,1,2,4,5,7]));
