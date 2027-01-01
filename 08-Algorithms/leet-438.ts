// 给定两个字符串 s 和 p，找到 s 中所有 p 的 异位词 的子串，返回这些子串的起始索引。不考虑答案输出的顺序。

function findAnagrams(s: string, p: string): number[] {
  let res: number[] = []
  let pSort = p.split('').sort().join('')
  let left = 0
  let right = left + p.length

  while (right <= s.length) {
    let curStr = s.slice(left, right)
    let curStrSort = curStr.split('').sort().join('')
    if (pSort === curStrSort) {
      res.push(left)
    }
    left++
    right++
  }

  return res
};

console.log(findAnagrams('cbaebabacd', 'abc'));
