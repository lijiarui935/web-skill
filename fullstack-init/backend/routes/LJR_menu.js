/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：菜单接口路由 /api/menu/list、/api/menu/detail/:id、/api/menu/search
 */
const express = require('express');
const { LJR_listMenu, LJR_menuDetail, LJR_searchMenu } = require('../controllers/LJR_menuController');

const LJR_router = express.Router();

LJR_router.get('/list', LJR_listMenu);
LJR_router.get('/detail/:id', LJR_menuDetail);
LJR_router.get('/search', LJR_searchMenu);

module.exports = LJR_router;
