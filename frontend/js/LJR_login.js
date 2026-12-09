/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：登录页表单校验 + 调用 POST /api/user/login，登录态写入 localStorage
 */
(function () {
    'use strict';

    var LJR_form = document.getElementById('LJR_login_form');
    var LJR_tip = document.getElementById('LJR_form_tip');
    var LJR_result = document.getElementById('LJR_result');
    var LJR_btn = document.getElementById('LJR_submit');
    var LJR_username = document.getElementById('LJR_username');
    var LJR_password = document.getElementById('LJR_password');

    function LJR_showTip(LJR_msg) {
        LJR_tip.textContent = LJR_msg || '';
        // 李嘉蕊：出现错误时让提示抖动一次，重新触发动画
        if (LJR_msg) {
            LJR_tip.classList.remove('LJR_tip_shake');
            void LJR_tip.offsetWidth;
            LJR_tip.classList.add('LJR_tip_shake');
        }
    }

    function LJR_showResult(LJR_msg, LJR_ok) {
        LJR_result.hidden = false;
        LJR_result.className = 'LJR_result ' + (LJR_ok ? 'LJR_ok' : 'LJR_bad');
        LJR_result.textContent = LJR_msg;
    }

    // 李嘉蕊：输入时就消除上一次的错误提示
    LJR_username.addEventListener('input', function () { LJR_showTip(''); });
    LJR_password.addEventListener('input', function () { LJR_showTip(''); });

    LJR_form.addEventListener('submit', function (LJR_e) {
        LJR_e.preventDefault();
        var LJR_name = LJR_username.value.trim();
        var LJR_pwd = LJR_password.value;

        if (!/^[A-Za-z0-9_]{4,20}$/.test(LJR_name)) {
            LJR_showTip('用户名需为 4-20 位字母、数字或下划线');
            LJR_username.focus();
            return;
        }
        if (LJR_pwd.length < 6) {
            LJR_showTip('密码至少 6 位');
            LJR_password.focus();
            return;
        }

        LJR_btn.disabled = true;
        LJR_btn.textContent = '登录中……';
        LJR_showTip('');

        fetch('/api/user/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: LJR_name, password: LJR_pwd })
        })
            .then(function (LJR_res) { return LJR_res.json(); })
            .then(function (LJR_json) {
                console.log('[login] 接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_showResult('登录失败：' + LJR_json.msg, false);
                    return;
                }
                window.LJR_AUTH.save(LJR_json.data.token, LJR_json.data.user);
                LJR_showResult('登录成功，欢迎你，' + LJR_json.data.user.nickname + '！正在进入个人中心……', true);
                window.setTimeout(function () {
                    window.location.href = 'profile.html';
                }, 900);
            })
            .catch(function (LJR_err) {
                console.error('[login] 请求失败：', LJR_err);
                LJR_showResult('请求失败：' + LJR_err.message + '（请确认后端已启动）', false);
            })
            .finally(function () {
                LJR_btn.disabled = false;
                LJR_btn.textContent = '登录';
            });
    });
})();
