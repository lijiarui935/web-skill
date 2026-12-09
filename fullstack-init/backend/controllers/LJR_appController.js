/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 功能：App 端会员积分、积分抽奖、麦麦商城接口
 *   对应页面：mine.html / points.html / mall.html
 *   首次访问自动建表并写入演示数据，保证作业在全新数据库上也能直接运行
 */
const LJR_pool = require('../db/LJR_pool');
const { LJR_verifyToken } = require('../utils/LJR_auth');

let LJR_ready = null;

// 李嘉蕊：建表 + 演示数据，只执行一次（用 Promise 缓存结果）
function LJR_ensure() {
    if (LJR_ready) { return LJR_ready; }
    LJR_ready = LJR_pool.query(
        'CREATE TABLE IF NOT EXISTS LJR_member (' +
        ' user_id INT PRIMARY KEY,' +
        ' points DECIMAL(10,1) NOT NULL DEFAULT 74.7,' +
        ' level VARCHAR(20) NOT NULL DEFAULT "积分会员",' +
        ' update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' +
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    ).then(function () {
        return LJR_pool.query(
            'CREATE TABLE IF NOT EXISTS LJR_draw (' +
            ' id INT PRIMARY KEY AUTO_INCREMENT,' +
            ' user_id INT NOT NULL,' +
            ' prize VARCHAR(60) NOT NULL,' +
            ' cost INT NOT NULL DEFAULT 24,' +
            ' create_time DATETIME DEFAULT CURRENT_TIMESTAMP' +
            ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
        );
    }).then(function () {
        return LJR_pool.query(
            'CREATE TABLE IF NOT EXISTS LJR_mall (' +
            ' id INT PRIMARY KEY AUTO_INCREMENT,' +
            ' name VARCHAR(60) NOT NULL,' +
            ' price DECIMAL(10,2) NOT NULL DEFAULT 0,' +
            ' points INT NOT NULL DEFAULT 0,' +
            ' img_url VARCHAR(255) DEFAULT "",' +
            ' tag VARCHAR(30) DEFAULT "",' +
            ' sort INT NOT NULL DEFAULT 0' +
            ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
        );
    }).then(function () {
        return LJR_pool.query('SELECT COUNT(*) AS total FROM LJR_mall');
    }).then(function (rows) {
        if (rows[0][0].total > 0) { return null; }
        return LJR_pool.query(
            'INSERT INTO LJR_mall (name, price, points, img_url, tag, sort) VALUES ?',
            [[
                ['新地', 2.9, 50, 'images/sundae.jpg', '积分兑美味', 1],
                ['麦乐鸡', 9.9, 100, 'images/nuggets.jpg', '积分兑美味', 2],
                ['巨无霸', 12.9, 300, 'images/burger.jpg', '积分兑美味', 3],
                ['薯条', 9.9, 80, 'images/fries.jpg', '人气好物', 4],
                ['麦咖啡拿铁', 9.9, 120, 'images/latte.jpg', '麦咖啡', 5],
                ['冰美式', 6.0, 60, 'images/iced-coffee.jpg', '麦咖啡', 6],
                ['麦满分', 7.0, 90, 'images/muffin.jpg', '早餐乐园', 7],
                ['麦辣鸡腿堡', 16.9, 260, 'images/chicken-burger.jpg', '人气好物', 8]
            ]]
        );
    }).catch(function (err) {
        LJR_ready = null;
        throw err;
    });
    return LJR_ready;
}

// 李嘉蕊：可选登录，未登录时使用演示会员（id=1），保证首页和我的页有数据
function LJR_uid(LJR_req) {
    const LJR_header = LJR_req.headers.authorization || '';
    const LJR_token = LJR_header.indexOf('Bearer ') === 0 ? LJR_header.slice(7) : '';
    const LJR_payload = LJR_verifyToken(LJR_token);
    return LJR_payload && LJR_payload.id ? LJR_payload.id : 1;
}

// 李嘉蕊：GET /api/app/member
async function LJR_getMember(LJR_req, LJR_res) {
    try {
        await LJR_ensure();
        const LJR_userId = LJR_uid(LJR_req);
        let LJR_rows = await LJR_pool.query('SELECT * FROM LJR_member WHERE user_id = ?', [LJR_userId]);
        if (!LJR_rows[0].length) {
            await LJR_pool.query('INSERT INTO LJR_member (user_id, points, level) VALUES (?, 74.7, "积分会员")', [LJR_userId]);
            LJR_rows = await LJR_pool.query('SELECT * FROM LJR_member WHERE user_id = ?', [LJR_userId]);
        }
        const LJR_users = await LJR_pool.query('SELECT nickname FROM LJR_users WHERE id = ?', [LJR_userId]);
        const LJR_member = LJR_rows[0][0];
        const LJR_logged = /^Bearer\s+\S+/.test(LJR_req.headers.authorization || '');
        LJR_res.json({
            code: 0,
            msg: '查询成功',
            data: {
                user_id: LJR_userId,
                nickname: LJR_logged && LJR_users[0][0] ? LJR_users[0][0].nickname : '麦麦',
                points: Number(LJR_member.points),
                level: LJR_member.level
            }
        });
    } catch (LJR_err) {
        console.error('查询会员积分失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询会员积分失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：POST /api/app/draw，扣 24 积分并随机出奖，概率按奖品档位设置
async function LJR_draw(LJR_req, LJR_res) {
    try {
        await LJR_ensure();
        const LJR_userId = LJR_uid(LJR_req);
        const LJR_cost = 24;
        const LJR_rows = await LJR_pool.query('SELECT points FROM LJR_member WHERE user_id = ?', [LJR_userId]);
        if (!LJR_rows[0].length) {
            await LJR_pool.query('INSERT INTO LJR_member (user_id, points) VALUES (?, 74.7)', [LJR_userId]);
        }
        const LJR_current = LJR_rows[0][0] ? Number(LJR_rows[0][0].points) : 74.7;
        if (LJR_current < LJR_cost) {
            return LJR_res.json({ code: 1, msg: '积分不足，去消费攒积分吧', data: { points: LJR_current } });
        }
        const LJR_prizes = [
            '下单立减 3 元券', '下单立减 3 元券',
            '下单立减 2 元券', '下单立减 2 元券',
            '下单立减 1 元券', '下单立减 1 元券',
            '中薯条兑换券', '9.9 元大薯条券',
            '麦咖啡 9.9 元券', '再来一次'
        ];
        const LJR_prize = LJR_prizes[Math.floor(Math.random() * LJR_prizes.length)];
        const LJR_next = Math.round((LJR_current - LJR_cost) * 10) / 10;
        await LJR_pool.query('UPDATE LJR_member SET points = ? WHERE user_id = ?', [LJR_next, LJR_userId]);
        await LJR_pool.query('INSERT INTO LJR_draw (user_id, prize, cost) VALUES (?, ?, ?)', [LJR_userId, LJR_prize, LJR_cost]);
        LJR_res.json({
            code: 0,
            msg: '抽奖成功',
            data: { prize: LJR_prize, points: LJR_next, cost: LJR_cost }
        });
    } catch (LJR_err) {
        console.error('积分抽奖失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '积分抽奖失败：' + LJR_err.message, data: null });
    }
}

// 李嘉蕊：GET /api/app/mall
async function LJR_mall(LJR_req, LJR_res) {
    try {
        await LJR_ensure();
        const LJR_rows = await LJR_pool.query('SELECT id, name, price, points, img_url, tag FROM LJR_mall ORDER BY sort ASC, id ASC');
        LJR_res.json({ code: 0, msg: '查询成功', data: { list: LJR_rows[0] } });
    } catch (LJR_err) {
        console.error('查询商城失败：', LJR_err.message);
        LJR_res.json({ code: 1, msg: '查询商城失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_getMember, LJR_draw, LJR_mall };
