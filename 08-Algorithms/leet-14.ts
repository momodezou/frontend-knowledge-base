// 编写一个函数来查找字符串数组中的最长公共前缀。
// 如果不存在公共前缀，返回空字符串 ""。

/**
 * @param {string[]} strs
 * @return {string}
 */
var longestCommonPrefix = function (strs: string[]) {
  let result = ''
  let firstStartsWith= ''
  const [first] = strs
  for(let j = 0; j < first.length; j++) {
    firstStartsWith += first[j]
    if(strs.every(item => item.startsWith(firstStartsWith))) {
      result =  firstStartsWith
    }
  }
  return result
};