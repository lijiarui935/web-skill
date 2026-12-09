/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：注册页前端校验 + POST /api/user/register，成功后跳转登录页
 */
(function () {
    'use strict';

    var LJR_form = document.getElementById('LJR_reg_form');
    var LJR_tip = document.getElementById('LJR_form_tip');
    var LJR_result = document.getElementById('LJR_result');
    var LJR_btn = document.getElementById('LJR_submit');
    var LJR_username = document.getElementById('LJR_username');
    var LJR_nickname = document.getElementById('LJR_nickname');
    var LJR_password = document.getElementById('LJR_password');
    var LJR_password2 = document.getElementById('LJR_password2');
    var LJR_phone = document.getElementById('LJR_phone');

    function LJR_showTip(LJR_msg) {
        LJR_tip.textContent = LJR_msg || '';
        // 李嘉蕊：出现错误时让提示抖动一次，重新触发动画
        if (LJR_msg) {
            LJR_tip.classList.remove('LJR_tip_shake');
            void LJR_tip.offsetWidth;
            LJR_tip.classList.add('LJR_tip_shake');
        }
    }

    [LJR_username, LJR_nickname, LJR_password, LJR_password2, LJR_phone].forEach(function (LJR_el) {
        LJR_el.addEventListener('input', function () { LJR_showTip(''); });
    });

    // 李嘉蕊：前端先校验一遍，后端还会再校验一遍，双重保险
    function LJR_check() {
        var LJR_name = LJR_username.value.trim();
        var LJR_nick = LJR_nickname.value.trim();
        var LJR_pwd = LJR_password.value;
        var LJR_phoneVal = LJR_phone.value.trim();

        if (!/^[A-Za-z0-9_]{4,20}$/.test(LJR_name)) {
            LJR_showTip('用户名需为 4-20 位字母、数字或下划线');
            return null;
        }
        if (LJR_nick && (LJR_nick.length < 2 || LJR_nick.length > 20)) {
            LJR_showTip('昵称需为 2-20 个字符');
            return null;
        }
        if (LJR_pwd.length < 6 || LJR_pwd.length > 32) {
            LJR_showTip('密码长度需为 6-32 位');
            return null;
        }
        if (LJR_pwd !== LJR_password2.value) {
            LJR_showTip('两次输入的密码不一致');
            return null;
        }
        if (LJR_phoneVal && !/^1\d{10}$/.test(LJR_phoneVal)) {
            LJR_showTip('手机号格式不正确');
            return null;
        }
        return {
            username: LJR_name,
            password: LJR_pwd,
            nickname: LJR_nick || LJR_name,
            phone: LJR_phoneVal
        };
    }

    function LJR_showResult(LJR_msg, LJR_ok) {
        LJR_result.hidden = false;
        LJR_result.className = 'LJR_result ' + (LJR_ok ? 'LJR_ok' : 'LJR_bad');
        LJR_result.textContent = LJR_msg;
    }

    LJR_form.addEventListener('submit', function (LJR_e) {
        LJR_e.preventDefault();
        var LJR_payload = LJR_check();
        if (!LJR_payload) return;

        LJR_btn.disabled = true;
        LJR_btn.textContent = '注册中……';
        LJR_showTip('');

        fetch('/api/user/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(LJR_payload)
        })
            .then(function (LJR_res) { return LJR_res.json(); })
            .then(function (LJR_json) {
                console.log('[register] 接口返回：', LJR_json);
                if (LJR_json.code !== 0) {
                    LJR_showResult('注册失败：' + LJR_json.msg, false);
                    return;
                }
                LJR_showResult('注册成功！2 秒后跳转到登录页……', true);
                window.setTimeout(function () {
                    window.location.href = 'login.html';
                }, 1600);
            })
            .catch(function (LJR_err) {
                console.error('[register] 请求失败：', LJR_err);
                LJR_showResult('请求失败：' + LJR_err.message + '（请确认后端已启动）', false);
            })
            .finally(function () {
                LJR_btn.disabled = false;
                LJR_btn.textContent = '注册';
            });
    });
})();
