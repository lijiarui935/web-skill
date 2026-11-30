/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：用户注册、登录、个人中心查询与资料修改
 */
const LJR_pool = require('../db/LJR_pool');
const { LJR_hashPassword, LJR_verifyPassword, LJR_signToken } = require('../utils/LJR_auth');

function LJR_publicUser(LJR_row) {
    return {
        id: LJR_row.id,
        username: LJR_row.username,
        nickname: LJR_row.nickname,
        phone: LJR_row.phone,
        email: LJR_row.email,
        role: LJR_row.role,
        status: LJR_row.status,
        create_time: LJR_row.create_time,
        last_login: LJR_row.last_login
    };
}

// 李嘉蕊：POST /api/user/register
async function LJR_register(LJR_req, LJR_res) {
    const LJR_username = String(LJR_req.body.username || '').trim();
    const LJR_password = String(LJR_req.body.password || '');
    const LJR_nickname = String(LJR_req.body.nickname || '').trim();
    const LJR_phone = String(LJR_req.body.phone || '').trim();

    if (!/^[A-Za-z0-9_]{4,20}$/.test(LJR_username)) {
        return LJR_res.json({ code: 1, msg: '用户名需为 4-20 位字母、数字或下划线', data: null });
    }
    if (LJR_password.length < 6 || LJR_password.length > 32) {
        return LJR_res.json({ code: 1, msg: '密码长度需为 6-32 位', data: null });
    }
    if (LJR_nickname && (LJR_nickname.length < 2 || LJR_nickname.length > 20)) {
        return LJR_res.json({ code: 1, msg: '昵称长度需为 2-20 个字符', data: null });
    }
    if (LJR_phone && !/^1\d{10}$/.test(LJR_phone)) {
        return LJR_res.json({ code: 1, msg: '手机号格式不正确', data: null });
    }

    try {
        const [LJR_exists] = await LJR_pool.query(
            'SELECT id FROM LJR_users WHERE username = ?', [LJR_username]
        );
        if (LJR_exists.length) {
            return LJR_res.json({ code: 1, msg: '该用户名已被注册', data: null });
        }
        const [LJR_result] = await LJR_pool.query(
            'INSERT INTO LJR_users (username, password, nickname, phone, email, role, status, create_time) ' +
            'VALUES (?, ?, ?, ?, ?, ?, 1, NOW())',
            [
                LJR_username,
                LJR_hashPassword(LJR_password),
                LJR_nickname || LJR_username,
                LJR_phone,
                '',
                'user'
            ]
        );
        LJR_res.json({
            code: 0,
            msg: '注册成功，请登录',
            data: { id: LJR_result.insertId, username: LJR_username, nickname: LJR_nickname || LJR_username }
        });
    } catch (LJR_err) {
        console.error('注册失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '注册失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：POST /api/user/login，密码用 scrypt 校验，成功后签发 2 小时令牌
async function LJR_login(LJR_req, LJR_res) {
    const LJR_username = String(LJR_req.body.username || '').trim();
    const LJR_password = String(LJR_req.body.password || '');
    if (!LJR_username || !LJR_password) {
        return LJR_res.json({ code: 1, msg: '请输入用户名和密码', data: null });
    }
    try {
        const [LJR_rows] = await LJR_pool.query('SELECT * FROM LJR_users WHERE username = ?', [LJR_username]);
        if (!LJR_rows.length) {
            return LJR_res.json({ code: 1, msg: '用户名或密码错误', data: null });
        }
        const LJR_user = LJR_rows[0];
        if (LJR_user.status !== 1) {
            return LJR_res.json({ code: 1, msg: '该账号已被禁用，请联系管理员', data: null });
        }
        if (!LJR_verifyPassword(LJR_password, LJR_user.password)) {
            return LJR_res.json({ code: 1, msg: '用户名或密码错误', data: null });
        }
        await LJR_pool.query('UPDATE LJR_users SET last_login = NOW() WHERE id = ?', [LJR_user.id]);
        LJR_res.json({
            code: 0,
            msg: '登录成功',
            data: { token: LJR_signToken(LJR_user), user: LJR_publicUser(LJR_user) }
        });
    } catch (LJR_err) {
        console.error('登录失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '登录失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/user/profile（需登录）
async function LJR_profile(LJR_req, LJR_res) {
    try {
        const [LJR_rows] = await LJR_pool.query('SELECT * FROM LJR_users WHERE id = ?', [LJR_req.LJR_user.id]);
        if (!LJR_rows.length) {
            return LJR_res.status(401).json({ code: 401, msg: '账号不存在，请重新登录', data: null });
        }
        LJR_res.json({ code: 0, msg: '查询成功', data: LJR_publicUser(LJR_rows[0]) });
    } catch (LJR_err) {
        console.error('查询个人资料失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询个人资料失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：PUT /api/user/profile（需登录），只允许改昵称、手机、邮箱
async function LJR_updateProfile(LJR_req, LJR_res) {
    const LJR_nickname = String(LJR_req.body.nickname || '').trim();
    const LJR_phone = String(LJR_req.body.phone || '').trim();
    const LJR_email = String(LJR_req.body.email || '').trim();

    if (LJR_nickname.length < 2 || LJR_nickname.length > 20) {
        return LJR_res.json({ code: 1, msg: '昵称长度需为 2-20 个字符', data: null });
    }
    if (LJR_phone && !/^1\d{10}$/.test(LJR_phone)) {
        return LJR_res.json({ code: 1, msg: '手机号格式不正确', data: null });
    }
    if (LJR_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(LJR_email)) {
        return LJR_res.json({ code: 1, msg: '邮箱格式不正确', data: null });
    }

    try {
        await LJR_pool.query(
            'UPDATE LJR_users SET nickname = ?, phone = ?, email = ? WHERE id = ?',
            [LJR_nickname, LJR_phone, LJR_email, LJR_req.LJR_user.id]
        );
        const [LJR_rows] = await LJR_pool.query('SELECT * FROM LJR_users WHERE id = ?', [LJR_req.LJR_user.id]);
        LJR_res.json({ code: 0, msg: '资料已保存', data: LJR_publicUser(LJR_rows[0]) });
    } catch (LJR_err) {
        console.error('保存个人资料失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '保存个人资料失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_register, LJR_login, LJR_profile, LJR_updateProfile };
