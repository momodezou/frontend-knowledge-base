// 给定字符串 s 和 t ，判断 s 是否为 t 的子序列。

// 字符串的一个子序列是原始字符串删除一些（也可以不删除）字符而不改变剩余字符相对位置形成的新字符串。（例如，"ace"是"abcde"的一个子序列，而"aec"不是）。

/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
var isSubsequence = function (s: string, t: string) {
  if (s.length === 0) return true
  let flag = false
  let firstIndex = 0
  let secondIndex = 0

  while (firstIndex < s.length) {
    while (secondIndex < t.length) {
      if (t[secondIndex] === s[firstIndex]) {
        secondIndex++
        firstIndex++
        break
      } else {
        secondIndex++
      }
    }

    if (firstIndex === s.length - 1) {
      flag = true
    }
    if (secondIndex === t.length) {
      break
    }
  }
  return flag
};

console.log(isSubsequence('agc', 'ahbgdc'));
