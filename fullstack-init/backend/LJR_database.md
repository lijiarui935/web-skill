# 数据库记录 · 李嘉蕊 24002120526

> 规则：每次建表、改表或插入数据后按执行顺序追加 SQL，禁止覆盖。
> 仅凭本文件即可在新机器上完整重建数据库（MySQL 9.0 验证通过）。

---

## 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS ljr_fullstack
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE ljr_fullstack;
```

---

## 2. 科技新闻表 LJR_news

```sql
CREATE TABLE IF NOT EXISTS LJR_news (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  summary VARCHAR(500) NOT NULL COMMENT '摘要',
  content TEXT COMMENT '正文',
  source VARCHAR(100) NOT NULL COMMENT '来源',
  publish_time DATETIME NOT NULL COMMENT '发布时间',
  cover_img VARCHAR(255) DEFAULT '' COMMENT '封面图地址',
  PRIMARY KEY (id),
  KEY idx_publish_time (publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 科技新闻表';
```

### 测试数据（8 条）

```sql
INSERT INTO LJR_news (title, summary, content, source, publish_time, cover_img) VALUES
('国产开源大模型发布新一代推理版本，数学与代码能力大幅提升', '新版本在 MATH-500 与 SWE-bench 两项基准上分别提升 12% 与 9%，推理成本下降约三成。', '国产开源大模型团队今日发布新一代推理版本，重点优化长链推理与工具调用能力。官方数据显示，新版本在数学推理、代码修复等任务上均有明显提升，同时通过稀疏激活把单次推理成本降低了约 30%。', '科技日报', '2026-11-18 09:00:00', ''),
('新一代国产 GPU 实现量产：单卡 96GB 显存，支持 FP8 训练', '该卡面向大模型训练场景，配套软件栈已适配主流深度学习框架。', '国内芯片厂商宣布新一代通用 GPU 正式量产，单卡配备 96GB HBM 显存，支持 FP8 低精度训练。厂商同步发布编译器与算子库，已完成对主流训练框架的适配，首批产品将交付给多家智算中心。', 'IT之家', '2026-11-15 14:20:00', ''),
('6G 技术白皮书发布：2030 年有望规模商用', '白皮书提出"通感算智"一体化架构，峰值速率目标为 5G 的 10 倍以上。', '行业组织联合发布 6G 技术白皮书，明确太赫兹通信、智能超表面、通感一体化等关键技术路线。白皮书预计 2028 年完成标准冻结，2030 年前后进入规模商用阶段。', '新华网', '2026-11-12 10:05:00', ''),
('人形机器人进入汽车工厂实训，单台可替代 3 个工位', '某车企在总装车间部署 20 台人形机器人，负责搬运与质检等重复性工序。', '某汽车集团公布人形机器人实训进展：20 台机器人已在总装车间连续运行三个月，承担物料搬运、外观质检等工序，单台可替代约 3 个重复性工位，故障率低于 2%。', '36氪', '2026-11-08 16:40:00', ''),
('我国首条量子芯片生产线通过验收，良率超过 90%', '产线具备超导量子芯片批量制备能力，年产能可达数千片。', '国内首条超导量子芯片生产线完成验收，覆盖薄膜生长、微纳加工、封装测试全流程，芯片良率超过 90%。产线投用后将为量子计算整机研发提供稳定供给。', '人民日报', '2026-11-05 08:30:00', ''),
('开源鸿蒙设备装机量突破 10 亿，原生应用超过 3 万款', '生态进入正循环，金融、交通、教育等行业应用加速落地。', '开源鸿蒙社区公布最新数据：搭载该系统的设备装机量突破 10 亿台，原生应用数量超过 3 万款。金融、交通、教育等行业的定制发行版开始规模部署。', '环球网', '2026-10-29 11:15:00', ''),
('固态电池中试线投产：能量密度 400Wh/kg，充电 10 分钟续航 800 公里', '中试线年产能 2GWh，计划 2027 年装车验证。', '某动力电池企业中试线正式投产，采用硫化物固态电解质路线，电芯能量密度达到 400Wh/kg，支持 10 分钟快充。企业计划 2027 年完成装车验证，2028 年小批量供货。', '第一财经', '2026-10-22 15:00:00', ''),
('AI 编程助手渗透率超 70%，开发者平均提效 35%', '调查报告显示，代码补全与单测生成是使用频率最高的两个场景。', '最新开发者调查报告显示，超过 70% 的受访开发者已在日常工作中使用 AI 编程助手，代码补全与单元测试生成是使用频率最高的场景，自评平均提效约 35%。', 'InfoQ', '2026-10-15 09:45:00', '');
```

---

## 3. 图文列表 LJR_gallery

```sql
CREATE TABLE IF NOT EXISTS LJR_gallery (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  title VARCHAR(200) NOT NULL COMMENT '标题',
  description VARCHAR(500) NOT NULL COMMENT '描述',
  img_url VARCHAR(255) NOT NULL COMMENT '图片地址',
  category VARCHAR(50) NOT NULL COMMENT '分类',
  create_time DATETIME NOT NULL COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 图文列表';
```

### 测试数据（8 条，图片为本地生成）

```sql
INSERT INTO LJR_gallery (title, description, img_url, category, create_time) VALUES
('大模型推理集群', '万卡级 GPU 通过高速互联组成训练集群，支撑大模型的训练与在线推理。', 'images/LJR_gallery_1.jpg', '人工智能', '2026-11-10 10:00:00'),
('晶圆光刻车间', '光刻机在恒温恒湿的洁净室中完成曝光，决定芯片的最小线宽。', 'images/LJR_gallery_2.jpg', '芯片制造', '2026-11-09 10:00:00'),
('人形机器人实训', '人形机器人在产线上完成搬运、质检等重复工序，与工人协同作业。', 'images/LJR_gallery_3.jpg', '机器人', '2026-11-08 10:00:00'),
('可重复使用火箭', '一级火箭垂直回收后经检修再次执行发射任务，显著降低发射成本。', 'images/LJR_gallery_4.jpg', '航天探索', '2026-11-07 10:00:00'),
('稀释制冷机', '超导量子计算机需要在毫开尔文级极低温环境中运行。', 'images/LJR_gallery_5.jpg', '量子科技', '2026-11-06 10:00:00'),
('固态电池中试线', '硫化物固态电解质电芯在干燥房中完成叠片与封装。', 'images/LJR_gallery_6.jpg', '新能源', '2026-11-05 10:00:00'),
('液冷数据中心', '服务器整机浸没在绝缘冷却液中，PUE 可降至 1.1 以下。', 'images/LJR_gallery_7.jpg', '云计算', '2026-11-04 10:00:00'),
('城市 NOA 路测', '智能汽车在城市道路完成无图导航辅助驾驶测试。', 'images/LJR_gallery_8.jpg', '智能汽车', '2026-11-03 10:00:00');
```

---

## 4. 图文表增加浏览量字段（2026-11-20）

```sql
ALTER TABLE LJR_gallery ADD COLUMN views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量' AFTER category;

UPDATE LJR_gallery SET views = 1860 WHERE id = 1;
UPDATE LJR_gallery SET views = 2730 WHERE id = 2;
UPDATE LJR_gallery SET views = 1524 WHERE id = 3;
UPDATE LJR_gallery SET views = 3210 WHERE id = 4;
UPDATE LJR_gallery SET views = 986  WHERE id = 5;
UPDATE LJR_gallery SET views = 1742 WHERE id = 6;
UPDATE LJR_gallery SET views = 2088 WHERE id = 7;
UPDATE LJR_gallery SET views = 1355 WHERE id = 8;
```

---

## 5. 调整第 6 条图文与配图一致（2026-11-20）

```sql
UPDATE LJR_gallery
SET title = '戈壁光伏电站',
    description = '数万块光伏组件在戈壁滩上追光发电，配套储能平抑出力波动。'
WHERE id = 6;
```

---

## 6. 麦当劳点餐 App 主题数据（2026-11-30）

> 站点整体切换为「麦当劳点餐 App」主题，表结构与字段不变，仅将第 2、3 节的测试数据更新为麦当劳优惠活动与菜单图鉴。按顺序执行下面的 UPDATE 即可从旧数据迁移到麦当劳主题。

```sql
UPDATE LJR_news SET title = '「1+1 随心配」限时回归：11 元任选两件', summary = '经典红区 + 白区自由组合，11 元任选两件，工作日 10:30 后供应。', content = '「1+1 随心配」是麦当劳人气点单方式：红区选主食（双层吉士汉堡、麦乐鸡等），白区选饮品或小食，两件只要 11 元。活动期间工作日 10:30 后供应，堂食、外带与麦乐送同享。', source = '麦当劳中国', publish_time = '2026-11-28 09:00:00', cover_img = '' WHERE id = 1;
UPDATE LJR_news SET title = '巨无霸套餐限时 29.9 元', summary = '巨无霸 + 大薯条 + 中可乐，限时 29.9 元，到店与麦乐送同享。', content = '巨无霸套餐（巨无霸 + 大薯条 + 中可乐）原价 35 元，活动期间限时 29.9 元。到店点餐、自助点餐机与麦乐送均可享受，每位会员每天限购 2 份。', source = '麦乐送', publish_time = '2026-11-26 10:30:00', cover_img = '' WHERE id = 2;
UPDATE LJR_news SET title = '麦乐送满 39 元免配送费', summary = '门店 3 公里内配送，起送 20 元，满 39 元免 6 元配送费。', content = '麦乐送服务范围覆盖门店周边 3 公里，起送金额 20 元，配送费 6 元；单笔实付满 39 元免配送费。高峰期预计 30 分钟送达，可在 App 内实时查看骑手位置。', source = '麦乐送', publish_time = '2026-11-24 11:00:00', cover_img = '' WHERE id = 3;
UPDATE LJR_news SET title = '周三会员日：麦辣鸡腿堡买一送一', summary = '每周三会员日，麦辣鸡腿堡买一送一，堂食外带均可。', content = '每周三为麦当劳会员日，到店出示会员码即可享受麦辣鸡腿堡买一送一。活动仅限堂食与外带，不与其他优惠同享，每位会员每周限享 1 次。', source = '麦当劳会员中心', publish_time = '2026-11-22 08:30:00', cover_img = '' WHERE id = 4;
UPDATE LJR_news SET title = '早餐时段现磨咖啡第二杯半价', summary = '07:00–10:30 早餐时段，麦咖啡现磨咖啡第二杯半价。', content = '早餐时段（07:00–10:30）购买任意麦咖啡现磨咖啡，第二杯享受半价优惠。可选拿铁、美式与卡布奇诺，冷热均可，第二杯价格较低者半价。', source = '麦当劳中国', publish_time = '2026-11-20 07:30:00', cover_img = '' WHERE id = 5;
UPDATE LJR_news SET title = '儿童套餐本周赠「汪汪队」玩具', summary = '购买儿童套餐随机赠送汪汪队立大功玩具一款，数量有限。', content = '本周购买儿童套餐（25 元）可随机获赠「汪汪队立大功」玩具一款，共 4 款可选，数量有限赠完即止。儿童套餐含主食、小食、饮品与玩具，适合 3–10 岁儿童。', source = '门店公告', publish_time = '2026-11-18 09:20:00', cover_img = '' WHERE id = 6;
UPDATE LJR_news SET title = '金黄薯条第二份 5 折', summary = '下午茶时段 14:00–17:00，大薯条第二份 5 折。', content = '每天 14:00–17:00 下午茶时段，购买大份金黄薯条，第二份享受 5 折优惠。薯条现点现炸，外脆内软，建议趁热享用。', source = '麦当劳中国', publish_time = '2026-11-15 14:00:00', cover_img = '' WHERE id = 7;
UPDATE LJR_news SET title = '新品尝鲜：杨枝甘露麦旋风 14 元', summary = '芒果、西柚与椰奶风味冰淇淋，新品尝鲜价 14 元。', content = '全新杨枝甘露麦旋风上线：香草冰淇淋加入芒果果肉、西柚粒与椰奶风味酱，口感清爽。新品尝鲜价 14 元，全国门店限量供应。', source = '麦当劳中国', publish_time = '2026-11-12 10:00:00', cover_img = '' WHERE id = 8;

UPDATE LJR_gallery SET title = '巨无霸', description = '双层牛肉饼配生菜、芝士与秘制酱料，麦当劳经典招牌汉堡。', img_url = 'images/LJR_gallery_1.jpg', category = '汉堡', views = 3210, create_time = '2026-11-28 10:00:00' WHERE id = 1;
UPDATE LJR_gallery SET title = '麦辣鸡腿堡', description = '香辣鸡腿肉配生菜与沙拉酱，微辣口感，现点现做。', img_url = 'images/LJR_gallery_2.jpg', category = '汉堡', views = 2860, create_time = '2026-11-27 10:00:00' WHERE id = 2;
UPDATE LJR_gallery SET title = '金黄薯条', description = '外脆内软的经典薯条，可选大、中、小份，现炸更香。', img_url = 'images/LJR_gallery_3.jpg', category = '小食', views = 3540, create_time = '2026-11-26 10:00:00' WHERE id = 3;
UPDATE LJR_gallery SET title = '麦乐鸡', description = '五块装鸡块，外酥里嫩，搭配酸甜酱或番茄酱。', img_url = 'images/LJR_gallery_4.jpg', category = '小食', views = 2140, create_time = '2026-11-25 10:00:00' WHERE id = 4;
UPDATE LJR_gallery SET title = '原味麦旋风', description = '香草冰淇淋拌入奥利奥饼干碎，冰凉绵密。', img_url = 'images/LJR_gallery_5.jpg', category = '甜品', views = 1980, create_time = '2026-11-24 10:00:00' WHERE id = 5;
UPDATE LJR_gallery SET title = '可口可乐', description = '冰镇中杯可乐，气泡充足，套餐好搭档。', img_url = 'images/LJR_gallery_6.jpg', category = '饮品', views = 1760, create_time = '2026-11-23 10:00:00' WHERE id = 6;
UPDATE LJR_gallery SET title = '猪柳蛋麦满分', description = '早餐招牌，猪柳饼、鸡蛋与芝士夹在英式松饼中。', img_url = 'images/LJR_gallery_7.jpg', category = '早餐', views = 1420, create_time = '2026-11-22 10:00:00' WHERE id = 7;
UPDATE LJR_gallery SET title = '麦咖啡拿铁', description = '现磨咖啡与丝滑牛奶融合，冷热可选。', img_url = 'images/LJR_gallery_8.jpg', category = '咖啡', views = 1250, create_time = '2026-11-21 10:00:00' WHERE id = 8;
```

> 苹果派/饮品等新品可直接追加 INSERT；图片文件位于 `frontend/images/LJR_gallery_1.jpg` ~ `LJR_gallery_8.jpg`。

---

## 7. 用户表 LJR_users（2026-11-30 · 三级项目新增）

> 密码使用 Node 内置 crypto 的 scrypt 加盐哈希，存储格式为「盐:哈希」，数据库中不保存明文密码。

```sql
CREATE TABLE IF NOT EXISTS LJR_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  username VARCHAR(50) NOT NULL COMMENT '登录用户名',
  password VARCHAR(200) NOT NULL COMMENT 'scrypt 加盐哈希（盐:哈希）',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  phone VARCHAR(20) DEFAULT '' COMMENT '手机号',
  email VARCHAR(100) DEFAULT '' COMMENT '邮箱',
  role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色 user/admin',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1 正常 0 禁用',
  create_time DATETIME NOT NULL COMMENT '注册时间',
  last_login DATETIME DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 用户表';
```

### 测试数据（12 条，密码均为 scrypt 哈希）

> 测试账号：管理员 `admin` / `admin123`（role=admin）；普通用户 `lijiari` / `123456`；`xulin` 为禁用状态，用于验证登录拦截。

```sql
INSERT INTO LJR_users (username, password, nickname, phone, email, role, status, create_time, last_login) VALUES
('admin', '33d9c848c39eed3e7c6b5f5bb9e6788d:449b36e07b0877637b7d9a11cd70ef6e3b95c0f64c557920336365fe3dbca402', '管理员', '13800000001', 'admin@ljr.com', 'admin', 1, '2026-11-18 10:00:00', '2026-11-29 20:10:00'),
('lijiari', '8e292dbaf44ad7997a85e9aca987ce70:12d23d12ae41fd2bdf83fa5811973aa0370a2fcb413776aa238e73885d2444b2', '李嘉蕊', '13800000002', 'lijiari@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-30 09:20:00'),
('zhangwei', 'ce657b8a77ba930b36846dea0f73a5ff:39fac7126aa7af9e11baa089b887e49bda2c12f3b2cf3140e0156040cb5ed82d', '张伟', '13800000003', 'zhangwei@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-28 12:30:00'),
('wangfang', 'f1579806ffd4903b248f09e45e96d290:9880e051882f891054557422cf17cf13f5899e0f45417b227275351de7dab082', '王芳', '13800000004', 'wangfang@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-27 18:05:00'),
('liuyang', 'f30d727ece581aad8969d1b95ba78f48:7644ac6e1a3ecf2fb8d80ae916a0c06b253dc104d0add67f054802680a59d259', '刘洋', '13800000005', 'liuyang@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-26 11:45:00'),
('chenjing', 'f4db63b6b295972c6b831c739d09e27e:a38e7cb04f36c5b9110e96029ff8176f81bd955ac13b2af2da4c914f0aa485d6', '陈静', '13800000006', 'chenjing@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-25 19:15:00'),
('yangfan', '41d9045b4fe75d84bd1424c7f36d2869:d0b13a3ea0f3a2f535d8d182d0d99cc7d07ca210758fa85437b1fa34c527eb0e', '杨帆', '13800000007', 'yangfan@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-24 08:40:00'),
('zhaolei', '6c32e4a67b0b6a579f3806776aba530d:e3c7b5ccbedf3b89950a68b6b518de884fb714e7944ad774d4fcc524773daa94', '赵磊', '13800000008', 'zhaolei@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-23 21:00:00'),
('sunyue', '5e02974e70ab00987762121b3f1c524f:d789c29efaa376af1937b50a4e55470db73c6bb5a3862c47799246629f8ddc8b', '孙悦', '13800000009', 'sunyue@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-22 13:20:00'),
('zhouqi', 'a018cf53642f72f2d057650ebb289f86:a87525b921b3017cade7ec069cc32bcc6626aeba3ff9166adee117d2c9f80a2f', '周琪', '13800000010', 'zhouqi@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-21 16:55:00'),
('wuhao', '016f7ae0d5abb1aedb6521b90982826b:d55ce0f4d73506ea839a09ee25d3bf2f0f19bf7bd6acb96049946bb8d75fef4b', '吴昊', '13800000011', 'wuhao@ljr.com', 'user', 1, '2026-11-18 10:00:00', '2026-11-20 10:10:00'),
('xulin', 'da39f905134ecce3f0568ba03e6cd7e3:e6b478817b8f95c5dd04ccdefc90b378d78cc20697877cb7b3c5db1a4c3b753c', '徐琳', '13800000012', 'xulin@ljr.com', 'user', 0, '2026-11-18 10:00:00', '2026-11-19 09:00:00');
```

> 后台管理实体共 3 个：菜单 `LJR_gallery`、优惠 `LJR_news`、用户 `LJR_users`，均支持增删改查、搜索与分页。

---

## 8. 菜单价格与订单表（2026-11-30 · 移动端点餐新增）

> 移动端下单需要真实价格：菜单表新增 `price` 字段，订单金额由服务端按数据库价格重新计算，前端传的价格不参与计算。

### 8.1 菜单表新增价格字段

```sql
ALTER TABLE LJR_gallery
  ADD COLUMN price DECIMAL(8,2) NOT NULL DEFAULT 0.00 COMMENT '单价（元）' AFTER description;

UPDATE LJR_gallery SET price = 23.00 WHERE id = 1;
UPDATE LJR_gallery SET price = 20.00 WHERE id = 2;
UPDATE LJR_gallery SET price = 12.00 WHERE id = 3;
UPDATE LJR_gallery SET price = 13.50 WHERE id = 4;
UPDATE LJR_gallery SET price = 12.00 WHERE id = 5;
UPDATE LJR_gallery SET price = 9.00  WHERE id = 6;
UPDATE LJR_gallery SET price = 15.00 WHERE id = 7;
UPDATE LJR_gallery SET price = 16.00 WHERE id = 8;
```

### 8.2 订单表 LJR_orders

```sql
CREATE TABLE IF NOT EXISTS LJR_orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id INT UNSIGNED NOT NULL COMMENT '下单用户 id',
  items TEXT NOT NULL COMMENT '商品明细 JSON：[{id,title,spec,count,price}]',
  amount DECIMAL(10,2) NOT NULL COMMENT '订单金额（服务端重算）',
  status VARCHAR(20) NOT NULL DEFAULT 'paid' COMMENT '状态 paid 待取餐 / done 已完成 / cancelled 已取消',
  remark VARCHAR(200) DEFAULT '' COMMENT '备注',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间',
  PRIMARY KEY (id),
  KEY idx_user (user_id),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 移动端点餐订单表';
```

> 状态流转：下单默认 `paid`（待取餐），用户可「确认取餐」变为 `done`，或「取消订单」变为 `cancelled`；已完成/已取消订单不可再变更。
