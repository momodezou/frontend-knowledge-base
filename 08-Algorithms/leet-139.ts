// 给你一个字符串 s 和一个字符串列表 wordDict 作为字典。如果可以利用字典中出现的一个或多个单词拼接出 s 则返回 true。
// 注意：不要求字典中出现的单词全部都使用，并且字典中的单词可以重复使用。

function wordBreak(s: string, wordDict: string[]): boolean {
  let wordSet = new Set(wordDict)
  let dp = new Array(s.length + 1).fill(false)
  dp[0] = true
  for (let i = 0; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && wordSet.has(s.slice(j, i))) {
        dp[i] = true
        break
      }
    }
  }

  return dp[s.length]
};

console.log(wordBreak('leetcode', ['leet', 'code']));
