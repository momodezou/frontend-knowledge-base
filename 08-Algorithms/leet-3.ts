// 给定一个字符串 s ，请你找出其中不含有重复字符的 最长 子串 的长度。

/**
 * @param {string} s
 * @return {number}
 */
var lengthOfLongestSubstring = function (s: string) {
  let len = 0
  let left = 0
  let map = new Map()

  for (let right = 0; right < s.length; right++) {
    let char = s[right]
    if (map.has(char) && map.get(char) >= left) {
      left = map.get(char) + 1
    }
    map.set(char, right)
    len = Math.max(len, right - left + 1)
  }

  return len
};