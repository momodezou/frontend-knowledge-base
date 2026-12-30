// 给你一个整数数组 nums ，请你找出一个具有最大和的连续子数组（子数组最少包含一个元素），返回其最大和。
// 子数组是数组中的一个连续部分。

var maxSubArray = function(nums) {
    let maxSum = nums[0];
    let currentSum = nums[0];
    for (let i = 1; i < nums.length; i++) {
        // 比较当前元素 和 之前的累加和+当前元素，取较大者
        currentSum = Math.max(nums[i], currentSum + nums[i]);
        // 更新全局最大值
        maxSum = Math.max(maxSum, currentSum);
    }
    
    return maxSum;
};

console.log((maxSubArray([-1]))); 
