// 如果在将所有大写字符转换为小写字符、并移除所有非字母和非数字字符之后，短语正着读和反着读都一样。则可以认为该短语是一个 回文串 。
// 字母和数字都属于字母数字字符。
// 给你一个字符串 s，如果它是 回文串 ，返回 true ；否则，返回 false 。

/**
 * @param {string} s
 * @return {boolean}
 */
var isPalindrome = function (s: string) {
  let lowChar = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let lowS = s.toLowerCase()

  let res = []
  for (let i = 0; i < lowS.length; i++) {
    if (lowChar.includes(lowS[i])) res.push(lowS[i])
  }

  return res.join('') === res.reverse().join('')
};

console.log(isPalindrome("race a car"));
