/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：PC 端点餐订单（创建 / 列表 / 状态变更），全部需要登录令牌
 */
const LJR_pool = require('../db/LJR_pool');

function LJR_int(LJR_value, LJR_def) {
    const LJR_n = parseInt(LJR_value, 10);
    return isNaN(LJR_n) ? LJR_def : LJR_n;
}

function LJR_money(LJR_n) {
    return Math.round(LJR_n * 100) / 100;
}

// 李嘉蕊：POST /api/order/create，服务端按数据库价格重新计算金额，防止前端改价
async function LJR_createOrder(LJR_req, LJR_res) {
    const LJR_uid = LJR_req.LJR_user.id;
    const LJR_items = Array.isArray(LJR_req.body.items) ? LJR_req.body.items : [];
    if (!LJR_items.length) {
        return LJR_res.json({ code: 1, msg: '购物车为空，无法下单', data: null });
    }
    if (LJR_items.length > 30) {
        return LJR_res.json({ code: 1, msg: '单笔订单最多 30 种商品', data: null });
    }
    try {
        const LJR_ids = LJR_items.map(function (LJR_it) { return LJR_int(LJR_it.id, 0); }).filter(Boolean);
        if (!LJR_ids.length) {
            return LJR_res.json({ code: 1, msg: '商品参数不合法', data: null });
        }
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, price, img_url FROM LJR_gallery WHERE id IN (?)',
            [LJR_ids]
        );
        const LJR_map = {};
        LJR_rows.forEach(function (LJR_r) { LJR_map[LJR_r.id] = LJR_r; });

        const LJR_saved = [];
        let LJR_amount = 0;
        for (const LJR_it of LJR_items) {
            const LJR_id = LJR_int(LJR_it.id, 0);
            const LJR_row = LJR_map[LJR_id];
            if (!LJR_row) continue;
            const LJR_count = Math.min(20, Math.max(1, LJR_int(LJR_it.count, 1)));
            const LJR_spec = LJR_it.spec === '套餐' ? '套餐' : '单点';
            const LJR_unit = LJR_money(Number(LJR_row.price) + (LJR_spec === '套餐' ? 6 : 0));
            LJR_amount += LJR_unit * LJR_count;
            LJR_saved.push({
                id: LJR_id,
                title: LJR_row.title,
                img_url: LJR_row.img_url,
                price: LJR_unit,
                count: LJR_count,
                spec: LJR_spec
            });
        }
        if (!LJR_saved.length) {
            return LJR_res.json({ code: 1, msg: '商品已下架，请刷新菜单', data: null });
        }
        LJR_amount = LJR_money(LJR_amount);
        const LJR_remark = String(LJR_req.body.remark || '').slice(0, 200);
        const [LJR_result] = await LJR_pool.query(
            'INSERT INTO LJR_orders (user_id, items, amount, status, remark) VALUES (?, ?, ?, ?, ?)',
            [LJR_uid, JSON.stringify(LJR_saved), LJR_amount, 'paid', LJR_remark]
        );
        LJR_res.json({
            code: 0,
            msg: '下单成功',
            data: {
                id: LJR_result.insertId,
                amount: LJR_amount,
                status: 'paid',
                items: LJR_saved
            }
        });
    } catch (LJR_err) {
        console.error('创建订单失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '创建订单失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/order/list?page=1&pageSize=10&status=paid
async function LJR_listOrders(LJR_req, LJR_res) {
    const LJR_uid = LJR_req.LJR_user.id;
    const LJR_page = Math.max(1, LJR_int(LJR_req.query.page, 1));
    const LJR_pageSize = Math.min(30, Math.max(1, LJR_int(LJR_req.query.pageSize, 10)));
    const LJR_status = String(LJR_req.query.status || '').trim();
    let LJR_where = ' WHERE user_id = ?';
    const LJR_params = [LJR_uid];
    if (['paid', 'done', 'cancelled'].indexOf(LJR_status) >= 0) {
        LJR_where += ' AND status = ?';
        LJR_params.push(LJR_status);
    }
    try {
        const [LJR_countRows] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_orders' + LJR_where, LJR_params);
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, items, amount, status, remark, create_time FROM LJR_orders' + LJR_where +
            ' ORDER BY id DESC LIMIT ? OFFSET ?',
            LJR_params.concat([LJR_pageSize, (LJR_page - 1) * LJR_pageSize])
        );
        LJR_rows.forEach(function (LJR_r) {
            try { LJR_r.items = JSON.parse(LJR_r.items); } catch (LJR_e) { LJR_r.items = []; }
        });
        const [LJR_stat] = await LJR_pool.query(
            'SELECT status, COUNT(*) AS count FROM LJR_orders WHERE user_id = ? GROUP BY status',
            [LJR_uid]
        );
        const LJR_counts = { paid: 0, done: 0, cancelled: 0 };
        LJR_stat.forEach(function (LJR_s) { LJR_counts[LJR_s.status] = LJR_s.count; });
        LJR_res.json({
            code: 0,
            msg: '查询成功',
            data: {
                list: LJR_rows,
                total: LJR_countRows[0].total,
                page: LJR_page,
                pageSize: LJR_pageSize,
                counts: LJR_counts
            }
        });
    } catch (LJR_err) {
        console.error('查询订单失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询订单失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：POST /api/order/status，取餐完成 done / 取消订单 cancelled
async function LJR_updateOrderStatus(LJR_req, LJR_res) {
    const LJR_uid = LJR_req.LJR_user.id;
    const LJR_id = LJR_int(LJR_req.body.id, 0);
    const LJR_status = String(LJR_req.body.status || '');
    if (!LJR_id) {
        return LJR_res.json({ code: 1, msg: '订单 id 不合法', data: null });
    }
    if (['done', 'cancelled'].indexOf(LJR_status) < 0) {
        return LJR_res.json({ code: 1, msg: '订单状态不合法', data: null });
    }
    try {
        const [LJR_result] = await LJR_pool.query(
            "UPDATE LJR_orders SET status = ? WHERE id = ? AND user_id = ? AND status = 'paid'",
            [LJR_status, LJR_id, LJR_uid]
        );
        if (!LJR_result.affectedRows) {
            return LJR_res.json({ code: 1, msg: '订单不存在或状态已变更', data: null });
        }
        LJR_res.json({ code: 0, msg: LJR_status === 'done' ? '已确认取餐' : '订单已取消', data: { id: LJR_id, status: LJR_status } });
    } catch (LJR_err) {
        console.error('更新订单状态失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '更新订单状态失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_createOrder, LJR_listOrders, LJR_updateOrderStatus };
