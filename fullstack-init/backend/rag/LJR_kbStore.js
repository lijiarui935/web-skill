/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库存储与检索（切片、向量化、余弦相似度），数据落盘到 backend/kb/LJR_kb.json
 */
const fs = require('fs');
const path = require('path');

const LJR_DIR = path.join(__dirname, '..', 'kb');
const LJR_FILE = path.join(LJR_DIR, 'LJR_kb.json');
const LJR_MAX_CHUNK = 450;
const LJR_OVERLAP = 80;

function LJR_ensure() {
    if (!fs.existsSync(LJR_DIR)) {
        fs.mkdirSync(LJR_DIR, { recursive: true });
    }
    if (!fs.existsSync(LJR_FILE)) {
        fs.writeFileSync(LJR_FILE, JSON.stringify({ docs: [] }, null, 2), 'utf8');
    }
}

function LJR_load() {
    LJR_ensure();
    try {
        return JSON.parse(fs.readFileSync(LJR_FILE, 'utf8'));
    } catch (LJR_err) {
        console.error('知识库文件损坏，已重置：', LJR_err.message);
        return { docs: [] };
    }
}

function LJR_save(LJR_data) {
    LJR_ensure();
    fs.writeFileSync(LJR_FILE, JSON.stringify(LJR_data, null, 2), 'utf8');
}

// 李嘉蕊：先按空行/句号切段，再把小段拼到 450 字左右，相邻块重叠 80 字
function LJR_chunk(LJR_text) {
    const LJR_clean = String(LJR_text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
    if (!LJR_clean) return [];

    const LJR_paras = LJR_clean.split(/\n{1,}/).map(function (LJR_p) { return LJR_p.trim(); }).filter(Boolean);
    const LJR_chunks = [];
    let LJR_buf = '';

    LJR_paras.forEach(function (LJR_p) {
        if ((LJR_buf + '\n' + LJR_p).length <= LJR_MAX_CHUNK) {
            LJR_buf = LJR_buf ? LJR_buf + '\n' + LJR_p : LJR_p;
            return;
        }
        if (LJR_buf) {
            LJR_chunks.push(LJR_buf);
            LJR_buf = LJR_buf.slice(-LJR_OVERLAP) + '\n' + LJR_p;
        } else {
            // 单段超长，硬切
            let LJR_rest = LJR_p;
            while (LJR_rest.length > LJR_MAX_CHUNK) {
                LJR_chunks.push(LJR_rest.slice(0, LJR_MAX_CHUNK));
                LJR_rest = LJR_rest.slice(LJR_MAX_CHUNK - LJR_OVERLAP);
            }
            LJR_buf = LJR_rest;
        }
    });

    if (LJR_buf.trim()) {
        LJR_chunks.push(LJR_buf.trim());
    }
    return LJR_chunks;
}

async function LJR_embed(LJR_inputs) {
    const LJR_key = process.env.SILICONFLOW_API_KEY;
    if (!LJR_key) {
        throw new Error('未配置 SILICONFLOW_API_KEY，无法向量化');
    }
    const LJR_base = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
    const LJR_model = process.env.EMBED_MODEL || 'BAAI/bge-m3';

    const LJR_res = await fetch(LJR_base + '/embeddings', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + LJR_key
        },
        body: JSON.stringify({ model: LJR_model, input: LJR_inputs })
    });
    const LJR_data = await LJR_res.json().catch(function () { return null; });
    if (!LJR_res.ok) {
        const LJR_msg = (LJR_data && (LJR_data.message || (LJR_data.error && LJR_data.error.message))) || ('向量接口返回 ' + LJR_res.status);
        throw new Error('向量化失败：' + LJR_msg);
    }
    return LJR_data.data.map(function (LJR_item) { return LJR_item.embedding; });
}

function LJR_cosine(LJR_a, LJR_b) {
    let LJR_dot = 0;
    let LJR_na = 0;
    let LJR_nb = 0;
    for (let LJR_i = 0; LJR_i < LJR_a.length; LJR_i++) {
        LJR_dot += LJR_a[LJR_i] * LJR_b[LJR_i];
        LJR_na += LJR_a[LJR_i] * LJR_a[LJR_i];
        LJR_nb += LJR_b[LJR_i] * LJR_b[LJR_i];
    }
    if (!LJR_na || !LJR_nb) return 0;
    return LJR_dot / (Math.sqrt(LJR_na) * Math.sqrt(LJR_nb));
}

async function LJR_addDocument(LJR_meta) {
    const LJR_data = LJR_load();
    const LJR_chunks = LJR_chunk(LJR_meta.text);
    if (!LJR_chunks.length) {
        throw new Error('文件里没有可用的文字内容');
    }

    // 李嘉蕊：分批向量化，避免一次请求过大
    const LJR_vectors = [];
    for (let LJR_i = 0; LJR_i < LJR_chunks.length; LJR_i += 16) {
        const LJR_batch = LJR_chunks.slice(LJR_i, LJR_i + 16);
        const LJR_part = await LJR_embed(LJR_batch);
        LJR_part.forEach(function (LJR_v) { LJR_vectors.push(LJR_v); });
    }

    const LJR_doc = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: LJR_meta.name,
        ext: LJR_meta.ext,
        size: LJR_meta.size,
        textLength: LJR_meta.text.length,
        chunkCount: LJR_chunks.length,
        createdAt: new Date().toISOString(),
        chunks: LJR_chunks.map(function (LJR_text, LJR_idx) {
            return { text: LJR_text, vector: LJR_vectors[LJR_idx] };
        })
    };

    LJR_data.docs.push(LJR_doc);
    LJR_save(LJR_data);

    return {
        id: LJR_doc.id,
        name: LJR_doc.name,
        ext: LJR_doc.ext,
        size: LJR_doc.size,
        textLength: LJR_doc.textLength,
        chunkCount: LJR_doc.chunkCount,
        createdAt: LJR_doc.createdAt
    };
}

function LJR_listDocuments() {
    return LJR_load().docs.map(function (LJR_doc) {
        return {
            id: LJR_doc.id,
            name: LJR_doc.name,
            ext: LJR_doc.ext,
            size: LJR_doc.size,
            textLength: LJR_doc.textLength,
            chunkCount: LJR_doc.chunkCount,
            createdAt: LJR_doc.createdAt
        };
    });
}

function LJR_removeDocument(LJR_id) {
    const LJR_data = LJR_load();
    const LJR_before = LJR_data.docs.length;
    LJR_data.docs = LJR_data.docs.filter(function (LJR_doc) { return LJR_doc.id !== LJR_id; });
    LJR_save(LJR_data);
    return LJR_data.docs.length < LJR_before;
}

async function LJR_search(LJR_question, LJR_topK) {
    const LJR_data = LJR_load();
    const LJR_k = Math.max(1, Math.min(Number(LJR_topK) || 4, 8));
    if (!LJR_data.docs.length) return [];

    const LJR_vec = (await LJR_embed([LJR_question]))[0];
    const LJR_hits = [];

    LJR_data.docs.forEach(function (LJR_doc) {
        LJR_doc.chunks.forEach(function (LJR_chunkItem, LJR_idx) {
            LJR_hits.push({
                docId: LJR_doc.id,
                docName: LJR_doc.name,
                chunkIndex: LJR_idx + 1,
                text: LJR_chunkItem.text,
                score: LJR_cosine(LJR_vec, LJR_chunkItem.vector)
            });
        });
    });

    LJR_hits.sort(function (LJR_a, LJR_b) { return LJR_b.score - LJR_a.score; });
    return LJR_hits.slice(0, LJR_k);
}

module.exports = {
    LJR_addDocument,
    LJR_listDocuments,
    LJR_removeDocument,
    LJR_search,
    LJR_chunk
};
