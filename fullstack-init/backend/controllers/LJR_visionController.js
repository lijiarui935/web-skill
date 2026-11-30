/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图像识别（视觉理解），把上传的图片转成 base64 交给视觉大模型，返回文字描述
 */
const LJR_VISION_MODEL = process.env.VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct';

async function LJR_describe(LJR_req, LJR_res) {
    const LJR_file = LJR_req.file;
    if (!LJR_file) {
        return LJR_res.status(400).json({ code: 400, msg: '请选择要识别的图片', data: null });
    }

    const LJR_key = process.env.SILICONFLOW_API_KEY;
    if (!LJR_key) {
        return LJR_res.status(500).json({ code: 500, msg: '未配置 SILICONFLOW_API_KEY', data: null });
    }

    const LJR_prompt = String((LJR_req.body || {}).prompt || '').trim() ||
        '请用三句话描述这张图片：主体是什么、场景在哪里、有哪些显著细节。';
    // 李嘉蕊：部分客户端上传时 MIME 为 application/octet-stream，按扩展名兜底
    const LJR_extMap = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp' };
    const LJR_mime = /^image\//.test(LJR_file.mimetype)
        ? LJR_file.mimetype
        : (LJR_extMap[require('path').extname(LJR_file.originalname).toLowerCase()] || 'image/jpeg');
    const LJR_base64 = LJR_file.buffer.toString('base64');
    // 李嘉蕊：修正中文文件名乱码
    let LJR_name = LJR_file.originalname;
    try {
        const LJR_fixed = Buffer.from(LJR_name, 'latin1').toString('utf8');
        if (/[\u4e00-\u9fa5]/.test(LJR_fixed)) LJR_name = LJR_fixed;
    } catch (LJR_e) {}

    const LJR_dataUrl = 'data:' + LJR_mime + ';base64,' + LJR_base64;

    const LJR_messages = [{
        role: 'user',
        content: [
            { type: 'image_url', image_url: { url: LJR_dataUrl } },
            { type: 'text', text: LJR_prompt }
        ]
    }];

    const LJR_payload = {
        model: LJR_VISION_MODEL,
        messages: LJR_messages,
        temperature: 0.4,
        max_tokens: 500
    };

    // 李嘉蕊：控制台打印发送给大模型的数据（base64 太长，打印前 60 字符）
    console.log('\n[图像识别 → 发送给大模型] ' + LJR_VISION_MODEL + '，图片 ' + LJR_file.size + ' 字节');
    console.log(JSON.stringify({
        model: LJR_payload.model,
        messages: [{
            role: 'user',
            content: [
                { type: 'image_url', image_url: { url: LJR_dataUrl.slice(0, 60) + '...[base64 已截断]' } },
                { type: 'text', text: LJR_prompt }
            ]
        }],
        temperature: LJR_payload.temperature,
        max_tokens: LJR_payload.max_tokens
    }, null, 2));

    const LJR_base = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
    const LJR_start = Date.now();

    try {
        const LJR_up = await fetch(LJR_base + '/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + LJR_key },
            body: JSON.stringify(LJR_payload)
        });
        const LJR_data = await LJR_up.json().catch(function () { return null; });

        console.log('[图像识别 ← 收到大模型返回] status=' + LJR_up.status);
        console.log(JSON.stringify(LJR_data, null, 2));

        if (!LJR_up.ok) {
            const LJR_reason = (LJR_data && LJR_data.message) || ('上游返回 ' + LJR_up.status);
            return LJR_res.status(502).json({ code: 502, msg: '图像识别失败：' + LJR_reason, data: null });
        }

        const LJR_text = (LJR_data.choices && LJR_data.choices[0] && LJR_data.choices[0].message &&
            LJR_data.choices[0].message.content) || '';

        LJR_res.json({
            code: 0,
            msg: 'ok',
            data: {
                description: String(LJR_text).trim(),
                model: LJR_data.model || LJR_VISION_MODEL,
                fileName: LJR_name,
                mimeType: LJR_mime,
                size: LJR_file.size,
                prompt: LJR_prompt,
                usage: LJR_data.usage || null,
                elapsed: Date.now() - LJR_start
            }
        });
    } catch (LJR_err) {
        console.error('[图像识别] 请求异常：', LJR_err.message);
        LJR_res.status(502).json({ code: 502, msg: '请求视觉模型失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_describe };
