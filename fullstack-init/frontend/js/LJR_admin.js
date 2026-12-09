/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台管理页，菜单/优惠/用户三实体 CRUD + 搜索 + 分页 + Canvas 统计图
 */
(function () {
    'use strict';

    var LJR_TOKEN = window.LJR_AUTH.getToken();
    var LJR_USER = window.LJR_AUTH.getUser();
    if (!LJR_TOKEN) {
        window.location.href = 'login.html';
        return;
    }
    if (!LJR_USER || LJR_USER.role !== 'admin') {
        document.getElementById('LJR_deny').hidden = false;
        return;
    }

    document.getElementById('LJR_admin_who').textContent = LJR_USER.nickname + '（管理员）';
    document.getElementById('LJR_admin_body').hidden = false;

    var LJR_state = { entity: 'menu', page: 1, pageSize: 6, keyword: '' };
    var LJR_rows = [];
    var LJR_modalRow = null;
    var LJR_chartData = [];

    var LJR_toast = document.getElementById('LJR_toast');
    var LJR_tableHead = document.getElementById('LJR_thead');
    var LJR_tableBody = document.getElementById('LJR_tbody');
    var LJR_pager = document.getElementById('LJR_admin_pager');
    var LJR_count = document.getElementById('LJR_admin_count');
    var LJR_search = document.getElementById('LJR_admin_search');
    var LJR_modalMask = document.getElementById('LJR_modal_mask');

    function LJR_esc(LJR_text) {
        var LJR_d = document.createElement('div');
        LJR_d.textContent = LJR_text == null ? '' : String(LJR_text);
        return LJR_d.innerHTML;
    }

    function LJR_tip(LJR_msg, LJR_bad) {
        LJR_toast.textContent = LJR_msg;
        LJR_toast.className = 'LJR_toast LJR_show' + (LJR_bad ? ' LJR_toast_err' : '');
        window.clearTimeout(LJR_tip.timer);
        LJR_tip.timer = window.setTimeout(function () {
            LJR_toast.className = 'LJR_toast';
        }, 2400);
    }

    function LJR_time(LJR_value) {
        if (!LJR_value) return '—';
        var LJR_d = new Date(LJR_value);
        if (isNaN(LJR_d.getTime())) return String(LJR_value);
        var LJR_p = function (LJR_n) { return LJR_n < 10 ? '0' + LJR_n : '' + LJR_n; };
        return LJR_d.getFullYear() + '-' + LJR_p(LJR_d.getMonth() + 1) + '-' + LJR_p(LJR_d.getDate()) +
            ' ' + LJR_p(LJR_d.getHours()) + ':' + LJR_p(LJR_d.getMinutes());
    }

    function LJR_toInputTime(LJR_value) {
        if (!LJR_value) return '';
        var LJR_d = new Date(LJR_value);
        if (isNaN(LJR_d.getTime())) return String(LJR_value).slice(0, 16).replace(' ', 'T');
        var LJR_p = function (LJR_n) { return LJR_n < 10 ? '0' + LJR_n : '' + LJR_n; };
        return LJR_d.getFullYear() + '-' + LJR_p(LJR_d.getMonth() + 1) + '-' + LJR_p(LJR_d.getDate()) +
            'T' + LJR_p(LJR_d.getHours()) + ':' + LJR_p(LJR_d.getMinutes());
    }

    // 李嘉蕊：三个实体的表格列与表单字段集中配置
    var LJR_SCHEMA = {
        menu: {
            name: '菜单',
            api: 'menu',
            columns: [
                { label: 'ID', render: function (LJR_r) { return '#' + LJR_r.id; } },
                { label: '图片', render: function (LJR_r) { return '<img class="LJR_thumb" src="' + LJR_esc(LJR_r.img_url) + '" alt="' + LJR_esc(LJR_r.title) + '">'; } },
                { label: '名称', render: function (LJR_r) { return '<b>' + LJR_esc(LJR_r.title) + '</b>'; } },
                { label: '分类', render: function (LJR_r) { return '<span class="LJR_badge LJR_badge_ok">' + LJR_esc(LJR_r.category) + '</span>'; } },
                { label: '价格', render: function (LJR_r) { return '¥' + Number(LJR_r.price || 0).toFixed(2); } },
                { label: '浏览量', render: function (LJR_r) { return LJR_r.views; } },
                { label: '上架时间', render: function (LJR_r) { return LJR_time(LJR_r.create_time).slice(0, 10); } }
            ],
            fields: [
                { key: 'title', label: '餐品名称', required: true },
                { key: 'category', label: '分类', required: true },
                { key: 'price', label: '价格（元）', type: 'number', step: '0.01' },
                { key: 'img_url', label: '图片地址', span2: true },
                { key: 'views', label: '浏览量', type: 'number' },
                { key: 'description', label: '描述', type: 'textarea', span2: true }
            ],
            defaults: { title: '', category: '汉堡', price: 0, img_url: 'images/LJR_gallery_1.jpg', views: 0, description: '' }
        },
        offers: {
            name: '优惠',
            api: 'offers',
            columns: [
                { label: 'ID', render: function (LJR_r) { return '#' + LJR_r.id; } },
                { label: '标题', render: function (LJR_r) { return '<b>' + LJR_esc(LJR_r.title) + '</b><br><span style="color:#9b8672">' + LJR_esc(LJR_r.summary) + '</span>'; } },
                { label: '来源', render: function (LJR_r) { return LJR_esc(LJR_r.source); } },
                { label: '发布时间', render: function (LJR_r) { return LJR_time(LJR_r.publish_time); } }
            ],
            fields: [
                { key: 'title', label: '优惠标题', required: true, span2: true },
                { key: 'source', label: '来源' },
                { key: 'publish_time', label: '发布时间', type: 'datetime-local' },
                { key: 'summary', label: '摘要', type: 'textarea', span2: true },
                { key: 'content', label: '正文', type: 'textarea', span2: true }
            ],
            defaults: { title: '', source: '麦当劳中国', publish_time: '', summary: '', content: '' }
        },
        users: {
            name: '用户',
            api: 'users',
            columns: [
                { label: 'ID', render: function (LJR_r) { return '#' + LJR_r.id; } },
                { label: '用户名', render: function (LJR_r) { return '<b>' + LJR_esc(LJR_r.username) + '</b>'; } },
                { label: '昵称', render: function (LJR_r) { return LJR_esc(LJR_r.nickname); } },
                { label: '角色', render: function (LJR_r) { return '<span class="LJR_badge ' + (LJR_r.role === 'admin' ? 'LJR_badge_admin' : 'LJR_badge_ok') + '">' + LJR_esc(LJR_r.role) + '</span>'; } },
                { label: '状态', render: function (LJR_r) { return LJR_r.status === 1 ? '<span class="LJR_badge LJR_badge_ok">正常</span>' : '<span class="LJR_badge LJR_badge_off">禁用</span>'; } },
                { label: '最后登录', render: function (LJR_r) { return LJR_time(LJR_r.last_login); } }
            ],
            fields: [
                { key: 'username', label: '用户名', required: true, onlyCreate: true },
                { key: 'password', label: '初始密码', type: 'password', onlyCreate: true },
                { key: 'nickname', label: '昵称', required: true },
                { key: 'phone', label: '手机号' },
                { key: 'email', label: '邮箱', span2: true },
                { key: 'role', label: '角色', type: 'select', options: [['user', '普通用户'], ['admin', '管理员']] },
                { key: 'status', label: '状态', type: 'select', options: [['1', '正常'], ['0', '禁用']] }
            ],
            defaults: { username: '', password: '', nickname: '', phone: '', email: '', role: 'user', status: '1' }
        }
    };

    // ==================== 统计与图表 ====================
    function LJR_ease(LJR_t) {
        return 1 - Math.pow(1 - LJR_t, 3);
    }

    function LJR_drawChart() {
        var LJR_canvas = document.getElementById('LJR_chart');
        if (!LJR_canvas || !LJR_canvas.getContext) return;
        var LJR_box = LJR_canvas.getBoundingClientRect();
        if (LJR_box.width < 10) {
            window.setTimeout(LJR_drawChart, 120);
            return;
        }
        var LJR_dpr = Math.min(window.devicePixelRatio || 1, 2);
        LJR_canvas.width = Math.round(LJR_box.width * LJR_dpr);
        LJR_canvas.height = Math.round(LJR_box.height * LJR_dpr);
        var LJR_ctx = LJR_canvas.getContext('2d');
        LJR_ctx.setTransform(LJR_dpr, 0, 0, LJR_dpr, 0, 0);

        var LJR_w = LJR_box.width;
        var LJR_h = LJR_box.height;
        var LJR_padL = 46;
        var LJR_padR = 14;
        var LJR_padT = 18;
        var LJR_padB = 40;
        var LJR_data = LJR_chartData;
        var LJR_max = 1;
        LJR_data.forEach(function (LJR_d) { LJR_max = Math.max(LJR_max, LJR_d.value); });
        LJR_max = Math.ceil(LJR_max / 1000) * 1000;

        var LJR_start = 0;
        var LJR_duration = 700;

        function LJR_frame(LJR_now) {
            if (!LJR_start) LJR_start = LJR_now;
            var LJR_t = Math.min(1, (LJR_now - LJR_start) / LJR_duration);
            var LJR_k = LJR_ease(LJR_t);
            LJR_ctx.clearRect(0, 0, LJR_w, LJR_h);

            // 网格与 Y 轴刻度
            LJR_ctx.strokeStyle = 'rgba(160,110,60,.16)';
            LJR_ctx.fillStyle = '#9b8672';
            LJR_ctx.font = '11px Consolas, monospace';
            LJR_ctx.textAlign = 'right';
            LJR_ctx.textBaseline = 'middle';
            for (var LJR_g = 0; LJR_g <= 4; LJR_g++) {
                var LJR_gy = LJR_padT + (LJR_h - LJR_padT - LJR_padB) * LJR_g / 4;
                LJR_ctx.beginPath();
                LJR_ctx.moveTo(LJR_padL, LJR_gy);
                LJR_ctx.lineTo(LJR_w - LJR_padR, LJR_gy);
                LJR_ctx.stroke();
                LJR_ctx.fillText(Math.round(LJR_max * (1 - LJR_g / 4)), LJR_padL - 8, LJR_gy);
            }

            if (!LJR_data.length) {
                LJR_ctx.fillStyle = '#9b8672';
                LJR_ctx.font = '13px "Microsoft YaHei", sans-serif';
                LJR_ctx.textAlign = 'center';
                LJR_ctx.fillText('暂无统计数据', LJR_w / 2, LJR_h / 2);
                return;
            }

            var LJR_plotW = LJR_w - LJR_padL - LJR_padR;
            var LJR_plotH = LJR_h - LJR_padT - LJR_padB;
            var LJR_slot = LJR_plotW / LJR_data.length;
            var LJR_barW = Math.min(46, LJR_slot * 0.52);

            LJR_data.forEach(function (LJR_d, LJR_i) {
                var LJR_x = LJR_padL + LJR_slot * (LJR_i + 0.5);
                var LJR_ratio = LJR_d.value / LJR_max;
                var LJR_barH = LJR_plotH * LJR_ratio * LJR_k;
                var LJR_y = LJR_padT + LJR_plotH - LJR_barH;

                var LJR_grad = LJR_ctx.createLinearGradient(0, LJR_y, 0, LJR_padT + LJR_plotH);
                LJR_grad.addColorStop(0, '#ffc72c');
                LJR_grad.addColorStop(1, '#da291c');
                LJR_ctx.fillStyle = LJR_grad;
                LJR_ctx.beginPath();
                if (LJR_ctx.roundRect) {
                    LJR_ctx.roundRect(LJR_x - LJR_barW / 2, LJR_y, LJR_barW, LJR_barH, [6, 6, 0, 0]);
                } else {
                    LJR_ctx.rect(LJR_x - LJR_barW / 2, LJR_y, LJR_barW, LJR_barH);
                }
                LJR_ctx.fill();

                LJR_ctx.fillStyle = '#8f140c';
                LJR_ctx.font = 'bold 11.5px Consolas, monospace';
                LJR_ctx.textAlign = 'center';
                LJR_ctx.textBaseline = 'bottom';
                LJR_ctx.fillText(Math.round(LJR_d.value * LJR_k), LJR_x, LJR_y - 4);

                LJR_ctx.fillStyle = '#7d6a5a';
                LJR_ctx.font = '12px "Microsoft YaHei", sans-serif';
                LJR_ctx.textBaseline = 'top';
                LJR_ctx.fillText(LJR_d.name, LJR_x, LJR_padT + LJR_plotH + 10);
            });

            if (LJR_t < 1) {
                window.requestAnimationFrame(LJR_frame);
            }
        }
        window.requestAnimationFrame(LJR_frame);
    }

    function LJR_loadStats() {
        window.LJR_AUTH.fetch('/api/admin/stat/overview')
            .then(function (LJR_json) {
                console.log('[admin] 统计接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_tip('统计数据失败：' + LJR_json.msg, true);
                    return;
                }
                var LJR_d = LJR_json.data;
                document.getElementById('LJR_stat_menu').textContent = LJR_d.menuCount;
                document.getElementById('LJR_stat_views').textContent = Number(LJR_d.menuViews).toLocaleString('zh-CN');
                document.getElementById('LJR_stat_offers').textContent = LJR_d.offersCount;
                document.getElementById('LJR_stat_users').textContent = LJR_d.userCount;
                LJR_chartData = LJR_d.categories.map(function (LJR_c) {
                    return { name: LJR_c.name, value: Number(LJR_c.views), count: LJR_c.count };
                });
                document.getElementById('LJR_month_info').textContent = LJR_d.months.length
                    ? '近 6 个月优惠发布：' + LJR_d.months.map(function (LJR_m) { return LJR_m.month + '（' + LJR_m.count + '）'; }).join(' · ')
                    : '近 6 个月暂无优惠数据';
                LJR_drawChart();
            })
            .catch(function (LJR_err) {
                console.error('[admin] 统计失败：', LJR_err);
                LJR_tip('统计数据失败：' + LJR_err.message, true);
            });
    }

    // ==================== 列表 ====================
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
                LJR_loadList();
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
    }

    function LJR_renderTable() {
        var LJR_schema = LJR_SCHEMA[LJR_state.entity];
        var LJR_cols = LJR_schema.columns.concat([{
            label: '操作',
            cls: 'LJR_td_actions',
            render: function (LJR_r) {
                return '<button class="LJR_btn_small" data-act="edit" data-id="' + LJR_r.id + '">编辑</button>' +
                    '<button class="LJR_btn_small LJR_del" data-act="del" data-id="' + LJR_r.id + '">删除</button>';
            }
        }]);
        LJR_tableHead.innerHTML = '<tr>' + LJR_cols.map(function (LJR_c) {
            return '<th>' + LJR_c.label + '</th>';
        }).join('') + '</tr>';

        if (!LJR_rows.length) {
            LJR_tableBody.innerHTML = '<tr><td colspan="' + LJR_cols.length + '" class="LJR_empty">没有匹配的数据</td></tr>';
            return;
        }
        LJR_tableBody.innerHTML = LJR_rows.map(function (LJR_r) {
            return '<tr>' + LJR_cols.map(function (LJR_c) {
                return '<td class="' + (LJR_c.cls || '') + '">' + LJR_c.render(LJR_r) + '</td>';
            }).join('') + '</tr>';
        }).join('');
    }

    function LJR_loadList() {
        var LJR_schema = LJR_SCHEMA[LJR_state.entity];
        var LJR_url = '/api/admin/' + LJR_schema.api + '?page=' + LJR_state.page + '&pageSize=' + LJR_state.pageSize +
            (LJR_state.keyword ? '&keyword=' + encodeURIComponent(LJR_state.keyword) : '');
        LJR_count.textContent = '加载中……';
        window.LJR_AUTH.fetch(LJR_url)
            .then(function (LJR_json) {
                console.log('[admin] 列表接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_count.textContent = '加载失败：' + LJR_json.msg;
                    return;
                }
                LJR_rows = LJR_json.data.list;
                LJR_count.innerHTML = '共 <b>' + LJR_json.data.total + '</b> 条' + (LJR_state.keyword ? '，关键词「' + LJR_esc(LJR_state.keyword) + '」' : '');
                LJR_renderTable();
                LJR_renderPager(LJR_json.data);
            })
            .catch(function (LJR_err) {
                console.error('[admin] 列表失败：', LJR_err);
                LJR_count.textContent = '加载失败：' + LJR_err.message;
            });
    }

    // ==================== 弹窗表单 ====================
    function LJR_fieldHtml(LJR_field, LJR_value) {
        var LJR_id = 'LJR_f_' + LJR_field.key;
        var LJR_disabled = LJR_field.onlyCreate && LJR_modalRow ? ' disabled' : '';
        var LJR_wrapClass = LJR_field.span2 ? 'LJR_span2' : '';
        var LJR_label = '<label for="' + LJR_id + '">' + LJR_field.label + (LJR_field.required ? ' *' : '') + '</label>';
        var LJR_control;
        if (LJR_field.type === 'textarea') {
            LJR_control = '<textarea id="' + LJR_id + '"' + LJR_disabled + '>' + LJR_esc(LJR_value) + '</textarea>';
        } else if (LJR_field.type === 'select') {
            LJR_control = '<select id="' + LJR_id + '"' + LJR_disabled + '>' + LJR_field.options.map(function (LJR_opt) {
                return '<option value="' + LJR_opt[0] + '"' + (String(LJR_value) === LJR_opt[0] ? ' selected' : '') + '>' + LJR_opt[1] + '</option>';
            }).join('') + '</select>';
        } else {
            var LJR_type = LJR_field.type || 'text';
            LJR_control = '<input id="' + LJR_id + '" type="' + LJR_type + '" value="' + LJR_esc(LJR_value) + '"' + LJR_disabled + '>';
        }
        return '<div class="' + LJR_wrapClass + '">' + LJR_label + LJR_control + '</div>';
    }

    function LJR_openModal(LJR_row) {
        LJR_modalRow = LJR_row || null;
        var LJR_schema = LJR_SCHEMA[LJR_state.entity];
        var LJR_body = document.getElementById('LJR_modal_body');
        document.getElementById('LJR_modal_title').textContent =
            (LJR_modalRow ? '编辑' : '新增') + LJR_schema.name;

        LJR_body.innerHTML = LJR_schema.fields
            .filter(function (LJR_f) { return !(LJR_f.onlyCreate && LJR_modalRow && LJR_f.key === 'password'); })
            .map(function (LJR_f) {
                var LJR_val;
                if (LJR_modalRow) {
                    LJR_val = LJR_modalRow[LJR_f.key];
                } else {
                    LJR_val = LJR_schema.defaults[LJR_f.key];
                }
                if (LJR_f.key === 'publish_time' && LJR_val) {
                    LJR_val = LJR_toInputTime(LJR_val);
                }
                return LJR_fieldHtml(LJR_f, LJR_val == null ? '' : LJR_val);
            }).join('');

        LJR_modalMask.hidden = false;
    }

    function LJR_closeModal() {
        LJR_modalMask.hidden = true;
        LJR_modalRow = null;
    }

    function LJR_submitModal(LJR_e) {
        LJR_e.preventDefault();
        var LJR_schema = LJR_SCHEMA[LJR_state.entity];
        var LJR_body = {};
        var LJR_missing = '';

        LJR_schema.fields.forEach(function (LJR_f) {
            if (LJR_f.onlyCreate && LJR_modalRow && LJR_f.key === 'password') return;
            var LJR_el = document.getElementById('LJR_f_' + LJR_f.key);
            if (!LJR_el) return;
            var LJR_val = LJR_el.value;
            if (LJR_f.required && !String(LJR_val).trim()) {
                LJR_missing = LJR_f.label;
            }
            LJR_body[LJR_f.key] = LJR_f.type === 'number' ? Number(LJR_val || 0) : LJR_val;
        });

        if (LJR_missing) {
            LJR_tip('请填写：' + LJR_missing, true);
            return;
        }
        if (!LJR_modalRow && LJR_state.entity === 'users' && String(LJR_body.password || '').length < 6) {
            LJR_tip('初始密码至少 6 位', true);
            return;
        }

        var LJR_url = '/api/admin/' + LJR_schema.api + (LJR_modalRow ? '/' + LJR_modalRow.id : '');
        var LJR_method = LJR_modalRow ? 'PUT' : 'POST';
        var LJR_submitBtn = document.getElementById('LJR_modal_submit');
        LJR_submitBtn.disabled = true;
        LJR_submitBtn.textContent = '保存中……';

        window.LJR_AUTH.fetch(LJR_url, {
            method: LJR_method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(LJR_body)
        })
            .then(function (LJR_json) {
                console.log('[admin] 保存返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_tip('保存失败：' + LJR_json.msg, true);
                    return;
                }
                LJR_closeModal();
                LJR_tip(LJR_json.msg);
                LJR_state.page = 1;
                LJR_loadList();
                LJR_loadStats();
            })
            .catch(function (LJR_err) {
                console.error('[admin] 保存失败：', LJR_err);
                LJR_tip('保存失败：' + LJR_err.message, true);
            })
            .finally(function () {
                LJR_submitBtn.disabled = false;
                LJR_submitBtn.textContent = '保存';
            });
    }

    // ==================== 事件绑定 ====================
    document.querySelectorAll('.LJR_admin_tabs .LJR_tab').forEach(function (LJR_btn) {
        LJR_btn.addEventListener('click', function () {
            LJR_closeModal();
            document.querySelectorAll('.LJR_admin_tabs .LJR_tab').forEach(function (LJR_b) {
                LJR_b.classList.remove('LJR_on');
            });
            LJR_btn.classList.add('LJR_on');
            LJR_state.entity = LJR_btn.getAttribute('data-entity');
            LJR_state.page = 1;
            LJR_state.keyword = '';
            LJR_search.value = '';
            document.getElementById('LJR_add_btn').textContent = '+ 新增' + LJR_SCHEMA[LJR_state.entity].name;
            LJR_loadList();
        });
    });

    document.getElementById('LJR_add_btn').addEventListener('click', function () {
        LJR_openModal(null);
    });

    LJR_tableBody.addEventListener('click', function (LJR_e) {
        var LJR_target = LJR_e.target;
        if (LJR_target.tagName !== 'BUTTON') return;
        var LJR_id = Number(LJR_target.getAttribute('data-id'));
        var LJR_row = LJR_rows.filter(function (LJR_r) { return Number(LJR_r.id) === LJR_id; })[0];
        if (!LJR_row) return;

        if (LJR_target.getAttribute('data-act') === 'edit') {
            LJR_openModal(LJR_row);
            return;
        }
        if (!window.confirm('确定删除「' + (LJR_row.title || LJR_row.nickname || ('#' + LJR_id)) + '」吗？')) return;
        window.LJR_AUTH.fetch('/api/admin/' + LJR_SCHEMA[LJR_state.entity].api + '/' + LJR_id, { method: 'DELETE' })
            .then(function (LJR_json) {
                console.log('[admin] 删除返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_tip('删除失败：' + LJR_json.msg, true);
                    return;
                }
                LJR_tip(LJR_json.msg);
                LJR_loadList();
                LJR_loadStats();
            })
            .catch(function (LJR_err) {
                console.error('[admin] 删除失败：', LJR_err);
                LJR_tip('删除失败：' + LJR_err.message, true);
            });
    });

    function LJR_doSearch() {
        LJR_state.keyword = LJR_search.value.trim();
        LJR_state.page = 1;
        LJR_loadList();
    }
    document.getElementById('LJR_admin_search_btn').addEventListener('click', LJR_doSearch);
    LJR_search.addEventListener('keydown', function (LJR_e) {
        if (LJR_e.key === 'Enter') LJR_doSearch();
    });

    document.getElementById('LJR_refresh').addEventListener('click', function () {
        LJR_loadStats();
        LJR_loadList();
        LJR_tip('已刷新');
    });

    document.getElementById('LJR_modal_close').addEventListener('click', LJR_closeModal);
    document.getElementById('LJR_modal_cancel').addEventListener('click', LJR_closeModal);
    LJR_modalMask.addEventListener('click', function (LJR_e) {
        if (LJR_e.target === LJR_modalMask) LJR_closeModal();
    });
    document.getElementById('LJR_modal_form').addEventListener('submit', LJR_submitModal);

    window.addEventListener('resize', function () {
        window.clearTimeout(LJR_drawChart.timer);
        LJR_drawChart.timer = window.setTimeout(LJR_drawChart, 160);
    });

    document.getElementById('LJR_add_btn').textContent = '+ 新增菜单';
    LJR_loadStats();
    LJR_loadList();
})();
