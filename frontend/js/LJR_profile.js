/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：个人中心，校验登录态 → 读取资料 → 修改昵称/手机/邮箱 → 退出登录
 */
(function () {
    'use strict';

    var LJR_loading = document.getElementById('LJR_loading');
    var LJR_profile = document.getElementById('LJR_profile');
    var LJR_toast = document.getElementById('LJR_toast');
    var LJR_form = document.getElementById('LJR_profile_form');
    var LJR_tip = document.getElementById('LJR_form_tip');
    var LJR_result = document.getElementById('LJR_result');
    var LJR_save = document.getElementById('LJR_save');

    // 李嘉蕊：没登录直接回登录页，登录后由用户在导航里点回个人中心
    if (!window.LJR_AUTH.getToken()) {
        window.location.href = 'login.html';
        return;
    }

    function LJR_tipShow(LJR_msg, LJR_bad) {
        LJR_toast.textContent = LJR_msg;
        LJR_toast.className = 'LJR_toast LJR_show' + (LJR_bad ? ' LJR_toast_err' : '');
        window.clearTimeout(LJR_tipShow.timer);
        LJR_tipShow.timer = window.setTimeout(function () {
            LJR_toast.className = 'LJR_toast';
        }, 2400);
    }

    function LJR_time(LJR_value) {
        if (!LJR_value) return '—';
        var LJR_d = new Date(LJR_value);
        if (isNaN(LJR_d.getTime())) return String(LJR_value).slice(0, 16).replace('T', ' ');
        var LJR_p = function (LJR_n) { return LJR_n < 10 ? '0' + LJR_n : '' + LJR_n; };
        return LJR_d.getFullYear() + '-' + LJR_p(LJR_d.getMonth() + 1) + '-' + LJR_p(LJR_d.getDate()) +
            ' ' + LJR_p(LJR_d.getHours()) + ':' + LJR_p(LJR_d.getMinutes());
    }

    function LJR_render(LJR_user) {
        document.getElementById('LJR_avatar').textContent = (LJR_user.nickname || LJR_user.username || '会').slice(0, 1);
        document.getElementById('LJR_nickname_show').textContent = LJR_user.nickname;
        document.getElementById('LJR_username_show').textContent = '@' + LJR_user.username;

        var LJR_role = document.getElementById('LJR_role_show');
        LJR_role.textContent = LJR_user.role === 'admin' ? '管理员' : '普通会员';
        LJR_role.className = 'LJR_badge ' + (LJR_user.role === 'admin' ? 'LJR_badge_admin' : 'LJR_badge_ok');

        document.getElementById('LJR_info_id').textContent = '#' + LJR_user.id;
        document.getElementById('LJR_info_username').textContent = LJR_user.username;
        document.getElementById('LJR_info_role').textContent = LJR_user.role === 'admin' ? 'admin（管理员）' : 'user（普通用户）';
        document.getElementById('LJR_info_status').textContent = LJR_user.status === 1 ? '正常' : '已禁用';
        document.getElementById('LJR_info_create').textContent = LJR_time(LJR_user.create_time);
        document.getElementById('LJR_info_login').textContent = LJR_time(LJR_user.last_login);

        document.getElementById('LJR_edit_nickname').value = LJR_user.nickname || '';
        document.getElementById('LJR_edit_phone').value = LJR_user.phone || '';
        document.getElementById('LJR_edit_email').value = LJR_user.email || '';

        if (LJR_user.role === 'admin') {
            document.getElementById('LJR_admin_entry').hidden = false;
        }
        LJR_loading.hidden = true;
        LJR_profile.hidden = false;
        LJR_profile.classList.add('LJR_fade_in');
        window.LJR_AUTH.save(window.LJR_AUTH.getToken(), LJR_user);
    }

    window.LJR_AUTH.fetch('/api/user/profile')
        .then(function (LJR_json) {
            console.log('[profile] 接口返回：', LJR_json);
            if (LJR_json.code !== 0) {
                LJR_loading.textContent = '读取资料失败：' + LJR_json.msg;
                return;
            }
            LJR_render(LJR_json.data);
        })
        .catch(function (LJR_err) {
            console.error('[profile] 请求失败：', LJR_err);
            LJR_loading.textContent = '请求失败：' + LJR_err.message;
        });

    // 李嘉蕊：我的订单——按状态筛选，GET /api/order/list（需登录）
    var LJR_orderBox = document.getElementById('LJR_order_list');
    var LJR_orderTabs = document.getElementById('LJR_order_tabs');

    function LJR_orderStatus(LJR_status) {
        if (LJR_status === 'paid') return { text: '待取餐', cls: 'LJR_badge_ok' };
        if (LJR_status === 'done') return { text: '已完成', cls: 'LJR_badge_admin' };
        return { text: '已取消', cls: 'LJR_badge_off' };
    }

    function LJR_loadOrders(LJR_status) {
        if (!LJR_orderBox) return;
        LJR_orderBox.innerHTML = '<p class="LJR_hint">正在加载订单……</p>';
        window.LJR_AUTH.fetch('/api/order/list?page=1&pageSize=5' + (LJR_status ? '&status=' + encodeURIComponent(LJR_status) : ''))
            .then(function (LJR_json) {
                console.log('[profile] 订单接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_orderBox.innerHTML = '<p class="LJR_hint">订单加载失败：' + LJR_json.msg + '</p>';
                    return;
                }
                var LJR_list = LJR_json.data.list || [];
                if (!LJR_list.length) {
                    LJR_orderBox.innerHTML = '<p class="LJR_hint">暂无订单，去菜单图鉴点一份吧。</p>';
                    return;
                }
                LJR_orderBox.innerHTML = '';
                LJR_list.forEach(function (LJR_order) {
                    var LJR_st = LJR_orderStatus(LJR_order.status);
                    var LJR_goods = (LJR_order.items || []).map(function (LJR_it) {
                        return (LJR_it.title || '餐品') + ' ×' + (LJR_it.count || 1);
                    }).join('、');
                    var LJR_item = document.createElement('article');
                    LJR_item.className = 'LJR_order_item';
                    LJR_item.innerHTML =
                        '<div class="LJR_order_top"><h4>订单 #' + LJR_order.id + '</h4>' +
                        '<time>' + LJR_time(LJR_order.create_time) + '</time></div>' +
                        '<p class="LJR_order_goods">' + LJR_goods + '</p>' +
                        '<div class="LJR_order_bottom"><span class="LJR_badge ' + LJR_st.cls + '">' + LJR_st.text + '</span>' +
                        '<span>实付 <b class="LJR_order_amount">¥' + Number(LJR_order.amount).toFixed(2) + '</b></span></div>';
                    LJR_orderBox.appendChild(LJR_item);
                });
            })
            .catch(function (LJR_err) {
                console.error('[profile] 订单请求失败：', LJR_err);
                LJR_orderBox.innerHTML = '<p class="LJR_hint">订单请求失败：' + LJR_err.message + '</p>';
            });
    }

    if (LJR_orderTabs) {
        LJR_orderTabs.addEventListener('click', function (LJR_e) {
            var LJR_btn = LJR_e.target.closest('.LJR_tab');
            if (!LJR_btn) return;
            var LJR_all = LJR_orderTabs.querySelectorAll('.LJR_tab');
            for (var LJR_i = 0; LJR_i < LJR_all.length; LJR_i++) {
                LJR_all[LJR_i].classList.toggle('LJR_on', LJR_all[LJR_i] === LJR_btn);
            }
            LJR_loadOrders(LJR_btn.getAttribute('data-status') || '');
        });
    }
    LJR_loadOrders('');

    LJR_form.addEventListener('submit', function (LJR_e) {
        LJR_e.preventDefault();
        var LJR_nickname = document.getElementById('LJR_edit_nickname').value.trim();
        var LJR_phone = document.getElementById('LJR_edit_phone').value.trim();
        var LJR_email = document.getElementById('LJR_edit_email').value.trim();

        if (LJR_nickname.length < 2 || LJR_nickname.length > 20) {
            LJR_tip.textContent = '昵称需为 2-20 个字符';
            return;
        }
        if (LJR_phone && !/^1\d{10}$/.test(LJR_phone)) {
            LJR_tip.textContent = '手机号格式不正确';
            return;
        }
        if (LJR_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(LJR_email)) {
            LJR_tip.textContent = '邮箱格式不正确';
            return;
        }
        LJR_tip.textContent = '';
        LJR_save.disabled = true;
        LJR_save.textContent = '保存中……';

        window.LJR_AUTH.fetch('/api/user/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nickname: LJR_nickname, phone: LJR_phone, email: LJR_email })
        })
            .then(function (LJR_json) {
                console.log('[profile] 保存返回：', LJR_json);
                LJR_result.hidden = false;
                if (LJR_json.code !== 0) {
                    LJR_result.className = 'LJR_result LJR_bad';
                    LJR_result.textContent = '保存失败：' + LJR_json.msg;
                    return;
                }
                LJR_result.className = 'LJR_result LJR_ok';
                LJR_result.textContent = '资料已保存。';
                LJR_render(LJR_json.data);
                LJR_tipShow('资料已保存');
            })
            .catch(function (LJR_err) {
                console.error('[profile] 保存失败：', LJR_err);
                LJR_tipShow('保存失败：' + LJR_err.message, true);
            })
            .finally(function () {
                LJR_save.disabled = false;
                LJR_save.textContent = '保存修改';
            });
    });

    document.getElementById('LJR_logout').addEventListener('click', function () {
        window.LJR_AUTH.clear();
        LJR_tipShow('已退出登录');
        window.setTimeout(function () {
            window.location.href = 'login.html';
        }, 700);
    });
})();
