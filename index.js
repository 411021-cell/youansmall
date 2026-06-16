const readline = require('readline');

// 1. 建立食物營養資料庫 (每 100 克的蛋白質含量，單位：克)
const proteinDatabase = {
    "雞胸肉": 31.0,
    "牛肉": 26.0,
    "鮭魚": 22.0,
    "雞蛋": 13.0,  // 一顆大雞蛋大約 50 克，含有約 6.5 克蛋白質
    "希臘優格": 10.0,
    "豆腐": 8.0,
    "牛奶": 3.3,
    "燕麥": 16.9,
    "花椰菜": 2.8
};

// 建立讀取介面
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// 使用 Promise 封裝提問功能，讓異步程式碼看起來更像同步，比較好閱讀
const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

async function calculateProtein() {
    console.log("===== 歡迎使用 JS 蛋白質計算器 =====");
    console.log("目前資料庫有的食物：", Object.keys(proteinDatabase).join(", "));
    console.log("--------------------------------");

    let totalProtein = 0;
    const meals = [];

    while (true) {
        let foodName = await askQuestion("\n請輸入食物名稱 (或輸入 'q' 結束計算): ");
        foodName = foodName.trim();

        if (foodName.toLowerCase() === 'q') {
            break;
        }

        // 檢查食物是否在資料庫中
        if (!proteinDatabase.hasOwnProperty(foodName)) {
            console.log(`❌ 抱歉，資料庫目前沒有『${foodName}』的資料。`);
            const addNew = await askQuestion("是否要手動新增此食物？(y/n): ");
            
            if (addNew.trim().toLowerCase() === 'y') {
                const customProteinStr = await askQuestion(`請輸入『${foodName}』每 100 克的蛋白質含量(克): `);
                const customProtein = parseFloat(customProteinStr);
                
                if (isNaN(customProtein) || customProtein < 0) {
                    console.log("❌ 輸入格式錯誤，請輸入大於或等於 0 的數字。");
                    continue;
                }
                
                proteinDatabase[foodName] = customProtein;
                console.log(`✅ 已成功將 ${foodName} 加入暫時資料庫！`);
            } else {
                continue;
            }
        }

        // 輸入重量
        const weightStr = await askQuestion(`請輸入『${foodName}』的重量 (公克/g): `);
        const weight = parseFloat(weightStr);

        if (isNaN(weight) || weight <= 0) {
            console.log("❌ 請輸入大於 0 的正確數字重量。");
            continue;
        }

        // 計算公式：(每 100 克的蛋白質 / 100) * 輸入的重量
        const proteinGot = (proteinDatabase[foodName] / 100) * weight;
        totalProtein += proteinGot;

        // 記錄本次輸入
        meals.push(`${foodName} ${weight.toFixed(1)}g (獲得 ${proteinGot.toFixed(1)}g 蛋白質)`);
        console.log(` 👍 成功加入：${foodName} ${weight.toFixed(1)}g，含有 ${proteinGot.toFixed(1)}g 蛋白質。`);
    }

    // 顯示最後結算結果
    console.log("\n================================");
    console.log("📊 今日蛋白質攝取總結：");
    if (meals.length === 0) {
        console.log("您今天沒有輸入任何食物。");
    } else {
        meals.forEach(item => console.log(` - ${item}`));
        console.log("--------------------------------");
        console.log(`總計攝取蛋白質：${totalProtein.toFixed(1)} 公克 (g)`);
    }
    console.log("================================");

    rl.close();
}

// 執行程式
calculateProtein();
