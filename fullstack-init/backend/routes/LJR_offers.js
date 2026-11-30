/**
 * 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 功能：优惠接口路由 /api/offers/list、/api/offers/detail/:id、/api/offers/search
 */
const express = require('express');
const { LJR_listOffers, LJR_offersDetail, LJR_searchOffers } = require('../controllers/LJR_offersController');

const LJR_router = express.Router();

LJR_router.get('/list', LJR_listOffers);
LJR_router.get('/detail/:id', LJR_offersDetail);
LJR_router.get('/search', LJR_searchOffers);

module.exports = LJR_router;
