/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：用户接口路由 /api/user/register、/login、/profile（GET/PUT 需登录）
 */
const express = require('express');
const { LJR_auth } = require('../utils/LJR_auth');
const { LJR_register, LJR_login, LJR_profile, LJR_updateProfile } = require('../controllers/LJR_userController');

const LJR_router = express.Router();

LJR_router.post('/register', LJR_register);
LJR_router.post('/login', LJR_login);
LJR_router.get('/profile', LJR_auth, LJR_profile);
LJR_router.put('/profile', LJR_auth, LJR_updateProfile);

module.exports = LJR_router;
