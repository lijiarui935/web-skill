/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 功能：向 ljr_gallery 补充官网汉堡产品，使菜单页首屏与官网一致
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

const LJR_rows = [
    ['汉堡包', '经典牛肉饼配番茄酱、芥末酱、酸黄瓜与洋葱，简单美味。', 13.00, 'images/burgers/LJR_burger_Hamburger.png', 1860],
    ['板烧鸡腿堡', '整块鸡腿肉经板烧工艺烹制，搭配生菜与沙拉酱，鲜嫩多汁。', 22.00, 'images/burgers/LJR_burger_Grilled-Chicken-Sandwich.png', 2410],
    ['麦香鸡', '香脆鸡肉饼配生菜与沙拉酱，外酥里嫩。', 14.00, 'images/burgers/LJR_burger_McChicken.png', 1980],
    ['麦香鱼', '深海鳕鱼饼配塔塔酱与半片芝士，经典海味。', 15.00, 'images/burgers/LJR_burger_Filet-O-Fish.png', 1720],
    ['吉士汉堡包', '牛肉饼搭配芝士、酸黄瓜与洋葱，芝士浓郁。', 15.00, 'images/burgers/LJR_burger_Cheeseburger.png', 2050],
    ['双层吉士汉堡', '双层牛肉饼与双层芝士，满足感加倍。', 20.00, 'images/burgers/LJR_burger_Double-Cheeseburger.png', 2630],
    ['不素之霸双层牛堡', '双层牛肉饼搭配培根与芝士，肉香十足。', 28.00, 'images/burgers/LJR_burger_beef-sausage.png', 1540],
    ['双层深海鳕鱼堡', '双层深海鳕鱼饼配塔塔酱与芝士，海味加倍。', 24.00, 'images/burgers/LJR_burger_double-fof.png', 1380],
    ['培根安格斯厚牛堡', '安格斯厚牛肉饼搭配培根、芝士与蔬菜，厚实多汁。', 32.00, 'images/burgers/LJR_burger_Thick-Angus-Beef-Burger-with-Bacon.png', 2120],
    ['芝士安格斯厚牛堡', '安格斯厚牛肉饼配双层芝士，浓香满溢。', 30.00, 'images/burgers/LJR_burger_Cheese-Angus.png', 1960],
    ['培根蔬萃双层牛堡', '双层牛肉饼配培根与新鲜蔬菜，口感丰富。', 27.00, 'images/burgers/LJR_burger_Bacon-Lettuce-Tomato-Double-Beef-Burger.png', 1440],
    ['酥酥多笋卷', '酥脆笋卷搭配爽口蔬菜与酱料，一卷满足。', 16.00, 'images/burgers/LJR_burger_酥酥多笋卷.png', 1260]
];

(async () => {
    const LJR_conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    try {
        const [LJR_exist] = await LJR_conn.query('SELECT title FROM ljr_gallery');
        const LJR_have = new Set(LJR_exist.map((r) => r.title));
        let LJR_added = 0;
        for (const LJR_r of LJR_rows) {
            if (LJR_have.has(LJR_r[0])) continue;
            await LJR_conn.execute(
                'INSERT INTO ljr_gallery (title, description, price, img_url, category, views, create_time) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [LJR_r[0], LJR_r[1], LJR_r[2], LJR_r[3], '汉堡', LJR_r[4], '2026-12-06 10:00:00']
            );
            LJR_added++;
        }
        const [[LJR_count]] = await LJR_conn.query("SELECT COUNT(*) AS c FROM ljr_gallery WHERE category = '汉堡'");
        console.log('ADDED', LJR_added, 'BURGERS', LJR_count.c);
    } finally {
        await LJR_conn.end();
    }
})().catch((LJR_e) => { console.error('FAIL', LJR_e.message); process.exit(1); });
