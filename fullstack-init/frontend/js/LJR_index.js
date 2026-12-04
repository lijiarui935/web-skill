/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 功能：PC 端首页——轮播图、分类入口、人气菜单与优惠活动接口渲染、Canvas 粒子动画、滚动监听
 */
(function () {
    'use strict';

    // ==================== 轮播图：自动播放 + 指示点 + 左右箭头 ====================
    var LJR_carousel = document.getElementById('LJR_carousel');
    var LJR_slides = LJR_carousel ? LJR_carousel.querySelectorAll('.LJR_slide') : [];
    var LJR_dotsBox = document.getElementById('LJR_dots');
    var LJR_current = 0;
    var LJR_timer = null;

    function LJR_showSlide(LJR_index) {
        if (!LJR_slides.length) return;
        LJR_current = (LJR_index + LJR_slides.length) % LJR_slides.length;
        for (var LJR_i = 0; LJR_i < LJR_slides.length; LJR_i++) {
            LJR_slides[LJR_i].classList.toggle('LJR_slide_on', LJR_i === LJR_current);
        }
        var LJR_btns = LJR_dotsBox ? LJR_dotsBox.querySelectorAll('.LJR_dot_btn') : [];
        for (var LJR_j = 0; LJR_j < LJR_btns.length; LJR_j++) {
            LJR_btns[LJR_j].classList.toggle('LJR_on', LJR_j === LJR_current);
        }
    }

    function LJR_startAuto() {
        window.clearInterval(LJR_timer);
        LJR_timer = window.setInterval(function () {
            LJR_showSlide(LJR_current + 1);
        }, 5000);
    }

    if (LJR_carousel && LJR_slides.length) {
        for (var LJR_d = 0; LJR_d < LJR_slides.length; LJR_d++) {
            (function (LJR_n) {
                var LJR_btn = document.createElement('button');
                LJR_btn.type = 'button';
                LJR_btn.className = 'LJR_dot_btn' + (LJR_n === 0 ? ' LJR_on' : '');
                LJR_btn.setAttribute('aria-label', '切换到第 ' + (LJR_n + 1) + ' 张');
                LJR_btn.addEventListener('click', function () {
                    LJR_showSlide(LJR_n);
                    LJR_startAuto();
                });
                LJR_dotsBox.appendChild(LJR_btn);
            })(LJR_d);
        }

        var LJR_prev = LJR_carousel.querySelector('.LJR_prev');
        var LJR_next = LJR_carousel.querySelector('.LJR_next');
        if (LJR_prev) {
            LJR_prev.addEventListener('click', function () {
                LJR_showSlide(LJR_current - 1);
                LJR_startAuto();
            });
        }
        if (LJR_next) {
            LJR_next.addEventListener('click', function () {
                LJR_showSlide(LJR_current + 1);
                LJR_startAuto();
            });
        }

        LJR_carousel.addEventListener('mouseenter', function () {
            window.clearInterval(LJR_timer);
        });
        LJR_carousel.addEventListener('mouseleave', LJR_startAuto);
        LJR_startAuto();
    }

    // ==================== 滚动监听：顶部导航吸顶阴影 ====================
    var LJR_head = document.getElementById('LJR_home_head');
    function LJR_onScroll() {
        if (LJR_head) {
            LJR_head.classList.toggle('LJR_scrolled', window.scrollY > 8);
        }
    }
    window.addEventListener('scroll', LJR_onScroll, { passive: true });
    LJR_onScroll();

    // ==================== Canvas 金色粒子连线动画 ====================
    var LJR_canvas = document.getElementById('LJR_canvas');
    if (LJR_canvas && LJR_canvas.getContext) {
        var LJR_ctx = LJR_canvas.getContext('2d');
        var LJR_dots = [];
        var LJR_raf = 0;
        var LJR_dpr = Math.min(window.devicePixelRatio || 1, 2);
        var LJR_linkDist = 120;

        function LJR_resize() {
            var LJR_box = LJR_canvas.getBoundingClientRect();
            LJR_canvas.width = Math.round(LJR_box.width * LJR_dpr);
            LJR_canvas.height = Math.round(LJR_box.height * LJR_dpr);
            LJR_ctx.setTransform(LJR_dpr, 0, 0, LJR_dpr, 0, 0);

            var LJR_count = Math.max(24, Math.round(LJR_box.width / 26));
            LJR_dots = [];
            for (var LJR_i = 0; LJR_i < LJR_count; LJR_i++) {
                LJR_dots.push({
                    x: Math.random() * LJR_box.width,
                    y: Math.random() * LJR_box.height,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: (Math.random() - 0.5) * 0.3,
                    r: Math.random() * 1.5 + 0.6
                });
            }
        }

        function LJR_draw() {
            var LJR_box = LJR_canvas.getBoundingClientRect();
            var LJR_w = LJR_box.width;
            var LJR_h = LJR_box.height;
            LJR_ctx.clearRect(0, 0, LJR_w, LJR_h);

            for (var LJR_i = 0; LJR_i < LJR_dots.length; LJR_i++) {
                var LJR_a = LJR_dots[LJR_i];
                LJR_a.x += LJR_a.vx;
                LJR_a.y += LJR_a.vy;
                if (LJR_a.x < 0 || LJR_a.x > LJR_w) LJR_a.vx *= -1;
                if (LJR_a.y < 0 || LJR_a.y > LJR_h) LJR_a.vy *= -1;

                for (var LJR_j = LJR_i + 1; LJR_j < LJR_dots.length; LJR_j++) {
                    var LJR_b = LJR_dots[LJR_j];
                    var LJR_dx = LJR_a.x - LJR_b.x;
                    var LJR_dy = LJR_a.y - LJR_b.y;
                    var LJR_dist = Math.sqrt(LJR_dx * LJR_dx + LJR_dy * LJR_dy);
                    if (LJR_dist < LJR_linkDist) {
                        LJR_ctx.strokeStyle = 'rgba(255, 214, 110, ' + (0.26 * (1 - LJR_dist / LJR_linkDist)) + ')';
                        LJR_ctx.lineWidth = 1;
                        LJR_ctx.beginPath();
                        LJR_ctx.moveTo(LJR_a.x, LJR_a.y);
                        LJR_ctx.lineTo(LJR_b.x, LJR_b.y);
                        LJR_ctx.stroke();
                    }
                }
            }

            for (var LJR_k = 0; LJR_k < LJR_dots.length; LJR_k++) {
                var LJR_point = LJR_dots[LJR_k];
                LJR_ctx.beginPath();
                LJR_ctx.fillStyle = LJR_k % 5 === 0 ? 'rgba(255, 248, 220, .95)' : 'rgba(255, 205, 80, .9)';
                LJR_ctx.arc(LJR_point.x, LJR_point.y, LJR_point.r, 0, Math.PI * 2);
                LJR_ctx.fill();
            }

            LJR_raf = window.requestAnimationFrame(LJR_draw);
        }

        LJR_resize();
        LJR_draw();

        var LJR_resizeTimer = 0;
        window.addEventListener('resize', function () {
            window.clearTimeout(LJR_resizeTimer);
            LJR_resizeTimer = window.setTimeout(function () {
                window.cancelAnimationFrame(LJR_raf);
                LJR_resize();
                LJR_draw();
            }, 160);
        });
    }

    // ==================== 人气菜单：列表接口渲染 ====================
    var LJR_menuBox = document.getElementById('LJR_home_menu');

    function LJR_esc(LJR_text) {
        var LJR_div = document.createElement('div');
        LJR_div.textContent = LJR_text == null ? '' : String(LJR_text);
        return LJR_div.innerHTML;
    }

    function LJR_renderMenu(LJR_list) {
        if (!LJR_menuBox) return;
        LJR_menuBox.innerHTML = '';
        LJR_list.slice(0, 8).forEach(function (LJR_item) {
            var LJR_a = document.createElement('a');
            LJR_a.className = 'LJR_food_card';
            LJR_a.href = 'detail.html?id=' + LJR_item.id;

            var LJR_img = document.createElement('img');
            LJR_img.src = LJR_item.img_url;
            LJR_img.alt = LJR_item.title;
            LJR_img.loading = 'lazy';

            var LJR_body = document.createElement('div');
            LJR_body.className = 'LJR_food_body';
            LJR_body.innerHTML =
                '<h3>' + LJR_esc(LJR_item.title) + '</h3>' +
                '<p>' + LJR_esc(LJR_item.description) + '</p>' +
                '<div class="LJR_food_meta">' +
                '<span class="LJR_price"><small>¥</small>' + Number(LJR_item.price).toFixed(2) + '</span>' +
                '<span class="LJR_food_tag">' + LJR_esc(LJR_item.category) + '</span>' +
                '</div>';

            LJR_a.appendChild(LJR_img);
            LJR_a.appendChild(LJR_body);
            LJR_menuBox.appendChild(LJR_a);
        });
    }

    fetch('/api/menu/list?page=1&pageSize=8')
        .then(function (LJR_res) { return LJR_res.json(); })
        .then(function (LJR_json) {
            console.log('[home] 菜单接口返回：', LJR_json);
            if (LJR_json.code !== 0 || !LJR_json.data || !LJR_json.data.list) {
                throw new Error(LJR_json.msg || '菜单数据异常');
            }
            LJR_renderMenu(LJR_json.data.list);
        })
        .catch(function (LJR_err) {
            console.error('[home] 菜单请求失败：', LJR_err);
            if (LJR_menuBox) {
                LJR_menuBox.innerHTML = '<p class="LJR_home_loading">菜单加载失败：' + LJR_esc(LJR_err.message) + '（请确认后端与 MySQL 已启动）</p>';
            }
        });

    // ==================== 最近浏览：读取 localStorage（详情页写入） ====================
    var LJR_recentBox = document.getElementById('LJR_home_recent');
    var LJR_recentSection = document.getElementById('LJR_recent_section');
    try {
        var LJR_recentList = JSON.parse(window.localStorage.getItem('LJR_recent') || '[]');
        if (Array.isArray(LJR_recentList) && LJR_recentList.length && LJR_recentBox) {
            LJR_recentSection.hidden = false;
            LJR_recentList.forEach(function (LJR_item) {
                var LJR_a = document.createElement('a');
                LJR_a.className = 'LJR_food_card';
                LJR_a.href = 'detail.html?id=' + LJR_item.id;
                LJR_a.innerHTML =
                    '<img src="' + LJR_esc(LJR_item.img_url) + '" alt="' + LJR_esc(LJR_item.title) + '" loading="lazy">' +
                    '<div class="LJR_food_body"><h3>' + LJR_esc(LJR_item.title) + '</h3>' +
                    '<div class="LJR_food_meta"><span class="LJR_price"><small>¥</small>' +
                    Number(LJR_item.price || 0).toFixed(2) + '</span>' +
                    '<span class="LJR_food_tag">' + LJR_esc(LJR_item.category) + '</span></div></div>';
                LJR_recentBox.appendChild(LJR_a);
            });
        }
    } catch (LJR_recentErr) {
        console.warn('[home] 最近浏览读取失败：', LJR_recentErr);
    }

    // ==================== 限时优惠：优惠接口渲染 ====================
    var LJR_offerBox = document.getElementById('LJR_home_offers');

    function LJR_day(LJR_value) {
        if (!LJR_value) return '—';
        var LJR_date = new Date(LJR_value);
        if (isNaN(LJR_date.getTime())) return String(LJR_value).slice(0, 10);
        var LJR_pad = function (LJR_n) { return LJR_n < 10 ? '0' + LJR_n : '' + LJR_n; };
        return LJR_date.getFullYear() + '-' + LJR_pad(LJR_date.getMonth() + 1) + '-' + LJR_pad(LJR_date.getDate());
    }

    fetch('/api/news')
        .then(function (LJR_res) { return LJR_res.json(); })
        .then(function (LJR_json) {
            console.log('[home] 优惠接口返回：', LJR_json);
            if (LJR_json.code !== 0 || !Array.isArray(LJR_json.data)) {
                throw new Error(LJR_json.msg || '优惠数据异常');
            }
            if (!LJR_offerBox) return;
            LJR_offerBox.innerHTML = '';
            LJR_json.data.slice(0, 3).forEach(function (LJR_item) {
                var LJR_a = document.createElement('a');
                LJR_a.className = 'LJR_offer_card';
                LJR_a.href = 'news.html';
                LJR_a.innerHTML =
                    '<time>' + LJR_day(LJR_item.publish_time) + '</time>' +
                    '<h3>' + LJR_esc(LJR_item.title) + '</h3>' +
                    '<p>' + LJR_esc(LJR_item.summary) + '</p>' +
                    '<b>查看活动详情 →</b>';
                LJR_offerBox.appendChild(LJR_a);
            });
        })
        .catch(function (LJR_err) {
            console.error('[home] 优惠请求失败：', LJR_err);
            if (LJR_offerBox) {
                LJR_offerBox.innerHTML = '<p class="LJR_home_loading">优惠加载失败：' + LJR_esc(LJR_err.message) + '</p>';
            }
        });

    // ==================== 后端健康检查 ====================
    var LJR_healthState = document.getElementById('LJR_health_state');
    fetch('/api/health')
        .then(function (LJR_res) { return LJR_res.json(); })
        .then(function (LJR_json) {
            console.log('[health] 后端返回：', LJR_json);
            if (LJR_healthState) {
                LJR_healthState.textContent = LJR_json.code === 0
                    ? '后端已连接 · MySQL 正常 · 端口 8526'
                    : '后端返回异常';
            }
        })
        .catch(function (LJR_err) {
            console.error('[health] 请求失败：', LJR_err);
            if (LJR_healthState) {
                LJR_healthState.textContent = '后端未启动（请先运行 start.bat）';
            }
        });
})();
