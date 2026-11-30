/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：登录态公共方法，token 与用户信息保存在 localStorage
 */
(function () {
    'use strict';

    var LJR_KEY_TOKEN = 'LJR_token';
    var LJR_KEY_USER = 'LJR_user';

    window.LJR_AUTH = {
        getToken: function () {
            return window.localStorage.getItem(LJR_KEY_TOKEN) || '';
        },
        getUser: function () {
            try {
                return JSON.parse(window.localStorage.getItem(LJR_KEY_USER) || 'null');
            } catch (LJR_err) {
                return null;
            }
        },
        save: function (LJR_token, LJR_user) {
            window.localStorage.setItem(LJR_KEY_TOKEN, LJR_token);
            window.localStorage.setItem(LJR_KEY_USER, JSON.stringify(LJR_user));
        },
        clear: function () {
            window.localStorage.removeItem(LJR_KEY_TOKEN);
            window.localStorage.removeItem(LJR_KEY_USER);
        },
        // 李嘉蕊：带令牌的 fetch，遇到 401 自动清理并跳转登录页
        fetch: function (LJR_url, LJR_options) {
            var LJR_opts = LJR_options || {};
            LJR_opts.headers = LJR_opts.headers || {};
            LJR_opts.headers.Authorization = 'Bearer ' + this.getToken();
            return fetch(LJR_url, LJR_opts).then(function (LJR_res) {
                if (LJR_res.status === 401) {
                    window.LJR_AUTH.clear();
                    window.location.href = 'login.html?from=' + encodeURIComponent(window.location.pathname.split('/').pop());
                    throw new Error('登录已过期');
                }
                return LJR_res.json();
            });
        }
    };
})();
