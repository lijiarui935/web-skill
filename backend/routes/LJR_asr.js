/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别路由，multer 内存存储，音频不落盘
 */
const express = require('express');
const multer = require('multer');
const path = require('path');
const LJR_asr = require('../controllers/LJR_asrController');

const LJR_EXT = ['.mp3', '.wav', '.m4a', '.webm', '.ogg', '.flac', '.aac', '.amr'];

const LJR_upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024, files: 1 },
    fileFilter: function (LJR_req, LJR_file, LJR_cb) {
        const LJR_ext = path.extname(LJR_file.originalname).toLowerCase();
        if (!/^audio\//.test(LJR_file.mimetype) && LJR_EXT.indexOf(LJR_ext) < 0) {
            return LJR_cb(new Error('只支持音频文件（mp3 / wav / m4a / webm / ogg / flac / aac / amr）'));
        }
        LJR_cb(null, true);
    }
});

const LJR_router = express.Router();

LJR_router.post('/transcribe', LJR_upload.single('audio'), LJR_asr.LJR_transcribe);

module.exports = LJR_router;
