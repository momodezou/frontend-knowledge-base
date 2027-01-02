// 给你一个整数数组 nums ，判断是否存在三元组 [nums[i], nums[j], nums[k]] 满足 i != j、i != k 且 j != k ，同时还满足 nums[i] + nums[j] + nums[k] == 0 。请你返回所有和为 0 且不重复的三元组。

// 注意：答案中不可以包含重复的三元组。

/**
 * @param {number[]} nums
 * @return {number[][]}
 */
function threeSum(nums) {
  const result = [];
  const n = nums.length;

  // 1. 升序排序
  nums.sort((a, b) => a - b);

  // 2. 固定第一个元素
  for (let i = 0; i < n - 2; i++) {

    // 剪枝，后面的元素全部大于 0
    if (nums[i] > 0) break;

    // 第一个元素去重
    if (i > 0 && nums[i] === nums[i - 1]) {
      continue;
    }

    let left = i + 1;
    let right = n - 1;

    // 3. 双指针寻找剩余两个元素
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];

      if (sum < 0) {
        left++;

      } else if (sum > 0) {
        right--;

      } else {
        // 找到符合条件的答案
        result.push([
          nums[i],
          nums[left],
          nums[right]
        ]);

        // 左指针去重
        while (
          left < right &&
          nums[left] === nums[left + 1]
        ) {
          left++;
        }

        // 右指针去重
        while (
          left < right &&
          nums[right] === nums[right - 1]
        ) {
          right--;
        }

        // 继续寻找下一组答案
        left++;
        right--;
      }
    }
  }

  return result;
}
