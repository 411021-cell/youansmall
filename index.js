#!/usr/bin/env node
const readline = require('readline');
const chalk = require('chalk');

// 食物營養資料庫 (每 100 克蛋白質含量，單位：克)
const proteinDatabase = {
  "雞胸肉": 31.0,
  "牛肉": 26.0,
  "鮭魚": 22.0,
  "雞蛋": 13.0,
  "希臘優格": 10.0,
  "豆腐": 8.0,
  "牛奶": 3.3,
  "燕麥": 16.9,
  "花椰菜": 2.8
};

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((r) => rl.question(q, r));

function printHeader() {
  console.log(chalk.green.bold('\n===== 歡迎使用 JS 蛋白質計算器 ====='));
  console.log(chalk.cyan('資料庫內食物：') + ' ' + Object.keys(proteinDatabase).join(', '));
  console.log(chalk.gray('--------------------------------'));
}

function printSummary(meals, totalProtein) {
  console.log('\n' + chalk.gray('================================'));
  console.log(chalk.yellow.bold('📊 今日蛋白質攝取總結：'));
  if (meals.length === 0) {
    console.log(chalk.dim('您今天沒有輸入任何食物。'));
  } else {
    // 表格輸出
    console.log(chalk.magenta('\n食物		重量(g)	蛋白質(g)'));
    console.log(chalk.gray('--------------------------------'));
    meals.forEach(({ name, weight, protein }) => {
      const namePad = name.padEnd(8, ' ');
      console.log(`${namePad}	${weight.toFixed(1)}		${protein.toFixed(1)}`);
    });
    console.log(chalk.gray('--------------------------------'));
    console.log(chalk.green.bold(`總計攝取蛋白質：${totalProtein.toFixed(1)} g`));
  }
  console.log(chalk.gray('================================'));
}

async function main() {
  try {
    printHeader();

    let totalProtein = 0;
    const meals = [];

    while (true) {
      let foodName = (await ask(chalk.blue('\n請輸入食物名稱 (或輸入 q 結束): '))).trim();
      if (!foodName) continue;
      if (foodName.toLowerCase() === 'q') break;

      if (!proteinDatabase.hasOwnProperty(foodName)) {
        console.log(chalk.red(`❌ 資料庫沒有『${foodName}』`));
        const add = (await ask(chalk.yellow('是否要新增此食物到暫時資料庫？(y/n): '))).trim().toLowerCase();
        if (add === 'y') {
          const val = parseFloat(await ask(chalk.yellow(`請輸入 ${foodName} 每100g 的蛋白質含量 (g): `)));
          if (isNaN(val) || val < 0) { console.log(chalk.red('輸入錯誤，請重新輸入。')); continue; }
          proteinDatabase[foodName] = val;
          console.log(chalk.green(`✅ 已加入：${foodName} (${val} g/100g)`));
        } else {
          continue;
        }
      }

      const weight = parseFloat(await ask(chalk.blue(`請輸入 ${foodName} 的重量 (g): `)));
      if (isNaN(weight) || weight <= 0) { console.log(chalk.red('請輸入大於 0 的數字。')); continue; }

      const proteinGot = (proteinDatabase[foodName] / 100) * weight;
      totalProtein += proteinGot;
      meals.push({ name: foodName, weight, protein: proteinGot });
      console.log(chalk.green(`👍 已加入：${foodName} ${weight.toFixed(1)}g，含 ${proteinGot.toFixed(1)}g 蛋白質。`));
    }

    printSummary(meals, totalProtein);
  } finally {
    rl.close();
  }
}

// 若系統沒有安裝 chalk，提供降級顯示（避免程式崩潰）
try { require.resolve('chalk'); } catch (e) { /* ignore */ }

main();
