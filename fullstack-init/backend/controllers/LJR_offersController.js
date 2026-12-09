/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：优惠活动列表（分页）、详情、搜索
 */
const LJR_pool = require('../db/LJR_pool');

function LJR_int(LJR_value, LJR_def) {
    const LJR_n = parseInt(LJR_value, 10);
    return isNaN(LJR_n) ? LJR_def : LJR_n;
}

// 李嘉蕊：GET /api/offers/list?page=1&pageSize=5&keyword=套餐
async function LJR_listOffers(LJR_req, LJR_res) {
    try {
        const LJR_page = Math.max(1, LJR_int(LJR_req.query.page, 1));
        const LJR_pageSize = Math.min(50, Math.max(1, LJR_int(LJR_req.query.pageSize, 5)));
        const LJR_keyword = (LJR_req.query.keyword || '').trim();

        let LJR_where = ' WHERE 1=1';
        const LJR_params = [];
        if (LJR_keyword) {
            LJR_where += ' AND (title LIKE ? OR summary LIKE ?)';
            LJR_params.push('%' + LJR_keyword + '%', '%' + LJR_keyword + '%');
        }

        const [LJR_countRows] = await LJR_pool.query(
            'SELECT COUNT(*) AS total FROM LJR_news' + LJR_where, LJR_params
        );
        const LJR_total = LJR_countRows[0].total;

        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, summary, source, publish_time FROM LJR_news' + LJR_where +
            ' ORDER BY publish_time DESC LIMIT ? OFFSET ?',
            LJR_params.concat([LJR_pageSize, (LJR_page - 1) * LJR_pageSize])
        );

        LJR_res.json({
            code: 0,
            msg: '查询成功',
            data: {
                list: LJR_rows,
                total: LJR_total,
                page: LJR_page,
                pageSize: LJR_pageSize,
                totalPages: Math.max(1, Math.ceil(LJR_total / LJR_pageSize))
            }
        });
    } catch (LJR_err) {
        console.error('查询优惠列表失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询优惠列表失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/offers/detail/:id
async function LJR_offersDetail(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    if (!LJR_id) {
        return LJR_res.json({ code: 1, msg: '优惠 id 不合法', data: null });
    }
    try {
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, summary, content, source, publish_time, cover_img FROM LJR_news WHERE id = ?',
            [LJR_id]
        );
        if (!LJR_rows.length) {
            return LJR_res.json({ code: 1, msg: '优惠活动不存在或已结束', data: null });
        }
        LJR_res.json({ code: 0, msg: '查询成功', data: LJR_rows[0] });
    } catch (LJR_err) {
        console.error('查询优惠详情失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询优惠详情失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/offers/search?keyword=麦乐送
async function LJR_searchOffers(LJR_req, LJR_res) {
    const LJR_keyword = (LJR_req.query.keyword || '').trim();
    if (!LJR_keyword) {
        return LJR_res.json({ code: 1, msg: '请输入搜索关键词', data: null });
    }
    try {
        const LJR_like = '%' + LJR_keyword + '%';
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, summary, source, publish_time FROM LJR_news ' +
            'WHERE title LIKE ? OR summary LIKE ? OR content LIKE ? ORDER BY publish_time DESC LIMIT 20',
            [LJR_like, LJR_like, LJR_like]
        );
        LJR_res.json({
            code: 0,
            msg: LJR_rows.length ? '搜索成功' : '没有匹配的优惠',
            data: { keyword: LJR_keyword, total: LJR_rows.length, list: LJR_rows }
        });
    } catch (LJR_err) {
        console.error('搜索优惠失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '搜索优惠失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_listOffers, LJR_offersDetail, LJR_searchOffers };
