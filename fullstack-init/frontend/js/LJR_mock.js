/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：浏览器端静态演示后端（mock）。部署到 GitHub Pages 等没有 Node/MySQL 的环境时，
 *       自动接管所有 /api/* 请求；数据来自 data/LJR_seed.json，首次加载后写入
 *       localStorage（键 LJR_mock_db_v1），增删改查都读写本地库，刷新不丢。
 *       本机 localhost / 127.0.0.1 默认走真实后端，可用 ?mock=1 强制启用做静态自测。
 */
(function () {
    'use strict';

    // ==================== 启用条件 ====================
    var LJR_HOST = window.location.hostname;
    var LJR_IS_LOCAL = LJR_HOST === 'localhost' || LJR_HOST === '127.0.0.1';
    var LJR_FORCE = false;
    try {
        LJR_FORCE = new URLSearchParams(window.location.search).get('mock') === '1';
    } catch (LJR_queryErr) {}

    var LJR_SESSION_FORCE = false;
    try {
        LJR_SESSION_FORCE = window.sessionStorage.getItem('LJR_mock_force') === '1';
    } catch (LJR_sessionErr) {}

    // 李嘉蕊：不在本机时自动启用；本机只有 ?mock=1 才启用，且记住到本标签页，方便多页跳转自测
    if (LJR_IS_LOCAL && !LJR_FORCE && !LJR_SESSION_FORCE) return;
    if (LJR_FORCE) {
        try { window.sessionStorage.setItem('LJR_mock_force', '1'); } catch (LJR_saveErr) {}
    }

    var LJR_ORIGIN_FETCH = window.fetch ? window.fetch.bind(window) : null;
    var LJR_DB_KEY = 'LJR_mock_db_v1';
    var LJR_PWD_KEY = 'LJR_mock_pwd_v1';
    var LJR_KB_KEY = 'LJR_mock_kb_v1';
    var LJR_SEED_URL = 'data/LJR_seed.json';

    var LJR_db = null;
    var LJR_pwd = {};
    var LJR_ready = null;

    console.info('[mock] 静态演示模式已启用，/api/* 请求将由浏览器本地数据接管');

    // ==================== 本地存储 ====================
    function LJR_storeGet(LJR_key) {
        try { return window.localStorage.getItem(LJR_key); } catch (LJR_err) { return null; }
    }

    function LJR_storeSet(LJR_key, LJR_value) {
        try { window.localStorage.setItem(LJR_key, LJR_value); } catch (LJR_err) {}
    }

    function LJR_saveDb() {
        LJR_storeSet(LJR_DB_KEY, JSON.stringify(LJR_db));
        LJR_storeSet(LJR_PWD_KEY, JSON.stringify(LJR_pwd));
    }

    function LJR_emptyDb() {
        return { menu: [], news: [], users: [], orders: [] };
    }

    // 李嘉蕊：首次访问读取种子数据；之后直接复用 localStorage 里的本地库
    function LJR_ensureDb() {
        if (LJR_ready) return LJR_ready;
        LJR_ready = new Promise(function (LJR_resolve) {
            var LJR_pwdRaw = LJR_storeGet(LJR_PWD_KEY);
            if (LJR_pwdRaw) {
                try { LJR_pwd = JSON.parse(LJR_pwdRaw) || {}; } catch (LJR_err) { LJR_pwd = {}; }
            }

            var LJR_raw = LJR_storeGet(LJR_DB_KEY);
            if (LJR_raw) {
                try {
                    var LJR_saved = JSON.parse(LJR_raw);
                    if (LJR_saved && Array.isArray(LJR_saved.menu) && Array.isArray(LJR_saved.users)) {
                        LJR_db = LJR_saved;
                        if (!Array.isArray(LJR_db.news)) LJR_db.news = [];
                        if (!Array.isArray(LJR_db.orders)) LJR_db.orders = [];
                        LJR_resolve();
                        return;
                    }
                } catch (LJR_parseErr) {}
            }

            if (!LJR_ORIGIN_FETCH) {
                LJR_db = LJR_emptyDb();
                LJR_resolve();
                return;
            }

            LJR_ORIGIN_FETCH(LJR_SEED_URL, { cache: 'no-store' })
                .then(function (LJR_res) { return LJR_res.json(); })
                .then(function (LJR_seed) {
                    LJR_db = {
                        menu: Array.isArray(LJR_seed.menu) ? LJR_seed.menu : [],
                        news: Array.isArray(LJR_seed.news) ? LJR_seed.news : [],
                        users: Array.isArray(LJR_seed.users) ? LJR_seed.users : [],
                        orders: Array.isArray(LJR_seed.orders) ? LJR_seed.orders : []
                    };
                    LJR_saveDb();
                    LJR_resolve();
                })
                .catch(function (LJR_err) {
                    console.error('[mock] 读取 data/LJR_seed.json 失败：', LJR_err);
                    LJR_db = LJR_emptyDb();
                    LJR_resolve();
                });
        });
        return LJR_ready;
    }

    // ==================== 响应与工具 ====================
    function LJR_json(LJR_obj, LJR_status) {
        return new Response(JSON.stringify(LJR_obj), {
            status: LJR_status || 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
    }

    function LJR_ok(LJR_data, LJR_msg) {
        return LJR_json({ code: 0, msg: LJR_msg || '查询成功', data: LJR_data });
    }

    function LJR_fail(LJR_msg, LJR_code, LJR_status) {
        return LJR_json({ code: LJR_code || 1, msg: LJR_msg, data: null }, LJR_status || 200);
    }

    function LJR_int(LJR_value, LJR_def) {
        var LJR_n = parseInt(LJR_value, 10);
        return isNaN(LJR_n) ? LJR_def : LJR_n;
    }

    function LJR_money(LJR_n) {
        return Math.round(LJR_n * 100) / 100;
    }

    function LJR_now() {
        return new Date().toISOString();
    }

    function LJR_nextId(LJR_list) {
        var LJR_max = 0;
        LJR_list.forEach(function (LJR_row) {
            var LJR_n = Number(LJR_row.id);
            if (!isNaN(LJR_n) && LJR_n > LJR_max) LJR_max = LJR_n;
        });
        return LJR_max + 1;
    }

    function LJR_pageArgs(LJR_query, LJR_defSize, LJR_maxSize) {
        var LJR_page = Math.max(1, LJR_int(LJR_query.get('page'), 1));
        var LJR_pageSize = Math.min(LJR_maxSize || 50, Math.max(1, LJR_int(LJR_query.get('pageSize'), LJR_defSize)));
        return {
            page: LJR_page,
            pageSize: LJR_pageSize,
            offset: (LJR_page - 1) * LJR_pageSize,
            totalPages: function (LJR_total) { return Math.max(1, Math.ceil(LJR_total / LJR_pageSize)); }
        };
    }

    function LJR_includes(LJR_text, LJR_keyword) {
        return String(LJR_text || '').toLowerCase().indexOf(String(LJR_keyword || '').toLowerCase()) >= 0;
    }

    function LJR_readBody(LJR_options) {
        var LJR_body = LJR_options && LJR_options.body;
        if (!LJR_body) return {};
        if (typeof LJR_body === 'string') {
            try { return JSON.parse(LJR_body); } catch (LJR_err) { return {}; }
        }
        return {};
    }

    function LJR_header(LJR_options, LJR_name) {
        var LJR_headers = LJR_options && LJR_options.headers;
        if (!LJR_headers) return '';
        try {
            if (typeof LJR_headers.get === 'function') return LJR_headers.get(LJR_name) || '';
            var LJR_lower = LJR_name.toLowerCase();
            for (var LJR_key in LJR_headers) {
                if (Object.prototype.hasOwnProperty.call(LJR_headers, LJR_key) &&
                    LJR_key.toLowerCase() === LJR_lower) {
                    return LJR_headers[LJR_key] || '';
                }
            }
        } catch (LJR_err) {}
        return '';
    }

    function LJR_signToken(LJR_user) {
        return btoa(JSON.stringify({
            id: LJR_user.id,
            username: LJR_user.username,
            role: LJR_user.role,
            exp: Date.now() + 2 * 60 * 60 * 1000
        }));
    }

    function LJR_getTokenPayload(LJR_options) {
        var LJR_auth = LJR_header(LJR_options, 'Authorization');
        if (!LJR_auth || LJR_auth.indexOf('Bearer ') !== 0) return null;
        var LJR_token = LJR_auth.slice(7).trim();
        if (!LJR_token) return null;
        try {
            var LJR_payload = JSON.parse(atob(LJR_token));
            if (!LJR_payload || !LJR_payload.exp || LJR_payload.exp < Date.now()) return null;
            return LJR_payload;
        } catch (LJR_err) {
            return null;
        }
    }

    function LJR_authFail() {
        return LJR_json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null }, 401);
    }

    function LJR_adminFail() {
        return LJR_json({ code: 403, msg: '当前账号无管理员权限', data: null }, 403);
    }

    function LJR_publicUser(LJR_user) {
        return {
            id: LJR_user.id,
            username: LJR_user.username,
            nickname: LJR_user.nickname,
            phone: LJR_user.phone,
            email: LJR_user.email,
            role: LJR_user.role,
            status: LJR_user.status,
            create_time: LJR_user.create_time,
            last_login: LJR_user.last_login
        };
    }

    // 李嘉蕊：种子用户 admin 的密码是 admin123，其余统一 123456；后台新增/注册用户写入 LJR_pwd
    function LJR_checkPassword(LJR_username, LJR_password) {
        if (Object.prototype.hasOwnProperty.call(LJR_pwd, LJR_username)) {
            return String(LJR_pwd[LJR_username]) === String(LJR_password);
        }
        return String(LJR_password) === (LJR_username === 'admin' ? 'admin123' : '123456');
    }

    function LJR_findUserByName(LJR_username) {
        return LJR_db.users.filter(function (LJR_u) { return LJR_u.username === LJR_username; })[0] || null;
    }

    function LJR_findUserById(LJR_id) {
        return LJR_db.users.filter(function (LJR_u) { return Number(LJR_u.id) === Number(LJR_id); })[0] || null;
    }

    function LJR_menuRow(LJR_item) {
        return {
            id: LJR_item.id,
            title: LJR_item.title,
            description: LJR_item.description,
            price: LJR_item.price,
            img_url: LJR_item.img_url,
            category: LJR_item.category,
            views: LJR_item.views,
            create_time: LJR_item.create_time
        };
    }

    function LJR_offerRow(LJR_item) {
        return {
            id: LJR_item.id,
            title: LJR_item.title,
            summary: LJR_item.summary,
            source: LJR_item.source,
            publish_time: LJR_item.publish_time
        };
    }

    function LJR_parseOrderItems(LJR_order) {
        var LJR_items = LJR_order.items;
        if (typeof LJR_items === 'string') {
            try { LJR_items = JSON.parse(LJR_items); } catch (LJR_err) { LJR_items = []; }
        }
        return Array.isArray(LJR_items) ? LJR_items : [];
    }

    // ==================== 菜单 / 图文 / 优惠 / 新闻 ====================
    function LJR_handleMenuList(LJR_query) {
        var LJR_args = LJR_pageArgs(LJR_query, 8, 50);
        var LJR_category = String(LJR_query.get('category') || '').trim();
        var LJR_keyword = String(LJR_query.get('keyword') || '').trim();

        var LJR_all = LJR_db.menu.filter(function (LJR_item) {
            if (LJR_category && LJR_item.category !== LJR_category) return false;
            if (LJR_keyword && !(LJR_includes(LJR_item.title, LJR_keyword) ||
                LJR_includes(LJR_item.description, LJR_keyword))) return false;
            return true;
        });
        LJR_all.sort(function (LJR_a, LJR_b) {
            return String(LJR_b.create_time).localeCompare(String(LJR_a.create_time));
        });

        var LJR_countMap = {};
        LJR_db.menu.forEach(function (LJR_item) {
            var LJR_cat = LJR_item.category || '其他';
            if (!LJR_countMap[LJR_cat]) LJR_countMap[LJR_cat] = 0;
            LJR_countMap[LJR_cat] += 1;
        });
        var LJR_categories = Object.keys(LJR_countMap).map(function (LJR_cat) {
            return { category: LJR_cat, count: LJR_countMap[LJR_cat] };
        }).sort(function (LJR_a, LJR_b) {
            if (LJR_b.count !== LJR_a.count) return LJR_b.count - LJR_a.count;
            return LJR_a.category.localeCompare(LJR_b.category);
        });

        return LJR_ok({
            list: LJR_all.slice(LJR_args.offset, LJR_args.offset + LJR_args.pageSize).map(LJR_menuRow),
            total: LJR_all.length,
            page: LJR_args.page,
            pageSize: LJR_args.pageSize,
            totalPages: LJR_args.totalPages(LJR_all.length),
            categories: LJR_categories
        });
    }

    function LJR_handleMenuDetail(LJR_id) {
        var LJR_item = LJR_db.menu.filter(function (LJR_m) { return Number(LJR_m.id) === Number(LJR_id); })[0];
        if (!LJR_item) return LJR_fail('菜单不存在或已下架');
        LJR_item.views = Number(LJR_item.views || 0) + 1;
        LJR_saveDb();

        var LJR_related = LJR_db.menu.filter(function (LJR_m) {
            return LJR_m.category === LJR_item.category && Number(LJR_m.id) !== Number(LJR_id);
        }).sort(function (LJR_a, LJR_b) {
            return Number(LJR_b.views || 0) - Number(LJR_a.views || 0);
        }).slice(0, 3).map(function (LJR_m) {
            return { id: LJR_m.id, title: LJR_m.title, img_url: LJR_m.img_url, category: LJR_m.category };
        });

        var LJR_data = LJR_menuRow(LJR_item);
        LJR_data.related = LJR_related;
        return LJR_ok(LJR_data);
    }

    function LJR_handleMenuSearch(LJR_query) {
        var LJR_keyword = String(LJR_query.get('keyword') || '').trim();
        if (!LJR_keyword) return LJR_fail('请输入搜索关键词');
        var LJR_rows = LJR_db.menu.filter(function (LJR_item) {
            return LJR_includes(LJR_item.title, LJR_keyword) ||
                LJR_includes(LJR_item.description, LJR_keyword) ||
                LJR_includes(LJR_item.category, LJR_keyword);
        }).sort(function (LJR_a, LJR_b) {
            return Number(LJR_b.views || 0) - Number(LJR_a.views || 0);
        }).slice(0, 20).map(function (LJR_item) {
            return {
                id: LJR_item.id,
                title: LJR_item.title,
                description: LJR_item.description,
                price: LJR_item.price,
                img_url: LJR_item.img_url,
                category: LJR_item.category,
                views: LJR_item.views
            };
        });
        return LJR_ok({
            keyword: LJR_keyword,
            total: LJR_rows.length,
            list: LJR_rows
        }, LJR_rows.length ? '搜索成功' : '没有匹配的菜单');
    }

    function LJR_handleGallery() {
        var LJR_rows = LJR_db.menu.slice().sort(function (LJR_a, LJR_b) {
            return String(LJR_b.create_time).localeCompare(String(LJR_a.create_time));
        }).map(function (LJR_item) {
            return {
                id: LJR_item.id,
                title: LJR_item.title,
                description: LJR_item.description,
                img_url: LJR_item.img_url,
                category: LJR_item.category,
                views: LJR_item.views,
                create_time: LJR_item.create_time
            };
        });
        return LJR_ok(LJR_rows);
    }

    function LJR_handleNews() {
        var LJR_rows = LJR_db.news.slice().sort(function (LJR_a, LJR_b) {
            return String(LJR_b.publish_time).localeCompare(String(LJR_a.publish_time));
        }).map(function (LJR_item) {
            return {
                id: LJR_item.id,
                title: LJR_item.title,
                summary: LJR_item.summary,
                content: LJR_item.content,
                source: LJR_item.source,
                publish_time: LJR_item.publish_time,
                cover_img: LJR_item.cover_img
            };
        });
        return LJR_ok(LJR_rows);
    }

    function LJR_handleOffersList(LJR_query) {
        var LJR_args = LJR_pageArgs(LJR_query, 5, 50);
        var LJR_keyword = String(LJR_query.get('keyword') || '').trim();
        var LJR_all = LJR_db.news.filter(function (LJR_item) {
            if (!LJR_keyword) return true;
            return LJR_includes(LJR_item.title, LJR_keyword) || LJR_includes(LJR_item.summary, LJR_keyword);
        }).sort(function (LJR_a, LJR_b) {
            return String(LJR_b.publish_time).localeCompare(String(LJR_a.publish_time));
        });
        return LJR_ok({
            list: LJR_all.slice(LJR_args.offset, LJR_args.offset + LJR_args.pageSize).map(LJR_offerRow),
            total: LJR_all.length,
            page: LJR_args.page,
            pageSize: LJR_args.pageSize,
            totalPages: LJR_args.totalPages(LJR_all.length)
        });
    }

    function LJR_handleOffersDetail(LJR_id) {
        var LJR_item = LJR_db.news.filter(function (LJR_n) { return Number(LJR_n.id) === Number(LJR_id); })[0];
        if (!LJR_item) return LJR_fail('优惠活动不存在或已结束');
        return LJR_ok({
            id: LJR_item.id,
            title: LJR_item.title,
            summary: LJR_item.summary,
            content: LJR_item.content,
            source: LJR_item.source,
            publish_time: LJR_item.publish_time,
            cover_img: LJR_item.cover_img
        });
    }

    function LJR_handleOffersSearch(LJR_query) {
        var LJR_keyword = String(LJR_query.get('keyword') || '').trim();
        if (!LJR_keyword) return LJR_fail('请输入搜索关键词');
        var LJR_rows = LJR_db.news.filter(function (LJR_item) {
            return LJR_includes(LJR_item.title, LJR_keyword) ||
                LJR_includes(LJR_item.summary, LJR_keyword) ||
                LJR_includes(LJR_item.content, LJR_keyword);
        }).sort(function (LJR_a, LJR_b) {
            return String(LJR_b.publish_time).localeCompare(String(LJR_a.publish_time));
        }).slice(0, 20).map(LJR_offerRow);
        return LJR_ok({
            keyword: LJR_keyword,
            total: LJR_rows.length,
            list: LJR_rows
        }, LJR_rows.length ? '搜索成功' : '没有匹配的优惠');
    }

    // ==================== 用户 ====================
    function LJR_handleLogin(LJR_options) {
        var LJR_body = LJR_readBody(LJR_options);
        var LJR_username = String(LJR_body.username || '').trim();
        var LJR_password = String(LJR_body.password || '');
        if (!LJR_username || !LJR_password) return LJR_fail('请输入用户名和密码');

        var LJR_user = LJR_findUserByName(LJR_username);
        if (!LJR_user) return LJR_fail('用户名或密码错误');
        if (Number(LJR_user.status) !== 1) return LJR_fail('该账号已被禁用，请联系管理员');
        if (!LJR_checkPassword(LJR_username, LJR_password)) return LJR_fail('用户名或密码错误');

        LJR_user.last_login = LJR_now();
        LJR_saveDb();
        return LJR_ok({
            token: LJR_signToken(LJR_user),
            user: LJR_publicUser(LJR_user)
        }, '登录成功');
    }

    function LJR_handleRegister(LJR_options) {
        var LJR_body = LJR_readBody(LJR_options);
        var LJR_username = String(LJR_body.username || '').trim();
        var LJR_password = String(LJR_body.password || '');
        var LJR_nickname = String(LJR_body.nickname || '').trim();
        var LJR_phone = String(LJR_body.phone || '').trim();

        if (!/^[A-Za-z0-9_]{4,20}$/.test(LJR_username)) {
            return LJR_fail('用户名需为 4-20 位字母、数字或下划线');
        }
        if (LJR_password.length < 6 || LJR_password.length > 32) return LJR_fail('密码长度需为 6-32 位');
        if (LJR_nickname && (LJR_nickname.length < 2 || LJR_nickname.length > 20)) {
            return LJR_fail('昵称长度需为 2-20 个字符');
        }
        if (LJR_phone && !/^1\d{10}$/.test(LJR_phone)) return LJR_fail('手机号格式不正确');
        if (LJR_findUserByName(LJR_username)) return LJR_fail('该用户名已被注册');

        var LJR_user = {
            id: LJR_nextId(LJR_db.users),
            username: LJR_username,
            nickname: LJR_nickname || LJR_username,
            phone: LJR_phone,
            email: '',
            role: 'user',
            status: 1,
            create_time: LJR_now(),
            last_login: null
        };
        LJR_db.users.push(LJR_user);
        LJR_pwd[LJR_username] = LJR_password;
        LJR_saveDb();
        return LJR_ok({
            id: LJR_user.id,
            username: LJR_user.username,
            nickname: LJR_user.nickname
        }, '注册成功，请登录');
    }

    function LJR_handleProfileGet(LJR_options) {
        var LJR_payload = LJR_getTokenPayload(LJR_options);
        if (!LJR_payload) return LJR_authFail();
        var LJR_user = LJR_findUserById(LJR_payload.id);
        if (!LJR_user) return LJR_json({ code: 401, msg: '账号不存在，请重新登录', data: null }, 401);
        return LJR_ok(LJR_publicUser(LJR_user));
    }

    function LJR_handleProfileUpdate(LJR_options) {
        var LJR_payload = LJR_getTokenPayload(LJR_options);
        if (!LJR_payload) return LJR_authFail();
        var LJR_user = LJR_findUserById(LJR_payload.id);
        if (!LJR_user) return LJR_json({ code: 401, msg: '账号不存在，请重新登录', data: null }, 401);

        var LJR_body = LJR_readBody(LJR_options);
        var LJR_nickname = String(LJR_body.nickname || '').trim();
        var LJR_phone = String(LJR_body.phone || '').trim();
        var LJR_email = String(LJR_body.email || '').trim();

        if (LJR_nickname.length < 2 || LJR_nickname.length > 20) return LJR_fail('昵称长度需为 2-20 个字符');
        if (LJR_phone && !/^1\d{10}$/.test(LJR_phone)) return LJR_fail('手机号格式不正确');
        if (LJR_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(LJR_email)) return LJR_fail('邮箱格式不正确');

        LJR_user.nickname = LJR_nickname;
        LJR_user.phone = LJR_phone;
        LJR_user.email = LJR_email;
        LJR_saveDb();
        return LJR_ok(LJR_publicUser(LJR_user), '资料已保存');
    }

    // ==================== 订单 ====================
    function LJR_handleOrderCreate(LJR_options) {
        var LJR_payload = LJR_getTokenPayload(LJR_options);
        if (!LJR_payload) return LJR_authFail();

        var LJR_body = LJR_readBody(LJR_options);
        var LJR_items = Array.isArray(LJR_body.items) ? LJR_body.items : [];
        if (!LJR_items.length) return LJR_fail('购物车为空，无法下单');
        if (LJR_items.length > 30) return LJR_fail('单笔订单最多 30 种商品');

        var LJR_saved = [];
        var LJR_amount = 0;
        LJR_items.forEach(function (LJR_it) {
            var LJR_menu = LJR_db.menu.filter(function (LJR_m) {
                return Number(LJR_m.id) === Number(LJR_it.id);
            })[0];
            if (!LJR_menu) return;
            var LJR_count = Math.min(20, Math.max(1, LJR_int(LJR_it.count, 1)));
            var LJR_spec = LJR_it.spec === '套餐' ? '套餐' : '单点';
            var LJR_unit = LJR_money(Number(LJR_menu.price) + (LJR_spec === '套餐' ? 6 : 0));
            LJR_amount += LJR_unit * LJR_count;
            LJR_saved.push({
                id: LJR_menu.id,
                title: LJR_menu.title,
                img_url: LJR_menu.img_url,
                price: LJR_unit,
                count: LJR_count,
                spec: LJR_spec
            });
        });
        if (!LJR_saved.length) return LJR_fail('商品已下架，请刷新菜单');

        LJR_amount = LJR_money(LJR_amount);
        var LJR_order = {
            id: LJR_nextId(LJR_db.orders),
            user_id: LJR_payload.id,
            items: JSON.stringify(LJR_saved),
            amount: LJR_amount.toFixed(2),
            status: 'paid',
            remark: String(LJR_body.remark || '').slice(0, 200),
            create_time: LJR_now()
        };
        LJR_db.orders.push(LJR_order);
        LJR_saveDb();
        return LJR_ok({
            id: LJR_order.id,
            amount: LJR_amount,
            status: LJR_order.status,
            items: LJR_saved
        }, '下单成功');
    }

    function LJR_handleOrderList(LJR_query, LJR_options) {
        var LJR_payload = LJR_getTokenPayload(LJR_options);
        if (!LJR_payload) return LJR_authFail();

        var LJR_args = LJR_pageArgs(LJR_query, 10, 30);
        var LJR_status = String(LJR_query.get('status') || '').trim();
        var LJR_all = LJR_db.orders.filter(function (LJR_order) {
            if (Number(LJR_order.user_id) !== Number(LJR_payload.id)) return false;
            if (LJR_status && ['paid', 'done', 'cancelled'].indexOf(LJR_status) >= 0) {
                return LJR_order.status === LJR_status;
            }
            return true;
        }).sort(function (LJR_a, LJR_b) {
            return Number(LJR_b.id) - Number(LJR_a.id);
        });

        var LJR_rows = LJR_all.slice(LJR_args.offset, LJR_args.offset + LJR_args.pageSize).map(function (LJR_order) {
            return {
                id: LJR_order.id,
                items: LJR_parseOrderItems(LJR_order),
                amount: LJR_order.amount,
                status: LJR_order.status,
                remark: LJR_order.remark,
                create_time: LJR_order.create_time
            };
        });

        var LJR_counts = { paid: 0, done: 0, cancelled: 0 };
        LJR_db.orders.forEach(function (LJR_order) {
            if (Number(LJR_order.user_id) !== Number(LJR_payload.id)) return;
            if (LJR_counts[LJR_order.status] !== undefined) LJR_counts[LJR_order.status] += 1;
        });

        return LJR_ok({
            list: LJR_rows,
            total: LJR_all.length,
            page: LJR_args.page,
            pageSize: LJR_args.pageSize,
            counts: LJR_counts
        });
    }

    function LJR_handleOrderStatus(LJR_options) {
        var LJR_payload = LJR_getTokenPayload(LJR_options);
        if (!LJR_payload) return LJR_authFail();

        var LJR_body = LJR_readBody(LJR_options);
        var LJR_id = LJR_int(LJR_body.id, 0);
        var LJR_status = String(LJR_body.status || '');
        if (!LJR_id) return LJR_fail('订单 id 不合法');
        if (['done', 'cancelled'].indexOf(LJR_status) < 0) return LJR_fail('订单状态不合法');

        var LJR_order = LJR_db.orders.filter(function (LJR_o) {
            return Number(LJR_o.id) === LJR_id &&
                Number(LJR_o.user_id) === Number(LJR_payload.id) &&
                LJR_o.status === 'paid';
        })[0];
        if (!LJR_order) return LJR_fail('订单不存在或状态已变更');
        LJR_order.status = LJR_status;
        LJR_saveDb();
        return LJR_ok({
            id: LJR_id,
            status: LJR_status
        }, LJR_status === 'done' ? '已确认取餐' : '订单已取消');
    }

    // ==================== 后台管理 ====================
    function LJR_adminGuard(LJR_options) {
        var LJR_payload = LJR_getTokenPayload(LJR_options);
        if (!LJR_payload) return { error: LJR_authFail() };
        if (LJR_payload.role !== 'admin') return { error: LJR_adminFail() };
        return { payload: LJR_payload };
    }

    function LJR_handleAdminStat(LJR_options) {
        var LJR_guard = LJR_adminGuard(LJR_options);
        if (LJR_guard.error) return LJR_guard.error;

        var LJR_menuViews = 0;
        LJR_db.menu.forEach(function (LJR_m) { LJR_menuViews += Number(LJR_m.views || 0); });

        var LJR_catMap = {};
        LJR_db.menu.forEach(function (LJR_m) {
            var LJR_name = LJR_m.category || '其他';
            if (!LJR_catMap[LJR_name]) LJR_catMap[LJR_name] = { name: LJR_name, count: 0, views: 0 };
            LJR_catMap[LJR_name].count += 1;
            LJR_catMap[LJR_name].views += Number(LJR_m.views || 0);
        });
        var LJR_categories = Object.keys(LJR_catMap).map(function (LJR_key) {
            return LJR_catMap[LJR_key];
        }).sort(function (LJR_a, LJR_b) {
            if (LJR_b.count !== LJR_a.count) return LJR_b.count - LJR_a.count;
            return LJR_a.name.localeCompare(LJR_b.name);
        });

        var LJR_topViewed = LJR_db.menu.slice().sort(function (LJR_a, LJR_b) {
            return Number(LJR_b.views || 0) - Number(LJR_a.views || 0);
        }).slice(0, 5).map(function (LJR_m) {
            return { id: LJR_m.id, title: LJR_m.title, category: LJR_m.category, views: LJR_m.views };
        });

        var LJR_monthMap = {};
        LJR_db.news.forEach(function (LJR_n) {
            var LJR_month = String(LJR_n.publish_time || '').slice(0, 7);
            if (!/^\d{4}-\d{2}$/.test(LJR_month)) return;
            LJR_monthMap[LJR_month] = (LJR_monthMap[LJR_month] || 0) + 1;
        });
        var LJR_months = Object.keys(LJR_monthMap).sort().reverse().slice(0, 6).reverse().map(function (LJR_month) {
            return { month: LJR_month, count: LJR_monthMap[LJR_month] };
        });

        return LJR_ok({
            menuCount: LJR_db.menu.length,
            menuViews: LJR_menuViews,
            offersCount: LJR_db.news.length,
            userCount: LJR_db.users.length,
            activeUserCount: LJR_db.users.filter(function (LJR_u) { return Number(LJR_u.status) === 1; }).length,
            categories: LJR_categories,
            topViewed: LJR_topViewed,
            months: LJR_months
        }, '统计成功');
    }

    function LJR_handleAdminList(LJR_entity, LJR_query, LJR_options) {
        var LJR_guard = LJR_adminGuard(LJR_options);
        if (LJR_guard.error) return LJR_guard.error;

        var LJR_args = LJR_pageArgs(LJR_query, 8, 50);
        var LJR_keyword = String(LJR_query.get('keyword') || '').trim();
        var LJR_all;
        var LJR_mapper;

        if (LJR_entity === 'menu') {
            LJR_all = LJR_db.menu.filter(function (LJR_m) {
                return !LJR_keyword || LJR_includes(LJR_m.title, LJR_keyword) || LJR_includes(LJR_m.category, LJR_keyword);
            }).sort(function (LJR_a, LJR_b) { return Number(LJR_b.id) - Number(LJR_a.id); });
            LJR_mapper = LJR_menuRow;
        } else if (LJR_entity === 'offers') {
            LJR_all = LJR_db.news.filter(function (LJR_n) {
                return !LJR_keyword || LJR_includes(LJR_n.title, LJR_keyword) || LJR_includes(LJR_n.source, LJR_keyword);
            }).sort(function (LJR_a, LJR_b) {
                return String(LJR_b.publish_time).localeCompare(String(LJR_a.publish_time));
            });
            LJR_mapper = function (LJR_n) {
                return {
                    id: LJR_n.id,
                    title: LJR_n.title,
                    summary: LJR_n.summary,
                    content: LJR_n.content,
                    source: LJR_n.source,
                    publish_time: LJR_n.publish_time,
                    cover_img: LJR_n.cover_img
                };
            };
        } else {
            LJR_all = LJR_db.users.filter(function (LJR_u) {
                return !LJR_keyword ||
                    LJR_includes(LJR_u.username, LJR_keyword) ||
                    LJR_includes(LJR_u.nickname, LJR_keyword);
            }).sort(function (LJR_a, LJR_b) { return Number(LJR_b.id) - Number(LJR_a.id); });
            LJR_mapper = LJR_publicUser;
        }

        return LJR_ok({
            list: LJR_all.slice(LJR_args.offset, LJR_args.offset + LJR_args.pageSize).map(LJR_mapper),
            total: LJR_all.length,
            page: LJR_args.page,
            pageSize: LJR_args.pageSize,
            totalPages: LJR_args.totalPages(LJR_all.length)
        });
    }

    function LJR_adminCreateMenu(LJR_body) {
        var LJR_title = String(LJR_body.title || '').trim();
        var LJR_category = String(LJR_body.category || '').trim();
        if (!LJR_title) return LJR_fail('菜单名称不能为空');
        if (!LJR_category) return LJR_fail('请填写菜单分类');
        var LJR_item = {
            id: LJR_nextId(LJR_db.menu),
            title: LJR_title,
            description: String(LJR_body.description || '').trim(),
            price: Math.max(0, Number(LJR_body.price) || 0).toFixed(2),
            img_url: String(LJR_body.img_url || 'images/LJR_gallery_1.jpg').trim(),
            category: LJR_category,
            views: Math.max(0, LJR_int(LJR_body.views, 0)),
            create_time: LJR_now()
        };
        LJR_db.menu.push(LJR_item);
        LJR_saveDb();
        return LJR_ok({ id: LJR_item.id }, '菜单已新增');
    }

    function LJR_adminUpdateMenu(LJR_id, LJR_body) {
        if (!LJR_id) return LJR_fail('id 不合法');
        var LJR_title = String(LJR_body.title || '').trim();
        if (!LJR_title) return LJR_fail('菜单名称不能为空');
        var LJR_item = LJR_db.menu.filter(function (LJR_m) { return Number(LJR_m.id) === Number(LJR_id); })[0];
        if (!LJR_item) return LJR_fail('菜单不存在');
        LJR_item.title = LJR_title;
        LJR_item.description = String(LJR_body.description || '').trim();
        LJR_item.price = Math.max(0, Number(LJR_body.price) || 0).toFixed(2);
        LJR_item.img_url = String(LJR_body.img_url || 'images/LJR_gallery_1.jpg').trim();
        LJR_item.category = String(LJR_body.category || '其他').trim();
        LJR_item.views = Math.max(0, LJR_int(LJR_body.views, 0));
        LJR_saveDb();
        return LJR_ok({ id: LJR_item.id }, '菜单已更新');
    }

    function LJR_adminDeleteMenu(LJR_id) {
        if (!LJR_id) return LJR_fail('id 不合法');
        LJR_db.menu = LJR_db.menu.filter(function (LJR_m) { return Number(LJR_m.id) !== Number(LJR_id); });
        LJR_saveDb();
        return LJR_ok({ id: LJR_id }, '菜单已删除');
    }

    function LJR_timeValue(LJR_value) {
        var LJR_text = String(LJR_value || '').trim();
        if (!LJR_text) return null;
        var LJR_date = new Date(LJR_text.replace(' ', 'T'));
        if (isNaN(LJR_date.getTime())) return null;
        return LJR_date.toISOString();
    }

    function LJR_adminCreateOffers(LJR_body) {
        var LJR_title = String(LJR_body.title || '').trim();
        if (!LJR_title) return LJR_fail('优惠标题不能为空');
        var LJR_item = {
            id: LJR_nextId(LJR_db.news),
            title: LJR_title,
            summary: String(LJR_body.summary || '').trim(),
            content: String(LJR_body.content || '').trim(),
            source: String(LJR_body.source || '麦当劳中国').trim(),
            publish_time: LJR_timeValue(LJR_body.publish_time) || LJR_now(),
            cover_img: String(LJR_body.cover_img || '').trim()
        };
        LJR_db.news.push(LJR_item);
        LJR_saveDb();
        return LJR_ok({ id: LJR_item.id }, '优惠已新增');
    }

    function LJR_adminUpdateOffers(LJR_id, LJR_body) {
        if (!LJR_id) return LJR_fail('id 不合法');
        var LJR_title = String(LJR_body.title || '').trim();
        if (!LJR_title) return LJR_fail('优惠标题不能为空');
        var LJR_item = LJR_db.news.filter(function (LJR_n) { return Number(LJR_n.id) === Number(LJR_id); })[0];
        if (!LJR_item) return LJR_fail('优惠不存在');
        LJR_item.title = LJR_title;
        LJR_item.summary = String(LJR_body.summary || '').trim();
        LJR_item.content = String(LJR_body.content || '').trim();
        LJR_item.source = String(LJR_body.source || '麦当劳中国').trim();
        var LJR_publishTime = LJR_timeValue(LJR_body.publish_time);
        if (LJR_publishTime) LJR_item.publish_time = LJR_publishTime;
        LJR_item.cover_img = String(LJR_body.cover_img || '').trim();
        LJR_saveDb();
        return LJR_ok({ id: LJR_item.id }, '优惠已更新');
    }

    function LJR_adminDeleteOffers(LJR_id) {
        if (!LJR_id) return LJR_fail('id 不合法');
        LJR_db.news = LJR_db.news.filter(function (LJR_n) { return Number(LJR_n.id) !== Number(LJR_id); });
        LJR_saveDb();
        return LJR_ok({ id: LJR_id }, '优惠已删除');
    }

    function LJR_adminCreateUser(LJR_body) {
        var LJR_username = String(LJR_body.username || '').trim();
        var LJR_password = String(LJR_body.password || '');
        var LJR_nickname = String(LJR_body.nickname || '').trim() || LJR_username;
        if (!/^[A-Za-z0-9_]{4,20}$/.test(LJR_username)) {
            return LJR_fail('用户名需为 4-20 位字母、数字或下划线');
        }
        if (LJR_password.length < 6) return LJR_fail('密码至少 6 位');
        if (LJR_findUserByName(LJR_username)) return LJR_fail('用户名已存在');

        var LJR_user = {
            id: LJR_nextId(LJR_db.users),
            username: LJR_username,
            nickname: LJR_nickname,
            phone: String(LJR_body.phone || '').trim(),
            email: String(LJR_body.email || '').trim(),
            role: LJR_body.role === 'admin' ? 'admin' : 'user',
            status: 1,
            create_time: LJR_now(),
            last_login: null
        };
        LJR_db.users.push(LJR_user);
        LJR_pwd[LJR_username] = LJR_password;
        LJR_saveDb();
        return LJR_ok({ id: LJR_user.id }, '用户已新增');
    }

    function LJR_adminUpdateUser(LJR_id, LJR_body) {
        if (!LJR_id) return LJR_fail('id 不合法');
        var LJR_nickname = String(LJR_body.nickname || '').trim();
        if (!LJR_nickname) return LJR_fail('昵称不能为空');
        var LJR_user = LJR_findUserById(LJR_id);
        if (!LJR_user) return LJR_fail('用户不存在');
        LJR_user.nickname = LJR_nickname;
        LJR_user.phone = String(LJR_body.phone || '').trim();
        LJR_user.email = String(LJR_body.email || '').trim();
        LJR_user.role = LJR_body.role === 'admin' ? 'admin' : 'user';
        LJR_user.status = LJR_int(LJR_body.status, 1) === 0 ? 0 : 1;
        LJR_saveDb();
        return LJR_ok({ id: LJR_user.id }, '用户已更新');
    }

    function LJR_adminDeleteUser(LJR_id, LJR_payload) {
        if (!LJR_id) return LJR_fail('id 不合法');
        if (Number(LJR_id) === Number(LJR_payload.id)) return LJR_fail('不能删除当前登录的管理员账号');
        var LJR_user = LJR_findUserById(LJR_id);
        LJR_db.users = LJR_db.users.filter(function (LJR_u) { return Number(LJR_u.id) !== Number(LJR_id); });
        if (LJR_user && LJR_pwd[LJR_user.username] !== undefined) delete LJR_pwd[LJR_user.username];
        LJR_saveDb();
        return LJR_ok({ id: LJR_id }, '用户已删除');
    }

    // ==================== AI 演示接口 ====================
    var LJR_DEMO_TIP = '静态演示模式：完整 AI 能力请在本地 localhost:8526 启动后端后体验。';

    function LJR_handleChat(LJR_options) {
        var LJR_body = LJR_readBody(LJR_options);
        var LJR_messages = Array.isArray(LJR_body.messages) ? LJR_body.messages : [];
        var LJR_question = '';
        for (var LJR_i = LJR_messages.length - 1; LJR_i >= 0; LJR_i--) {
            if (LJR_messages[LJR_i] && LJR_messages[LJR_i].role === 'user') {
                LJR_question = String(LJR_messages[LJR_i].content || '');
                break;
            }
        }
        return LJR_ok({
            reply: LJR_DEMO_TIP + '你刚才问的是「' + (LJR_question || '未输入问题') + '」，' +
                '页面交互与接口结构均与真实后端一致，这里返回的是本地演示文案。',
            provider: LJR_body.provider === 'qiniu' ? 'qiniu' : 'siliconflow',
            model: 'DeepSeek-V4.1-Flash（静态演示）',
            usage: null,
            elapsed: 120
        }, 'ok');
    }

    function LJR_getKbDocs() {
        var LJR_raw = LJR_storeGet(LJR_KB_KEY);
        try {
            var LJR_list = JSON.parse(LJR_raw || '[]');
            return Array.isArray(LJR_list) ? LJR_list : [];
        } catch (LJR_err) {
            return [];
        }
    }

    function LJR_setKbDocs(LJR_list) {
        LJR_storeSet(LJR_KB_KEY, JSON.stringify(LJR_list));
    }

    function LJR_handleKbUpload(LJR_options) {
        var LJR_file = null;
        try {
            if (LJR_options.body && typeof LJR_options.body.get === 'function') {
                LJR_file = LJR_options.body.get('file');
            }
        } catch (LJR_err) {}
        if (!LJR_file) return LJR_resFail400('请选择要上传的文件');
        var LJR_name = String(LJR_file.name || 'demo.txt');
        var LJR_ext = (LJR_name.lastIndexOf('.') >= 0 ? LJR_name.slice(LJR_name.lastIndexOf('.')) : '.txt').toLowerCase();
        var LJR_size = Number(LJR_file.size || 0);
        var LJR_textLength = Math.max(1, Math.round(LJR_size / 5));
        var LJR_meta = {
            id: 'kb_' + Date.now(),
            name: LJR_name,
            ext: LJR_ext,
            size: LJR_size,
            textLength: LJR_textLength,
            chunkCount: Math.max(1, Math.round(LJR_textLength / 500)),
            createdAt: LJR_now()
        };
        var LJR_list = LJR_getKbDocs();
        LJR_list.unshift(LJR_meta);
        LJR_setKbDocs(LJR_list);
        return LJR_ok(LJR_meta, '上传并解析成功（静态演示）');
    }

    function LJR_resFail400(LJR_msg) {
        return LJR_json({ code: 400, msg: LJR_msg, data: null }, 400);
    }

    function LJR_handleKbList() {
        var LJR_list = LJR_getKbDocs();
        return LJR_ok({ list: LJR_list, total: LJR_list.length }, 'ok');
    }

    function LJR_handleKbAsk(LJR_options) {
        var LJR_body = LJR_readBody(LJR_options);
        var LJR_question = String(LJR_body.question || '').trim();
        if (!LJR_question) return LJR_resFail400('问题不能为空');
        return LJR_ok({
            answer: LJR_DEMO_TIP + '当前问题「' + LJR_question + '」已收到，知识库检索与引用来源需要在真实后端下运行。',
            sources: [],
            provider: LJR_body.provider === 'qiniu' ? 'qiniu' : 'siliconflow',
            model: 'DeepSeek-V4.1-Flash（静态演示）',
            usage: null,
            elapsed: 150
        }, 'ok');
    }

    function LJR_handleVision(LJR_options) {
        var LJR_file = null;
        var LJR_prompt = '';
        try {
            if (LJR_options.body && typeof LJR_options.body.get === 'function') {
                LJR_file = LJR_options.body.get('image');
                LJR_prompt = String(LJR_options.body.get('prompt') || '');
            }
        } catch (LJR_err) {}
        if (!LJR_file) return LJR_resFail400('请选择要识别的图片');
        return LJR_ok({
            description: LJR_DEMO_TIP + '图片「' + (LJR_file.name || '未命名') + '」已接收，' +
                '视觉大模型需要配置 API Key 后才能返回真实描述。',
            model: 'Qwen3-VL（静态演示）',
            fileName: LJR_file.name || '',
            mimeType: LJR_file.type || 'image/jpeg',
            size: Number(LJR_file.size || 0),
            prompt: LJR_prompt || '请用三句话描述这张图片：主体是什么、场景在哪里、有哪些显著细节。',
            usage: null,
            elapsed: 180
        }, 'ok');
    }

    function LJR_handleAsr(LJR_options) {
        var LJR_file = null;
        try {
            if (LJR_options.body && typeof LJR_options.body.get === 'function') {
                LJR_file = LJR_options.body.get('audio');
            }
        } catch (LJR_err) {}
        if (!LJR_file) return LJR_resFail400('请选择要识别的音频');
        return LJR_ok({
            text: '静态演示模式：语音识别需要 ASR 模型支持，请在本机 localhost:8526 体验完整能力。',
            model: 'Qwen-Audio-3.0-ASR-Flash（静态演示）',
            fileName: LJR_file.name || '',
            mimeType: LJR_file.type || 'audio/wav',
            size: Number(LJR_file.size || 0),
            duration: null,
            elapsed: 200
        }, 'ok');
    }

    function LJR_handleDbTest(LJR_options) {
        var LJR_body = LJR_readBody(LJR_options);
        return LJR_ok({
            version: 'MySQL 8.0（静态演示数据）',
            user: String(LJR_body.username || 'root'),
            host: 'static-demo'
        }, '数据库连接成功');
    }

    // ==================== 路由分发 ====================
    function LJR_handleApi(LJR_url, LJR_options) {
        var LJR_path = LJR_url.pathname.replace(/\/+$/, '') || '/api';
        var LJR_method = String((LJR_options && LJR_options.method) || 'GET').toUpperCase();
        var LJR_query = LJR_url.searchParams;
        var LJR_match;

        if (LJR_path === '/api/health' && LJR_method === 'GET') {
            return LJR_ok({
                name: '李嘉蕊',
                studentId: '24002120526',
                port: 8526,
                time: new Date().toLocaleString('zh-CN', { hour12: false }),
                mode: 'static-mock'
            }, 'ok');
        }

        if (LJR_path === '/api/menu/list' && LJR_method === 'GET') return LJR_handleMenuList(LJR_query);
        if ((LJR_match = LJR_path.match(/^\/api\/menu\/detail\/(\d+)$/)) && LJR_method === 'GET') {
            return LJR_handleMenuDetail(LJR_match[1]);
        }
        if (LJR_path === '/api/menu/search' && LJR_method === 'GET') return LJR_handleMenuSearch(LJR_query);
        if (LJR_path === '/api/gallery' && LJR_method === 'GET') return LJR_handleGallery();
        if (LJR_path === '/api/news' && LJR_method === 'GET') return LJR_handleNews();

        if (LJR_path === '/api/offers/list' && LJR_method === 'GET') return LJR_handleOffersList(LJR_query);
        if ((LJR_match = LJR_path.match(/^\/api\/offers\/detail\/(\d+)$/)) && LJR_method === 'GET') {
            return LJR_handleOffersDetail(LJR_match[1]);
        }
        if (LJR_path === '/api/offers/search' && LJR_method === 'GET') return LJR_handleOffersSearch(LJR_query);

        if (LJR_path === '/api/user/login' && LJR_method === 'POST') return LJR_handleLogin(LJR_options);
        if (LJR_path === '/api/user/register' && LJR_method === 'POST') return LJR_handleRegister(LJR_options);
        if (LJR_path === '/api/user/profile' && LJR_method === 'GET') return LJR_handleProfileGet(LJR_options);
        if (LJR_path === '/api/user/profile' && LJR_method === 'PUT') return LJR_handleProfileUpdate(LJR_options);

        if (LJR_path === '/api/order/create' && LJR_method === 'POST') return LJR_handleOrderCreate(LJR_options);
        if (LJR_path === '/api/order/list' && LJR_method === 'GET') return LJR_handleOrderList(LJR_query, LJR_options);
        if (LJR_path === '/api/order/status' && LJR_method === 'POST') return LJR_handleOrderStatus(LJR_options);

        if (LJR_path === '/api/admin/stat/overview' && LJR_method === 'GET') return LJR_handleAdminStat(LJR_options);

        if ((LJR_match = LJR_path.match(/^\/api\/admin\/(menu|offers|users)(?:\/(\d+))?$/))) {
            var LJR_entity = LJR_match[1];
            var LJR_id = LJR_match[2] ? Number(LJR_match[2]) : 0;
            var LJR_guard = LJR_adminGuard(LJR_options);
            if (LJR_guard.error) return LJR_guard.error;

            if (LJR_method === 'GET' && !LJR_id) return LJR_handleAdminList(LJR_entity, LJR_query, LJR_options);
            var LJR_body = LJR_readBody(LJR_options);
            if (LJR_entity === 'menu') {
                if (LJR_method === 'POST' && !LJR_id) return LJR_adminCreateMenu(LJR_body);
                if (LJR_method === 'PUT' && LJR_id) return LJR_adminUpdateMenu(LJR_id, LJR_body);
                if (LJR_method === 'DELETE' && LJR_id) return LJR_adminDeleteMenu(LJR_id);
            }
            if (LJR_entity === 'offers') {
                if (LJR_method === 'POST' && !LJR_id) return LJR_adminCreateOffers(LJR_body);
                if (LJR_method === 'PUT' && LJR_id) return LJR_adminUpdateOffers(LJR_id, LJR_body);
                if (LJR_method === 'DELETE' && LJR_id) return LJR_adminDeleteOffers(LJR_id);
            }
            if (LJR_entity === 'users') {
                if (LJR_method === 'POST' && !LJR_id) return LJR_adminCreateUser(LJR_body);
                if (LJR_method === 'PUT' && LJR_id) return LJR_adminUpdateUser(LJR_id, LJR_body);
                if (LJR_method === 'DELETE' && LJR_id) return LJR_adminDeleteUser(LJR_id, LJR_guard.payload);
            }
            return LJR_fail('不支持的请求方法：' + LJR_method);
        }

        if ((LJR_path === '/api/chat' || LJR_path === '/api/ai/chat') && LJR_method === 'POST') {
            return LJR_handleChat(LJR_options);
        }
        if (LJR_path === '/api/kb/list' && LJR_method === 'GET') return LJR_handleKbList();
        if (LJR_path === '/api/kb/upload' && LJR_method === 'POST') return LJR_handleKbUpload(LJR_options);
        if (LJR_path === '/api/kb/ask' && LJR_method === 'POST') return LJR_handleKbAsk(LJR_options);
        if ((LJR_match = LJR_path.match(/^\/api\/kb\/([^/]+)$/)) && LJR_method === 'DELETE' &&
            ['list', 'upload', 'ask'].indexOf(LJR_match[1]) < 0) {
            var LJR_docId = decodeURIComponent(LJR_match[1]);
            var LJR_docs = LJR_getKbDocs();
            var LJR_exists = LJR_docs.some(function (LJR_doc) { return String(LJR_doc.id) === LJR_docId; });
            if (!LJR_exists) return LJR_json({ code: 404, msg: '知识库文件不存在', data: null }, 404);
            LJR_setKbDocs(LJR_docs.filter(function (LJR_doc) { return String(LJR_doc.id) !== LJR_docId; }));
            return LJR_ok(null, '已删除');
        }
        if (LJR_path === '/api/vision/describe' && LJR_method === 'POST') return LJR_handleVision(LJR_options);
        if (LJR_path === '/api/asr/transcribe' && LJR_method === 'POST') return LJR_handleAsr(LJR_options);
        if (LJR_path === '/api/db-test' && LJR_method === 'POST') return LJR_handleDbTest(LJR_options);

        return LJR_json({
            code: 404,
            msg: '静态演示模式未实现该接口：' + LJR_path,
            data: null
        }, 404);
    }

    // ==================== fetch 包装 ====================
    window.fetch = function (LJR_input, LJR_init) {
        var LJR_rawUrl = typeof LJR_input === 'string'
            ? LJR_input
            : (LJR_input && LJR_input.url) || '';
        var LJR_url = null;
        try {
            LJR_url = new URL(LJR_rawUrl, window.location.href);
        } catch (LJR_urlErr) {
            LJR_url = null;
        }

        // 李嘉蕊：只接管 /api/*，静态资源、种子 JSON、图片等全部透传原始 fetch
        if (!LJR_url || LJR_url.pathname.indexOf('/api/') !== 0) {
            if (LJR_ORIGIN_FETCH) return LJR_ORIGIN_FETCH(LJR_input, LJR_init);
            return Promise.reject(new Error('当前环境不支持 fetch'));
        }

        return LJR_ensureDb().then(function () {
            try {
                return LJR_handleApi(LJR_url, LJR_init || {});
            } catch (LJR_err) {
                console.error('[mock] 处理接口失败：', LJR_path(LJR_url), LJR_err);
                return LJR_fail('静态演示接口出错：' + LJR_err.message);
            }
        });
    };

    function LJR_path(LJR_url) {
        return LJR_url ? LJR_url.pathname : '';
    }
})();
