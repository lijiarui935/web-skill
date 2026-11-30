/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：GitHub Pages 静态演示版本地假接口。拦截 /api/* 请求并用内存数据模拟后端，
 *       便于在没有 Node / MySQL / 大模型服务的环境下查看全部页面（含登录、后台管理）。
 */
(function () {
    'use strict';

    var LJR_news = [
        { id: 1, title: '「1+1 随心配」限时回归：11 元任选两件', summary: '经典红区 + 白区自由组合，11 元任选两件，工作日 10:30 后供应。', content: '「1+1 随心配」是麦当劳人气点单方式：红区选主食，白区选饮品或小食，两件只要 11 元。', source: '麦当劳中国', publish_time: '2026-11-28T01:00:00Z', cover_img: '' },
        { id: 2, title: '巨无霸套餐限时 29.9 元', summary: '巨无霸 + 大薯条 + 中可乐，限时 29.9 元，到店与麦乐送同享。', content: '巨无霸套餐原价 35 元，活动期间限时 29.9 元，每位会员每天限购 2 份。', source: '麦乐送', publish_time: '2026-11-26T02:30:00Z', cover_img: '' },
        { id: 3, title: '麦乐送满 39 元免配送费', summary: '门店 3 公里内配送，起送 20 元，满 39 元免 6 元配送费。', content: '麦乐送覆盖门店周边 3 公里，起送 20 元，配送费 6 元；单笔实付满 39 元免配送费。', source: '麦乐送', publish_time: '2026-11-24T03:00:00Z', cover_img: '' },
        { id: 4, title: '周三会员日：麦辣鸡腿堡买一送一', summary: '每周三会员日，麦辣鸡腿堡买一送一，堂食外带均可。', content: '每周三到店出示会员码即可享受麦辣鸡腿堡买一送一，每位会员每周限享 1 次。', source: '麦当劳会员中心', publish_time: '2026-11-22T00:30:00Z', cover_img: '' },
        { id: 5, title: '早餐时段现磨咖啡第二杯半价', summary: '07:00–10:30 早餐时段，麦咖啡现磨咖啡第二杯半价。', content: '早餐时段购买任意麦咖啡现磨咖啡，第二杯享受半价优惠，冷热均可。', source: '麦当劳中国', publish_time: '2026-11-19T23:30:00Z', cover_img: '' },
        { id: 6, title: '儿童套餐本周赠「汪汪队」玩具', summary: '购买儿童套餐随机赠送汪汪队立大功玩具一款，数量有限。', content: '本周购买儿童套餐可随机获赠「汪汪队立大功」玩具一款，共 4 款可选，赠完即止。', source: '门店公告', publish_time: '2026-11-18T01:20:00Z', cover_img: '' },
        { id: 7, title: '金黄薯条第二份 5 折', summary: '下午茶时段 14:00–17:00，大薯条第二份 5 折。', content: '每天 14:00–17:00 下午茶时段，购买大份金黄薯条，第二份享受 5 折优惠。', source: '麦当劳中国', publish_time: '2026-11-15T06:00:00Z', cover_img: '' },
        { id: 8, title: '新品尝鲜：杨枝甘露麦旋风 14 元', summary: '芒果、西柚与椰奶风味冰淇淋，新品尝鲜价 14 元。', content: '全新杨枝甘露麦旋风上线，香草冰淇淋加入芒果果肉、西柚粒与椰奶风味酱。', source: '麦当劳中国', publish_time: '2026-11-12T02:00:00Z', cover_img: '' }
    ];

    var LJR_gallery = [
        { id: 1, title: '巨无霸', description: '双层牛肉饼配生菜、芝士与秘制酱料，麦当劳经典招牌汉堡。', price: 23, img_url: 'images/LJR_gallery_1.jpg', category: '汉堡', views: 3210, create_time: '2026-11-28T02:00:00Z' },
        { id: 2, title: '麦辣鸡腿堡', description: '香辣鸡腿肉配生菜与沙拉酱，微辣口感，现点现做。', price: 20, img_url: 'images/LJR_gallery_2.jpg', category: '汉堡', views: 2860, create_time: '2026-11-27T02:00:00Z' },
        { id: 3, title: '金黄薯条', description: '外脆内软的经典薯条，可选大、中、小份，现炸更香。', price: 12, img_url: 'images/LJR_gallery_3.jpg', category: '小食', views: 3540, create_time: '2026-11-26T02:00:00Z' },
        { id: 4, title: '麦乐鸡', description: '五块装鸡块，外酥里嫩，搭配酸甜酱或番茄酱。', price: 13.5, img_url: 'images/LJR_gallery_4.jpg', category: '小食', views: 2140, create_time: '2026-11-25T02:00:00Z' },
        { id: 5, title: '原味麦旋风', description: '香草冰淇淋拌入奥利奥饼干碎，冰凉绵密。', price: 12, img_url: 'images/LJR_gallery_5.jpg', category: '甜品', views: 1980, create_time: '2026-11-24T02:00:00Z' },
        { id: 6, title: '可口可乐', description: '冰镇中杯可乐，气泡充足，套餐好搭档。', price: 9, img_url: 'images/LJR_gallery_6.jpg', category: '饮品', views: 1760, create_time: '2026-11-23T02:00:00Z' },
        { id: 7, title: '猪柳蛋麦满分', description: '早餐招牌，猪柳饼、鸡蛋与芝士夹在英式松饼中。', price: 15, img_url: 'images/LJR_gallery_7.jpg', category: '早餐', views: 1420, create_time: '2026-11-22T02:00:00Z' },
        { id: 8, title: '麦咖啡拿铁', description: '现磨咖啡与丝滑牛奶融合，冷热可选。', price: 16, img_url: 'images/LJR_gallery_8.jpg', category: '咖啡', views: 1250, create_time: '2026-11-21T02:00:00Z' }
    ];

    var LJR_users = [
        { id: 1, username: 'admin', password: 'admin123', nickname: '管理员', phone: '13800000001', email: 'admin@ljr.com', role: 'admin', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-29T12:10:00Z' },
        { id: 2, username: 'lijiari', password: '123456', nickname: '李嘉蕊', phone: '13800000002', email: 'lijiari@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-30T07:20:00Z' },
        { id: 3, username: 'zhangwei', password: '123456', nickname: '张伟', phone: '13800000003', email: 'zhangwei@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-28T04:30:00Z' },
        { id: 4, username: 'wangfang', password: '123456', nickname: '王芳', phone: '13800000004', email: 'wangfang@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-27T10:05:00Z' },
        { id: 5, username: 'liuyang', password: '123456', nickname: '刘洋', phone: '13800000005', email: 'liuyang@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-26T03:45:00Z' },
        { id: 6, username: 'chenjing', password: '123456', nickname: '陈静', phone: '13800000006', email: 'chenjing@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-25T11:15:00Z' },
        { id: 7, username: 'yangfan', password: '123456', nickname: '杨帆', phone: '13800000007', email: 'yangfan@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-24T00:40:00Z' },
        { id: 8, username: 'zhaolei', password: '123456', nickname: '赵磊', phone: '13800000008', email: 'zhaolei@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-23T13:00:00Z' },
        { id: 9, username: 'sunyue', password: '123456', nickname: '孙悦', phone: '13800000009', email: 'sunyue@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-22T05:20:00Z' },
        { id: 10, username: 'zhouqi', password: '123456', nickname: '周琪', phone: '13800000010', email: 'zhouqi@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-21T08:55:00Z' },
        { id: 11, username: 'wuhao', password: '123456', nickname: '吴昊', phone: '13800000011', email: 'wuhao@ljr.com', role: 'user', status: 1, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-20T02:10:00Z' },
        { id: 12, username: 'xulin', password: '123456', nickname: '徐琳', phone: '13800000012', email: 'xulin@ljr.com', role: 'user', status: 0, create_time: '2026-11-18T10:00:00Z', last_login: '2026-11-19T01:00:00Z' }
    ];

    var LJR_docs = [
        { id: 'mock-1', name: '麦当劳菜单与服务手册.docx', ext: 'DOCX', size: 18240, textLength: 535, chunkCount: 2, createdAt: '2026-11-30T09:20:00+08:00' },
        { id: 'mock-2', name: '麦当劳点餐App项目说明.pptx', ext: 'PPTX', size: 41260, textLength: 385, chunkCount: 1, createdAt: '2026-11-30T09:21:00+08:00' }
    ];
    var LJR_docSeq = 3;
    var LJR_tokenSeq = 0;

    function LJR_json(LJR_data, LJR_status) {
        return Promise.resolve(new Response(JSON.stringify(LJR_data), {
            status: LJR_status || 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        }));
    }
    function LJR_ok(LJR_data, LJR_msg) {
        return LJR_json({ code: 0, msg: LJR_msg || 'success', data: LJR_data });
    }
    function LJR_fail(LJR_msg, LJR_status, LJR_code) {
        return LJR_json({ code: LJR_code || 1, msg: LJR_msg, data: null }, LJR_status || 200);
    }
    function LJR_textOf(LJR_body) {
        if (!LJR_body) return '';
        if (typeof LJR_body === 'string') return LJR_body;
        try { return JSON.stringify(LJR_body); } catch (LJR_e) { return ''; }
    }
    function LJR_bodyJson(LJR_init) {
        try { return JSON.parse(LJR_textOf(LJR_init && LJR_init.body) || '{}'); } catch (LJR_e) { return {}; }
    }
    function LJR_query(LJR_url) {
        var LJR_obj = {};
        var LJR_q = LJR_url.split('?')[1];
        if (!LJR_q) return LJR_obj;
        LJR_q.split('&').forEach(function (LJR_pair) {
            var LJR_kv = LJR_pair.split('=');
            LJR_obj[decodeURIComponent(LJR_kv[0])] = decodeURIComponent((LJR_kv[1] || '').replace(/\+/g, ' '));
        });
        return LJR_obj;
    }
    function LJR_paged(LJR_arr, LJR_queryObj, LJR_defaultSize) {
        var LJR_page = Math.max(1, parseInt(LJR_queryObj.page, 10) || 1);
        var LJR_pageSize = Math.min(50, Math.max(1, parseInt(LJR_queryObj.pageSize, 10) || LJR_defaultSize));
        var LJR_total = LJR_arr.length;
        return {
            list: LJR_arr.slice((LJR_page - 1) * LJR_pageSize, LJR_page * LJR_pageSize),
            total: LJR_total,
            page: LJR_page,
            pageSize: LJR_pageSize,
            totalPages: Math.max(1, Math.ceil(LJR_total / LJR_pageSize))
        };
    }
    function LJR_publicUser(LJR_u) {
        return { id: LJR_u.id, username: LJR_u.username, nickname: LJR_u.nickname, phone: LJR_u.phone, email: LJR_u.email, role: LJR_u.role, status: LJR_u.status, create_time: LJR_u.create_time, last_login: LJR_u.last_login };
    }
    function LJR_currentUser(LJR_init) {
        var LJR_h = (LJR_init && LJR_init.headers && (LJR_init.headers.Authorization || LJR_init.headers.authorization)) || '';
        var LJR_token = String(LJR_h).replace(/^Bearer\s+/i, '');
        if (!LJR_token) return null;
        // 静态演示没有服务端会话，把用户 id 编进令牌，刷新页面后仍能识别
        var LJR_match = LJR_token.match(/^mock-token-\d+-(\d+)$/);
        if (!LJR_match) return null;
        var LJR_uid = Number(LJR_match[1]);
        return LJR_users.filter(function (LJR_u) { return LJR_u.id === LJR_uid; })[0] || null;
    }

    var LJR_ORDER_KEY = 'LJR_mock_orders';
    function LJR_nowText() {
        var LJR_d = new Date();
        var LJR_p = function (LJR_n) { return LJR_n < 10 ? '0' + LJR_n : '' + LJR_n; };
        return LJR_d.getFullYear() + '-' + LJR_p(LJR_d.getMonth() + 1) + '-' + LJR_p(LJR_d.getDate()) +
            ' ' + LJR_p(LJR_d.getHours()) + ':' + LJR_p(LJR_d.getMinutes()) + ':' + LJR_p(LJR_d.getSeconds());
    }
    // 静态演示没有数据库，订单存 localStorage，刷新页面后仍然保留
    function LJR_readOrders() {
        try {
            var LJR_arr = JSON.parse(localStorage.getItem(LJR_ORDER_KEY) || 'null');
            if (Array.isArray(LJR_arr)) return LJR_arr;
        } catch (LJR_e) {}
        var LJR_seed = [
            { id: 2, user_id: 2, items: [{ id: 2, title: '麦辣鸡腿堡', spec: '套餐', count: 1, price: 26 }, { id: 3, title: '金黄薯条', spec: '单点', count: 1, price: 12 }], amount: 38, status: 'done', remark: '', create_time: '2026-11-29 12:18:00' },
            { id: 1, user_id: 2, items: [{ id: 1, title: '巨无霸', spec: '套餐', count: 1, price: 29 }, { id: 6, title: '可口可乐', spec: '单点', count: 2, price: 9 }], amount: 47, status: 'paid', remark: '不要番茄酱', create_time: '2026-11-30 09:42:00' }
        ];
        try { localStorage.setItem(LJR_ORDER_KEY, JSON.stringify(LJR_seed)); } catch (LJR_e) {}
        return LJR_seed;
    }
    function LJR_writeOrders(LJR_arr) {
        try { localStorage.setItem(LJR_ORDER_KEY, JSON.stringify(LJR_arr)); } catch (LJR_e) {}
    }

    // 静态演示版 AI：根据关键词返回预设文案
    function LJR_chatReply(LJR_payload) {
        var LJR_system = '';
        var LJR_question = '';
        ((LJR_payload && LJR_payload.messages) || []).forEach(function (LJR_m) {
            if (LJR_m.role === 'system') LJR_system = String(LJR_m.content || '');
            if (LJR_m.role === 'user') LJR_question = String(LJR_m.content || '');
        });
        if (LJR_system.indexOf('客服') >= 0) {
            if (/几点|营业|开门|关门/.test(LJR_question)) return '我们每天 07:00 至 23:00 营业，早餐供应时段是 07:00 到 10:30，节假日照常营业。';
            if (/招牌|推荐|好吃|单品/.test(LJR_question)) return '招牌推荐巨无霸 23 元、麦辣鸡腿堡 20 元、金黄薯条大份 12 元，套餐搭配更划算。';
            if (/配送|送餐|外送|范围|麦乐送/.test(LJR_question)) return '麦乐送覆盖门店 3 公里内，起送 20 元，配送费 6 元，单笔满 39 元免配送费。';
            return '这个问题不在我的服务范围内，请留下手机号，稍后由餐厅经理联系您。';
        }
        if (/预算|30|40|50|套餐|推荐/.test(LJR_question)) {
            return '按 30 元左右的预算，推荐「巨无霸 + 中薯条 + 中可乐」套餐，活动价 29.9 元；想更省可以选「1+1 随心配」11 元任选两件。';
        }
        if (/巨无霸/.test(LJR_question)) return '巨无霸单点 23 元，双层牛肉饼配生菜、芝士和秘制酱料；加 6.9 元可升级为中薯条 + 中可乐套餐。';
        if (/辣|鸡腿堡/.test(LJR_question)) return '麦辣鸡腿堡单点 20 元，微辣现炸；周三会员日买一送一，搭配中可乐约 26 元。';
        if (/你好|在吗|hi|hello/i.test(LJR_question)) return '你好，我是麦麦 AI。告诉我你的口味偏好和预算，我可以帮你搭配套餐。';
        return '可以试试招牌巨无霸套餐（29.9 元）或麦辣鸡腿堡套餐；如果告诉我预算和口味，我能给出更具体的搭配建议。';
    }

    function LJR_kbAnswer(LJR_question) {
        if (/巨无霸|多少钱|价格/.test(LJR_question)) {
            return { answer: '根据资料 1，巨无霸单点 23 元，麦辣鸡腿堡 20 元，金黄薯条（大）12 元；巨无霸套餐活动价 29.9 元。', sources: [{ docName: '麦当劳菜单与服务手册.docx', chunkIndex: 1, score: 0.6887, preview: '招牌单品与价格：巨无霸 23 元，麦辣鸡腿堡 20 元' }] };
        }
        if (/营业|几点|时间/.test(LJR_question)) {
            return { answer: '根据资料 1，门店每天 07:00 至 23:00 营业，早餐供应时段为 07:00 至 10:30。', sources: [{ docName: '麦当劳菜单与服务手册.docx', chunkIndex: 1, score: 0.6421, preview: '营业时间：每天 07:00 至 23:00' }] };
        }
        if (/配送|外送|起送/.test(LJR_question)) {
            return { answer: '根据资料 1，麦乐送覆盖门店 3 公里内，起送 20 元，配送费 6 元，满 39 元免配送费。', sources: [{ docName: '麦当劳菜单与服务手册.docx', chunkIndex: 2, score: 0.5903, preview: '配送范围 3 公里，起送 20 元' }] };
        }
        return { answer: '知识库中没有找到相关内容，建议换一种问法，或咨询在线客服。', sources: [] };
    }

    function LJR_menuCategories() {
        var LJR_map = {};
        LJR_gallery.forEach(function (LJR_g) { LJR_map[LJR_g.category] = (LJR_map[LJR_g.category] || 0) + 1; });
        return Object.keys(LJR_map).map(function (LJR_k) { return { category: LJR_k, count: LJR_map[LJR_k] }; })
            .sort(function (LJR_a, LJR_b) { return LJR_b.count - LJR_a.count; });
    }

    var LJR_originalFetch = window.fetch ? window.fetch.bind(window) : null;

    window.fetch = function (LJR_input, LJR_init) {
        var LJR_url = typeof LJR_input === 'string' ? LJR_input : (LJR_input && LJR_input.url) || '';
        var LJR_method = String((LJR_init && LJR_init.method) || 'GET').toUpperCase();
        var LJR_path = LJR_url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
        var LJR_queryObj = LJR_query(LJR_url);

        if (LJR_path.indexOf('/api/') !== 0) {
            return LJR_originalFetch ? LJR_originalFetch(LJR_input, LJR_init) : Promise.reject(new Error('fetch unavailable'));
        }
        console.log('[静态演示] 拦截请求', LJR_method, LJR_path);

        if (LJR_path === '/api/health') return LJR_ok({ status: 'ok', db: 'ljr_fullstack', mode: 'static-demo', uptime: 0 });
        if (LJR_path === '/api/news') return LJR_ok(LJR_news);
        if (LJR_path === '/api/gallery') return LJR_ok(LJR_gallery);
        if (LJR_path === '/api/db-test') return LJR_ok({ version: '8.0.36 (MySQL Community Server)', host: 'localhost', user: 'root' });

        /* ---------- 菜单 ---------- */
        if (LJR_path === '/api/menu/list') {
            var LJR_list = LJR_gallery.slice().sort(function (LJR_a, LJR_b) { return new Date(LJR_b.create_time) - new Date(LJR_a.create_time); });
            if (LJR_queryObj.category) {
                LJR_list = LJR_list.filter(function (LJR_g) { return LJR_g.category === LJR_queryObj.category; });
            }
            if (LJR_queryObj.keyword) {
                var LJR_kw = LJR_queryObj.keyword;
                LJR_list = LJR_list.filter(function (LJR_g) { return LJR_g.title.indexOf(LJR_kw) >= 0 || LJR_g.description.indexOf(LJR_kw) >= 0; });
            }
            var LJR_pg = LJR_paged(LJR_list, LJR_queryObj, 8);
            LJR_pg.categories = LJR_menuCategories();
            return LJR_ok(LJR_pg, '查询成功');
        }
        if (/^\/api\/menu\/detail\/\d+$/.test(LJR_path)) {
            var LJR_mid = parseInt(LJR_path.split('/').pop(), 10);
            var LJR_item = LJR_gallery.filter(function (LJR_g) { return LJR_g.id === LJR_mid; })[0];
            if (!LJR_item) return LJR_fail('菜单不存在或已下架');
            LJR_item.views += 1;
            var LJR_copy = JSON.parse(JSON.stringify(LJR_item));
            LJR_copy.related = LJR_gallery.filter(function (LJR_g) { return LJR_g.category === LJR_item.category && LJR_g.id !== LJR_item.id; })
                .slice(0, 3).map(function (LJR_g) { return { id: LJR_g.id, title: LJR_g.title, img_url: LJR_g.img_url, category: LJR_g.category }; });
            return LJR_ok(LJR_copy, '查询成功');
        }
        if (LJR_path === '/api/menu/search') {
            var LJR_k = LJR_queryObj.keyword || '';
            if (!LJR_k) return LJR_fail('请输入搜索关键词');
            var LJR_hits = LJR_gallery.filter(function (LJR_g) {
                return LJR_g.title.indexOf(LJR_k) >= 0 || LJR_g.description.indexOf(LJR_k) >= 0 || LJR_g.category.indexOf(LJR_k) >= 0;
            });
            return LJR_ok({ keyword: LJR_k, total: LJR_hits.length, list: LJR_hits }, LJR_hits.length ? '搜索成功' : '没有匹配的菜单');
        }

        /* ---------- 优惠 ---------- */
        if (LJR_path === '/api/offers/list') {
            var LJR_offers = LJR_news.slice().sort(function (LJR_a, LJR_b) { return new Date(LJR_b.publish_time) - new Date(LJR_a.publish_time); });
            var LJR_pg2 = LJR_paged(LJR_offers, LJR_queryObj, 5);
            return LJR_ok(LJR_pg2, '查询成功');
        }
        if (/^\/api\/offers\/detail\/\d+$/.test(LJR_path)) {
            var LJR_oid = parseInt(LJR_path.split('/').pop(), 10);
            var LJR_offer = LJR_news.filter(function (LJR_n) { return LJR_n.id === LJR_oid; })[0];
            return LJR_offer ? LJR_ok(LJR_offer) : LJR_fail('优惠活动不存在或已结束');
        }
        if (LJR_path === '/api/offers/search') {
            var LJR_okw = LJR_queryObj.keyword || '';
            if (!LJR_okw) return LJR_fail('请输入搜索关键词');
            var LJR_ohits = LJR_news.filter(function (LJR_n) {
                return LJR_n.title.indexOf(LJR_okw) >= 0 || LJR_n.summary.indexOf(LJR_okw) >= 0;
            });
            return LJR_ok({ keyword: LJR_okw, total: LJR_ohits.length, list: LJR_ohits });
        }

        /* ---------- 用户 ---------- */
        if (LJR_path === '/api/user/register' && LJR_method === 'POST') {
            var LJR_body = LJR_bodyJson(LJR_init);
            if (!/^[A-Za-z0-9_]{4,20}$/.test(String(LJR_body.username || ''))) return LJR_fail('用户名需为 4-20 位字母、数字或下划线');
            if (String(LJR_body.password || '').length < 6) return LJR_fail('密码长度需为 6-32 位');
            if (LJR_users.some(function (LJR_u) { return LJR_u.username === LJR_body.username; })) return LJR_fail('该用户名已被注册');
            var LJR_nu = {
                id: LJR_users.length + 1,
                username: LJR_body.username,
                password: LJR_body.password,
                nickname: LJR_body.nickname || LJR_body.username,
                phone: LJR_body.phone || '',
                email: '',
                role: 'user',
                status: 1,
                create_time: new Date().toISOString(),
                last_login: null
            };
            LJR_users.push(LJR_nu);
            return LJR_ok({ id: LJR_nu.id, username: LJR_nu.username, nickname: LJR_nu.nickname }, '注册成功，请登录');
        }
        if (LJR_path === '/api/user/login' && LJR_method === 'POST') {
            var LJR_lb = LJR_bodyJson(LJR_init);
            var LJR_found = LJR_users.filter(function (LJR_u) { return LJR_u.username === LJR_lb.username; })[0];
            if (!LJR_found || LJR_found.password !== LJR_lb.password) return LJR_fail('用户名或密码错误');
            if (LJR_found.status !== 1) return LJR_fail('该账号已被禁用，请联系管理员');
            LJR_found.mockToken = 'mock-token-' + (++LJR_tokenSeq) + '-' + LJR_found.id;
            LJR_found.last_login = new Date().toISOString();
            return LJR_ok({ token: LJR_found.mockToken, user: LJR_publicUser(LJR_found) }, '登录成功');
        }
        if (LJR_path === '/api/user/profile') {
            var LJR_me = LJR_currentUser(LJR_init);
            if (!LJR_me) return LJR_json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null }, 401);
            if (LJR_method === 'PUT') {
                var LJR_pb = LJR_bodyJson(LJR_init);
                if (String(LJR_pb.nickname || '').length < 2) return LJR_fail('昵称长度需为 2-20 个字符');
                LJR_me.nickname = LJR_pb.nickname;
                LJR_me.phone = LJR_pb.phone || '';
                LJR_me.email = LJR_pb.email || '';
                return LJR_ok(LJR_publicUser(LJR_me), '资料已保存');
            }
            return LJR_ok(LJR_publicUser(LJR_me));
        }

        /* ---------- 移动端点餐订单 ---------- */
        if (LJR_path === '/api/order/create' && LJR_method === 'POST') {
            var LJR_ou = LJR_currentUser(LJR_init);
            if (!LJR_ou) return LJR_json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null }, 401);
            var LJR_ob = LJR_bodyJson(LJR_init);
            var LJR_rawItems = Array.isArray(LJR_ob.items) ? LJR_ob.items : [];
            if (!LJR_rawItems.length) return LJR_fail('请先选择商品');
            if (LJR_rawItems.length > 30) return LJR_fail('单笔订单最多 30 种商品');
            var LJR_items = [];
            var LJR_amount = 0;
            for (var LJR_ii = 0; LJR_ii < LJR_rawItems.length; LJR_ii++) {
                var LJR_it = LJR_rawItems[LJR_ii] || {};
                var LJR_goods = LJR_gallery.filter(function (LJR_g) { return LJR_g.id === Number(LJR_it.id); })[0];
                if (!LJR_goods) return LJR_fail('商品不存在或已下架');
                var LJR_cnt = Math.max(1, Math.min(20, parseInt(LJR_it.count, 10) || 1));
                var LJR_spec = LJR_it.spec === '套餐' ? '套餐' : '单点';
                var LJR_unit = Math.round((Number(LJR_goods.price || 0) + (LJR_spec === '套餐' ? 6 : 0)) * 100) / 100;
                LJR_amount += LJR_unit * LJR_cnt;
                LJR_items.push({ id: LJR_goods.id, title: LJR_goods.title, img_url: LJR_goods.img_url, spec: LJR_spec, count: LJR_cnt, price: LJR_unit });
            }
            var LJR_orders0 = LJR_readOrders();
            var LJR_newOrder = {
                id: LJR_orders0.reduce(function (LJR_m, LJR_o) { return Math.max(LJR_m, LJR_o.id); }, 0) + 1,
                user_id: LJR_ou.id,
                items: LJR_items,
                amount: Math.round(LJR_amount * 100) / 100,
                status: 'paid',
                remark: String(LJR_ob.remark || '').slice(0, 200),
                create_time: LJR_nowText()
            };
            LJR_orders0.unshift(LJR_newOrder);
            LJR_writeOrders(LJR_orders0);
            return LJR_ok(LJR_newOrder, '下单成功');
        }
        if (LJR_path === '/api/order/list') {
            var LJR_lu = LJR_currentUser(LJR_init);
            if (!LJR_lu) return LJR_json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null }, 401);
            var LJR_mine = LJR_readOrders().filter(function (LJR_o) { return LJR_o.user_id === LJR_lu.id; });
            var LJR_counts = { paid: 0, done: 0, cancelled: 0 };
            LJR_mine.forEach(function (LJR_o) { if (LJR_counts[LJR_o.status] !== undefined) LJR_counts[LJR_o.status] += 1; });
            var LJR_filtered = LJR_queryObj.status ? LJR_mine.filter(function (LJR_o) { return LJR_o.status === LJR_queryObj.status; }) : LJR_mine;
            LJR_filtered = LJR_filtered.slice().sort(function (LJR_a, LJR_b) { return LJR_a.create_time < LJR_b.create_time ? 1 : -1; });
            if (parseInt(LJR_queryObj.pageSize, 10) > 30) LJR_queryObj.pageSize = 30;
            var LJR_opg = LJR_paged(LJR_filtered, LJR_queryObj, 8);
            LJR_opg.counts = LJR_counts;
            return LJR_ok(LJR_opg, '查询成功');
        }
        if (LJR_path === '/api/order/status' && LJR_method === 'POST') {
            var LJR_su = LJR_currentUser(LJR_init);
            if (!LJR_su) return LJR_json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null }, 401);
            var LJR_sb = LJR_bodyJson(LJR_init);
            if (LJR_sb.status !== 'done' && LJR_sb.status !== 'cancelled') return LJR_fail('订单状态不合法');
            var LJR_orders1 = LJR_readOrders();
            var LJR_target = LJR_orders1.filter(function (LJR_o) { return LJR_o.id === Number(LJR_sb.id) && LJR_o.user_id === LJR_su.id; })[0];
            if (!LJR_target) return LJR_fail('订单不存在');
            if (LJR_target.status !== 'paid') return LJR_fail('当前订单状态不可修改');
            LJR_target.status = LJR_sb.status;
            LJR_writeOrders(LJR_orders1);
            return LJR_ok(LJR_target, LJR_sb.status === 'done' ? '已确认取餐' : '订单已取消');
        }

        /* ---------- 后台管理 ---------- */
        if (LJR_path.indexOf('/api/admin/') === 0) {
            var LJR_admin = LJR_currentUser(LJR_init);
            if (!LJR_admin) return LJR_json({ code: 401, msg: '未登录或登录已过期，请重新登录', data: null }, 401);
            if (LJR_admin.role !== 'admin') return LJR_json({ code: 403, msg: '当前账号无管理员权限', data: null }, 403);

            if (LJR_path === '/api/admin/stat/overview') {
                var LJR_catMap = {};
                LJR_gallery.forEach(function (LJR_g) {
                    if (!LJR_catMap[LJR_g.category]) LJR_catMap[LJR_g.category] = { name: LJR_g.category, count: 0, views: 0 };
                    LJR_catMap[LJR_g.category].count += 1;
                    LJR_catMap[LJR_g.category].views += LJR_g.views;
                });
                var LJR_monMap = {};
                LJR_news.forEach(function (LJR_n) {
                    var LJR_m = String(LJR_n.publish_time).slice(0, 7);
                    LJR_monMap[LJR_m] = (LJR_monMap[LJR_m] || 0) + 1;
                });
                var LJR_months = Object.keys(LJR_monMap).sort().slice(-6).map(function (LJR_m) {
                    return { month: LJR_m, count: LJR_monMap[LJR_m] };
                });
                return LJR_ok({
                    menuCount: LJR_gallery.length,
                    menuViews: LJR_gallery.reduce(function (LJR_s, LJR_g) { return LJR_s + LJR_g.views; }, 0),
                    offersCount: LJR_news.length,
                    userCount: LJR_users.length,
                    activeUserCount: LJR_users.filter(function (LJR_u) { return LJR_u.status === 1; }).length,
                    categories: Object.keys(LJR_catMap).map(function (LJR_k2) { return LJR_catMap[LJR_k2]; }),
                    topViewed: LJR_gallery.slice().sort(function (LJR_a, LJR_b) { return LJR_b.views - LJR_a.views; }).slice(0, 5),
                    months: LJR_months
                }, '统计成功');
            }

            if (LJR_path === '/api/admin/menu' && LJR_method === 'GET') {
                var LJR_am = LJR_gallery.slice().sort(function (LJR_a, LJR_b) { return LJR_b.id - LJR_a.id; });
                return LJR_ok(LJR_paged(LJR_am, LJR_queryObj, 8));
            }
            if (LJR_path === '/api/admin/menu' && LJR_method === 'POST') {
                var LJR_nm = LJR_bodyJson(LJR_init);
                var LJR_newMenu = {
                    id: Math.max.apply(null, LJR_gallery.map(function (LJR_g) { return LJR_g.id; })) + 1,
                    title: LJR_nm.title, description: LJR_nm.description || '', img_url: LJR_nm.img_url || 'images/LJR_gallery_1.jpg',
                    category: LJR_nm.category || '其他', views: Number(LJR_nm.views) || 0, create_time: new Date().toISOString()
                };
                LJR_gallery.push(LJR_newMenu);
                return LJR_ok({ id: LJR_newMenu.id }, '菜单已新增');
            }
            if (/^\/api\/admin\/menu\/\d+$/.test(LJR_path)) {
                var LJR_mmId = parseInt(LJR_path.split('/').pop(), 10);
                var LJR_mm = LJR_gallery.filter(function (LJR_g) { return LJR_g.id === LJR_mmId; })[0];
                if (LJR_method === 'DELETE') {
                    LJR_gallery = LJR_gallery.filter(function (LJR_g) { return LJR_g.id !== LJR_mmId; });
                    return LJR_ok({ id: LJR_mmId }, '菜单已删除');
                }
                var LJR_um = LJR_bodyJson(LJR_init);
                LJR_mm.title = LJR_um.title; LJR_mm.description = LJR_um.description || '';
                LJR_mm.img_url = LJR_um.img_url || 'images/LJR_gallery_1.jpg';
                LJR_mm.category = LJR_um.category || '其他'; LJR_mm.views = Number(LJR_um.views) || 0;
                return LJR_ok({ id: LJR_mmId }, '菜单已更新');
            }

            if (LJR_path === '/api/admin/offers' && LJR_method === 'GET') {
                var LJR_ao = LJR_news.slice().sort(function (LJR_a, LJR_b) { return new Date(LJR_b.publish_time) - new Date(LJR_a.publish_time); });
                return LJR_ok(LJR_paged(LJR_ao, LJR_queryObj, 8));
            }
            if (LJR_path === '/api/admin/offers' && LJR_method === 'POST') {
                var LJR_no = LJR_bodyJson(LJR_init);
                var LJR_newOffer = {
                    id: Math.max.apply(null, LJR_news.map(function (LJR_n) { return LJR_n.id; })) + 1,
                    title: LJR_no.title, summary: LJR_no.summary || '', content: LJR_no.content || '',
                    source: LJR_no.source || '麦当劳中国', publish_time: LJR_no.publish_time || new Date().toISOString(), cover_img: ''
                };
                LJR_news.push(LJR_newOffer);
                return LJR_ok({ id: LJR_newOffer.id }, '优惠已新增');
            }
            if (/^\/api\/admin\/offers\/\d+$/.test(LJR_path)) {
                var LJR_ooId = parseInt(LJR_path.split('/').pop(), 10);
                var LJR_oo = LJR_news.filter(function (LJR_n) { return LJR_n.id === LJR_ooId; })[0];
                if (LJR_method === 'DELETE') {
                    LJR_news = LJR_news.filter(function (LJR_n) { return LJR_n.id !== LJR_ooId; });
                    return LJR_ok({ id: LJR_ooId }, '优惠已删除');
                }
                var LJR_uo = LJR_bodyJson(LJR_init);
                LJR_oo.title = LJR_uo.title; LJR_oo.summary = LJR_uo.summary || ''; LJR_oo.content = LJR_uo.content || '';
                LJR_oo.source = LJR_uo.source || '麦当劳中国';
                if (LJR_uo.publish_time) LJR_oo.publish_time = LJR_uo.publish_time;
                return LJR_ok({ id: LJR_ooId }, '优惠已更新');
            }

            if (LJR_path === '/api/admin/users' && LJR_method === 'GET') {
                var LJR_au = LJR_users.slice().sort(function (LJR_a, LJR_b) { return LJR_b.id - LJR_a.id; }).map(LJR_publicUser);
                return LJR_ok(LJR_paged(LJR_au, LJR_queryObj, 8));
            }
            if (LJR_path === '/api/admin/users' && LJR_method === 'POST') {
                var LJR_nu2 = LJR_bodyJson(LJR_init);
                if (LJR_users.some(function (LJR_u) { return LJR_u.username === LJR_nu2.username; })) return LJR_fail('用户名已存在');
                var LJR_created = {
                    id: Math.max.apply(null, LJR_users.map(function (LJR_u) { return LJR_u.id; })) + 1,
                    username: LJR_nu2.username, password: LJR_nu2.password || '123456',
                    nickname: LJR_nu2.nickname || LJR_nu2.username, phone: LJR_nu2.phone || '', email: LJR_nu2.email || '',
                    role: LJR_nu2.role === 'admin' ? 'admin' : 'user', status: 1, create_time: new Date().toISOString(), last_login: null
                };
                LJR_users.push(LJR_created);
                return LJR_ok({ id: LJR_created.id }, '用户已新增');
            }
            if (/^\/api\/admin\/users\/\d+$/.test(LJR_path)) {
                var LJR_uuId = parseInt(LJR_path.split('/').pop(), 10);
                var LJR_uu = LJR_users.filter(function (LJR_u) { return LJR_u.id === LJR_uuId; })[0];
                if (LJR_method === 'DELETE') {
                    if (LJR_uuId === LJR_admin.id) return LJR_fail('不能删除当前登录的管理员账号');
                    LJR_users = LJR_users.filter(function (LJR_u) { return LJR_u.id !== LJR_uuId; });
                    return LJR_ok({ id: LJR_uuId }, '用户已删除');
                }
                var LJR_uuBody = LJR_bodyJson(LJR_init);
                LJR_uu.nickname = LJR_uuBody.nickname || LJR_uu.nickname;
                LJR_uu.phone = LJR_uuBody.phone || '';
                LJR_uu.email = LJR_uuBody.email || '';
                LJR_uu.role = LJR_uuBody.role === 'admin' ? 'admin' : 'user';
                LJR_uu.status = Number(LJR_uuBody.status) === 0 ? 0 : 1;
                return LJR_ok({ id: LJR_uuId }, '用户已更新');
            }
        }

        /* ---------- AI 能力 ---------- */
        if (LJR_path === '/api/chat' || LJR_path === '/api/ai/chat') {
            var LJR_payload2 = LJR_bodyJson(LJR_init);
            return LJR_ok({ reply: LJR_chatReply(LJR_payload2), model: 'static-demo（预设文案）', elapsed: 320 });
        }
        if (LJR_path === '/api/kb/list') return LJR_ok({ list: LJR_docs });
        if (LJR_path === '/api/kb/upload') {
            var LJR_file = null;
            try { LJR_file = LJR_init.body.get('file'); } catch (LJR_e) { LJR_file = null; }
            var LJR_name = (LJR_file && LJR_file.name) || '示例文档.docx';
            var LJR_meta = {
                id: 'mock-' + (LJR_docSeq++), name: LJR_name,
                ext: (LJR_name.split('.').pop() || 'txt').toUpperCase(),
                size: (LJR_file && LJR_file.size) || 10240, textLength: 420,
                chunkCount: 1, createdAt: new Date().toISOString()
            };
            LJR_docs.push(LJR_meta);
            return LJR_ok(LJR_meta);
        }
        if (LJR_path.indexOf('/api/kb/') === 0 && LJR_method === 'DELETE') {
            var LJR_docId = decodeURIComponent(LJR_path.split('/').pop());
            LJR_docs = LJR_docs.filter(function (LJR_d) { return LJR_d.id !== LJR_docId; });
            return LJR_ok({ deleted: 1 });
        }
        if (LJR_path === '/api/kb/ask') {
            var LJR_hit = LJR_kbAnswer(String(LJR_bodyJson(LJR_init).question || ''));
            return LJR_ok({ answer: LJR_hit.answer, sources: LJR_hit.sources, model: 'static-demo（预设文案）', elapsed: 410 });
        }
        if (LJR_path === '/api/vision/describe') {
            var LJR_img = null;
            try { LJR_img = LJR_init.body.get('image'); } catch (LJR_e) { LJR_img = null; }
            return LJR_ok({
                description: '图片里是一份麦当劳巨无霸汉堡：上下两层芝麻面包，中间夹着双层牛肉饼、生菜、芝士片和秘制酱料，旁边配一份金黄薯条和一杯可乐。',
                fileName: (LJR_img && LJR_img.name) || 'demo.jpg', mimeType: 'image/jpeg',
                size: (LJR_img && LJR_img.size) || 0, prompt: '请识别这张图片里的餐品',
                model: 'Qwen/Qwen3-VL-8B-Instruct（静态演示）', elapsed: 1180
            });
        }
        if (LJR_path === '/api/asr/transcribe') {
            var LJR_audio = null;
            try { LJR_audio = LJR_init.body.get('audio'); } catch (LJR_e) { LJR_audio = null; }
            return LJR_ok({
                text: '来一份巨无霸套餐和一杯可乐，薯条要大的。',
                fileName: (LJR_audio && LJR_audio.name) || 'recording.wav',
                size: (LJR_audio && LJR_audio.size) || 0, duration: 5,
                model: 'qwen-audio-3.0-asr-flash（静态演示）', elapsed: 820
            });
        }

        return LJR_ok({});
    };

    function LJR_badge() {
        if (location.pathname.indexOf('/m/') >= 0) return;
        if (document.getElementById('LJR_demo_badge')) return;
        var LJR_box = document.createElement('div');
        LJR_box.id = 'LJR_demo_badge';
        LJR_box.textContent = '静态演示 · 接口数据为本地模拟';
        LJR_box.style.cssText = 'position:fixed;right:10px;bottom:14px;z-index:9999;' +
            'background:rgba(15,14,12,.82);color:#ffc72c;font:12px/1.6 "Microsoft YaHei",sans-serif;' +
            'padding:6px 12px;border-radius:999px;pointer-events:none;';
        document.addEventListener('DOMContentLoaded', function () {
            document.body.appendChild(LJR_box);
        });
    }

    LJR_badge();
})();
