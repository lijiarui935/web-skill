/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：订单接口路由 /api/order/create、/api/order/list、/api/order/status（均需登录）
 */
const express = require('express');
const { LJR_auth } = require('../utils/LJR_auth');
const { LJR_createOrder, LJR_listOrders, LJR_updateOrderStatus } = require('../controllers/LJR_orderController');

const LJR_router = express.Router();

LJR_router.post('/create', LJR_auth, LJR_createOrder);
LJR_router.get('/list', LJR_auth, LJR_listOrders);
LJR_router.post('/status', LJR_auth, LJR_updateOrderStatus);

module.exports = LJR_router;
