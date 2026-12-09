/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 功能：把新增的官网汉堡产品同步写入 SQL 导出与 database.md 记录
 */
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

const LJR_root = path.join(__dirname, '..');

function LJR_sqlStr(v) {
    return "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

(async () => {
    const LJR_conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    const [LJR_rows] = await LJR_conn.query(
        "SELECT id, title, description, price, img_url, category, views, DATE_FORMAT(create_time, '%Y-%m-%d %H:%i:%s') AS ct FROM ljr_gallery WHERE id >= 9 ORDER BY id"
    );
    await LJR_conn.end();

    const LJR_values = LJR_rows.map((r) => '(' + [
        r.id, LJR_sqlStr(r.title), LJR_sqlStr(r.description), Number(r.price).toFixed(2),
        LJR_sqlStr(r.img_url), LJR_sqlStr(r.category), r.views, LJR_sqlStr(r.ct)
    ].join(',') + ')').join(',');
    const LJR_insert = 'INSERT INTO `ljr_gallery` VALUES ' + LJR_values + ';';

    const LJR_sqlFile = path.join(LJR_root, '24002120526-李嘉蕊.sql');
    let LJR_sql = fs.readFileSync(LJR_sqlFile, 'utf8');
    LJR_sql = LJR_sql.replace('UNLOCK TABLES;', LJR_insert + '\nUNLOCK TABLES;');
    fs.writeFileSync(LJR_sqlFile, LJR_sql, 'utf8');

    const LJR_mdFile = path.join(LJR_root, '24002120526-李嘉蕊-database.md');
    const LJR_md = [
        '',
        '---',
        '',
        '## 9. 补充官网汉堡产品（2026-12-06 · 菜单页高精度还原）',
        '',
        '> 为让菜单页首屏与官网一致，补充 12 款汉堡产品，并调整上架时间控制列表顺序。',
        '',
        '```sql',
        LJR_insert,
        '```',
        ''
    ].join('\n');
    fs.appendFileSync(LJR_mdFile, LJR_md, 'utf8');

    console.log('ROWS', LJR_rows.length);
    console.log(LJR_insert.slice(0, 220) + ' ...');
})().catch((LJR_e) => { console.error('FAIL', LJR_e.message); process.exit(1); });
