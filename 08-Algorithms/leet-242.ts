// 给定两个字符串 s 和 t ，编写一个函数来判断 t 是否是 s 的 字母异位词。

/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
var isAnagram = function (s: string, t: string) {
  if (s.length !== t.length) return false
  let sMap = new Map()
  for (let i = 0; i < s.length; i++) {
    sMap.set(s[i], sMap.get(s[i]) ? sMap.get(s[i]) + 1 : 1)
  }

  for (let i = 0; i < t.length; i++) {
    if (!sMap.has(t[i])) return false
    if (sMap.get(t[i]) - 1 < 0) return false
    sMap.set(t[i], sMap.get(t[i]) - 1)
  }

  return true
};

console.log(isAnagram('anagram', 'nagaram'));
