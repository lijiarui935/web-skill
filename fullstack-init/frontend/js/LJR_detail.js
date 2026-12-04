/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：菜单详情页，URL 传参 id → GET /api/menu/detail/:id，含滚动进度监听
 */
(function () {
    'use strict';

    var LJR_id = new URLSearchParams(window.location.search).get('id');
    var LJR_loading = document.getElementById('LJR_loading');
    var LJR_detail = document.getElementById('LJR_detail');
    var LJR_relatedBox = document.getElementById('LJR_related_box');
    var LJR_related = document.getElementById('LJR_related');
    var LJR_progress = document.getElementById('LJR_progress');
    var LJR_apiUrl = document.getElementById('LJR_api_url');
    var LJR_apiLink = document.getElementById('LJR_api_link');
    var LJR_toast = document.getElementById('LJR_toast');

    if (LJR_apiUrl && LJR_id) LJR_apiUrl.textContent = window.location.origin + '/api/menu/detail/' + LJR_id;
    if (LJR_apiLink && LJR_id) LJR_apiLink.href = '/api/menu/detail/' + LJR_id;

    function LJR_tip(LJR_text, LJR_bad) {
        LJR_toast.textContent = LJR_text;
        LJR_toast.className = 'LJR_toast LJR_show' + (LJR_bad ? ' LJR_toast_err' : '');
        window.clearTimeout(LJR_tip.timer);
        LJR_tip.timer = window.setTimeout(function () {
            LJR_toast.className = 'LJR_toast';
        }, 2200);
    }

    function LJR_day(LJR_value) {
        return LJR_value ? String(LJR_value).slice(0, 10) : '—';
    }

    // 李嘉蕊：滚动监听——阅读进度条随页面滚动变化
    function LJR_onScroll() {
        var LJR_h = document.documentElement.scrollHeight - window.innerHeight;
        var LJR_ratio = LJR_h > 0 ? (window.scrollY / LJR_h) : 0;
        LJR_progress.style.width = Math.min(100, Math.max(0, LJR_ratio * 100)) + '%';
    }
    window.addEventListener('scroll', LJR_onScroll, { passive: true });
    window.addEventListener('resize', LJR_onScroll);
    LJR_onScroll();

    if (!LJR_id || !/^\d+$/.test(LJR_id)) {
        LJR_loading.textContent = '缺少或非法的 id 参数，请从菜单列表点击进入。';
        LJR_loading.style.color = 'var(--LJR_bad)';
        return;
    }

    fetch('/api/menu/detail/' + LJR_id)
        .then(function (LJR_res) { return LJR_res.json(); })
        .then(function (LJR_json) {
            console.log('[detail] 接口返回：', LJR_json);
            if (LJR_json.code !== 0) {
                LJR_loading.textContent = '没找到这道餐品：' + LJR_json.msg;
                return;
            }
            var LJR_item = LJR_json.data;
            document.title = LJR_item.title + ' · 麦当劳点餐平台（PC 端） · 李嘉蕊 24002120526';
            document.getElementById('LJR_crumb').textContent = LJR_item.title;
            document.getElementById('LJR_detail_cat').textContent = 'MENU · ' + LJR_item.category;
            document.getElementById('LJR_detail_title').textContent = LJR_item.title;
            document.getElementById('LJR_detail_desc').textContent = LJR_item.description;
            document.getElementById('LJR_detail_views').textContent = LJR_item.views;
            document.getElementById('LJR_detail_time').textContent = LJR_day(LJR_item.create_time);
            document.getElementById('LJR_detail_id').textContent = '#' + LJR_item.id;
            var LJR_img = document.getElementById('LJR_detail_img');
            LJR_img.src = LJR_item.img_url;
            LJR_img.alt = LJR_item.title;

            LJR_loading.hidden = true;
            LJR_detail.hidden = false;
            LJR_detail.classList.add('LJR_fade_in');

            // 李嘉蕊：本地存储——记录最近浏览的餐品，首页读取展示
            try {
                var LJR_recent = JSON.parse(window.localStorage.getItem('LJR_recent') || '[]');
                if (!Array.isArray(LJR_recent)) LJR_recent = [];
                LJR_recent = LJR_recent.filter(function (LJR_r) { return Number(LJR_r.id) !== Number(LJR_item.id); });
                LJR_recent.unshift({
                    id: LJR_item.id,
                    title: LJR_item.title,
                    img_url: LJR_item.img_url,
                    price: LJR_item.price,
                    category: LJR_item.category
                });
                window.localStorage.setItem('LJR_recent', JSON.stringify(LJR_recent.slice(0, 4)));
            } catch (LJR_storageErr) {
                console.warn('[detail] 本地存储不可用：', LJR_storageErr);
            }

            if (LJR_item.related && LJR_item.related.length) {
                LJR_related.innerHTML = '';
                LJR_item.related.forEach(function (LJR_rel) {
                    var LJR_a = document.createElement('a');
                    LJR_a.className = 'LJR_related_item';
                    LJR_a.href = 'detail.html?id=' + LJR_rel.id;
                    var LJR_ri = document.createElement('img');
                    LJR_ri.src = LJR_rel.img_url;
                    LJR_ri.alt = LJR_rel.title;
                    var LJR_span = document.createElement('span');
                    LJR_span.textContent = LJR_rel.title;
                    LJR_a.appendChild(LJR_ri);
                    LJR_a.appendChild(LJR_span);
                    LJR_related.appendChild(LJR_a);
                });
                LJR_relatedBox.hidden = false;
            }
            LJR_onScroll();
        })
        .catch(function (LJR_err) {
            console.error('[detail] 请求失败：', LJR_err);
            LJR_loading.textContent = '请求失败：' + LJR_err.message + '（请确认后端与 MySQL 已启动）';
        });

    // 李嘉蕊：加入订单——未登录先提示登录，已登录调用 POST /api/order/create 写入 LJR_orders
    document.getElementById('LJR_add_cart').addEventListener('click', function () {
        var LJR_token = window.LJR_AUTH ? window.LJR_AUTH.getToken() : '';
        if (!LJR_token) {
            LJR_tip('请先登录后再加入订单，正在跳转登录页……');
            window.setTimeout(function () {
                window.location.href = 'login.html?from=' + encodeURIComponent('detail.html?id=' + LJR_id);
            }, 900);
            return;
        }
        fetch('/api/order/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + LJR_token
            },
            body: JSON.stringify({
                items: [{ id: Number(LJR_id), count: 1, spec: '单点' }],
                remark: 'PC 端详情页加入订单'
            })
        })
            .then(function (LJR_res) { return LJR_res.json(); })
            .then(function (LJR_json) {
                console.log('[detail] 下单接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_tip('加入订单失败：' + LJR_json.msg, true);
                    return;
                }
                LJR_tip('已加入订单 #' + LJR_json.data.id + '，金额 ¥' + Number(LJR_json.data.amount).toFixed(2));
            })
            .catch(function (LJR_err) {
                console.error('[detail] 下单失败：', LJR_err);
                LJR_tip('加入订单失败：' + LJR_err.message, true);
            });
    });
})();
