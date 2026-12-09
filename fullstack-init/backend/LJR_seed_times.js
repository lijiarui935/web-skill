/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 功能：调整补充汉堡产品的上架时间，使菜单页首屏顺序与官网一致
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

const LJR_times = [
    ['汉堡包', '2026-11-20 10:00:00'],
    ['板烧鸡腿堡', '2026-11-19 10:00:00'],
    ['麦香鸡', '2026-11-18 10:00:00'],
    ['麦香鱼', '2026-11-17 10:00:00'],
    ['吉士汉堡包', '2026-11-16 10:00:00'],
    ['双层吉士汉堡', '2026-11-15 10:00:00'],
    ['不素之霸双层牛堡', '2026-11-14 10:00:00'],
    ['双层深海鳕鱼堡', '2026-11-13 10:00:00'],
    ['培根安格斯厚牛堡', '2026-11-12 10:00:00'],
    ['芝士安格斯厚牛堡', '2026-11-11 10:00:00'],
    ['培根蔬萃双层牛堡', '2026-11-10 10:00:00'],
    ['酥酥多笋卷', '2026-11-09 10:00:00']
];

(async () => {
    const LJR_conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    try {
        for (const [LJR_title, LJR_time] of LJR_times) {
            await LJR_conn.execute('UPDATE ljr_gallery SET create_time = ? WHERE title = ?', [LJR_time, LJR_title]);
        }
        const [LJR_rows] = await LJR_conn.query("SELECT id, title, create_time FROM ljr_gallery WHERE category = '汉堡' ORDER BY create_time DESC");
        console.log(LJR_rows.map((r) => r.id + ' ' + r.title + ' ' + r.create_time.toISOString().slice(0, 10)).join('\n'));
    } finally {
        await LJR_conn.end();
    }
})().catch((LJR_e) => { console.error('FAIL', LJR_e.message); process.exit(1); });
