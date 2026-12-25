// 给你一个字符串 s，找到 s 中最长的 回文 子串。

function longestPalindrome(s: string): string {
  const n = s.length;
  if (n < 2) return s;

  // 创建二维 DP 数组
  const dp = Array.from(
    { length: n },
    () => Array(n).fill(false)
  );

  let start = 0;
  let maxLen = 0;

  // 从下往上遍历
  for (let i = n - 1; i >= 0; i--) {
    // 从左往右遍历
    for (let j = i; j < n; j++) {
      // 判断是否为回文字符串
      if (s[i] === s[j]) {
        if (j - i <= 1) {
          dp[i][j] = true;
        } else {
          dp[i][j] = dp[i + 1][j - 1];
        }
      }
      // 更新最长回文子串
      if (dp[i][j] && j - i + 1 > maxLen) {
        start = i;
        maxLen = j - i + 1;
      }
    }
  }

  return s.slice(start, start + maxLen);
};