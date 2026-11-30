/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：密码加密（scrypt）、登录令牌签发与校验（HMAC-SHA256）、鉴权中间件
 * 说明：不引入 jsonwebtoken / bcrypt 等第三方库，全部使用 Node 内置 crypto
 */
const crypto = require('crypto');

const LJR_SECRET = process.env.LJR_TOKEN_SECRET || 'LJR_24002120526_token_secret';
const LJR_TTL = 2 * 60 * 60 * 1000; // 李嘉蕊：令牌有效期 2 小时

// 李嘉蕊：scrypt 加盐哈希，存储格式「盐:哈希」，数据库里不出现明文密码
function LJR_hashPassword(LJR_password) {
    const LJR_salt = crypto.randomBytes(16).toString('hex');
    const LJR_hash = crypto.scryptSync(String(LJR_password), LJR_salt, 32).toString('hex');
    return LJR_salt + ':' + LJR_hash;
}

function LJR_verifyPassword(LJR_password, LJR_stored) {
    if (!LJR_stored || LJR_stored.indexOf(':') < 0) return false;
    const LJR_parts = LJR_stored.split(':');
    const LJR_salt = LJR_parts[0];
    const LJR_hash = LJR_parts[1];
    const LJR_calc = crypto.scryptSync(String(LJR_password), LJR_salt, 32).toString('hex');
    if (LJR_calc.length !== LJR_hash.length) return false;
    return crypto.timingSafeEqual(Buffer.from(LJR_calc, 'hex'), Buffer.from(LJR_hash, 'hex'));
}

// 李嘉蕊：令牌 = base64url(载荷) + "." + HMAC 签名，载荷含 id / username / role / exp
function LJR_signToken(LJR_user) {
    const LJR_payload = {
        id: LJR_user.id,
        username: LJR_user.username,
        role: LJR_user.role,
        exp: Date.now() + LJR_TTL
    };
    const LJR_data = Buffer.from(JSON.stringify(LJR_payload)).toString('base64url');
    const LJR_sig = crypto.createHmac('sha256', LJR_SECRET).update(LJR_data).digest('base64url');
    return LJR_data + '.' + LJR_sig;
}

function LJR_verifyToken(LJR_token) {
    if (!LJR_token || LJR_token.indexOf('.') < 0) return null;
    const LJR_index = LJR_token.lastIndexOf('.');
    const LJR_data = LJR_token.slice(0, LJR_index);
    const LJR_sig = LJR_token.slice(LJR_index + 1);
    const LJR_expect = crypto.createHmac('sha256', LJR_SECRET).update(LJR_data).digest('base64url');
    if (LJR_sig.length !== LJR_expect.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(LJR_sig), Buffer.from(LJR_expect))) return null;
    try {
        const LJR_payload = JSON.parse(Buffer.from(LJR_data, 'base64url').toString('utf8'));
        if (!LJR_payload.exp || LJR_payload.exp < Date.now()) return null;
        return LJR_payload;
    } catch (LJR_err) {
        return null;
    }
}

// 李嘉蕊：从 Authorization: Bearer xxx 中取出令牌并校验，失败统一返回 401
function LJR_auth(LJR_req, LJR_res, LJR_next) {
    const LJR_header = LJR_req.headers.authorization || '';
    const LJR_token = LJR_header.indexOf('Bearer ') === 0 ? LJR_header.slice(7) : '';
    const LJR_payload = LJR_verifyToken(LJR_token);
    if (!LJR_payload) {
        return LJR_res.status(401).json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null });
    }
    LJR_req.LJR_user = LJR_payload;
    LJR_next();
}

// 李嘉蕊：仅管理员可访问，普通用户返回 403
function LJR_adminOnly(LJR_req, LJR_res, LJR_next) {
    if (!LJR_req.LJR_user || LJR_req.LJR_user.role !== 'admin') {
        return LJR_res.status(403).json({ code: 403, msg: '当前账号无管理员权限', data: null });
    }
    LJR_next();
}

module.exports = {
    LJR_hashPassword,
    LJR_verifyPassword,
    LJR_signToken,
    LJR_verifyToken,
    LJR_auth,
    LJR_adminOnly
};
