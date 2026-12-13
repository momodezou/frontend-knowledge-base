// 给你一个字符串数组，请你将 字母异位词 组合在一起。可以按任意顺序返回结果列表。

/**
 * @param {string[]} strs
 * @return {string[][]}
 */
var groupAnagrams = function (strs: string[]) {
  let strsMap = new Map()
  for (const str of strs) {
    let sortStr = str.split('').sort().join('')
    if (!strsMap.has(sortStr)) strsMap.set(sortStr, [])
    strsMap.get(sortStr).push(str)
  }

  return Array.from(strsMap.values())
};

console.log(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]));
