/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 功能：App 端接口路由 /api/app/member、/api/app/draw、/api/app/mall
 */
const express = require('express');
const { LJR_getMember, LJR_draw, LJR_mall } = require('../controllers/LJR_appController');

const LJR_router = express.Router();

LJR_router.get('/member', LJR_getMember);
LJR_router.post('/draw', LJR_draw);
LJR_router.get('/mall', LJR_mall);

module.exports = LJR_router;
