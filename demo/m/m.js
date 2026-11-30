/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：移动端公共脚本（接口请求、登录态、购物车、提示、图标与动画），无第三方依赖
 */
(function () {
  'use strict';

  var TOKEN_KEY = 'LJR_token';
  var USER_KEY = 'LJR_user';
  var CART_KEY = 'LJR_cart';

  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; }
  }
  function saveAuth(token, user) {
    try {
      localStorage.setItem(TOKEN_KEY, token || '');
      localStorage.setItem(USER_KEY, JSON.stringify(user || null));
    } catch (e) {}
  }
  function clearAuth() {
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (e) {}
  }

  function currentPage() {
    var p = location.pathname.split('/').pop() || 'index.html';
    return p + location.search;
  }
  function loginUrl() {
    return 'login.html?redirect=' + encodeURIComponent(currentPage());
  }
  function requireLogin() {
    if (!getToken()) { location.href = loginUrl(); return false; }
    return true;
  }

  // 统一请求：自动带令牌，401 清理登录态并回登录页
  function api(path, options) {
    options = options || {};
    var headers = { 'Content-Type': 'application/json' };
    if (options.headers) for (var k in options.headers) headers[k] = options.headers[k];
    var token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    var init = { method: options.method || 'GET', headers: headers };
    if (options.body) init.body = JSON.stringify(options.body);
    return fetch(path, init).then(function (res) {
      if (res.status === 401) {
        clearAuth();
        location.href = 'login.html?redirect=' + encodeURIComponent(currentPage()) + '&expired=1';
        throw new Error('登录已过期');
      }
      return res.json();
    }).then(function (json) {
      console.log('[LJR_M]', init.method, path, json.code, json.msg);
      if (json.code !== 0) {
        var err = new Error(json.msg || '请求失败');
        err.code = json.code;
        throw err;
      }
      return json.data;
    });
  }

  /* ---------------- 购物车 ---------------- */
  function readCart() {
    try {
      var arr = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeCart(arr) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(arr)); } catch (e) {}
    updateBadge();
    document.dispatchEvent(new CustomEvent('LJR_cart_change'));
  }
  function cartKey(item) { return item.id + '|' + (item.spec || '单点'); }
  function addToCart(item, count, spec) {
    count = Math.max(1, parseInt(count, 10) || 1);
    spec = spec === '套餐' ? '套餐' : '单点';
    var unit = Number(item.price) + (spec === '套餐' ? 6 : 0);
    var cart = readCart();
    var key = item.id + '|' + spec;
    var found = null;
    for (var i = 0; i < cart.length; i++) if (cartKey(cart[i]) === key) found = cart[i];
    if (found) {
      found.count = Math.min(20, found.count + count);
    } else {
      cart.push({
        id: item.id, title: item.title, img_url: item.img_url,
        price: Math.round(unit * 100) / 100, spec: spec, count: Math.min(20, count)
      });
    }
    writeCart(cart);
    return found ? found.count : count;
  }
  function setCount(key, count) {
    var cart = readCart();
    cart.forEach(function (it) {
      if (cartKey(it) === key) it.count = Math.max(1, Math.min(20, count));
    });
    writeCart(cart);
  }
  function removeItem(key) {
    writeCart(readCart().filter(function (it) { return cartKey(it) !== key; }));
  }
  function clearCart() { writeCart([]); }
  function cartCount() {
    return readCart().reduce(function (s, it) { return s + it.count; }, 0);
  }
  function cartTotal() {
    var t = readCart().reduce(function (s, it) { return s + it.price * it.count; }, 0);
    return Math.round(t * 100) / 100;
  }

  /* ---------------- 提示与动画 ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('.m-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'm-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 1600);
  }

  // 加购飞入动画：从按钮飞到购物车 Tab
  function flyToCart(fromEl) {
    var target = document.querySelector('.m-tabbar a[data-tab="cart"]');
    if (!fromEl || !target || !Element.prototype.animate) return;
    var a = fromEl.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    var dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;z-index:110;width:13px;height:13px;border-radius:50%;background:#da291c;pointer-events:none;left:' +
      (a.left + a.width / 2 - 6) + 'px;top:' + (a.top + a.height / 2 - 6) + 'px';
    document.body.appendChild(dot);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2);
    var dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var anim = dot.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - 50) + 'px) scale(.9)', opacity: .95, offset: 0.55 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2)', opacity: 0 }
    ], { duration: 640, easing: 'cubic-bezier(.4,.1,.7,1)' });
    anim.onfinish = function () { dot.remove(); };
  }

  /* ---------------- 工具 ---------------- */
  function money(n) {
    var v = Number(n || 0);
    return v % 1 === 0 ? String(v) : v.toFixed(1);
  }
  function imgUrl(url) {
    url = String(url || '');
    if (!url) return '../images/LJR_gallery_1.jpg';
    if (/^(https?:)?\/\//.test(url) || url.indexOf('../') === 0 || url.indexOf('data:') === 0) return url;
    if (url.indexOf('images/') === 0) return '../' + url;
    if (url.indexOf('/images/') === 0) return '..' + url;
    return url;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtTime(v) {
    if (!v) return '';
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    function p(n) { return n < 10 ? '0' + n : n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }

  /* ---------------- 底部导航 ---------------- */
  function updateBadge() {
    var n = cartCount();
    document.querySelectorAll('.m-badge').forEach(function (el) {
      el.textContent = n > 99 ? '99+' : n;
      el.classList.toggle('show', n > 0);
    });
  }
  function mountTabs() {
    var active = document.body.getAttribute('data-tab');
    document.querySelectorAll('.m-tabbar a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('data-tab') === active);
    });
    updateBadge();
  }

  document.addEventListener('DOMContentLoaded', mountTabs);
  document.addEventListener('LJR_cart_change', updateBadge);

  window.LJR_M = {
    api: api,
    getToken: getToken,
    getUser: getUser,
    saveAuth: saveAuth,
    clearAuth: clearAuth,
    requireLogin: requireLogin,
    loginUrl: loginUrl,
    cart: {
      read: readCart, add: addToCart, setCount: setCount, remove: removeItem,
      clear: clearCart, count: cartCount, total: cartTotal, key: cartKey
    },
    toast: toast,
    flyToCart: flyToCart,
    money: money,
    imgUrl: imgUrl,
    esc: esc,
    fmtTime: fmtTime,
    qs: qs,
    updateBadge: updateBadge
  };
})();
