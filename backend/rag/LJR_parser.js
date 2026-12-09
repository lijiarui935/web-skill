/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库文件解析器，按扩展名提取纯文本（txt/md/pdf/docx/pptx/doc）
 */
const fs = require('fs');
const path = require('path');

async function LJR_extractText(LJR_filePath) {
    const LJR_ext = path.extname(LJR_filePath).toLowerCase();

    if (['.txt', '.md', '.markdown', '.csv'].indexOf(LJR_ext) >= 0) {
        return fs.readFileSync(LJR_filePath, 'utf8');
    }

    if (LJR_ext === '.pdf') {
        const LJR_pdf = require('pdf-parse');
        const LJR_buf = fs.readFileSync(LJR_filePath);
        const LJR_data = await LJR_pdf(LJR_buf);
        return LJR_data.text || '';
    }

    if (LJR_ext === '.docx') {
        const LJR_mammoth = require('mammoth');
        const LJR_result = await LJR_mammoth.extractRawText({ path: LJR_filePath });
        return LJR_result.value || '';
    }

    if (LJR_ext === '.pptx') {
        const LJR_JSZip = require('jszip');
        const LJR_zip = await LJR_JSZip.loadAsync(fs.readFileSync(LJR_filePath));
        const LJR_names = Object.keys(LJR_zip.files)
            .filter(function (LJR_n) { return /^ppt\/slides\/slide\d+\.xml$/.test(LJR_n); })
            .sort(function (LJR_a, LJR_b) {
                return Number(LJR_a.match(/\d+/)[0]) - Number(LJR_b.match(/\d+/)[0]);
            });

        const LJR_parts = [];
        for (const LJR_name of LJR_names) {
            const LJR_xml = await LJR_zip.file(LJR_name).async('string');
            const LJR_texts = [];
            const LJR_re = /<a:t>([\s\S]*?)<\/a:t>/g;
            let LJR_m;
            while ((LJR_m = LJR_re.exec(LJR_xml)) !== null) {
                LJR_texts.push(LJR_m[1]);
            }
            if (LJR_texts.length) {
                LJR_parts.push('第 ' + LJR_name.match(/\d+/)[0] + ' 页：' + LJR_texts.join(' '));
            }
        }
        return LJR_parts.join('\n');
    }

    if (LJR_ext === '.doc') {
        const LJR_WordExtractor = require('word-extractor');
        const LJR_extractor = new LJR_WordExtractor();
        const LJR_doc = await LJR_extractor.extract(LJR_filePath);
        return LJR_doc.getBody() || '';
    }

    throw new Error('暂不支持 ' + LJR_ext + ' 格式（支持 txt / md / pdf / doc / docx / pptx）');
}

module.exports = { LJR_extractText };
