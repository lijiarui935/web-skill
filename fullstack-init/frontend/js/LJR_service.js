/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：在线客服页面，复用 POST /api/chat，只替换 system 人设
 */
(function () {
    var LJR_box = document.getElementById('LJR_service_box');
    var LJR_empty = document.getElementById('LJR_service_empty');
    var LJR_input = document.getElementById('LJR_service_input');
    var LJR_send = document.getElementById('LJR_service_send');
    var LJR_clear = document.getElementById('LJR_service_clear');
    var LJR_status = document.getElementById('LJR_service_status');
    var LJR_model = document.getElementById('LJR_service_model');
    var LJR_promptBox = document.getElementById('LJR_service_prompt');

    // 李嘉蕊：客服人设——只答三类问题，越界引导留言
    var LJR_system = [
        '你是「麦当劳点餐平台（PC 端）」的在线客服，只回答以下三类问题：',
        '1. 营业时间：每天 07:00–23:00，早餐供应 07:00–10:30，节假日照常营业；',
        '2. 招牌单品：巨无霸、麦辣鸡腿堡、金黄薯条；',
        '3. 配送范围：门店 3 公里内配送，起送 20 元，配送费 6 元，满 39 元免配送费。',
        '遇到这三类之外的问题（写代码、天气、闲聊、其他品牌等），不要回答，',
        '统一礼貌回复：「抱歉，这个问题我这边查不到，您可以留下手机号，稍后由餐厅经理联系您。」',
        '回答保持简短、口语化，不要编造价格和营业信息。',
        '输出使用纯文本，不要使用 Markdown 符号。'
    ].join('\n');

    var LJR_history = [];
    var LJR_busy = false;

    LJR_promptBox.textContent = LJR_system;

    function LJR_scroll() {
        LJR_box.scrollTop = LJR_box.scrollHeight;
    }

    function LJR_hideEmpty() {
        if (LJR_empty) {
            LJR_empty.style.display = 'none';
        }
    }

    function LJR_bubble(LJR_role, LJR_text) {
        LJR_hideEmpty();
        var LJR_row = document.createElement('div');
        LJR_row.className = 'LJR_msg LJR_msg_' + LJR_role;

        var LJR_who = document.createElement('span');
        LJR_who.className = 'LJR_msg_who';
        LJR_who.textContent = LJR_role === 'user' ? '顾客' : '麦当劳客服';

        var LJR_body = document.createElement('div');
        LJR_body.className = 'LJR_msg_body';
        LJR_body.textContent = LJR_text;

        LJR_row.appendChild(LJR_who);
        LJR_row.appendChild(LJR_body);
        LJR_box.appendChild(LJR_row);
        LJR_scroll();
        return LJR_body;
    }

    function LJR_setBusy(LJR_flag) {
        LJR_busy = LJR_flag;
        LJR_send.disabled = LJR_flag;
        LJR_send.textContent = LJR_flag ? '客服正在输入…' : '发送';
        LJR_input.disabled = LJR_flag;
    }

    async function LJR_ask(LJR_text) {
        if (LJR_busy) return;
        LJR_bubble('user', LJR_text);
        LJR_history.push({ role: 'user', content: LJR_text });

        LJR_setBusy(true);
        LJR_status.textContent = '正在等待客服回复…';

        var LJR_tip = LJR_bubble('assistant', '…');
        LJR_tip.classList.add('LJR_typing');

        try {
            var LJR_res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    provider: 'siliconflow',
                    messages: [{ role: 'system', content: LJR_system }].concat(LJR_history)
                })
            });
            var LJR_json = await LJR_res.json();
            console.log('POST /api/chat（客服）→', LJR_json);

            LJR_tip.classList.remove('LJR_typing');

            if (LJR_json.code === 0 && LJR_json.data && LJR_json.data.reply) {
                LJR_tip.textContent = LJR_json.data.reply;
                LJR_history.push({ role: 'assistant', content: LJR_json.data.reply });
                LJR_model.textContent = '模型：' + (LJR_json.data.model || '未知') + ' · ' + LJR_json.data.elapsed + ' ms';
                LJR_status.textContent = '就绪';
            } else {
                LJR_tip.classList.add('LJR_msg_error');
                LJR_tip.textContent = LJR_json.msg || '接口返回异常';
                LJR_status.textContent = '请求失败';
            }
        } catch (LJR_err) {
            console.error('客服接口调用失败：', LJR_err);
            LJR_tip.classList.remove('LJR_typing');
            LJR_tip.classList.add('LJR_msg_error');
            LJR_tip.textContent = '网络错误：' + LJR_err.message;
            LJR_status.textContent = '网络错误';
        }

        LJR_setBusy(false);
        LJR_scroll();
        LJR_input.focus();
    }

    LJR_send.addEventListener('click', function () {
        var LJR_text = LJR_input.value.trim();
        if (!LJR_text) {
            LJR_status.textContent = '请先输入问题';
            return;
        }
        LJR_input.value = '';
        LJR_ask(LJR_text);
    });

    LJR_input.addEventListener('keydown', function (LJR_e) {
        if (LJR_e.key === 'Enter' && !LJR_e.shiftKey) {
            LJR_e.preventDefault();
            LJR_send.click();
        }
    });

    Array.prototype.forEach.call(document.querySelectorAll('.LJR_chip'), function (LJR_chip) {
        if (LJR_chip.id === 'LJR_service_clear') return;
        LJR_chip.addEventListener('click', function () {
            LJR_input.value = LJR_chip.textContent;
            LJR_send.focus();
            LJR_send.click();
        });
    });

    LJR_clear.addEventListener('click', function () {
        LJR_history = [];
        LJR_box.innerHTML = '';
        if (LJR_empty) {
            LJR_empty.style.display = '';
            LJR_box.appendChild(LJR_empty);
        }
        LJR_status.textContent = '已清空';
    });

    LJR_input.focus();
})();
