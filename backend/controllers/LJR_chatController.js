/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：AI 聊天控制器，按 provider 把对话转发给硅基流动 / 七牛（均兼容 OpenAI 格式）
 */
const LJR_PROVIDERS = {
    siliconflow: {
        label: '硅基流动',
        // 李嘉蕊：指导书约定 LLM_API_KEY / LLM_BASE_URL / LLM_MODEL，旧的 SILICONFLOW_* 作为兼容回退
        keyEnv: 'LLM_API_KEY',
        baseEnv: 'LLM_BASE_URL',
        modelEnv: 'LLM_MODEL',
        keyEnvs: ['LLM_API_KEY', 'SILICONFLOW_API_KEY'],
        baseEnvs: ['LLM_BASE_URL', 'SILICONFLOW_BASE_URL'],
        modelEnvs: ['LLM_MODEL', 'SILICONFLOW_MODEL'],
        base: 'https://api.siliconflow.cn/v1',
        model: 'deepseek-ai/DeepSeek-V4-Flash'
    },
    qiniu: {
        label: '七牛',
        keyEnv: 'QINIU_API_KEY',
        baseEnv: 'QINIU_BASE_URL',
        modelEnv: 'QINIU_MODEL',
        base: 'https://api.qnaigc.com/v1',
        model: 'qiniu/conatus-free'
    }
};

// 李嘉蕊：只允许这三种角色，防止前端伪造非法内容
const LJR_ROLES = ['system', 'user', 'assistant'];

// 李嘉蕊：按顺序取第一个非空环境变量，支持 LLM_* → SILICONFLOW_* 的回退
function LJR_pickEnv(LJR_names, LJR_fallback) {
    const LJR_list = Array.isArray(LJR_names) ? LJR_names : [LJR_names];
    for (let LJR_i = 0; LJR_i < LJR_list.length; LJR_i++) {
        const LJR_value = process.env[LJR_list[LJR_i]];
        if (LJR_value && String(LJR_value).trim()) {
            return String(LJR_value).trim();
        }
    }
    return LJR_fallback;
}

async function LJR_chat(LJR_req, LJR_res) {
    const LJR_body = LJR_req.body || {};
    const LJR_messages = LJR_body.messages;
    const LJR_providerName = LJR_body.provider === 'qiniu' ? 'qiniu' : 'siliconflow';
    const LJR_conf = LJR_PROVIDERS[LJR_providerName];

    if (!Array.isArray(LJR_messages) || LJR_messages.length === 0) {
        return LJR_res.status(400).json({ code: 400, msg: 'messages 必须是非空数组', data: null });
    }

    const LJR_key = LJR_pickEnv(LJR_conf.keyEnvs || LJR_conf.keyEnv, '');
    if (!LJR_key) {
        return LJR_res.status(500).json({
            code: 500,
            msg: '未配置 ' + LJR_conf.keyEnv + '，请在 backend/.env 中填写',
            data: { provider: LJR_providerName }
        });
    }

    // 李嘉蕊：只保留最近 20 条，单条最长 4000 字，避免请求体过大
    const LJR_safe = LJR_messages.slice(-20).map(function (LJR_item) {
        const LJR_role = LJR_ROLES.indexOf(LJR_item && LJR_item.role) >= 0 ? LJR_item.role : 'user';
        return { role: LJR_role, content: String((LJR_item && LJR_item.content) || '').slice(0, 4000) };
    });

    const LJR_base = LJR_pickEnv(LJR_conf.baseEnvs || LJR_conf.baseEnv, LJR_conf.base).replace(/\/+$/, '');
    const LJR_model = LJR_pickEnv(LJR_conf.modelEnvs || LJR_conf.modelEnv, LJR_conf.model);
    // 李嘉蕊：课程要求——控制台打印发送给大模型的数据
    console.log('\
[→ 发送给大模型] ' + LJR_conf.label + ' / ' + LJR_model);
    console.log(JSON.stringify({ model: LJR_model, messages: LJR_safe, temperature: 0.7, max_tokens: 800, stream: false }, null, 2));

    const LJR_start = Date.now();

    try {
        const LJR_up = await fetch(LJR_base + '/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + LJR_key
            },
            body: JSON.stringify({
                model: LJR_model,
                messages: LJR_safe,
                temperature: 0.7,
                max_tokens: 800,
                stream: false
            })
        });

        const LJR_data = await LJR_up.json().catch(function () { return null; });

        // 李嘉蕊：课程要求——控制台打印收到的大模型数据
        console.log('[← 收到大模型返回] status=' + LJR_up.status);
        console.log(JSON.stringify(LJR_data, null, 2));

        if (!LJR_up.ok) {
            const LJR_reason = (LJR_data && (LJR_data.message || (LJR_data.error && LJR_data.error.message))) || ('上游返回 ' + LJR_up.status);
            console.error('大模型调用失败：', LJR_providerName, LJR_up.status, LJR_reason);
            return LJR_res.status(LJR_up.status === 401 ? 401 : 502).json({
                code: LJR_up.status === 401 ? 401 : 502,
                msg: LJR_conf.label + '调用失败：' + LJR_reason,
                data: { provider: LJR_providerName, status: LJR_up.status }
            });
        }

        const LJR_reply = (LJR_data && LJR_data.choices && LJR_data.choices[0] &&
            LJR_data.choices[0].message && LJR_data.choices[0].message.content) || '';

        LJR_res.json({
            code: 0,
            msg: 'ok',
            data: {
                reply: String(LJR_reply).trim(),
                provider: LJR_providerName,
                model: (LJR_data && LJR_data.model) || LJR_model,
                usage: (LJR_data && LJR_data.usage) || null,
                elapsed: Date.now() - LJR_start
            }
        });
    } catch (LJR_err) {
        console.error('请求大模型异常：', LJR_err.message);
        LJR_res.status(502).json({ code: 502, msg: '请求' + LJR_conf.label + '失败：' + LJR_err.message, data: { provider: LJR_providerName } });
    }
}

module.exports = { LJR_chat };
