// 以数组 intervals 表示若干个区间的集合，其中单个区间为 intervals[i] = [starti, endi] 。请你合并所有重叠的区间，并返回 一个不重叠的区间数组，该数组需恰好覆盖输入中的所有区间 。

/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
var merge = function (intervals: number[][]) {
  let sortedArr = intervals.sort((a, b) => a[0] - b[0])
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

console.log((merge([[1, 4], [2, 3]])));
