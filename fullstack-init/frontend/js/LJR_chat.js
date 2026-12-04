/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：AI 聊天的前端逻辑，组装 messages 数组后调用 POST /api/chat
 */
(function () {
    var LJR_box = document.getElementById('LJR_chat_box');
    var LJR_empty = document.getElementById('LJR_chat_empty');
    var LJR_input = document.getElementById('LJR_chat_input');
    var LJR_send = document.getElementById('LJR_chat_send');
    var LJR_clear = document.getElementById('LJR_chat_clear');
    var LJR_status = document.getElementById('LJR_chat_status');
    var LJR_model = document.getElementById('LJR_chat_model');
    var LJR_provider = document.getElementById('LJR_chat_provider');

    var LJR_PROVIDER_MODEL = {
        siliconflow: 'deepseek-ai/DeepSeek-V4-Flash',
        qiniu: 'deepseek/deepseek-v4-flash'
    };

    // 李嘉蕊：平台选择记住到 localStorage，刷新后保持
    var LJR_savedProvider = localStorage.getItem('LJR_chat_provider');
    if (LJR_savedProvider && LJR_PROVIDER_MODEL[LJR_savedProvider]) {
        LJR_provider.value = LJR_savedProvider;
    }

    function LJR_syncModel() {
        LJR_model.textContent = '模型：' + LJR_PROVIDER_MODEL[LJR_provider.value];
        localStorage.setItem('LJR_chat_provider', LJR_provider.value);
    }

    LJR_provider.addEventListener('change', function () {
        LJR_syncModel();
        LJR_status.textContent = '已切换到 ' + (LJR_provider.value === 'qiniu' ? '七牛' : '硅基流动');
    });

    LJR_syncModel();

    // 李嘉蕊：system 提示固定角色，前端只维护 user / assistant 两条线
    var LJR_system = '你是「麦当劳点餐平台（PC 端）」的 AI 点餐助手，用简洁、友好的中文回答，按口味和预算推荐套餐，' +
        '尽量控制在 200 字以内；不清楚的价格不要编造，可引导用户查看菜单图鉴或咨询在线客服。' +
        '输出使用纯文本，不要使用 Markdown 符号（如 **、#）。';
    var LJR_history = [];
    var LJR_busy = false;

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
        LJR_who.textContent = LJR_role === 'user' ? '我' : '麦麦 AI';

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
        LJR_send.textContent = LJR_flag ? '思考中…' : '发送';
        LJR_input.disabled = LJR_flag;
    }

    async function LJR_ask(LJR_text) {
        if (LJR_busy) return;
        LJR_bubble('user', LJR_text);
        LJR_history.push({ role: 'user', content: LJR_text });

        LJR_setBusy(true);
        LJR_status.textContent = '正在请求硅基流动…';

        var LJR_tip = LJR_bubble('assistant', '');
        LJR_tip.classList.add('LJR_typing');
        LJR_tip.textContent = '…';

        try {
            var LJR_res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    provider: LJR_provider.value,
                    messages: [{ role: 'system', content: LJR_system }].concat(LJR_history)
                })
            });
            var LJR_json = await LJR_res.json();
            console.log('POST /api/chat →', LJR_json);

            LJR_tip.classList.remove('LJR_typing');

            if (LJR_json.code === 0 && LJR_json.data && LJR_json.data.reply) {
                LJR_tip.textContent = LJR_json.data.reply;
                LJR_history.push({ role: 'assistant', content: LJR_json.data.reply });
                LJR_model.textContent = '模型：' + (LJR_json.data.model || '未知') + ' · ' + LJR_json.data.elapsed + ' ms';
                LJR_status.textContent = '就绪 · 共 ' + LJR_history.filter(function (LJR_m) { return LJR_m.role === 'user'; }).length + ' 轮对话';
            } else {
                LJR_tip.classList.add('LJR_msg_error');
                LJR_tip.textContent = LJR_json.msg || '接口返回异常';
                LJR_status.textContent = '请求失败';
            }
        } catch (LJR_err) {
            console.error('调用 /api/chat 失败：', LJR_err);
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
            LJR_status.textContent = '请先输入内容';
            return;
        }
        LJR_input.value = '';
        LJR_ask(LJR_text);
    });

    // 李嘉蕊：Enter 发送，Shift + Enter 换行
    LJR_input.addEventListener('keydown', function (LJR_e) {
        if (LJR_e.key === 'Enter' && !LJR_e.shiftKey) {
            LJR_e.preventDefault();
            LJR_send.click();
        }
    });

    Array.prototype.forEach.call(document.querySelectorAll('.LJR_chip'), function (LJR_chip) {
        if (LJR_chip.id === 'LJR_chat_clear') return;
        LJR_chip.addEventListener('click', function () {
            LJR_input.value = LJR_chip.textContent;
            LJR_input.focus();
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
        LJR_syncModel();
    });

    LJR_input.focus();
})();
