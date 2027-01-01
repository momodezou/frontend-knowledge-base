// 给定一个包含红色、白色和蓝色、共 n 个元素的数组 nums ，原地 对它们进行排序，使得相同颜色的元素相邻，并按照红色、白色、蓝色顺序排列。
// 我们使用整数 0、 1 和 2 分别表示红色、白色和蓝色。
// 必须在不使用库内置的 sort 函数的情况下解决这个问题。

function sortColors(nums: number[]): void {
  const count = [0, 0, 0];
  // 统计每种颜色的数量
  for (const num of nums) {
    count[num]++;
  }

  // 重新填充原数组
  let index = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < count[i]; j++) {
      nums[index++] = i;
    }
  }
};