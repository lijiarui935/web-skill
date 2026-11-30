/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库路由，multer 负责接收上传文件
 */
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const LJR_kb = require('../controllers/LJR_kbController');

const LJR_uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(LJR_uploadDir)) {
    fs.mkdirSync(LJR_uploadDir, { recursive: true });
}

const LJR_ALLOWED = ['.txt', '.md', '.markdown', '.pdf', '.doc', '.docx', '.ppt', '.pptx'];

const LJR_storage = multer.diskStorage({
    destination: function (LJR_req, LJR_file, LJR_cb) {
        LJR_cb(null, LJR_uploadDir);
    },
    filename: function (LJR_req, LJR_file, LJR_cb) {
        const LJR_ext = path.extname(LJR_file.originalname).toLowerCase();
        // 李嘉蕊：中文文件名在部分环境会乱码，落盘用随机名，原始名存数据库
        LJR_cb(null, Date.now() + '-' + Math.random().toString(36).slice(2, 8) + LJR_ext);
    }
});

const LJR_upload = multer({
    storage: LJR_storage,
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: function (LJR_req, LJR_file, LJR_cb) {
        const LJR_ext = path.extname(LJR_file.originalname).toLowerCase();
        if (LJR_ALLOWED.indexOf(LJR_ext) < 0) {
            return LJR_cb(new Error('不支持的文件类型：' + LJR_ext));
        }
        LJR_cb(null, true);
    }
});

const LJR_router = express.Router();

LJR_router.post('/upload', LJR_upload.single('file'), LJR_kb.LJR_upload);
LJR_router.get('/list', LJR_kb.LJR_list);
LJR_router.delete('/:id', LJR_kb.LJR_remove);
LJR_router.post('/ask', LJR_kb.LJR_ask);

module.exports = LJR_router;
