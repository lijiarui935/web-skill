/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 功能：移动端公共交互，向每个页面注入汉堡抽屉菜单、底部固定 Tab 导航，并高亮当前页
 */
(function () {
    'use strict';

    var LJR_file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    // 李嘉蕊：分组菜单，抽屉里一次列出 App 主页面与扩展功能页
    var LJR_groups = [
        { title: '麦当劳 App', items: [
            ['index.html', '首页', '🍔'],
            ['points.html', '积分抽奖', '🎰'],
            ['goldcard.html', '麦金卡', '💳'],
            ['mall.html', '麦麦商城', '🛍️'],
            ['mine.html', '我的', '👤']
        ] },
        { title: '点餐与活动', items: [
            ['order.html', '点餐', '🍟'],
            ['dessert.html', '甜品站', '🍦'],
            ['calendar.html', '麦麦日历', '📅'],
            ['gallery.html', '菜单图鉴', '📖'],
            ['news.html', '优惠活动', '🎟️']
        ] },
        { title: '账户与智能', items: [
            ['login.html', '登录', '🔑'],
            ['register.html', '注册', '📝'],
            ['profile.html', '个人中心', '🗂️'],
            ['admin.html', '后台管理', '⚙️'],
            ['chat.html', 'AI 点餐', '🤖'],
            ['service.html', '在线客服', '💬'],
            ['kb.html', '门店知识库', '📚'],
            ['vision.html', '菜品识别', '📷'],
            ['asr.html', '语音点餐', '🎙️'],
            ['database.html', '数据库测试', '🗄️']
        ] }
    ];

    var LJR_tabs = [
        ['index.html', '首页', '🏠'],
        ['points.html', '积分抽奖', '🎰'],
        ['goldcard.html', '麦金卡', '💳'],
        ['mall.html', '麦麦商城', '🛍️'],
        ['mine.html', '我的', '👤']
    ];

    function LJR_same(LJR_name) {
        return LJR_file === LJR_name ? ' LJR_on' : '';
    }

    // 李嘉蕊：把抽屉和遮罩挂到 body，避免被页面容器裁切
    function LJR_buildDrawer() {
        var LJR_mask = document.createElement('div');
        LJR_mask.className = 'LJR_m_mask';
        LJR_mask.id = 'LJR_m_mask';

        var LJR_drawer = document.createElement('aside');
        LJR_drawer.className = 'LJR_m_drawer';
        LJR_drawer.id = 'LJR_m_drawer';

        var LJR_html = '<div style="padding:0 22px 8px;font-size:18px;font-weight:700;">麦当劳 · 点餐平台</div>' +
            '<div style="padding:0 22px 14px;font-size:11px;color:#b0a48e;">李嘉蕊 · 24002120526</div>';
        LJR_groups.forEach(function (LJR_group) {
            LJR_html += '<h4>' + LJR_group.title + '</h4>';
            LJR_group.items.forEach(function (LJR_item) {
                LJR_html += '<a class="' + LJR_same(LJR_item[0]).trim() + '" href="' + LJR_item[0] + '">' +
                    '<b>' + LJR_item[1] + '</b><span>' + LJR_item[2] + '</span></a>';
            });
        });
        LJR_drawer.innerHTML = LJR_html;

        document.body.appendChild(LJR_mask);
        document.body.appendChild(LJR_drawer);

        LJR_mask.addEventListener('click', LJR_close);
    }

    function LJR_open() {
        document.getElementById('LJR_m_drawer').classList.add('LJR_on');
        document.getElementById('LJR_m_mask').classList.add('LJR_on');
        document.body.style.overflow = 'hidden';
    }

    function LJR_close() {
        document.getElementById('LJR_m_drawer').classList.remove('LJR_on');
        document.getElementById('LJR_m_mask').classList.remove('LJR_on');
        document.body.style.overflow = '';
    }

    // 李嘉蕊：页面原本是 PC 导航，这里只保留 Logo，右侧换成「我的 + 汉堡」
    function LJR_buildHeader() {
        var LJR_head = document.querySelector('.LJR_home_head');
        if (!LJR_head) return;

        if (!LJR_head.querySelector('.LJR_m_burger')) {
            var LJR_logged = !!localStorage.getItem('LJR_token');
            var LJR_linkText = LJR_logged ? '我的' : (LJR_file === 'login.html' ? '注册' : '登录');
            var LJR_linkHref = LJR_logged ? 'profile.html' : (LJR_file === 'login.html' ? 'register.html' : 'login.html');

            // 李嘉蕊：按官网移动端排布，汉堡在左、Logo 居中、登录在右
            var LJR_burger = document.createElement('button');
            LJR_burger.className = 'LJR_m_burger';
            LJR_burger.type = 'button';
            LJR_burger.setAttribute('aria-label', '打开菜单');
            LJR_burger.innerHTML = '<i></i><i></i><i></i>';
            LJR_burger.addEventListener('click', LJR_open);
            LJR_head.insertBefore(LJR_burger, LJR_head.firstChild);

            var LJR_link = document.createElement('a');
            LJR_link.className = 'LJR_m_head_login';
            LJR_link.href = LJR_linkHref;
            LJR_link.textContent = LJR_linkText;
            LJR_head.appendChild(LJR_link);
        }
    }

    // 李嘉蕊：与 App 首页一致的底部图标（麦金卡用金色圆牌突出）
    var LJR_icons = {
        'index.html': 'M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M10 21v-6h4v6',
        'points.html': 'M4 15c2.5-6 5.5-9 8-9s5.5 3 8 9c-2.5 3-5.5 5-8 5s-5.5-2-8-5ZM8 14.5c1.2-1.4 2.5-2.1 4-2.1s2.8.7 4 2.1',
        'mall.html': 'M4 9h16v11H4V9Zm-1 0 2-5h14l2 5M9 9v11M15 9v11M12 4v5',
        'mine.html': 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2'
    };

    function LJR_buildTabs() {
        var LJR_bar = document.createElement('nav');
        LJR_bar.className = 'LJR_m_tabbar';
        LJR_bar.setAttribute('aria-label', '底部导航');
        LJR_bar.innerHTML = LJR_tabs.map(function (LJR_tab) {
            if (LJR_tab[0] === 'goldcard.html') {
                return '<a class="LJR_m_gold_tab' + LJR_same(LJR_tab[0]) + '" href="' + LJR_tab[0] + '">' +
                    '<b>麦<br>金卡</b><span>麦金卡</span></a>';
            }
            var LJR_path = LJR_icons[LJR_tab[0]] || LJR_icons['index.html'];
            return '<a class="' + LJR_same(LJR_tab[0]).trim() + '" href="' + LJR_tab[0] + '">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + LJR_path + '"/></svg>' +
                '<span>' + LJR_tab[1] + '</span></a>';
        }).join('');
        document.body.appendChild(LJR_bar);
    }

    LJR_buildDrawer();
    LJR_buildHeader();
    LJR_buildTabs();
})();
