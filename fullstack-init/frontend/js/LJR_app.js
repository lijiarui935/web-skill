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
                window.LJR_toast('优惠券已放入订单，正在前往点餐…');
                setTimeout(function () { window.location.href = 'order.html'; }, 900);
            });
        });
    }

    /* ================= 底部功能面板（通用弹层） ================= */
    var LJR_sheetEl = null;
    var LJR_sheetMaskEl = null;

    var LJR_stores = [
        '大连龙王塘国宝星月湾得来速餐厅',
        '大连黄浦路万达甜品站',
        '大连东软信息学院(博川校区)'
    ];

    function LJR_sheetClose() {
        if (!LJR_sheetEl) { return; }
        LJR_sheetEl.classList.remove('LJR_on');
        LJR_sheetMaskEl.classList.remove('LJR_on');
        document.body.style.overflow = '';
    }

    function LJR_sheetOpen(title, html) {
        if (!LJR_sheetEl) {
            LJR_sheetMaskEl = document.createElement('div');
            LJR_sheetMaskEl.className = 'LJR_sheet_mask';
            LJR_sheetMaskEl.addEventListener('click', LJR_sheetClose);
            LJR_sheetEl = document.createElement('section');
            LJR_sheetEl.className = 'LJR_sheet';
            LJR_sheetEl.setAttribute('role', 'dialog');
            document.body.appendChild(LJR_sheetMaskEl);
            document.body.appendChild(LJR_sheetEl);
        }
        LJR_sheetEl.innerHTML = '<div class="LJR_sheet_grip"></div>' +
            '<div class="LJR_sheet_head"><h3>' + title + '</h3>' +
            '<button class="LJR_sheet_close" type="button" aria-label="关闭">×</button></div>' +
            '<div class="LJR_sheet_body">' + html + '</div>';
        LJR_sheetEl.querySelector('.LJR_sheet_close').addEventListener('click', LJR_sheetClose);
        LJR_sheetMaskEl.classList.add('LJR_on');
        LJR_sheetEl.classList.add('LJR_on');
        document.body.style.overflow = 'hidden';
    }
    window.LJR_sheet = LJR_sheetOpen;

    function LJR_sheetList(items) {
        return '<div class="LJR_sheet_list">' + items.join('') + '</div>';
    }

    // 李嘉蕊：所有功能弹层的内容集中在这里，按钮点击都有真实反馈
    var LJR_sheetData = {
        store: function () {
            var cur = localStorage.getItem('LJR_store') || LJR_stores[0];
            var items = LJR_stores.map(function (s) {
                return '<button class="LJR_sheet_item' + (s === cur ? ' LJR_pick' : '') + '" type="button" data-ljr-store="' + s + '">' +
                    '<b>' + s + '</b><span class="LJR_sheet_go">' + (s === cur ? '当前门店' : '选择') + '</span></button>';
            });
            return { title: '选择餐厅', html: '<p class="LJR_sheet_tip">营业时间 07:00-23:00 · 支持麦乐送与到店取餐</p>' + LJR_sheetList(items) };
        },
        rules: function () {
            return {
                title: '抽奖活动规则',
                html: '<p class="LJR_sheet_tip">1. 每日最多抽奖 3 次，每次消耗 24 积分。</p>' +
                    '<p class="LJR_sheet_tip">2. 奖品为优惠券或指定餐品兑换券，中奖后自动发放到「我的奖品」。</p>' +
                    '<p class="LJR_sheet_tip">3. 虚拟奖品不可折现，有效期 30 天，逾期作废。</p>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn" type="button" data-ljr-close>我知道了</button></div>'
            };
        },
        prizes: function () {
            return {
                title: '我的奖品',
                html: LJR_sheetList([
                    '<div class="LJR_sheet_item"><b>下单立减 3 元券</b><span class="LJR_sheet_go">×1</span></div>',
                    '<div class="LJR_sheet_item"><b>中薯条兑换券</b><span class="LJR_sheet_go">×1</span></div>'
                ]) + '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="order.html">去点餐使用</a></div>'
            };
        },
        points: function () {
            return {
                title: '我的积分',
                html: '<p class="LJR_sheet_tip">积分来自消费累积，下单成功即可获得，可在积分乐园兑换好物。</p>' +
                    LJR_sheetList([
                        '<div class="LJR_sheet_item"><b>12-08 门店消费</b><span class="LJR_sheet_go">+24</span></div>',
                        '<div class="LJR_sheet_item"><b>12-07 麦乐送订单</b><span class="LJR_sheet_go">+38</span></div>',
                        '<div class="LJR_sheet_item"><b>12-05 积分抽奖</b><span class="LJR_sheet_go">-24</span></div>'
                    ]) + '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="mall.html">去积分乐园</a></div>'
            };
        },
        msg: function () {
            return {
                title: '消息中心',
                html: LJR_sheetList([
                    '<div class="LJR_sheet_item"><b>你的订单已送出</b><span class="LJR_sheet_go">刚刚</span></div>',
                    '<div class="LJR_sheet_item"><b>限时券到账：0 元锡兰红茶</b><span class="LJR_sheet_go">1 小时前</span></div>',
                    '<div class="LJR_sheet_item"><b>麦金卡权益更新提醒</b><span class="LJR_sheet_go">昨天</span></div>'
                ])
            };
        },
        scan: function () {
            return {
                title: '扫码点餐',
                html: '<p class="LJR_sheet_tip">桌贴二维码扫码后可自助点餐，到店后在餐桌上扫码即可。演示环境请直接进入点餐页。</p>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn LJR_ghost" type="button" data-ljr-close>取消</button>' +
                    '<a class="LJR_sheet_btn" href="order.html">去点餐</a></div>'
            };
        },
        wallet: function () {
            return {
                title: '麦当劳钱包',
                html: '<p class="LJR_sheet_tip">当前可用优惠券 2 张</p>' + LJR_sheetList([
                    '<a class="LJR_sheet_item" href="order.html"><b>9.9 元大薯条</b><span class="LJR_sheet_go">去使用</span></a>',
                    '<a class="LJR_sheet_item" href="order.html"><b>14 元麦乐鸡买一送一</b><span class="LJR_sheet_go">去使用</span></a>'
                ])
            };
        },
        badge: function () {
            return {
                title: '我的徽章',
                html: '<p class="LJR_sheet_tip">已完成 1 枚徽章：新手尝鲜。累计下单、参与抽奖还能点亮更多徽章。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="points.html">去做任务</a></div>'
            };
        },
        fav: function () {
            return {
                title: '我的收藏',
                html: '<p class="LJR_sheet_tip">收藏夹还是空的，去菜单图鉴逛逛，把喜欢的餐品收藏起来。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="gallery.html">去菜单图鉴</a></div>'
            };
        },
        address: function () {
            return {
                title: '我的地址',
                html: '<label class="LJR_sheet_label">收货人<input class="LJR_sheet_input" id="LJR_addr_name" placeholder="请输入姓名"></label>' +
                    '<label class="LJR_sheet_label">手机号<input class="LJR_sheet_input" id="LJR_addr_phone" placeholder="11 位手机号"></label>' +
                    '<label class="LJR_sheet_label">详细地址<textarea class="LJR_sheet_input" id="LJR_addr_detail" rows="2" placeholder="楼栋 / 门牌号"></textarea></label>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn LJR_ghost" type="button" data-ljr-close>取消</button>' +
                    '<button class="LJR_sheet_btn" type="button" data-ljr-save-addr>保存地址</button></div>'
            };
        },
        invoice: function () {
            return {
                title: '发票管理',
                html: '<p class="LJR_sheet_tip">当前可开票订单 0 笔。订单完成后 24 小时内可申请电子发票。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn LJR_ghost" href="service.html">联系客服</a>' +
                    '<a class="LJR_sheet_btn" href="profile.html">查看订单</a></div>'
            };
        },
        car: function () {
            return {
                title: '车辆管理',
                html: '<label class="LJR_sheet_label">车牌号<input class="LJR_sheet_input" id="LJR_car_no" placeholder="如 辽B·12345"></label>' +
                    '<p class="LJR_sheet_tip">绑定车牌后到店可享车道取餐，到店自动识别。</p>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn" type="button" data-ljr-save-car>保存车牌</button></div>'
            };
        },
        widget: function () {
            return {
                title: '桌面小组件',
                html: '<p class="LJR_sheet_tip">长按手机桌面空白处 → 添加小组件 → 选择「麦当劳」，即可随时查看优惠与订单进度。</p>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn" type="button" data-ljr-close>知道了</button></div>'
            };
        },
        appoint: function () {
            var times = ['立即送出', '16:30', '17:00', '17:30', '18:00', '18:30'];
            var items = times.map(function (t, i) {
                return '<button class="LJR_sheet_item' + (i === 0 ? ' LJR_pick' : '') + '" type="button" data-ljr-appoint="' + t + '">' +
                    '<b>' + t + '</b><span class="LJR_sheet_go">' + (i === 0 ? '默认' : '选择') + '</span></button>';
            });
            return { title: '选择送达时间', html: '<p class="LJR_sheet_tip">到店取餐与麦乐送均可预约</p>' + LJR_sheetList(items) };
        },
        gift: function () {
            return {
                title: '麦有礼礼品卡',
                html: '<p class="LJR_sheet_tip">礼品卡可在全国麦当劳门店使用，支持转赠好友。演示环境不产生真实支付。</p>' +
                    LJR_sheetList([
                        '<div class="LJR_sheet_item"><b>礼品卡 100 元</b><span class="LJR_sheet_go">热销</span></div>',
                        '<div class="LJR_sheet_item"><b>礼品卡 50 元</b><span class="LJR_sheet_go">可转赠</span></div>'
                    ]) + '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="mall.html">去选购</a></div>'
            };
        },
        bank: function () {
            return {
                title: '中信银行联名卡',
                html: '<p class="LJR_sheet_tip">中信银行麦金卡联名信用卡，刷卡消费可累积麦当劳积分，新户首刷赠 4 张超值券。</p>' +
                    '<p class="LJR_sheet_tip">申请入口暂未开放，可先使用普通麦金卡权益。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="service.html">咨询客服</a></div>'
            };
        },
        benefits: function () {
            return {
                title: '麦金卡专属权益',
                html: LJR_sheetList([
                    '<div class="LJR_sheet_item"><b>超值四件套</b><span class="LJR_sheet_go">12 款任选</span></div>',
                    '<div class="LJR_sheet_item"><b>满额免外送费</b><span class="LJR_sheet_go">每月 2 次</span></div>',
                    '<div class="LJR_sheet_item"><b>5 元福利金</b><span class="LJR_sheet_go">开卡即得</span></div>',
                    '<div class="LJR_sheet_item"><b>9.9 元麦咖啡</b><span class="LJR_sheet_go">每日 1 杯</span></div>',
                    '<div class="LJR_sheet_item"><b>6 折早餐</b><span class="LJR_sheet_go">工作日可用</span></div>'
                ])
            };
        },
        opencard: function () {
            return {
                title: '开通麦金卡',
                html: '<p class="LJR_sheet_tip">新人限时卡费 9.9 元，开卡即享 4 张回本券，28 天有效。</p>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn LJR_ghost" type="button" data-ljr-close>再想想</button>' +
                    '<button class="LJR_sheet_btn" type="button" data-ljr-opencard>确认开通</button></div>'
            };
        },
        more: function () {
            return {
                title: '更多优惠',
                html: LJR_sheetList([
                    '<a class="LJR_sheet_item" href="news.html"><b>0 元锡兰红茶</b><span class="LJR_sheet_go">去领取</span></a>',
                    '<a class="LJR_sheet_item" href="news.html"><b>14 元麦乐鸡买一送一</b><span class="LJR_sheet_go">去领取</span></a>',
                    '<a class="LJR_sheet_item" href="points.html"><b>积分抽奖天天抽</b><span class="LJR_sheet_go">去参与</span></a>'
                ])
            };
        },
        party: function () {
            return {
                title: '派对预定',
                html: '<p class="LJR_sheet_tip">生日派对、小队聚会均可预约，门店提供布置与专属套餐，需提前 2 天预定。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn LJR_ghost" href="service.html">联系门店</a>' +
                    '<a class="LJR_sheet_btn" href="order.html">先看看套餐</a></div>'
            };
        },
        catering: function () {
            return {
                title: '企业团餐',
                html: '<p class="LJR_sheet_tip">20 份起订，支持定制套餐与统一开票，工作日 10:00 前下单当日送达。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn LJR_ghost" href="service.html">咨询客服</a>' +
                    '<a class="LJR_sheet_btn" href="order.html">去点餐</a></div>'
            };
        },
        combo: function () {
            return {
                title: '超值四件套',
                html: '<p class="LJR_sheet_tip">麦金卡专享 12+ 款四件套任选，含汉堡、小食、饮品与甜品，到店取餐可用。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="order.html">去点餐</a></div>'
            };
        },
        coupon: function () {
            return {
                title: '9.9 元大薯条',
                html: '<p class="LJR_sheet_tip">限时优惠券，原价 13.5 元，到店取餐可用，每单限用 1 张。</p>' +
                    '<div class="LJR_sheet_actions"><button class="LJR_sheet_btn LJR_ghost" type="button" data-ljr-close>取消</button>' +
                    '<button class="LJR_sheet_btn" type="button" data-ljr-coupon-add>加入订单</button></div>'
            };
        }
    };

    // 李嘉蕊：弹层内的按钮统一事件代理
    document.addEventListener('click', function (event) {
        var trigger = event.target.closest('[data-ljr-sheet]');
        if (trigger) {
            if (trigger.tagName === 'A') { event.preventDefault(); }
            var key = trigger.getAttribute('data-ljr-sheet');
            if (LJR_sheetData[key]) {
                var content = LJR_sheetData[key]();
                LJR_sheetOpen(content.title, content.html);
                if (key === 'address') {
                    var saved = {};
                    try { saved = JSON.parse(localStorage.getItem('LJR_addr') || '{}'); } catch (e) { saved = {}; }
                    if (saved.name) { document.getElementById('LJR_addr_name').value = saved.name; }
                    if (saved.phone) { document.getElementById('LJR_addr_phone').value = saved.phone; }
                    if (saved.detail) { document.getElementById('LJR_addr_detail').value = saved.detail; }
                }
                if (key === 'car') {
                    document.getElementById('LJR_car_no').value = localStorage.getItem('LJR_car') || '';
                }
            }
            return;
        }

        if (event.target.closest('[data-ljr-close]')) { LJR_sheetClose(); return; }

        var store = event.target.closest('[data-ljr-store]');
        if (store) {
            var name = store.getAttribute('data-ljr-store');
            localStorage.setItem('LJR_store', name);
            var barText = document.querySelector('.LJR_storebar span');
            if (barText) { barText.textContent = name; }
            LJR_sheetClose();
            window.LJR_toast('已切换门店：' + name);
            return;
        }

        var appoint = event.target.closest('[data-ljr-appoint]');
        if (appoint) {
            var time = appoint.getAttribute('data-ljr-appoint');
            var badge = document.querySelector('.LJR_order_store_sub .LJR_badge_red');
            if (badge) { badge.textContent = time === '立即送出' ? '16:51' : time; }
            LJR_sheetClose();
            window.LJR_toast(time === '立即送出' ? '已选择立即送出' : '已预约 ' + time + ' 送达');
            return;
        }

        if (event.target.closest('[data-ljr-save-addr]')) {
            var addr = {
                name: (document.getElementById('LJR_addr_name') || {}).value || '',
                phone: (document.getElementById('LJR_addr_phone') || {}).value || '',
                detail: (document.getElementById('LJR_addr_detail') || {}).value || ''
            };
            if (!addr.name || !/^1\d{10}$/.test(addr.phone) || !addr.detail) {
                window.LJR_toast('请填写姓名、11 位手机号和详细地址');
                return;
            }
            localStorage.setItem('LJR_addr', JSON.stringify(addr));
            LJR_sheetClose();
            window.LJR_toast('地址已保存');
            return;
        }

        if (event.target.closest('[data-ljr-save-car]')) {
            var car = (document.getElementById('LJR_car_no') || {}).value || '';
            if (!car.trim()) { window.LJR_toast('请输入车牌号'); return; }
            localStorage.setItem('LJR_car', car.trim());
            LJR_sheetClose();
            window.LJR_toast('车牌已保存：' + car.trim());
            return;
        }

        if (event.target.closest('[data-ljr-opencard]')) {
            if (!LJR_token()) {
                LJR_sheetClose();
                window.LJR_toast('请先登录后再开通麦金卡');
                setTimeout(function () { window.location.href = 'login.html'; }, 900);
                return;
            }
            localStorage.setItem('LJR_gold', '1');
            document.querySelectorAll('.LJR_gold_open').forEach(function (btn) {
                btn.innerHTML = '<span>已开通</span><b>麦金卡</b><span>查看权益</span>';
            });
            LJR_sheetClose();
            window.LJR_toast('麦金卡开通成功，权益已到账');
            return;
        }

        if (event.target.closest('[data-ljr-coupon-add]')) {
            LJR_cartAdd({ id: 'coupon-fries', title: '9.9元大薯条', price: 9.9, spec: '优惠券' });
            LJR_sheetClose();
            return;
        }

        if (event.target.closest('[data-ljr-coupon-use]')) {
            LJR_sheetClose();
            window.location.href = 'order.html';
            return;
        }

        // 分享按钮：真实复制当前链接
        var share = event.target.closest('[data-ljr-share]');
        if (share) {
            var link = window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(link).then(function () {
                    window.LJR_toast('链接已复制：' + link);
                }).catch(function () { window.LJR_toast('分享链接：' + link); });
            } else {
                window.LJR_toast('分享链接：' + link);
            }
            return;
        }

        // 领取按钮：真实改变状态
        var claim = event.target.closest('[data-ljr-claim]');
        if (claim) {
            if (claim.classList.contains('LJR_claimed')) {
                window.LJR_toast('该优惠券已领取，可在订单中使用');
                return;
            }
            claim.classList.add('LJR_claimed');
            claim.textContent = '已领取';
            window.LJR_toast('领取成功，已放入「我的奖品」');
            return;
        }

        // 开奖提醒：按钮状态真实切换
        var remind = event.target.closest('[data-ljr-remind]');
        if (remind) {
            var on = remind.classList.toggle('LJR_on');
            remind.textContent = on ? '已提醒' : '提醒我';
            window.LJR_toast(on ? '已设置开奖提醒' : '已取消开奖提醒');
            return;
        }

        // 需要登录的入口
        var need = event.target.closest('[data-ljr-need-login]');
        if (need) {
            event.preventDefault();
            var target = need.getAttribute('data-ljr-need-login');
            if (LJR_token()) {
                window.location.href = target;
            } else {
                window.LJR_toast('请先登录');
                setTimeout(function () { window.location.href = 'login.html'; }, 800);
            }
        }
    });

    // 我的页面登录入口：登录后变成「查看资料」
    function LJR_initMineLogin() {
        var entry = document.querySelector('[data-ljr-login-entry]');
        if (!entry) { return; }
        if (LJR_token()) {
            entry.textContent = '查看资料 ›';
            entry.setAttribute('href', 'profile.html');
        }
    }

    // 甜品站分类筛选
    function LJR_initDessertCats() {
        var cats = document.querySelectorAll('[data-ljr-dscat]');
        if (!cats.length) { return; }
        cats.forEach(function (btn) {
            btn.addEventListener('click', function () {
                cats.forEach(function (b) { b.classList.remove('LJR_on'); });
                btn.classList.add('LJR_on');
                var cat = btn.getAttribute('data-ljr-dscat');
                document.querySelectorAll('[data-dscard]').forEach(function (card) {
                    card.hidden = cat !== '全部' && card.getAttribute('data-dscard') !== cat;
                });
                document.querySelectorAll('[data-dsgroup]').forEach(function (group) {
                    group.hidden = cat !== '全部' && group.getAttribute('data-dsgroup') !== cat;
                });
            });
        });
    }

    // 点餐页真实搜索（调用 /api/menu/search）
    function LJR_initOrderSearch() {
        var input = document.querySelector('[data-ljr-order-search]');
        if (!input) { return; }
        var timer = null;
        input.addEventListener('input', function () {
            clearTimeout(timer);
            timer = setTimeout(function () {
                var kw = input.value.trim();
                var url = kw ? '/menu/search?keyword=' + encodeURIComponent(kw) : '/menu/list?page=1&pageSize=8';
                LJR_api(url, { method: 'GET' }).then(function (res) {
                    LJR_orderState.list = (res && res.code === 0 && res.data && res.data.list) ? res.data.list : [];
                    LJR_renderOrder();
                }).catch(function () {
                    LJR_orderState.list = [];
                    LJR_renderOrder();
                });
            }, 320);
        });
    }

    // 麦麦日历：点击日期查看当天活动
    function LJR_initCalendar() {
        var cells = document.querySelectorAll('.LJR_cal_cell');
        if (!cells.length) { return; }
        cells.forEach(function (cell) {
            cell.addEventListener('click', function () {
                var dayEl = cell.querySelector('em');
                var txtEl = cell.querySelector('.LJR_cal_txt');
                var day = dayEl ? dayEl.textContent : '';
                if (!txtEl) {
                    LJR_sheetOpen('12月' + day + '日', '<p class="LJR_sheet_tip">当天暂无活动，去看看往期回顾和超牛 1+1 吧。</p>' +
                        '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn" href="news.html">看看往期活动</a></div>');
                    return;
                }
                LJR_sheetOpen('12月' + day + '日 · 麦麦日历', '<p class="LJR_sheet_tip">' + txtEl.textContent + '</p>' +
                    '<p class="LJR_sheet_tip">到店出示 App 会员码即可参与，部分活动需提前领券。</p>' +
                    '<div class="LJR_sheet_actions"><a class="LJR_sheet_btn LJR_ghost" href="calendar.html">看整月</a>' +
                    '<a class="LJR_sheet_btn" href="news.html">去领券</a></div>');
            });
        });
    }

    // 滚动进入视口动画
    function LJR_initReveal() {
        var auto = document.querySelectorAll('.LJR_appbar_head, .LJR_offer_row, .LJR_niu, .LJR_mall_sec, .LJR_gold_sec, .LJR_mine_body, .LJR_lottery_sheet, .LJR_cal_review, .LJR_ds_body, .LJR_order_body');
        if (!auto.length) { return; }
        auto.forEach(function (el) { el.classList.add('LJR_reveal'); });
        if (!('IntersectionObserver' in window)) {
            auto.forEach(function (el) { el.classList.add('LJR_in'); });
            return;
        }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('LJR_in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        auto.forEach(function (el) { io.observe(el); });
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
            var card = event.target.closest('.LJR_ds_card');
            var add = event.target.closest('[data-ljr-add]');
            if (add) {
                if (!card) { return; }
                var id = add.getAttribute('data-ljr-add');
                var title = card.querySelector('h4').textContent;
                var price = Number(card.getAttribute('data-ljr-price')) || 16;
                LJR_cartAdd({ id: id, title: title, price: price, spec: '单点' });
                return;
            }
            var detail = event.target.closest('[data-ljr-detail]');
            if (detail) {
                window.location.href = 'dessert-detail.html?id=' + detail.getAttribute('data-ljr-detail');
            }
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
        LJR_loadMember();
        LJR_initLottery();
        LJR_initCoupons();
        LJR_initOrder();
        LJR_initDessert();
        LJR_initMall();
        LJR_initMine();
        LJR_initMineLogin();
        LJR_initDessertCats();
        LJR_initOrderSearch();
        LJR_initCalendar();
        LJR_initReveal();
    });
})();

