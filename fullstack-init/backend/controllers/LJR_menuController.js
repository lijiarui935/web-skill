/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：菜单列表（分页/分类/关键词）、详情（浏览量 +1）、搜索
 */
const LJR_pool = require('../db/LJR_pool');

function LJR_int(LJR_value, LJR_def) {
    const LJR_n = parseInt(LJR_value, 10);
    return isNaN(LJR_n) ? LJR_def : LJR_n;
}

// 李嘉蕊：GET /api/menu/list?page=1&pageSize=8&category=汉堡&keyword=鸡
async function LJR_listMenu(LJR_req, LJR_res) {
    try {
        const LJR_page = Math.max(1, LJR_int(LJR_req.query.page, 1));
        const LJR_pageSize = Math.min(50, Math.max(1, LJR_int(LJR_req.query.pageSize, 8)));
        const LJR_category = (LJR_req.query.category || '').trim();
        const LJR_keyword = (LJR_req.query.keyword || '').trim();

        let LJR_where = ' WHERE 1=1';
        const LJR_params = [];
        if (LJR_category) {
            LJR_where += ' AND category = ?';
            LJR_params.push(LJR_category);
        }
        if (LJR_keyword) {
            LJR_where += ' AND (title LIKE ? OR description LIKE ?)';
            LJR_params.push('%' + LJR_keyword + '%', '%' + LJR_keyword + '%');
        }

        const [LJR_countRows] = await LJR_pool.query(
            'SELECT COUNT(*) AS total FROM LJR_gallery' + LJR_where, LJR_params
        );
        const LJR_total = LJR_countRows[0].total;

        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, description, price, img_url, category, views, create_time FROM LJR_gallery' +
            LJR_where + ' ORDER BY create_time DESC LIMIT ? OFFSET ?',
            LJR_params.concat([LJR_pageSize, (LJR_page - 1) * LJR_pageSize])
        );

        const [LJR_cats] = await LJR_pool.query(
            'SELECT category, COUNT(*) AS count FROM LJR_gallery GROUP BY category ORDER BY count DESC, category ASC'
        );

        LJR_res.json({
            code: 0,
            msg: '查询成功',
            data: {
                list: LJR_rows,
                total: LJR_total,
                page: LJR_page,
                pageSize: LJR_pageSize,
                totalPages: Math.max(1, Math.ceil(LJR_total / LJR_pageSize)),
                categories: LJR_cats
            }
        });
    } catch (LJR_err) {
        console.error('查询菜单列表失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询菜单列表失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/menu/detail/:id，返回详情并把浏览量 +1
async function LJR_menuDetail(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    if (!LJR_id) {
        return LJR_res.json({ code: 1, msg: '菜单 id 不合法', data: null });
    }
    try {
        await LJR_pool.query('UPDATE LJR_gallery SET views = views + 1 WHERE id = ?', [LJR_id]);
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, description, price, img_url, category, views, create_time FROM LJR_gallery WHERE id = ?',
            [LJR_id]
        );
        if (!LJR_rows.length) {
            return LJR_res.json({ code: 1, msg: '菜单不存在或已下架', data: null });
        }
        const LJR_item = LJR_rows[0];
        const [LJR_related] = await LJR_pool.query(
            'SELECT id, title, img_url, category FROM LJR_gallery WHERE category = ? AND id <> ? ORDER BY views DESC LIMIT 3',
            [LJR_item.category, LJR_id]
        );
        LJR_item.related = LJR_related;
        LJR_res.json({ code: 0, msg: '查询成功', data: LJR_item });
    } catch (LJR_err) {
        console.error('查询菜单详情失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询菜单详情失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/menu/search?keyword=鸡，最多返回 20 条
async function LJR_searchMenu(LJR_req, LJR_res) {
    const LJR_keyword = (LJR_req.query.keyword || '').trim();
    if (!LJR_keyword) {
        return LJR_res.json({ code: 1, msg: '请输入搜索关键词', data: null });
    }
    try {
        const LJR_like = '%' + LJR_keyword + '%';
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, description, price, img_url, category, views FROM LJR_gallery ' +
            'WHERE title LIKE ? OR description LIKE ? OR category LIKE ? ORDER BY views DESC LIMIT 20',
            [LJR_like, LJR_like, LJR_like]
        );
        LJR_res.json({
            code: 0,
            msg: LJR_rows.length ? '搜索成功' : '没有匹配的菜单',
            data: { keyword: LJR_keyword, total: LJR_rows.length, list: LJR_rows }
        });
    } catch (LJR_err) {
        console.error('搜索菜单失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '搜索菜单失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_listMenu, LJR_menuDetail, LJR_searchMenu };
