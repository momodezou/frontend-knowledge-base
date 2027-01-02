// 给你一个整数数组 nums ，判断是否存在三元组 [nums[i], nums[j], nums[k]] 满足 i != j、i != k 且 j != k ，同时还满足 nums[i] + nums[j] + nums[k] == 0 。请你返回所有和为 0 且不重复的三元组。

// 注意：答案中不可以包含重复的三元组。

var threeSum = function (nums: number[]) {
  let res: number[][] = []
  let n = nums.length

  nums.sort((a, b) => a - b)

  for (let i = 0; i < n - 2; i++) {
    if (nums[i] > 0) break
    if (i > 0 && nums[i] === nums[i - 1]) continue

    let left = i + 1, right = n - 1

    while (left < right) {
      let sum = nums[i] + nums[left] + nums[right]

      if (sum < 0) {
        left++
      } else if (sum > 0) {
        right--
      } else {
        res.push([nums[i], nums[left], nums[right]])
        left++
        right--

        while (left < right && nums[left] === nums[left - 1]) {
          left++
        }
        while (left < right && nums[right] === nums[right + 1]) {
          right--
        }
      }
    }
  }

  return res
};
