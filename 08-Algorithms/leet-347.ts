// 给你一个整数数组 nums 和一个整数 k ，请你返回其中出现频率前 k 高的元素。你可以按 任意顺序 返回答案。

function topKFrequent(nums: number[], k: number): number[] {
  let res: number[] = []
  let map = new Map()
  for (const num of nums) {
    map.set(num, map.has(num) ? map.get(num) + 1 : 1)
  }
  console.log(map);

  res = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(item => item[0])
  return res
};

console.log(topKFrequent([1, 2, 1, 2, 1, 2, 3, 1, 3, 2], 2));
