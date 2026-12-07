/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 功能：把前两款菜品的图片替换为官网透明底产品图，保证菜单页圆盘底色统一
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

(async () => {
    const LJR_conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    try {
        await LJR_conn.execute('UPDATE ljr_gallery SET img_url = ? WHERE id = 1', ['images/burgers/LJR_banner_bigmac.png']);
        await LJR_conn.execute('UPDATE ljr_gallery SET img_url = ? WHERE id = 2', ['images/burgers/LJR_burger_Spicy-Chicken-Filet.png']);
        const [LJR_rows] = await LJR_conn.query('SELECT id, title, img_url FROM ljr_gallery ORDER BY id');
        console.log(LJR_rows.map((r) => r.id + ' ' + r.title + ' ' + r.img_url).join('\n'));
    } finally {
        await LJR_conn.end();
    }
})().catch((LJR_e) => { console.error('FAIL', LJR_e.message); process.exit(1); });
