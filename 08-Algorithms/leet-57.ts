// 给你一个 无重叠的 ，按照区间起始端点排序的区间列表 intervals，其中 intervals[i] = [starti, endi] 表示第 i 个区间的开始和结束，并且 intervals 按照 starti 升序排列。同样给定一个区间 newInterval = [start, end] 表示另一个区间的开始和结束。

// 如果两个区间 至少 共享一个点，则认为它们是重叠的。

// 在 intervals 中插入区间 newInterval，使得 intervals 依然按照 starti 升序排列，且区间之间不重叠（如果有必要的话，可以合并区间）。

// 返回插入之后的 intervals。

/**
 * @param {number[][]} intervals
 * @param {number[]} newInterval
 * @return {number[][]}
 */
var insert = function (intervals: number[][], newInterval: number[]) {
  let sortedArr = [...intervals, newInterval].sort((a, b) => a[0] - b[0])
  let res = []
  let curRange = sortedArr[0]

  for (let i = 1; i < sortedArr.length; i++) {
    if (sortedArr[i][0] <= curRange[1]) {
      curRange = [curRange[0], Math.max(sortedArr[i][1], curRange[1])]
    } else {
      res.push(curRange)
      curRange = sortedArr[i]
    }
  }
  res.push(curRange)
  return res
};

console.log(insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]));
