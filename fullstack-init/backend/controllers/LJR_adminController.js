/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台管理，菜单 / 优惠 / 用户三个实体的增删改查、搜索、分页与仪表盘统计
 */
const LJR_pool = require('../db/LJR_pool');
const { LJR_hashPassword } = require('../utils/LJR_auth');

function LJR_int(LJR_value, LJR_def) {
    const LJR_n = parseInt(LJR_value, 10);
    return isNaN(LJR_n) ? LJR_def : LJR_n;
}

function LJR_pageArgs(LJR_query) {
    const LJR_page = Math.max(1, LJR_int(LJR_query.page, 1));
    const LJR_pageSize = Math.min(50, Math.max(1, LJR_int(LJR_query.pageSize, 8)));
    return { page: LJR_page, pageSize: LJR_pageSize, offset: (LJR_page - 1) * LJR_pageSize };
}

// ==================== 菜单 LJR_gallery ====================

async function LJR_adminListMenu(LJR_req, LJR_res) {
    const { page, pageSize, offset } = LJR_pageArgs(LJR_req.query);
    const LJR_keyword = (LJR_req.query.keyword || '').trim();
    let LJR_where = ' WHERE 1=1';
    const LJR_params = [];
    if (LJR_keyword) {
        LJR_where += ' AND (title LIKE ? OR category LIKE ?)';
        LJR_params.push('%' + LJR_keyword + '%', '%' + LJR_keyword + '%');
    }
    try {
        const [LJR_countRows] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_gallery' + LJR_where, LJR_params);
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, description, price, img_url, category, views, create_time FROM LJR_gallery' + LJR_where +
            ' ORDER BY id DESC LIMIT ? OFFSET ?',
            LJR_params.concat([pageSize, offset])
        );
        LJR_res.json({
            code: 0, msg: '查询成功',
            data: { list: LJR_rows, total: LJR_countRows[0].total, page, pageSize, totalPages: Math.max(1, Math.ceil(LJR_countRows[0].total / pageSize)) }
        });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '查询菜单失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminCreateMenu(LJR_req, LJR_res) {
    const LJR_title = String(LJR_req.body.title || '').trim();
    const LJR_category = String(LJR_req.body.category || '').trim();
    if (!LJR_title) return LJR_res.json({ code: 1, msg: '菜单名称不能为空', data: null });
    if (!LJR_category) return LJR_res.json({ code: 1, msg: '请填写菜单分类', data: null });
    try {
        const [LJR_result] = await LJR_pool.query(
            'INSERT INTO LJR_gallery (title, description, price, img_url, category, views, create_time) VALUES (?, ?, ?, ?, ?, ?, NOW())',
            [
                LJR_title,
                String(LJR_req.body.description || '').trim(),
                Math.max(0, Number(LJR_req.body.price) || 0),
                String(LJR_req.body.img_url || 'images/LJR_gallery_1.jpg').trim(),
                LJR_category,
                Math.max(0, LJR_int(LJR_req.body.views, 0))
            ]
        );
        LJR_res.json({ code: 0, msg: '菜单已新增', data: { id: LJR_result.insertId } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '新增菜单失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminUpdateMenu(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    const LJR_title = String(LJR_req.body.title || '').trim();
    if (!LJR_id) return LJR_res.json({ code: 1, msg: 'id 不合法', data: null });
    if (!LJR_title) return LJR_res.json({ code: 1, msg: '菜单名称不能为空', data: null });
    try {
        await LJR_pool.query(
            'UPDATE LJR_gallery SET title = ?, description = ?, price = ?, img_url = ?, category = ?, views = ? WHERE id = ?',
            [
                LJR_title,
                String(LJR_req.body.description || '').trim(),
                Math.max(0, Number(LJR_req.body.price) || 0),
                String(LJR_req.body.img_url || 'images/LJR_gallery_1.jpg').trim(),
                String(LJR_req.body.category || '其他').trim(),
                Math.max(0, LJR_int(LJR_req.body.views, 0)),
                LJR_id
            ]
        );
        LJR_res.json({ code: 0, msg: '菜单已更新', data: { id: LJR_id } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '更新菜单失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminDeleteMenu(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    if (!LJR_id) return LJR_res.json({ code: 1, msg: 'id 不合法', data: null });
    try {
        await LJR_pool.query('DELETE FROM LJR_gallery WHERE id = ?', [LJR_id]);
        LJR_res.json({ code: 0, msg: '菜单已删除', data: { id: LJR_id } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '删除菜单失败：' + LJR_err.message, data: null });
    }
}

// ==================== 优惠 LJR_news ====================

async function LJR_adminListOffers(LJR_req, LJR_res) {
    const { page, pageSize, offset } = LJR_pageArgs(LJR_req.query);
    const LJR_keyword = (LJR_req.query.keyword || '').trim();
    let LJR_where = ' WHERE 1=1';
    const LJR_params = [];
    if (LJR_keyword) {
        LJR_where += ' AND (title LIKE ? OR source LIKE ?)';
        LJR_params.push('%' + LJR_keyword + '%', '%' + LJR_keyword + '%');
    }
    try {
        const [LJR_countRows] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_news' + LJR_where, LJR_params);
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, title, summary, content, source, publish_time, cover_img FROM LJR_news' + LJR_where +
            ' ORDER BY publish_time DESC LIMIT ? OFFSET ?',
            LJR_params.concat([pageSize, offset])
        );
        LJR_res.json({
            code: 0, msg: '查询成功',
            data: { list: LJR_rows, total: LJR_countRows[0].total, page, pageSize, totalPages: Math.max(1, Math.ceil(LJR_countRows[0].total / pageSize)) }
        });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '查询优惠失败：' + LJR_err.message, data: null });
    }
}

function LJR_timeValue(LJR_value) {
    const LJR_s = String(LJR_value || '').trim().replace('T', ' ');
    return LJR_s || null;
}

async function LJR_adminCreateOffers(LJR_req, LJR_res) {
    const LJR_title = String(LJR_req.body.title || '').trim();
    if (!LJR_title) return LJR_res.json({ code: 1, msg: '优惠标题不能为空', data: null });
    try {
        const [LJR_result] = await LJR_pool.query(
            'INSERT INTO LJR_news (title, summary, content, source, publish_time, cover_img) VALUES (?, ?, ?, ?, COALESCE(?, NOW()), ?)',
            [
                LJR_title,
                String(LJR_req.body.summary || '').trim(),
                String(LJR_req.body.content || '').trim(),
                String(LJR_req.body.source || '麦当劳中国').trim(),
                LJR_timeValue(LJR_req.body.publish_time),
                String(LJR_req.body.cover_img || '').trim()
            ]
        );
        LJR_res.json({ code: 0, msg: '优惠已新增', data: { id: LJR_result.insertId } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '新增优惠失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminUpdateOffers(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    const LJR_title = String(LJR_req.body.title || '').trim();
    if (!LJR_id) return LJR_res.json({ code: 1, msg: 'id 不合法', data: null });
    if (!LJR_title) return LJR_res.json({ code: 1, msg: '优惠标题不能为空', data: null });
    try {
        await LJR_pool.query(
            'UPDATE LJR_news SET title = ?, summary = ?, content = ?, source = ?, publish_time = COALESCE(?, publish_time), cover_img = ? WHERE id = ?',
            [
                LJR_title,
                String(LJR_req.body.summary || '').trim(),
                String(LJR_req.body.content || '').trim(),
                String(LJR_req.body.source || '麦当劳中国').trim(),
                LJR_timeValue(LJR_req.body.publish_time),
                String(LJR_req.body.cover_img || '').trim(),
                LJR_id
            ]
        );
        LJR_res.json({ code: 0, msg: '优惠已更新', data: { id: LJR_id } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '更新优惠失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminDeleteOffers(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    if (!LJR_id) return LJR_res.json({ code: 1, msg: 'id 不合法', data: null });
    try {
        await LJR_pool.query('DELETE FROM LJR_news WHERE id = ?', [LJR_id]);
        LJR_res.json({ code: 0, msg: '优惠已删除', data: { id: LJR_id } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '删除优惠失败：' + LJR_err.message, data: null });
    }
}

// ==================== 用户 LJR_users ====================

async function LJR_adminListUsers(LJR_req, LJR_res) {
    const { page, pageSize, offset } = LJR_pageArgs(LJR_req.query);
    const LJR_keyword = (LJR_req.query.keyword || '').trim();
    let LJR_where = ' WHERE 1=1';
    const LJR_params = [];
    if (LJR_keyword) {
        LJR_where += ' AND (username LIKE ? OR nickname LIKE ?)';
        LJR_params.push('%' + LJR_keyword + '%', '%' + LJR_keyword + '%');
    }
    try {
        const [LJR_countRows] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_users' + LJR_where, LJR_params);
        const [LJR_rows] = await LJR_pool.query(
            'SELECT id, username, nickname, phone, email, role, status, create_time, last_login FROM LJR_users' + LJR_where +
            ' ORDER BY id DESC LIMIT ? OFFSET ?',
            LJR_params.concat([pageSize, offset])
        );
        LJR_res.json({
            code: 0, msg: '查询成功',
            data: { list: LJR_rows, total: LJR_countRows[0].total, page, pageSize, totalPages: Math.max(1, Math.ceil(LJR_countRows[0].total / pageSize)) }
        });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '查询用户失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminCreateUser(LJR_req, LJR_res) {
    const LJR_username = String(LJR_req.body.username || '').trim();
    const LJR_password = String(LJR_req.body.password || '');
    const LJR_nickname = String(LJR_req.body.nickname || '').trim() || LJR_username;
    const LJR_role = LJR_req.body.role === 'admin' ? 'admin' : 'user';
    if (!/^[A-Za-z0-9_]{4,20}$/.test(LJR_username)) {
        return LJR_res.json({ code: 1, msg: '用户名需为 4-20 位字母、数字或下划线', data: null });
    }
    if (LJR_password.length < 6) {
        return LJR_res.json({ code: 1, msg: '密码至少 6 位', data: null });
    }
    try {
        const [LJR_exists] = await LJR_pool.query('SELECT id FROM LJR_users WHERE username = ?', [LJR_username]);
        if (LJR_exists.length) return LJR_res.json({ code: 1, msg: '用户名已存在', data: null });
        const [LJR_result] = await LJR_pool.query(
            'INSERT INTO LJR_users (username, password, nickname, phone, email, role, status, create_time) VALUES (?, ?, ?, ?, ?, ?, 1, NOW())',
            [
                LJR_username, LJR_hashPassword(LJR_password), LJR_nickname,
                String(LJR_req.body.phone || '').trim(),
                String(LJR_req.body.email || '').trim(),
                LJR_role
            ]
        );
        LJR_res.json({ code: 0, msg: '用户已新增', data: { id: LJR_result.insertId } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '新增用户失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminUpdateUser(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    const LJR_nickname = String(LJR_req.body.nickname || '').trim();
    const LJR_role = LJR_req.body.role === 'admin' ? 'admin' : 'user';
    const LJR_status = LJR_int(LJR_req.body.status, 1) === 0 ? 0 : 1;
    if (!LJR_id) return LJR_res.json({ code: 1, msg: 'id 不合法', data: null });
    if (!LJR_nickname) return LJR_res.json({ code: 1, msg: '昵称不能为空', data: null });
    try {
        await LJR_pool.query(
            'UPDATE LJR_users SET nickname = ?, phone = ?, email = ?, role = ?, status = ? WHERE id = ?',
            [
                LJR_nickname,
                String(LJR_req.body.phone || '').trim(),
                String(LJR_req.body.email || '').trim(),
                LJR_role,
                LJR_status,
                LJR_id
            ]
        );
        LJR_res.json({ code: 0, msg: '用户已更新', data: { id: LJR_id } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '更新用户失败：' + LJR_err.message, data: null });
    }
}

async function LJR_adminDeleteUser(LJR_req, LJR_res) {
    const LJR_id = LJR_int(LJR_req.params.id, 0);
    if (!LJR_id) return LJR_res.json({ code: 1, msg: 'id 不合法', data: null });
    if (LJR_id === LJR_req.LJR_user.id) {
        return LJR_res.json({ code: 1, msg: '不能删除当前登录的管理员账号', data: null });
    }
    try {
        await LJR_pool.query('DELETE FROM LJR_users WHERE id = ?', [LJR_id]);
        LJR_res.json({ code: 0, msg: '用户已删除', data: { id: LJR_id } });
    } catch (LJR_err) {
        LJR_res.json({ code: 1, msg: '删除用户失败：' + LJR_err.message, data: null });
    }
}

// ==================== 仪表盘统计 ====================

// 李嘉蕊：GET /api/admin/stat/overview，前端用 Canvas 画柱状图
async function LJR_adminStat(LJR_req, LJR_res) {
    try {
        const [[LJR_menuCount]] = await LJR_pool.query('SELECT COUNT(*) AS total, COALESCE(SUM(views), 0) AS views FROM LJR_gallery');
        const [[LJR_offersCount]] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_news');
        const [[LJR_userCount]] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_users');
        const [[LJR_activeUser]] = await LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_users WHERE status = 1');

        const [LJR_categories] = await LJR_pool.query(
            'SELECT category AS name, COUNT(*) AS count, COALESCE(SUM(views), 0) AS views FROM LJR_gallery GROUP BY category ORDER BY count DESC, name ASC'
        );
        const [LJR_topViewed] = await LJR_pool.query(
            'SELECT id, title, category, views FROM LJR_gallery ORDER BY views DESC LIMIT 5'
        );
        const [LJR_monthRows] = await LJR_pool.query(
            "SELECT DATE_FORMAT(publish_time, '%Y-%m') AS month, COUNT(*) AS count FROM LJR_news GROUP BY month ORDER BY month DESC LIMIT 6"
        );

        LJR_res.json({
            code: 0,
            msg: '统计成功',
            data: {
                menuCount: LJR_menuCount.total,
                menuViews: Number(LJR_menuCount.views),
                offersCount: LJR_offersCount.total,
                userCount: LJR_userCount.total,
                activeUserCount: LJR_activeUser.total,
                categories: LJR_categories,
                topViewed: LJR_topViewed,
                months: LJR_monthRows.reverse()
            }
        });
    } catch (LJR_err) {
        console.error('统计数据失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '统计数据失败：' + LJR_err.message, data: null });
    }
}

module.exports = {
    LJR_adminListMenu, LJR_adminCreateMenu, LJR_adminUpdateMenu, LJR_adminDeleteMenu,
    LJR_adminListOffers, LJR_adminCreateOffers, LJR_adminUpdateOffers, LJR_adminDeleteOffers,
    LJR_adminListUsers, LJR_adminCreateUser, LJR_adminUpdateUser, LJR_adminDeleteUser,
    LJR_adminStat
};
