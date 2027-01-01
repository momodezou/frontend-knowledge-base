// 给你两个字符串数组 words1 和 words2。
// 现在，如果 b 中的每个字母都出现在 a 中，包括重复出现的字母，那么称字符串 b 是字符串 a 的 子集 。
// 例如，"wrr" 是 "warrior" 的子集，但不是 "world" 的子集。
// 如果对 words2 中的每一个单词 b，b 都是 a 的子集，那么我们称 words1 中的单词 a 是 通用单词 。
// 以数组形式返回 words1 中所有的 通用 单词。你可以按 任意顺序 返回答案。

function wordSubsets(words1: string[], words2: string[]): string[] {
  let res: string[] = []

  function trans(word1: string) {
    let wordMap: Map<string, number> = new Map()
    for (let i = 0; i < word1.length; i++) {
      wordMap.set(word1[i], wordMap.has(word1[i]) ? wordMap.get(word1[i]) as number + 1 : 1)
    }
    return wordMap
  }


  function check(word1: string, word2: string) {
    let wordMap = trans(word1)
    for (const i of word2) {
      if (!wordMap.has(i)) return false
      let charCount = wordMap.get(i) as number
      charCount--
      if (charCount < 0) return false
      wordMap.set(i, charCount)
    }
    return true
  }

  for (let i = 0; i < words1.length; i++) {
    let flag = true
    for (const word2 of words2) {
      if (!check(words1[i], word2)) flag = false
    }
    if (flag) res.push(words1[i])
  }

  return res
};

console.log(wordSubsets(["amazon", "apple", "facebook", "google", "leetcode"], ["lo", "eo"]));
