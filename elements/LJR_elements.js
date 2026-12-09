/* ==========================================================================
   麦当劳中国 App 网页元素还原 —— 公共交互脚本
   学号：24002120526  姓名：李嘉蕊  班级：电子商务24005
   说明：底部导航注入、轻提示、抽奖卷轴动画、优惠券领取等交互
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 1. 底部五栏导航（五个页面共用，body 用 data-ljr-tab 标记当前页） ---------- */
  var LJR_tabs = [
    { key: "home", href: "index.html", label: "首页", icon: "M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M10 21v-6h4v6" },
    { key: "lottery", href: "lottery.html", label: "积分抽奖", icon: "M4 15c2.5-6 5.5-9 8-9s5.5 3 8 9c-2.5 3-5.5 5-8 5s-5.5-2-8-5ZM8 14.5c1.2-1.4 2.5-2.1 4-2.1s2.8.7 4 2.1" },
    { key: "gold", href: "gold.html", label: "麦金卡", gold: true },
    { key: "mall", href: "mall.html", label: "麦麦商城", icon: "M4 9h16v11H4V9Zm-1 0 2-5h14l2 5M9 9v11M15 9v11M12 4v5" },
    { key: "mine", href: "mine.html", label: "我的", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2" }
  ];

  function LJR_renderTabbar() {
    var bar = document.querySelector(".LJR_tabbar");
    if (!bar) { return; }
    var current = document.body.getAttribute("data-ljr-tab") || "home";
    var html = "";
    LJR_tabs.forEach(function (tab) {
      if (tab.gold) {
        html += '<a class="LJR_tab_gold' + (current === tab.key ? " LJR_on" : "") + '" href="' + tab.href + '">' +
          "<span>麦<br>金卡</span><b>麦金卡</b></a>";
      } else {
        html += '<a class="LJR_tab' + (current === tab.key ? " LJR_on" : "") + '" href="' + tab.href + '">' +
          '<svg viewBox="0 0 24 24"><path d="' + tab.icon + '"/></svg><span>' + tab.label + "</span></a>";
      }
    });
    bar.innerHTML = html;
  }

  /* ---------- 2. 轻提示 ---------- */
  var LJR_toastTimer = null;
  window.LJR_toast = function (message) {
    var el = document.querySelector(".LJR_toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "LJR_toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("LJR_show");
    clearTimeout(LJR_toastTimer);
    LJR_toastTimer = setTimeout(function () {
      el.classList.remove("LJR_show");
    }, 1700);
  };

  /* ---------- 3. 通用可点按钮：data-ljr-toast 属性即可弹出提示 ---------- */
  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-ljr-toast]");
    if (target) {
      window.LJR_toast(target.getAttribute("data-ljr-toast"));
    }
  });

  /* ---------- 4. 积分抽奖：三卷轴动画 ---------- */
  function LJR_initLottery() {
    var draw = document.querySelector("[data-ljr-draw]");
    if (!draw) { return; }
    var reels = document.querySelectorAll(".LJR_reel");
    var pointsEls = document.querySelectorAll("[data-ljr-points]");
    var points = 74.7;
    var running = false;
    var symbols = [
      '<span class="LJR_reel_m">M</span>',
      "🍦",
      "🍟",
      "🍔",
      "🥤",
      "🍪"
    ];

    draw.addEventListener("click", function () {
      if (running) { return; }
      if (points < 24) {
        window.LJR_toast("积分不足，去消费攒积分吧");
        return;
      }
      running = true;
      points = Math.round((points - 24) * 10) / 10;
      pointsEls.forEach(function (el) { el.textContent = points; });
      window.LJR_toast("消耗 24 积分，正在抽奖…");

      var timers = [];
      reels.forEach(function (reel) {
        reel.classList.add("LJR_spinning");
        timers.push(setInterval(function () {
          reel.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
        }, 90));
      });

      setTimeout(function () {
        reels.forEach(function (reel, index) {
          clearInterval(timers[index]);
          reel.classList.remove("LJR_spinning");
          reel.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
          reel.animate(
            [{ transform: "translateY(-10px)" }, { transform: "translateY(0)" }],
            { duration: 300, easing: "ease-out" }
          );
        });
        running = false;
        setTimeout(function () {
          var prize = document.querySelector(".LJR_prize p");
          window.LJR_toast("恭喜获得：" + (prize ? prize.textContent : "下单立减 3 元券"));
        }, 340);
      }, 1500);
    });
  }

  /* ---------- 5. 我的页：优惠券使用状态 ---------- */
  function LJR_initCoupons() {
    document.querySelectorAll(".LJR_coupon_btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("LJR_used")) {
          window.LJR_toast("该优惠券已使用");
          return;
        }
        btn.classList.add("LJR_used");
        btn.textContent = "已使用";
        window.LJR_toast("优惠券已放入订单，去点餐吧");
      });
    });
  }

  /* ---------- 6. 启动 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    LJR_renderTabbar();
    var status = document.querySelector(".LJR_status");
    if (status) {
      status.innerHTML =
        "<span>13:35</span>" +
        '<span class="LJR_status_island"></span>' +
        '<span class="LJR_status_right"><b>5G</b><i></i></span>';
    }
    LJR_initLottery();
    LJR_initCoupons();
  });
})();
