/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：GitHub Pages 静态演示版的本地假接口。拦截 /api/* 请求，返回预设数据，
 *       便于在没有 Node / MySQL / 大模型服务的环境下查看全部页面。
 */
(function () {
    'use strict';

    var LJR_news = [
        { id: 1, title: '「1+1 随心配」限时回归：11 元任选两件', summary: '经典红区 + 白区自由组合，11 元任选两件，工作日 10:30 后供应。', source: '麦当劳中国', publish_time: '2026-11-28T01:00:00Z' },
        { id: 2, title: '巨无霸套餐限时 29.9 元', summary: '巨无霸 + 大薯条 + 中可乐，限时 29.9 元，到店与麦乐送同享。', source: '麦乐送', publish_time: '2026-11-26T02:30:00Z' },
        { id: 3, title: '麦乐送满 39 元免配送费', summary: '门店 3 公里内配送，起送 20 元，满 39 元免 6 元配送费。', source: '麦乐送', publish_time: '2026-11-24T03:00:00Z' },
        { id: 4, title: '周三会员日：麦辣鸡腿堡买一送一', summary: '每周三会员日，麦辣鸡腿堡买一送一，堂食外带均可。', source: '麦当劳会员中心', publish_time: '2026-11-22T00:30:00Z' },
        { id: 5, title: '早餐时段现磨咖啡第二杯半价', summary: '07:00–10:30 早餐时段，麦咖啡现磨咖啡第二杯半价。', source: '麦当劳中国', publish_time: '2026-11-19T23:30:00Z' },
        { id: 6, title: '儿童套餐本周赠「汪汪队」玩具', summary: '购买儿童套餐随机赠送汪汪队立大功玩具一款，数量有限。', source: '门店公告', publish_time: '2026-11-18T01:20:00Z' },
        { id: 7, title: '金黄薯条第二份 5 折', summary: '下午茶时段 14:00–17:00，大薯条第二份 5 折。', source: '麦当劳中国', publish_time: '2026-11-15T06:00:00Z' },
        { id: 8, title: '新品尝鲜：杨枝甘露麦旋风 14 元', summary: '芒果、西柚与椰奶风味冰淇淋，新品尝鲜价 14 元。', source: '麦当劳中国', publish_time: '2026-11-12T02:00:00Z' }
    ];

    var LJR_gallery = [
        { id: 1, title: '巨无霸', description: '双层牛肉饼配生菜、芝士与秘制酱料，麦当劳经典招牌汉堡。', img_url: 'images/LJR_gallery_1.jpg', category: '汉堡', views: 3210, create_time: '2026-11-28T02:00:00Z' },
        { id: 2, title: '麦辣鸡腿堡', description: '香辣鸡腿肉配生菜与沙拉酱，微辣口感，现点现做。', img_url: 'images/LJR_gallery_2.jpg', category: '汉堡', views: 2860, create_time: '2026-11-27T02:00:00Z' },
        { id: 3, title: '金黄薯条', description: '外脆内软的经典薯条，可选大、中、小份，现炸更香。', img_url: 'images/LJR_gallery_3.jpg', category: '小食', views: 3540, create_time: '2026-11-26T02:00:00Z' },
        { id: 4, title: '麦乐鸡', description: '五块装鸡块，外酥里嫩，搭配酸甜酱或番茄酱。', img_url: 'images/LJR_gallery_4.jpg', category: '小食', views: 2140, create_time: '2026-11-25T02:00:00Z' },
        { id: 5, title: '原味麦旋风', description: '香草冰淇淋拌入奥利奥饼干碎，冰凉绵密。', img_url: 'images/LJR_gallery_5.jpg', category: '甜品', views: 1980, create_time: '2026-11-24T02:00:00Z' },
        { id: 6, title: '可口可乐', description: '冰镇中杯可乐，气泡充足，套餐好搭档。', img_url: 'images/LJR_gallery_6.jpg', category: '饮品', views: 1760, create_time: '2026-11-23T02:00:00Z' },
        { id: 7, title: '猪柳蛋麦满分', description: '早餐招牌，猪柳饼、鸡蛋与芝士夹在英式松饼中。', img_url: 'images/LJR_gallery_7.jpg', category: '早餐', views: 1420, create_time: '2026-11-22T02:00:00Z' },
        { id: 8, title: '麦咖啡拿铁', description: '现磨咖啡与丝滑牛奶融合，冷热可选。', img_url: 'images/LJR_gallery_8.jpg', category: '咖啡', views: 1250, create_time: '2026-11-21T02:00:00Z' }
    ];

    var LJR_docs = [
        { id: 'mock-1', name: '麦当劳菜单与服务手册.docx', ext: 'DOCX', size: 18240, textLength: 535, chunkCount: 2, createdAt: '2026-11-30T09:20:00+08:00' },
        { id: 'mock-2', name: '麦当劳点餐App项目说明.pptx', ext: 'PPTX', size: 41260, textLength: 385, chunkCount: 1, createdAt: '2026-11-30T09:21:00+08:00' }
    ];

    var LJR_docSeq = 3;

    function LJR_reply(LJR_data) {
        return Promise.resolve(new Response(JSON.stringify({ code: 0, msg: 'success', data: LJR_data }), {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        }));
    }

    function LJR_textOf(LJR_body) {
        if (!LJR_body) return '';
        if (typeof LJR_body === 'string') return LJR_body;
        try { return JSON.stringify(LJR_body); } catch (LJR_e) { return ''; }
    }

    // 静态演示版 AI：根据关键词返回预设文案，模拟真实模型的回答风格
    function LJR_chatReply(LJR_payload) {
        var LJR_system = '';
        var LJR_question = '';
        var LJR_messages = (LJR_payload && LJR_payload.messages) || [];
        LJR_messages.forEach(function (LJR_m) {
            if (LJR_m.role === 'system') LJR_system = String(LJR_m.content || '');
            if (LJR_m.role === 'user') LJR_question = String(LJR_m.content || '');
        });

        if (LJR_system.indexOf('客服') >= 0) {
            if (/几点|营业|开门|关门/.test(LJR_question)) {
                return '我们每天 07:00 至 23:00 营业，早餐供应时段是 07:00 到 10:30，节假日照常营业。';
            }
            if (/招牌|推荐|好吃|单品/.test(LJR_question)) {
                return '招牌推荐巨无霸 23 元、麦辣鸡腿堡 20 元、金黄薯条大份 12 元，套餐搭配更划算。';
            }
            if (/配送|送餐|外送|范围|麦乐送/.test(LJR_question)) {
                return '麦乐送覆盖门店 3 公里内，起送 20 元，配送费 6 元，单笔满 39 元免配送费。';
            }
            return '这个问题不在我的服务范围内，请留下手机号，稍后由餐厅经理联系您。';
        }

        if (/预算|30|40|50|套餐|推荐/.test(LJR_question)) {
            return '按 30 元左右的预算，推荐「巨无霸 + 中薯条 + 中可乐」套餐，活动价 29.9 元；' +
                '想更省可以选「1+1 随心配」11 元任选两件，再单点一份麦乐鸡。';
        }
        if (/巨无霸/.test(LJR_question)) {
            return '巨无霸单点 23 元，双层牛肉饼配生菜、芝士和秘制酱料；加 6.9 元可升级为中薯条 + 中可乐套餐。';
        }
        if (/辣|鸡腿堡/.test(LJR_question)) {
            return '麦辣鸡腿堡单点 20 元，微辣现炸；周三会员日买一送一，搭配中可乐约 26 元。';
        }
        if (/你好|在吗|hi|hello/i.test(LJR_question)) {
            return '你好，我是麦麦 AI。告诉我你的口味偏好和预算，我可以帮你搭配套餐。';
        }
        return '可以试试招牌巨无霸套餐（29.9 元）或麦辣鸡腿堡套餐；如果告诉我预算和口味，我能给出更具体的搭配建议。';
    }

    function LJR_kbAnswer(LJR_question) {
        if (/巨无霸|多少钱|价格/.test(LJR_question)) {
            return {
                answer: '根据资料 1，巨无霸单点 23 元，麦辣鸡腿堡 20 元，金黄薯条（大）12 元；巨无霸套餐活动价 29.9 元。',
                sources: [{ docName: '麦当劳菜单与服务手册.docx', chunkIndex: 1, score: 0.6887, preview: '招牌单品与价格：巨无霸 23 元，麦辣鸡腿堡 20 元，金黄薯条（大）12 元' }]
            };
        }
        if (/营业|几点|时间/.test(LJR_question)) {
            return {
                answer: '根据资料 1，门店每天 07:00 至 23:00 营业，早餐供应时段为 07:00 至 10:30。',
                sources: [{ docName: '麦当劳菜单与服务手册.docx', chunkIndex: 1, score: 0.6421, preview: '营业时间：每天 07:00 至 23:00，早餐供应时段为 07:00 至 10:30' }]
            };
        }
        if (/配送|外送|起送/.test(LJR_question)) {
            return {
                answer: '根据资料 1，麦乐送覆盖门店 3 公里内，起送 20 元，配送费 6 元，满 39 元免配送费。',
                sources: [{ docName: '麦当劳菜单与服务手册.docx', chunkIndex: 2, score: 0.5903, preview: '配送范围 3 公里，起送 20 元，配送费 6 元，满 39 元免配送费' }]
            };
        }
        return {
            answer: '知识库中没有找到相关内容，建议换一种问法，或咨询在线客服。',
            sources: []
        };
    }

    var LJR_originalFetch = window.fetch ? window.fetch.bind(window) : null;

    window.fetch = function (LJR_input, LJR_init) {
        var LJR_url = typeof LJR_input === 'string' ? LJR_input : (LJR_input && LJR_input.url) || '';
        var LJR_method = String((LJR_init && LJR_init.method) || 'GET').toUpperCase();
        var LJR_path = LJR_url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];

        if (LJR_path.indexOf('/api/') !== 0) {
            return LJR_originalFetch ? LJR_originalFetch(LJR_input, LJR_init) : Promise.reject(new Error('fetch unavailable'));
        }

        console.log('[静态演示] 拦截请求', LJR_method, LJR_path);

        if (LJR_path === '/api/health') {
            return LJR_reply({ status: 'ok', db: 'ljr_fullstack', mode: 'static-demo', uptime: 0 });
        }

        if (LJR_path === '/api/news') return LJR_reply(LJR_news);
        if (LJR_path === '/api/gallery') return LJR_reply(LJR_gallery);

        if (LJR_path === '/api/db-test') {
            return LJR_reply({ version: '8.0.36 (MySQL Community Server)', host: 'localhost', user: 'root' });
        }

        if (LJR_path === '/api/chat' || LJR_path === '/api/ai/chat') {
            var LJR_payload = {};
            try { LJR_payload = JSON.parse(LJR_textOf(LJR_init && LJR_init.body)); } catch (LJR_e) { LJR_payload = {}; }
            return LJR_reply({ reply: LJR_chatReply(LJR_payload), model: 'static-demo（预设文案）', elapsed: 320 });
        }

        if (LJR_path === '/api/kb/list') {
            return LJR_reply({ list: LJR_docs });
        }

        if (LJR_path === '/api/kb/upload') {
            var LJR_file = null;
            try { LJR_file = LJR_init.body.get('file'); } catch (LJR_e) { LJR_file = null; }
            var LJR_name = (LJR_file && LJR_file.name) || '示例文档.docx';
            var LJR_ext = (LJR_name.split('.').pop() || 'txt').toUpperCase();
            var LJR_meta = {
                id: 'mock-' + (LJR_docSeq++),
                name: LJR_name,
                ext: LJR_ext,
                size: (LJR_file && LJR_file.size) || 10240,
                textLength: 420,
                chunkCount: Math.max(1, Math.round(((LJR_file && LJR_file.size) || 10240) / 20000)),
                createdAt: new Date().toISOString()
            };
            LJR_docs.push(LJR_meta);
            return LJR_reply(LJR_meta);
        }

        if (LJR_path.indexOf('/api/kb/') === 0 && LJR_method === 'DELETE') {
            var LJR_id = decodeURIComponent(LJR_path.split('/').pop());
            LJR_docs = LJR_docs.filter(function (LJR_d) { return LJR_d.id !== LJR_id; });
            return LJR_reply({ deleted: 1 });
        }

        if (LJR_path === '/api/kb/ask') {
            var LJR_ask = {};
            try { LJR_ask = JSON.parse(LJR_textOf(LJR_init && LJR_init.body)); } catch (LJR_e) { LJR_ask = {}; }
            var LJR_hit = LJR_kbAnswer(String(LJR_ask.question || ''));
            return LJR_reply({ answer: LJR_hit.answer, sources: LJR_hit.sources, model: 'static-demo（预设文案）', elapsed: 410 });
        }

        if (LJR_path === '/api/vision/describe') {
            var LJR_img = null;
            var LJR_prompt = '';
            try {
                LJR_img = LJR_init.body.get('image');
                LJR_prompt = LJR_init.body.get('prompt') || '';
            } catch (LJR_e) { LJR_img = null; }
            return LJR_reply({
                description: '图片里是一份麦当劳巨无霸汉堡：上下两层芝麻面包，中间夹着双层牛肉饼、生菜、芝士片和秘制酱料，' +
                    '旁边配一份金黄薯条和一杯可乐，看起来是标准的巨无霸套餐，份量适合一人食用，口味偏咸香。',
                fileName: (LJR_img && LJR_img.name) || 'demo.jpg',
                mimeType: (LJR_img && LJR_img.type) || 'image/jpeg',
                size: (LJR_img && LJR_img.size) || 0,
                prompt: LJR_prompt || '请识别这张图片里的餐品',
                model: 'Qwen/Qwen3-VL-8B-Instruct（静态演示）',
                elapsed: 1180
            });
        }

        if (LJR_path === '/api/asr/transcribe') {
            var LJR_audio = null;
            try { LJR_audio = LJR_init.body.get('audio'); } catch (LJR_e) { LJR_audio = null; }
            return LJR_reply({
                text: '来一份巨无霸套餐和一杯可乐，薯条要大的。',
                fileName: (LJR_audio && LJR_audio.name) || 'recording.wav',
                size: (LJR_audio && LJR_audio.size) || 0,
                duration: 5,
                model: 'qwen-audio-3.0-asr-flash（静态演示）',
                elapsed: 820
            });
        }

        return LJR_reply({});
    };

    function LJR_badge() {
        if (document.getElementById('LJR_demo_badge')) return;
        var LJR_box = document.createElement('div');
        LJR_box.id = 'LJR_demo_badge';
        LJR_box.textContent = '静态演示 · 接口数据为本地模拟';
        LJR_box.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;' +
            'background:rgba(15,14,12,.82);color:#ffc72c;font:12px/1.6 "Microsoft YaHei",sans-serif;' +
            'padding:6px 12px;border-radius:999px;pointer-events:none;';
        document.addEventListener('DOMContentLoaded', function () {
            document.body.appendChild(LJR_box);
        });
    }

    LJR_badge();
})();
