/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：AI 聊天路由，POST /api/chat 与实验指导书约定的 POST /api/ai/chat（同一控制器）
 */
const express = require('express');
const { LJR_chat } = require('../controllers/LJR_chatController');

const LJR_router = express.Router();

LJR_router.post('/chat', LJR_chat);
// 李嘉蕊：实验指导书要求的中文接口路径，作为 /api/chat 的等价别名
LJR_router.post('/ai/chat', LJR_chat);

module.exports = LJR_router;
