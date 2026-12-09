/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 功能：移动端公共交互，向每个页面注入汉堡抽屉菜单、底部固定 Tab 导航，并高亮当前页
 */
(function () {
    'use strict';

    var LJR_file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    // 李嘉蕊：博客式的分组菜单，抽屉里一次列出全部 14 个页面
    var LJR_groups = [
        { title: '点餐', items: [
            ['index.html', '首页', '🍔'],
            ['gallery.html', '菜单图鉴', '📖'],
            ['news.html', '优惠活动', '🎟️'],
            ['chat.html', 'AI 点餐', '🤖']
        ] },
        { title: '账户', items: [
            ['login.html', '登录', '🔑'],
            ['register.html', '注册', '📝'],
            ['profile.html', '个人中心', '👤'],
            ['admin.html', '后台管理', '⚙️']
        ] },
        { title: '更多', items: [
            ['service.html', '在线客服', '💬'],
            ['kb.html', '门店知识库', '📚'],
            ['vision.html', '菜品识别', '📷'],
            ['asr.html', '语音点餐', '🎙️'],
            ['database.html', '数据库测试', '🗄️']
        ] }
    ];

    var LJR_tabs = [
        ['index.html', '首页', '🏠'],
        ['gallery.html', '菜单', '🍟'],
        ['chat.html', 'AI', '🤖'],
        ['profile.html', '我的', '👤']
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
            var LJR_tools = document.createElement('div');
            LJR_tools.className = 'LJR_m_head_tools';
            LJR_tools.innerHTML = '<a class="LJR_m_login" href="' + LJR_linkHref + '">' + LJR_linkText + '</a>' +
                '<button class="LJR_m_burger" type="button" aria-label="打开菜单">' +
                '<i></i><i></i><i></i></button>';
            LJR_head.appendChild(LJR_tools);
            LJR_tools.querySelector('.LJR_m_burger').addEventListener('click', LJR_open);
        }
    }

    function LJR_buildTabs() {
        var LJR_bar = document.createElement('nav');
        LJR_bar.className = 'LJR_m_tabbar';
        LJR_bar.setAttribute('aria-label', '底部导航');
        LJR_bar.innerHTML = LJR_tabs.map(function (LJR_tab) {
            return '<a class="' + LJR_same(LJR_tab[0]).trim() + '" href="' + LJR_tab[0] + '">' +
                '<i>' + LJR_tab[2] + '</i><span>' + LJR_tab[1] + '</span></a>';
        }).join('');
        document.body.appendChild(LJR_bar);
    }

    LJR_buildDrawer();
    LJR_buildHeader();
    LJR_buildTabs();
})();
