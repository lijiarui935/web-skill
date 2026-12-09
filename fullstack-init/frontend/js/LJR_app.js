/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 功能：麦当劳 App 风格前端公共脚本
 *   1. 底部五栏导航（首页 / 积分抽奖 / 麦金卡 / 麦麦商城 / 我的）
 *   2. 状态栏、轻提示、data-ljr-toast 事件代理
 *   3. 积分抽奖真实接口、购物车与下单（对接 Express）
 */
(function () {
    'use strict';

    var LJR_page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var LJR_API = '/api';

    /* ---------------- 底部五栏 ---------------- */
    var LJR_tabs = [
        { key: 'home', href: 'index.html', label: '首页', icon: 'M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M10 21v-6h4v6' },
        { key: 'points', href: 'points.html', label: '积分抽奖', icon: 'M4 15c2.5-6 5.5-9 8-9s5.5 3 8 9c-2.5 3-5.5 5-8 5s-5.5-2-8-5ZM8 14.5c1.2-1.4 2.5-2.1 4-2.1s2.8.7 4 2.1' },
        { key: 'gold', href: 'goldcard.html', label: '麦金卡', gold: true },
        { key: 'mall', href: 'mall.html', label: '麦麦商城', icon: 'M4 9h16v11H4V9Zm-1 0 2-5h14l2 5M9 9v11M15 9v11M12 4v5' },
        { key: 'mine', href: 'mine.html', label: '我的', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2' }
    ];

    function LJR_renderTabbar() {
        var bar = document.querySelector('.LJR_tabbar');
        if (!bar) { return; }
        var current = document.body.getAttribute('data-ljr-tab') || 'home';
        var html = '';
        LJR_tabs.forEach(function (tab) {
            if (tab.gold) {
                html += '<a class="LJR_tab_gold' + (current === tab.key ? ' LJR_on' : '') + '" href="' + tab.href + '">' +
                    '<span>麦<br>金卡</span><b>麦金卡</b></a>';
            } else {
                html += '<a class="LJR_tab' + (current === tab.key ? ' LJR_on' : '') + '" href="' + tab.href + '">' +
                    '<svg viewBox="0 0 24 24"><path d="' + tab.icon + '"/></svg><span>' + tab.label + '</span></a>';
            }
        });
        bar.innerHTML = html;
    }

    /* ---------------- 轻提示 ---------------- */
    var LJR_toastTimer = null;
    window.LJR_toast = function (message) {
        var el = document.querySelector('.LJR_toast') || document.querySelector('.LJR_toast_sub');
        if (!el) {
            el = document.createElement('div');
            el.className = 'LJR_toast';
            document.body.appendChild(el);
        }
        el.textContent = message;
        el.classList.add('LJR_show');
        clearTimeout(LJR_toastTimer);
        LJR_toastTimer = setTimeout(function () { el.classList.remove('LJR_show'); }, 1700);
    };

    document.addEventListener('click', function (event) {
        var target = event.target.closest('[data-ljr-toast]');
        if (target) { window.LJR_toast(target.getAttribute('data-ljr-toast')); }
    });

    /* ---------------- 登录态 ---------------- */
    function LJR_token() {
        return localStorage.getItem('LJR_token') || '';
    }

    function LJR_api(path, options) {
        var opt = options || {};
        var headers = { 'Content-Type': 'application/json' };
        if (LJR_token()) { headers.Authorization = 'Bearer ' + LJR_token(); }
        opt.headers = headers;
        return fetch(LJR_API + path, opt).then(function (res) { return res.json(); });
    }

    /* ---------------- 积分 ---------------- */
    function LJR_setPoints(value) {
        var text = Number(value).toFixed(1);
        document.querySelectorAll('[data-ljr-points]').forEach(function (el) {
            el.textContent = text;
        });
    }

    function LJR_loadMember() {
        if (!document.querySelector('[data-ljr-points]')) { return; }
        LJR_api('/app/member', { method: 'GET' }).then(function (res) {
            if (res && res.code === 0 && res.data) {
                LJR_setPoints(res.data.points);
                document.querySelectorAll('[data-ljr-nick]').forEach(function (el) {
                    el.textContent = res.data.nickname || '麦麦';
                });
            }
        }).catch(function () {});
    }

    /* ---------------- 抽奖 ---------------- */
    function LJR_initLottery() {
        var draw = document.querySelector('[data-ljr-draw]');
        if (!draw) { return; }
        var reels = document.querySelectorAll('.LJR_reel');
        var running = false;
        var symbols = ['<span class="LJR_reel_m">M</span>', '🍦', '🍟', '🍔', '🥤', '🍪'];

        draw.addEventListener('click', function () {
            if (running) { return; }
            running = true;
            draw.disabled = true;
            window.LJR_toast('消耗 24 积分，正在抽奖…');

            var req = LJR_api('/app/draw', { method: 'POST', body: JSON.stringify({ cost: 24 }) });
            var timers = [];
            reels.forEach(function (reel) {
                reel.classList.add('LJR_spinning');
                timers.push(setInterval(function () {
                    reel.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
                }, 90));
            });

            function LJR_stop(prize, points) {
                reels.forEach(function (reel, index) {
                    clearInterval(timers[index]);
                    reel.classList.remove('LJR_spinning');
                    reel.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
                    reel.animate(
                        [{ transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }],
                        { duration: 300, easing: 'ease-out' }
                    );
                });
                if (typeof points === 'number') { LJR_setPoints(points); }
                running = false;
                draw.disabled = false;
                setTimeout(function () { window.LJR_toast('恭喜获得：' + prize); }, 340);
            }

            var LJR_done = false;
            var LJR_timer = setTimeout(function () {
                if (LJR_done) { return; }
                LJR_done = true;
                LJR_stop('下单立减 3 元券', null);
            }, 2200);

            req.then(function (res) {
                if (LJR_done) { return; }
                LJR_done = true;
                clearTimeout(LJR_timer);
                if (res && res.code === 0) {
                    LJR_stop(res.data.prize || '下单立减 3 元券', res.data.points);
                } else {
                    LJR_stop('下单立减 3 元券', null);
                }
            }).catch(function () {
                if (LJR_done) { return; }
                LJR_done = true;
                clearTimeout(LJR_timer);
                LJR_stop('下单立减 3 元券', null);
            });
        });
    }

    /* ---------------- 优惠券 ---------------- */
    function LJR_initCoupons() {
        document.querySelectorAll('.LJR_coupon_btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (btn.classList.contains('LJR_used')) {
                    window.LJR_toast('该优惠券已使用');
                    return;
                }
                btn.classList.add('LJR_used');
                btn.textContent = '已使用';
                window.LJR_toast('优惠券已放入订单，去点餐吧');
            });
        });
    }

    /* ---------------- 购物车 ---------------- */
    function LJR_cartRead() {
        try { return JSON.parse(localStorage.getItem('LJR_cart') || '[]'); } catch (e) { return []; }
    }

    function LJR_cartWrite(list) {
        localStorage.setItem('LJR_cart', JSON.stringify(list));
        LJR_cartSync();
    }

    function LJR_cartAdd(item) {
        var list = LJR_cartRead();
        var found = null;
        list.forEach(function (it) { if (String(it.id) === String(item.id)) { found = it; } });
        if (found) {
            found.count = Math.min(20, (found.count || 1) + 1);
        } else {
            list.push({ id: item.id, title: item.title, price: Number(item.price) || 0, img_url: item.img_url || '', count: 1, spec: item.spec || '单点' });
        }
        LJR_cartWrite(list);
        window.LJR_toast('已加入购物车：' + item.title);
    }

    function LJR_cartSync() {
        var list = LJR_cartRead();
        var count = 0;
        var amount = 0;
        list.forEach(function (it) {
            count += it.count || 1;
            amount += (Number(it.price) || 0) * (it.count || 1);
        });
        var text = document.querySelector('[data-ljr-cart-text]');
        if (text) {
            text.innerHTML = count
                ? '<b>已选 ' + count + ' 件</b><small>合计 ¥' + amount.toFixed(1) + '</small>'
                : '<b>未选购餐品</b><small>选好餐品后可去结算</small>';
        }
        var badge = document.querySelector('[data-ljr-cart-badge]');
        if (badge) {
            badge.textContent = count;
            badge.hidden = !count;
        }
        var go = document.querySelector('[data-ljr-cart-go]');
        if (go) {
            go.classList.toggle('LJR_on', !!count);
            go.disabled = !count;
        }
    }

    function LJR_checkout() {
        var list = LJR_cartRead();
        if (!list.length) {
            window.LJR_toast('请先选购餐品');
            return;
        }
        if (!LJR_token()) {
            window.LJR_toast('请先登录后再结算');
            setTimeout(function () { window.location.href = 'login.html'; }, 900);
            return;
        }
        var items = list.map(function (it) { return { id: it.id, count: it.count || 1, spec: it.spec || '单点' }; });
        LJR_api('/order/create', { method: 'POST', body: JSON.stringify({ items: items, remark: 'App 移动端下单' }) })
            .then(function (res) {
                if (res && res.code === 0) {
                    localStorage.removeItem('LJR_cart');
                    LJR_cartSync();
                    window.LJR_toast('下单成功，订单号 #' + res.data.id + '，金额 ¥' + res.data.amount);
                } else {
                    window.LJR_toast((res && res.msg) || '下单失败，请稍后再试');
                }
            })
            .catch(function () { window.LJR_toast('网络异常，请确认后端已启动'); });
    }

    /* ---------------- 点餐页 ---------------- */
    var LJR_orderState = { category: '', list: [] };

    function LJR_money(value) {
        var n = Number(value);
        return isNaN(n) ? '--' : n.toFixed(1);
    }

    function LJR_orderCard(item) {
        var img = item.img_url || 'images/LJR_gallery_1.jpg';
        return '<article class="LJR_order_card">' +
            '<div class="LJR_oc_img"><img src="' + img + '" alt="' + item.title + '">' +
            '<h4 class="LJR_oc_title">' + item.title + '</h4>' +
            '<span class="LJR_oc_tag">' + (item.category || '人气热卖') + '</span></div>' +
            '<div class="LJR_oc_meta">' +
            '<div class="LJR_oc_price"><small>¥</small><b>' + LJR_money(item.price) + '</b><s>¥' + (Number(item.price) + 6).toFixed(1) + '</s></div>' +
            '<button class="LJR_oc_spec" data-ljr-add="' + item.id + '">选规格</button>' +
            '</div></article>';
    }

    function LJR_renderOrder() {
        var box = document.querySelector('[data-ljr-order-list]');
        if (!box) { return; }
        if (!LJR_orderState.list.length) {
            box.innerHTML = '<p class="LJR_muted" style="padding:20px 0;text-align:center">暂无餐品，请确认后端与数据库已启动</p>';
            return;
        }
        box.innerHTML = LJR_orderState.list.map(LJR_orderCard).join('');
    }

    function LJR_loadOrder(category) {
        LJR_orderState.category = category || '';
        var query = '/menu/list?page=1&pageSize=8' + (category ? '&category=' + encodeURIComponent(category) : '');
        LJR_api(query, { method: 'GET' }).then(function (res) {
            if (res && res.code === 0 && res.data && res.data.list) {
                LJR_orderState.list = res.data.list;
            } else {
                LJR_orderState.list = [];
            }
            LJR_renderOrder();
        }).catch(function () {
            LJR_orderState.list = [];
            LJR_renderOrder();
        });
    }

    function LJR_initOrder() {
        if (!document.querySelector('[data-ljr-order-list]')) { return; }
        LJR_loadOrder('');
        document.querySelectorAll('[data-ljr-cat]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                document.querySelectorAll('[data-ljr-cat]').forEach(function (b) { b.classList.remove('LJR_on'); });
                btn.classList.add('LJR_on');
                LJR_loadOrder(btn.getAttribute('data-ljr-cat'));
            });
        });
        document.addEventListener('click', function (event) {
            var add = event.target.closest('[data-ljr-add]');
            if (!add) { return; }
            var id = add.getAttribute('data-ljr-add');
            var item = null;
            LJR_orderState.list.forEach(function (it) { if (String(it.id) === String(id)) { item = it; } });
            if (item) { LJR_cartAdd(item); }
        });
        var go = document.querySelector('[data-ljr-cart-go]');
        if (go) { go.addEventListener('click', LJR_checkout); }
        LJR_cartSync();
    }

    /* ---------------- 甜品站 ---------------- */
    function LJR_initDessert() {
        var box = document.querySelector('[data-ljr-dessert-list]');
        if (!box) { return; }
        function render(list) {
            if (!list.length) { return; }
            box.innerHTML = list.map(function (item, index) {
                var img = item.img_url || 'images/sundae.jpg';
                var price = LJR_money(item.price);
                if (index === 0) {
                    return '<article class="LJR_ds_card">' +
                        '<div class="LJR_ds_hero"><img src="' + img + '" alt="' + item.title + '">' +
                        '<div class="LJR_ds_hero_copy"><h4>' + item.title + '</h4><span>第 2 份半价</span></div>' +
                        '<div class="LJR_ds_hero_price"><small>¥</small><b>' + price + '</b></div>' +
                        '<button class="LJR_ds_hero_spec" data-ljr-add="' + item.id + '">选规格</button></div></article>';
                }
                return '<article class="LJR_ds_card"><div class="LJR_ds_row">' +
                    '<img class="LJR_ds_thumb" src="' + img + '" alt="' + item.title + '">' +
                    '<div class="LJR_ds_info"><h4>' + item.title + '</h4><p>' + (item.description || '麦咖啡经典风味，冰爽细腻') + '</p>' +
                    '<span class="LJR_ds_half">第 2 份半价</span>' +
                    '<div class="LJR_ds_buy"><b><small>¥</small>' + price + '</b>' +
                    '<button class="LJR_ds_spec" data-ljr-add="' + item.id + '">选规格</button></div></div>' +
                    '</div></article>';
            }).join('');
        }
        LJR_api('/menu/list?page=1&pageSize=8&category=' + encodeURIComponent('甜品'), { method: 'GET' }).then(function (res) {
            if (res && res.code === 0 && res.data && res.data.list && res.data.list.length >= 4) {
                render(res.data.list);
            }
        }).catch(function () {});

        document.addEventListener('click', function (event) {
            var add = event.target.closest('[data-ljr-add]');
            if (!add) { return; }
            var id = add.getAttribute('data-ljr-add');
            var title = add.closest('.LJR_ds_card').querySelector('h4').textContent;
            LJR_cartAdd({ id: id, title: title, price: 16, spec: '单点' });
        });
        var go = document.querySelector('[data-ljr-cart-go]');
        if (go) { go.addEventListener('click', LJR_checkout); }
        LJR_cartSync();
    }

    /* ---------------- 麦麦商城 ---------------- */
    function LJR_initMall() {
        var items = document.querySelectorAll('.LJR_point_item');
        if (!items.length) { return; }
        LJR_api('/app/mall', { method: 'GET' }).then(function (res) {
            if (!res || res.code !== 0 || !res.data || !res.data.list) { return; }
            res.data.list.slice(0, 3).forEach(function (item, index) {
                var el = items[index];
                if (!el) { return; }
                var img = el.querySelector('img');
                if (img && item.img_url) { img.src = item.img_url; }
                var price = el.querySelector('.LJR_pi_price b');
                if (price) {
                    price.textContent = Number(item.price).toFixed(1).replace(/\.0$/, '');
                }
                var points = el.querySelector('p');
                if (points) { points.textContent = item.points + '积分兑'; }
            });
        }).catch(function () {});
    }

    /* ---------------- 我的 ---------------- */
    function LJR_initMine() {
        if (!document.querySelector('.LJR_mine')) { return; }
        if (!LJR_token()) { return; }
        document.querySelectorAll('[data-ljr-order-count]').forEach(function (el) { el.textContent = '加载中'; });
        LJR_api('/order/list?page=1&pageSize=1', { method: 'GET' }).then(function (res) {
            if (res && res.code === 0 && res.data) {
                document.querySelectorAll('[data-ljr-order-count]').forEach(function (el) {
                    el.textContent = '共 ' + res.data.total + ' 笔订单';
                });
            }
        }).catch(function () {});
    }

    /* ---------------- 启动 ---------------- */
    document.addEventListener('DOMContentLoaded', function () {
        LJR_renderTabbar();
        var status = document.querySelector('.LJR_status');
        if (status) {
            var now = new Date();
            var hh = String(now.getHours()).padStart(2, '0');
            var mm = String(now.getMinutes()).padStart(2, '0');
            status.innerHTML = '<span>' + hh + ':' + mm + '</span>' +
                '<span class="LJR_status_island"></span>' +
                '<span class="LJR_status_right"><b>5G</b><i></i></span>';
        }
        LJR_loadMember();
        LJR_initLottery();
        LJR_initCoupons();
        LJR_initOrder();
        LJR_initDessert();
        LJR_initMall();
        LJR_initMine();
    });
})();

