/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：菜单列表页，分页 + 分类 Tab + 关键词搜索，点击卡片跳转 detail.html?id=
 */
(function () {
    'use strict';

    var LJR_grid = document.getElementById('LJR_menu_grid');
    var LJR_tabs = document.getElementById('LJR_tabs');
    var LJR_pager = document.getElementById('LJR_pager');
    var LJR_count = document.getElementById('LJR_count');
    var LJR_empty = document.getElementById('LJR_empty');
    var LJR_input = document.getElementById('LJR_search_input');
    var LJR_searchBtn = document.getElementById('LJR_search_btn');
    var LJR_apiUrl = document.getElementById('LJR_api_url');
    var LJR_apiLink = document.getElementById('LJR_api_link');
    var LJR_menuTitle = document.getElementById('LJR_menu_title');
    var LJR_LABEL = { '汉堡': '汉堡和卷', '小食': '小食', '甜品': '甜品', '饮品': '饮品', '早餐': '早餐', '咖啡': '麦咖啡' };

    // 李嘉蕊：页面状态，pageSize 固定 12，首屏排成 4 列 3 行，与官网菜单页一致
    var LJR_state = { page: 1, pageSize: 12, category: '', keyword: '', categories: [] };

    // 李嘉蕊：支持首页分类入口 / 搜索框通过 URL 参数跳转，如 gallery.html?category=汉堡
    var LJR_query = new URLSearchParams(window.location.search);
    if (LJR_query.get('category')) LJR_state.category = LJR_query.get('category');
    // 李嘉蕊：无障碍进入时默认停在「汉堡和卷」，与官网菜单页首屏一致
    else if (!LJR_query.get('keyword')) LJR_state.category = '汉堡';
    if (LJR_query.get('keyword')) {
        LJR_state.keyword = LJR_query.get('keyword');
        if (LJR_input) LJR_input.value = LJR_state.keyword;
    }

    if (LJR_apiUrl) LJR_apiUrl.textContent = window.location.origin + '/api/menu/list';
    if (LJR_apiLink) LJR_apiLink.href = '/api/menu/list?page=1&pageSize=6';

    function LJR_esc(LJR_text) {
        var LJR_div = document.createElement('div');
        LJR_div.textContent = LJR_text == null ? '' : String(LJR_text);
        return LJR_div.innerHTML;
    }

    function LJR_day(LJR_value) {
        if (!LJR_value) return '—';
        return String(LJR_value).slice(0, 10);
    }

    // 李嘉蕊：渲染分类 Tab（全部 + 数据库统计出的分类）
    function LJR_renderTabs() {
        var LJR_order = ['汉堡', '饮品', '小食', '甜品', '早餐', '咖啡'];
        LJR_state.categories.sort(function (LJR_a, LJR_b) {
            var LJR_ia = LJR_order.indexOf(LJR_a.category);
            var LJR_ib = LJR_order.indexOf(LJR_b.category);
            return (LJR_ia < 0 ? 99 : LJR_ia) - (LJR_ib < 0 ? 99 : LJR_ib);
        });
        var LJR_all = [{ category: '', count: LJR_state.totalAll || '' }].concat(LJR_state.categories);
        LJR_tabs.innerHTML = '';
        LJR_all.forEach(function (LJR_cat) {
            var LJR_btn = document.createElement('button');
            LJR_btn.type = 'button';
            LJR_btn.className = 'LJR_tab' + (LJR_state.category === LJR_cat.category ? ' LJR_on' : '');
            LJR_btn.textContent = LJR_LABEL[LJR_cat.category] || LJR_cat.category || '全部';
            LJR_btn.addEventListener('click', function () {
                if (LJR_state.category === LJR_cat.category) return;
                LJR_state.category = LJR_cat.category;
                LJR_state.page = 1;
                LJR_load();
            });
            LJR_tabs.appendChild(LJR_btn);
        });
    }

    function LJR_renderPager(LJR_data) {
        LJR_pager.innerHTML = '';
        var LJR_make = function (LJR_text, LJR_page, LJR_disabled, LJR_on) {
            var LJR_b = document.createElement('button');
            LJR_b.type = 'button';
            LJR_b.textContent = LJR_text;
            if (LJR_disabled) LJR_b.disabled = true;
            if (LJR_on) LJR_b.className = 'LJR_on';
            LJR_b.addEventListener('click', function () {
                LJR_state.page = LJR_page;
                LJR_load();
            });
            LJR_pager.appendChild(LJR_b);
        };
        LJR_make('上一页', Math.max(1, LJR_data.page - 1), LJR_data.page <= 1, false);
        for (var LJR_i = 1; LJR_i <= LJR_data.totalPages; LJR_i++) {
            (function (LJR_n) {
                LJR_make(String(LJR_n), LJR_n, false, LJR_n === LJR_data.page);
            })(LJR_i);
        }
        LJR_make('下一页', Math.min(LJR_data.totalPages, LJR_data.page + 1), LJR_data.page >= LJR_data.totalPages, false);
        var LJR_info = document.createElement('button');
        LJR_info.type = 'button';
        LJR_info.className = 'LJR_pager_info';
        LJR_info.disabled = true;
        LJR_info.textContent = '第 ' + LJR_data.page + ' / ' + LJR_data.totalPages + ' 页';
        LJR_pager.appendChild(LJR_info);
    }

    function LJR_renderList(LJR_data) {
        LJR_grid.innerHTML = '';
        LJR_empty.hidden = LJR_data.list.length > 0;
        LJR_data.list.forEach(function (LJR_item) {
            var LJR_a = document.createElement('a');
            LJR_a.className = 'LJR_tile LJR_fade_in';
            LJR_a.href = 'detail.html?id=' + LJR_item.id;
            LJR_a.title = '查看「' + LJR_item.title + '」详情';

            var LJR_cover = document.createElement('div');
            LJR_cover.className = 'LJR_tile_cover';
            var LJR_img = document.createElement('img');
            LJR_img.src = LJR_item.img_url;
            LJR_img.alt = LJR_item.title;
            LJR_img.loading = 'lazy';
            var LJR_tag = document.createElement('span');
            LJR_tag.className = 'LJR_tile_tag';
            LJR_tag.textContent = LJR_item.category;
            LJR_cover.appendChild(LJR_img);
            LJR_cover.appendChild(LJR_tag);

            var LJR_body = document.createElement('div');
            LJR_body.className = 'LJR_tile_body';
            LJR_body.innerHTML =
                '<h3>' + LJR_esc(LJR_item.title) + '</h3>' +
                '<p>' + LJR_esc(LJR_item.description) + '</p>' +
                '<div class="LJR_tile_meta"><span>浏览量 <b>' + (LJR_item.views || 0) + '</b></span>' +
                '<span>' + LJR_day(LJR_item.create_time) + '</span></div>';

            LJR_a.appendChild(LJR_cover);
            LJR_a.appendChild(LJR_body);
            LJR_grid.appendChild(LJR_a);
        });
    }

    function LJR_load() {
        var LJR_url = '/api/menu/list?page=' + LJR_state.page + '&pageSize=' + LJR_state.pageSize;
        if (LJR_state.category) LJR_url += '&category=' + encodeURIComponent(LJR_state.category);
        if (LJR_state.keyword) LJR_url += '&keyword=' + encodeURIComponent(LJR_state.keyword);

        LJR_count.textContent = '正在加载……';
        fetch(LJR_url)
            .then(function (LJR_res) { return LJR_res.json(); })
            .then(function (LJR_json) {
                console.log('[menu] 列表接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_count.textContent = '接口返回异常：' + LJR_json.msg;
                    return;
                }
                var LJR_data = LJR_json.data;
                LJR_state.categories = LJR_data.categories;
                LJR_state.totalAll = LJR_data.categories.reduce(function (LJR_sum, LJR_c) {
                    return LJR_sum + Number(LJR_c.count);
                }, 0);
                LJR_count.innerHTML = '共 <b>' + LJR_data.total + '</b> 道餐品' +
                    (LJR_state.keyword ? '，关键词「' + LJR_esc(LJR_state.keyword) + '」' : '') +
                    (LJR_state.category ? '，分类「' + LJR_esc(LJR_state.category) + '」' : '');
                LJR_renderTabs();
                if (LJR_menuTitle) {
                    LJR_menuTitle.textContent = LJR_state.keyword ? '搜索结果'
                        : (LJR_state.category ? (LJR_LABEL[LJR_state.category] || LJR_state.category) : '全部餐品');
                }
                LJR_renderList(LJR_data);
                LJR_renderPager(LJR_data);
            })
            .catch(function (LJR_err) {
                console.error('[menu] 列表请求失败：', LJR_err);
                LJR_count.textContent = '请求失败：' + LJR_err.message + '（请确认后端与 MySQL 已启动）';
            });
    }

    // 李嘉蕊：搜索走同一个分页接口的 keyword 参数
    function LJR_doSearch() {
        LJR_state.keyword = LJR_input.value.trim();
        LJR_state.category = '';
        LJR_state.page = 1;
        LJR_load();
    }

    LJR_searchBtn.addEventListener('click', LJR_doSearch);
    LJR_input.addEventListener('keydown', function (LJR_e) {
        if (LJR_e.key === 'Enter') LJR_doSearch();
    });

    LJR_load();
})();
