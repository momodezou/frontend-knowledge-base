// 在一条环路上有 n 个加油站，其中第 i 个加油站有汽油 gas[i] 升。
// 你有一辆油箱容量无限的的汽车，从第 i 个加油站开往第 i+1 个加油站需要消耗汽油 cost[i] 升。你从其中的一个加油站出发，开始时油箱为空。
// 给定两个整数数组 gas 和 cost ，如果你可以按顺序绕环路行驶一周，则返回出发时加油站的编号，否则返回 -1 。如果存在解，则 保证 它是 唯一 的。
// https://leetcode.cn/problems/gas-station/solutions/2933132/yong-zhe-xian-tu-zhi-guan-li-jie-pythonj-qccr/?envType=study-plan-v2&envId=top-interview-150

/**
 * @param {number[]} gas
 * @param {number[]} cost
 * @return {number}
 */
var canCompleteCircuit = function (gas: number[], cost: number[]) {
  let ans = 0
  let minGas = 0 //油量最低值，从最低点出发，如果总油量大于总消耗，就能完成一圈
  let sumGas = 0 // 总油耗


  for (let i = 0; i < gas.length; i++) {
    sumGas += gas[i] - cost[i]
    if (sumGas < minGas) {
      minGas = sumGas
      ans = i + 1
    }
  }


  return sumGas < 0 ? -1 : ans
};

console.log(canCompleteCircuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]));
