var isPalindrome = function (s: string, left: number, right: number) {
  while (left < right) {
    if (s.charAt(left++) !== s.charAt(right--)) {
      return false;
    }
  }
  return true;
}

var partition = function (s: string) {
  const n = s.length;
  const ans: string[] = [];
  const path: any = [];

  // 现在 s 未被分割的部分为 [i, n-1]
  // 枚举下一刀切在哪
  function dfs(i: number) {
    if (i === n) { // s 分割完毕
      ans.push(path.slice()); // 复制 path
      return;
    }
    for (let j = i; j < n; j++) { // 枚举子串的结束位置
      if (isPalindrome(s, i, j)) { // 判断 [i, j] 是不是回文串
        path.push(s.substring(i, j + 1)); // 分割！
        // 现在 s 未被分割的部分为 [j+1, n-1]
        dfs(j + 1);
        path.pop(); // 恢复现场
      }
    }
  }

  dfs(0);
  return ans;
};