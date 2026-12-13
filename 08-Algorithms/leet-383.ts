// 给你两个字符串：ransomNote 和 magazine ，判断 ransomNote 能不能由 magazine 里面的字符构成。
// 如果可以，返回 true ；否则返回 false 。
// magazine 中的每个字符只能在 ransomNote 中使用一次。

/**
 * @param {string} ransomNote
 * @param {string} magazine
 * @return {boolean}
 */
var canConstruct = function (ransomNote: string, magazine: string) {
  let magMap = new Map()
  for (let i = 0; i < magazine.length; i++) {
    magMap.set(magazine[i], magMap.has(magazine[i]) ? magMap.get(magazine[i]) + 1 : 1)
  }

  for (let i = 0; i < ransomNote.length; i++) {
    let count = magMap.get(ransomNote[i])
    if (count && count > 0) {
      magMap.set(ransomNote[i], count - 1)
    } else {
      return false
    }
  }
  return true
};

console.log(canConstruct('abaa', 'baaa'));
