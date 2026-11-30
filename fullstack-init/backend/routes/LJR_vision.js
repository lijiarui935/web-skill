/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图像识别路由，multer 内存存储，图片不落盘
 */
const express = require('express');
const multer = require('multer');
const LJR_vision = require('../controllers/LJR_visionController');

const LJR_upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    fileFilter: function (LJR_req, LJR_file, LJR_cb) {
        const LJR_ext = require('path').extname(LJR_file.originalname).toLowerCase();
        const LJR_okExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp'].indexOf(LJR_ext) >= 0;
        if (!/^image\//.test(LJR_file.mimetype) && !LJR_okExt) {
            return LJR_cb(new Error('只支持图片文件（jpg / png / webp / gif）'));
        }
        LJR_cb(null, true);
    }
});

const LJR_router = express.Router();

LJR_router.post('/describe', LJR_upload.single('image'), LJR_vision.LJR_describe);

module.exports = LJR_router;
