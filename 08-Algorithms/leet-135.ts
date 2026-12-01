// n 个孩子站成一排。
// 给你一个整数数组 ratings 表示每个孩子的评分。
// 你需要按照以下要求，给这些孩子分发糖果：
// 每个孩子 至少 分配到 1 个糖果。
// 相邻两个孩子中，评分 更高 的那个会获得更多的糖果。
// 请你给每个孩子分发糖果，计算并返回需要准备的 最少 糖果数目。

// https://leetcode.cn/problems/candy/submissions/762181079/?envType=study-plan-v2&envId=top-interview-150
/**
 * @param {number[]} ratings
 * @return {number}
 */
var candy = function (ratings: number[]) {
  let candyArr = new Array(ratings.length).fill(1)

  let left = 0
  let right = ratings.length - 1

  while (left < ratings.length) {
    if (ratings[left] < ratings[left + 1] && candyArr[left] >= candyArr[left + 1]) {
      candyArr[left + 1] = Math.max(candyArr[left] + 1, candyArr[left + 1])
    }
    if (ratings[left] > ratings[left + 1] && candyArr[left] <= candyArr[left + 1]) {
      candyArr[left] = Math.max(candyArr[left], candyArr[left + 1] + 1)
    }

    if (ratings[right] < ratings[right - 1] && candyArr[right] >= candyArr[right - 1]) {
      candyArr[right - 1] = Math.max(candyArr[right] + 1, candyArr[right - 1])
    }
    if (ratings[right] > ratings[right - 1] && candyArr[right] <= candyArr[right - 1]) {
      candyArr[right] = Math.max(candyArr[right], candyArr[right - 1] + 1)
    }

    left++
    right--
  }

  return candyArr.reduce((pre, cur) => pre + cur)
};

console.log(candy([1, 6, 10, 8, 7, 3, 2]));