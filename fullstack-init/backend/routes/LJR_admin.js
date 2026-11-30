/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台管理路由，统一先过登录鉴权再过管理员校验
 */
const express = require('express');
const { LJR_auth, LJR_adminOnly } = require('../utils/LJR_auth');
const LJR_admin = require('../controllers/LJR_adminController');

const LJR_router = express.Router();

// 李嘉蕊：未登录返回 401，非管理员返回 403
LJR_router.use(LJR_auth, LJR_adminOnly);

LJR_router.get('/stat/overview', LJR_admin.LJR_adminStat);

LJR_router.get('/menu', LJR_admin.LJR_adminListMenu);
LJR_router.post('/menu', LJR_admin.LJR_adminCreateMenu);
LJR_router.put('/menu/:id', LJR_admin.LJR_adminUpdateMenu);
LJR_router.delete('/menu/:id', LJR_admin.LJR_adminDeleteMenu);

LJR_router.get('/offers', LJR_admin.LJR_adminListOffers);
LJR_router.post('/offers', LJR_admin.LJR_adminCreateOffers);
LJR_router.put('/offers/:id', LJR_admin.LJR_adminUpdateOffers);
LJR_router.delete('/offers/:id', LJR_admin.LJR_adminDeleteOffers);

LJR_router.get('/users', LJR_admin.LJR_adminListUsers);
LJR_router.post('/users', LJR_admin.LJR_adminCreateUser);
LJR_router.put('/users/:id', LJR_admin.LJR_adminUpdateUser);
LJR_router.delete('/users/:id', LJR_admin.LJR_adminDeleteUser);

module.exports = LJR_router;
