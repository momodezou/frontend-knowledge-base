// 给定一个按 非递减顺序 排列的整数数组 nums，请你 原地 删除部分重复元素，使得每个不同的元素 最多出现两次。元素的 相对顺序 应保持 不变。
// 由于在某些语言中无法改变数组的长度，因此必须将结果放在数组 nums 的前半部分。更准确地说，如果删除重复元素后有 k 个元素，那么 nums 的前 k 个元素应该保存最终结果。前 k 个元素之后的内容无关紧要。
// 将最终结果放入 nums 的前 k 个位置后，返回 k。
// 不要 为另一个数组分配额外空间。你必须使用 O(1) 的额外内存，通过 原地 修改输入数组 来完成此操作。

var removeDuplicates = function(nums) {
    let stackSize = 2; // 栈的大小，前两个元素默认保留
    for (let i = 2; i < nums.length; i++) {
        if (nums[i] !== nums[stackSize - 2]) { // 和栈顶下方的元素比较
            nums[stackSize++] = nums[i]; // 入栈
        }
    }
    return Math.min(stackSize, nums.length);
};
