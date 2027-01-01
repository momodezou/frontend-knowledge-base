// 给你一个字符串 s，找到 s 中最长的 回文 子串。

function longestPalindrome(s) {
  let start = 0;
  let maxLen = 0;

  function expand(left, right) {
    // 左右扩展
    while (
      left >= 0 &&
      right < s.length &&
      s[left] === s[right]
    ) {
      left--;
      right++;
    }

    // 退出循环时已经多走了一步
    const len = right - left - 1;

    if (len > maxLen) {
      maxLen = len;
      start = left + 1;
    }
  }

  for (let i = 0; i < s.length; i++) {
    // 奇数长度
    expand(i, i);

    // 偶数长度
    expand(i, i + 1);
  }

  return s.slice(start, start + maxLen);
}
