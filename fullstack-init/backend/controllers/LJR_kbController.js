/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库管理（上传/列表/删除）与基于知识库的问答（RAG）
 */
const fs = require('fs');
const path = require('path');
const { LJR_extractText } = require('../rag/LJR_parser');
const { LJR_addDocument, LJR_listDocuments, LJR_removeDocument, LJR_search } = require('../rag/LJR_kbStore');

const LJR_PROVIDERS = {
    siliconflow: {
        keyEnv: 'SILICONFLOW_API_KEY', baseEnv: 'SILICONFLOW_BASE_URL', modelEnv: 'SILICONFLOW_MODEL',
        base: 'https://api.siliconflow.cn/v1', model: 'deepseek-ai/DeepSeek-V4-Flash', label: '硅基流动'
    },
    qiniu: {
        keyEnv: 'QINIU_API_KEY', baseEnv: 'QINIU_BASE_URL', modelEnv: 'QINIU_MODEL',
        base: 'https://api.qnaigc.com/v1', model: 'deepseek/deepseek-v4-flash', label: '七牛'
    }
};

// 李嘉蕊：multer 把 UTF-8 文件名按 latin1 解码，中文会乱码，这里转回来
function LJR_fixName(LJR_name) {
    try {
        const LJR_fixed = Buffer.from(LJR_name, 'latin1').toString('utf8');
        return /[\u4e00-\u9fa5]/.test(LJR_fixed) ? LJR_fixed : LJR_name;
    } catch (LJR_e) {
        return LJR_name;
    }
}
function LJR_env(LJR_name, LJR_fallback) {
    const LJR_v = process.env[LJR_name];
    return (LJR_v && String(LJR_v).trim()) || LJR_fallback;
}

async function LJR_upload(LJR_req, LJR_res) {
    const LJR_file = LJR_req.file;
    if (!LJR_file) {
        return LJR_res.status(400).json({ code: 400, msg: '请选择要上传的文件', data: null });
    }

    try {
        const LJR_name = LJR_fixName(LJR_file.originalname);
        console.log('[知识库] 开始解析：' + LJR_name);
        const LJR_text = await LJR_extractText(LJR_file.path);
        const LJR_meta = await LJR_addDocument({
            name: LJR_name,
            ext: path.extname(LJR_name).toLowerCase(),
            size: LJR_file.size,
            text: LJR_text
        });
        console.log('[知识库] 入库完成：' + LJR_meta.name + '，切片 ' + LJR_meta.chunkCount + ' 个');
        LJR_res.json({ code: 0, msg: '上传并解析成功', data: LJR_meta });
    } catch (LJR_err) {
        console.error('[知识库] 解析失败：', LJR_err.message);
        LJR_res.status(500).json({ code: 500, msg: '解析失败：' + LJR_err.message, data: null });
    } finally {
        // 李嘉蕊：解析完删除临时文件，避免占空间
        fs.unlink(LJR_file.path, function () {});
    }
}

function LJR_list(LJR_req, LJR_res) {
    const LJR_docs = LJR_listDocuments();
    LJR_res.json({ code: 0, msg: 'ok', data: { list: LJR_docs, total: LJR_docs.length } });
}

function LJR_remove(LJR_req, LJR_res) {
    const LJR_ok = LJR_removeDocument(LJR_req.params.id);
    if (!LJR_ok) {
        return LJR_res.status(404).json({ code: 404, msg: '知识库文件不存在', data: null });
    }
    LJR_res.json({ code: 0, msg: '已删除', data: null });
}

async function LJR_ask(LJR_req, LJR_res) {
    const LJR_question = String((LJR_req.body || {}).question || '').trim();
    const LJR_providerName = (LJR_req.body || {}).provider === 'qiniu' ? 'qiniu' : 'siliconflow';
    const LJR_conf = LJR_PROVIDERS[LJR_providerName];

    if (!LJR_question) {
        return LJR_res.status(400).json({ code: 400, msg: '问题不能为空', data: null });
    }

    const LJR_key = LJR_env(LJR_conf.keyEnv, '');
    if (!LJR_key) {
        return LJR_res.status(500).json({ code: 500, msg: '未配置 ' + LJR_conf.keyEnv, data: null });
    }

    try {
        const LJR_hits = await LJR_search(LJR_question, (LJR_req.body || {}).topK);
        const LJR_context = LJR_hits.map(function (LJR_h, LJR_i) {
            return '【资料 ' + (LJR_i + 1) + '｜' + LJR_h.docName + ' 第 ' + LJR_h.chunkIndex + ' 段】\n' + LJR_h.text;
        }).join('\n\n');

        const LJR_messages = [
            {
                role: 'system',
                content: '你是「麦当劳点餐 App」的门店知识库问答助手。请严格依据下面的「参考资料」回答用户问题：\n' +
                    '1. 资料里有答案时，用简洁中文回答，并标注引用的资料编号；\n' +
                    '2. 资料里没有答案时，直接说「知识库中没有找到相关内容」，不要编造；\n' +
                    '3. 不要使用资料之外的知识；\n' +
                    '4. 输出使用纯文本，不要使用 Markdown 符号。\n\n参考资料：\n' + (LJR_context || '（知识库为空）')
            },
            { role: 'user', content: LJR_question }
        ];

        const LJR_model = LJR_env(LJR_conf.modelEnv, LJR_conf.model);
        const LJR_payload = {
            model: LJR_model,
            messages: LJR_messages,
            temperature: 0.3,
            max_tokens: 800,
            stream: false
        };

        // 李嘉蕊：课程要求——控制台打印发送给大模型的数据
        console.log('\n[→ 发送给大模型] ' + LJR_conf.label + ' / ' + LJR_model);
        console.log(JSON.stringify(LJR_payload, null, 2));

        const LJR_start = Date.now();
        const LJR_up = await fetch(LJR_env(LJR_conf.baseEnv, LJR_conf.base).replace(/\/+$/, '') + '/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + LJR_key },
            body: JSON.stringify(LJR_payload)
        });
        const LJR_data = await LJR_up.json().catch(function () { return null; });

        // 李嘉蕊：控制台打印收到的大模型数据
        console.log('[← 收到大模型返回] status=' + LJR_up.status);
        console.log(JSON.stringify(LJR_data, null, 2));

        if (!LJR_up.ok) {
            const LJR_reason = (LJR_data && (LJR_data.message || (LJR_data.error && LJR_data.error.message))) || ('上游返回 ' + LJR_up.status);
            return LJR_res.status(502).json({ code: 502, msg: '大模型调用失败：' + LJR_reason, data: null });
        }

        const LJR_answer = (LJR_data.choices && LJR_data.choices[0] && LJR_data.choices[0].message &&
            LJR_data.choices[0].message.content) || '';

        LJR_res.json({
            code: 0,
            msg: 'ok',
            data: {
                answer: String(LJR_answer).trim(),
                sources: LJR_hits.map(function (LJR_h) {
                    return {
                        docName: LJR_h.docName,
                        chunkIndex: LJR_h.chunkIndex,
                        score: Number(LJR_h.score.toFixed(4)),
                        preview: LJR_h.text.slice(0, 120)
                    };
                }),
                provider: LJR_providerName,
                model: LJR_data.model || LJR_model,
                usage: LJR_data.usage || null,
                elapsed: Date.now() - LJR_start
            }
        });
    } catch (LJR_err) {
        console.error('[知识库] 问答失败：', LJR_err.message);
        LJR_res.status(500).json({ code: 500, msg: '问答失败：' + LJR_err.message, data: null });
    }
}

module.exports = { LJR_upload, LJR_list, LJR_remove, LJR_ask };
