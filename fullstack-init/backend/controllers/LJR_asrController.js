/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别，把上传/录制的音频转成文字（七牛 Qwen-Audio-3.0-ASR-Flash）
 */
const LJR_ASR_MODEL = process.env.QINIU_ASR_MODEL || 'qwen-audio-3.0-asr-flash';
const LJR_ASR_URL = process.env.QINIU_ASR_URL || 'https://api.qnaigc.com/v1/audio/transcriptions';

const LJR_EXT_MIME = {
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.webm': 'audio/webm',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac',
    '.aac': 'audio/aac',
    '.amr': 'audio/amr'
};

function LJR_fixName(LJR_name) {
    try {
        const LJR_fixed = Buffer.from(LJR_name, 'latin1').toString('utf8');
        return /[\u4e00-\u9fa5]/.test(LJR_fixed) ? LJR_fixed : LJR_name;
    } catch (LJR_e) {
        return LJR_name;
    }
}

async function LJR_transcribe(LJR_req, LJR_res) {
    const LJR_file = LJR_req.file;
    if (!LJR_file) {
        return LJR_res.status(400).json({ code: 400, msg: '请选择要识别的音频', data: null });
    }

    const LJR_key = process.env.QINIU_API_KEY;
    if (!LJR_key) {
        return LJR_res.status(500).json({ code: 500, msg: '未配置 QINIU_API_KEY', data: null });
    }

    const LJR_name = LJR_fixName(LJR_file.originalname);
    const LJR_ext = require('path').extname(LJR_name).toLowerCase() || '.mp3';
    const LJR_mime = /^audio\//.test(LJR_file.mimetype) ? LJR_file.mimetype : (LJR_EXT_MIME[LJR_ext] || 'audio/mpeg');

    // 李嘉蕊：课程要求——控制台打印发送给大模型的数据（音频只打印元信息）
    console.log('\n[语音识别 → 发送给模型] ' + LJR_ASR_MODEL);
    console.log(JSON.stringify({
        url: LJR_ASR_URL,
        model: LJR_ASR_MODEL,
        file: LJR_name,
        mime: LJR_mime,
        size: LJR_file.size
    }, null, 2));

    const LJR_form = new FormData();
    LJR_form.append('model', LJR_ASR_MODEL);
    LJR_form.append('file', new Blob([LJR_file.buffer], { type: LJR_mime }), 'audio' + LJR_ext);

    const LJR_start = Date.now();

    try {
        const LJR_up = await fetch(LJR_ASR_URL, {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + LJR_key },
            body: LJR_form
        });
        const LJR_data = await LJR_up.json().catch(function () { return null; });

        console.log('[语音识别 ← 收到模型返回] status=' + LJR_up.status);
        console.log(JSON.stringify(LJR_data, null, 2));

        if (!LJR_up.ok) {
            const LJR_reason = (LJR_data && (LJR_data.message || (LJR_data.error && LJR_data.error.message))) || ('接口返回 ' + LJR_up.status);
            return LJR_res.status(502).json({ code: 502, msg: '语音识别失败：' + LJR_reason, data: null });
        }

        LJR_res.json({
            code: 0,
            msg: 'ok',
            data: {
                text: String((LJR_data && LJR_data.text) || '').trim(),
                model: LJR_ASR_MODEL,
                fileName: LJR_name,
                mimeType: LJR_mime,
                size: LJR_file.size,
                duration: (LJR_data && LJR_data.usage && LJR_data.usage.seconds) || null,
                elapsed: Date.now() - LJR_start
            }
        });
    } catch (LJR_err) {
        console.error('[语音识别] 请求异常：', LJR_err.message);
        LJR_res.status(502).json({ code: 502, msg: '请求语音识别接口失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_transcribe };
