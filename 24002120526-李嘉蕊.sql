-- MySQL dump 10.13  Distrib 9.0.1, for Win64 (x86_64)
--
-- Host: localhost    Database: ljr_fullstack
-- ------------------------------------------------------
-- Server version	9.0.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `ljr_fullstack`
--

/*!40000 DROP DATABASE IF EXISTS `ljr_fullstack`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ljr_fullstack` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ljr_fullstack`;

--
-- Table structure for table `ljr_gallery`
--

DROP TABLE IF EXISTS `ljr_gallery`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ljr_gallery` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` varchar(200) NOT NULL COMMENT '标题',
  `description` varchar(500) NOT NULL COMMENT '描述',
  `price` decimal(8,2) NOT NULL DEFAULT '0.00' COMMENT '单价（元）',
  `img_url` varchar(255) NOT NULL COMMENT '图片地址',
  `category` varchar(50) NOT NULL COMMENT '分类',
  `views` int unsigned NOT NULL DEFAULT '0' COMMENT '浏览量',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='李嘉蕊 24002120526 图文列表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ljr_gallery`
--

LOCK TABLES `ljr_gallery` WRITE;
/*!40000 ALTER TABLE `ljr_gallery` DISABLE KEYS */;
INSERT INTO `ljr_gallery` VALUES (1,'巨无霸','双层牛肉饼配生菜、芝士与秘制酱料，麦当劳经典招牌汉堡。',23.00,'images/LJR_gallery_1.jpg','汉堡',3212,'2026-11-28 10:00:00'),(2,'麦辣鸡腿堡','香辣鸡腿肉配生菜与沙拉酱，微辣口感，现点现做。',20.00,'images/LJR_gallery_2.jpg','汉堡',2860,'2026-11-27 10:00:00'),(3,'金黄薯条','外脆内软的经典薯条，可选大、中、小份，现炸更香。',12.00,'images/LJR_gallery_3.jpg','小食',3540,'2026-11-26 10:00:00'),(4,'麦乐鸡','五块装鸡块，外酥里嫩，搭配酸甜酱或番茄酱。',13.50,'images/LJR_gallery_4.jpg','小食',2140,'2026-11-25 10:00:00'),(5,'原味麦旋风','香草冰淇淋拌入奥利奥饼干碎，冰凉绵密。',12.00,'images/LJR_gallery_5.jpg','甜品',1980,'2026-11-24 10:00:00'),(6,'可口可乐','冰镇中杯可乐，气泡充足，套餐好搭档。',9.00,'images/LJR_gallery_6.jpg','饮品',1760,'2026-11-23 10:00:00'),(7,'猪柳蛋麦满分','早餐招牌，猪柳饼、鸡蛋与芝士夹在英式松饼中。',15.00,'images/LJR_gallery_7.jpg','早餐',1420,'2026-11-22 10:00:00'),(8,'麦咖啡拿铁','现磨咖啡与丝滑牛奶融合，冷热可选。',16.00,'images/LJR_gallery_8.jpg','咖啡',1250,'2026-11-21 10:00:00');
/*!40000 ALTER TABLE `ljr_gallery` ENABLE KEYS */;
INSERT INTO `ljr_gallery` VALUES (10,'汉堡包','经典牛肉饼配番茄酱、芥末酱、酸黄瓜与洋葱，简单美味。',13.00,'images/burgers/LJR_burger_Hamburger.png','汉堡',1860,'2026-11-20 10:00:00'),(11,'板烧鸡腿堡','整块鸡腿肉经板烧工艺烹制，搭配生菜与沙拉酱，鲜嫩多汁。',22.00,'images/burgers/LJR_burger_Grilled-Chicken-Sandwich.png','汉堡',2410,'2026-11-19 10:00:00'),(12,'麦香鸡','香脆鸡肉饼配生菜与沙拉酱，外酥里嫩。',14.00,'images/burgers/LJR_burger_McChicken.png','汉堡',1980,'2026-11-18 10:00:00'),(13,'麦香鱼','深海鳕鱼饼配塔塔酱与半片芝士，经典海味。',15.00,'images/burgers/LJR_burger_Filet-O-Fish.png','汉堡',1720,'2026-11-17 10:00:00'),(14,'吉士汉堡包','牛肉饼搭配芝士、酸黄瓜与洋葱，芝士浓郁。',15.00,'images/burgers/LJR_burger_Cheeseburger.png','汉堡',2050,'2026-11-16 10:00:00'),(15,'双层吉士汉堡','双层牛肉饼与双层芝士，满足感加倍。',20.00,'images/burgers/LJR_burger_Double-Cheeseburger.png','汉堡',2630,'2026-11-15 10:00:00'),(16,'不素之霸双层牛堡','双层牛肉饼搭配培根与芝士，肉香十足。',28.00,'images/burgers/LJR_burger_beef-sausage.png','汉堡',1540,'2026-11-14 10:00:00'),(17,'双层深海鳕鱼堡','双层深海鳕鱼饼配塔塔酱与芝士，海味加倍。',24.00,'images/burgers/LJR_burger_double-fof.png','汉堡',1380,'2026-11-13 10:00:00'),(18,'培根安格斯厚牛堡','安格斯厚牛肉饼搭配培根、芝士与蔬菜，厚实多汁。',32.00,'images/burgers/LJR_burger_Thick-Angus-Beef-Burger-with-Bacon.png','汉堡',2120,'2026-11-12 10:00:00'),(19,'芝士安格斯厚牛堡','安格斯厚牛肉饼配双层芝士，浓香满溢。',30.00,'images/burgers/LJR_burger_Cheese-Angus.png','汉堡',1960,'2026-11-11 10:00:00'),(20,'培根蔬萃双层牛堡','双层牛肉饼配培根与新鲜蔬菜，口感丰富。',27.00,'images/burgers/LJR_burger_Bacon-Lettuce-Tomato-Double-Beef-Burger.png','汉堡',1440,'2026-11-10 10:00:00'),(21,'酥酥多笋卷','酥脆笋卷搭配爽口蔬菜与酱料，一卷满足。',16.00,'images/burgers/LJR_burger_酥酥多笋卷.png','汉堡',1260,'2026-11-09 10:00:00');
UPDATE `ljr_gallery` SET img_url = 'images/burgers/LJR_banner_bigmac.png' WHERE id = 1;
UPDATE `ljr_gallery` SET img_url = 'images/burgers/LJR_burger_Spicy-Chicken-Filet.png' WHERE id = 2;
UNLOCK TABLES;

--
-- Table structure for table `ljr_news`
--

DROP TABLE IF EXISTS `ljr_news`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ljr_news` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` varchar(200) NOT NULL COMMENT '新闻标题',
  `summary` varchar(500) NOT NULL COMMENT '摘要',
  `content` text COMMENT '正文',
  `source` varchar(100) NOT NULL COMMENT '来源',
  `publish_time` datetime NOT NULL COMMENT '发布时间',
  `cover_img` varchar(255) DEFAULT '' COMMENT '封面图地址',
  PRIMARY KEY (`id`),
  KEY `idx_publish_time` (`publish_time`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='李嘉蕊 24002120526 科技新闻表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ljr_news`
--

LOCK TABLES `ljr_news` WRITE;
/*!40000 ALTER TABLE `ljr_news` DISABLE KEYS */;
INSERT INTO `ljr_news` VALUES (1,'「1+1 随心配」限时回归：11 元任选两件','经典红区 + 白区自由组合，11 元任选两件，工作日 10:30 后供应。','「1+1 随心配」是麦当劳人气点单方式：红区选主食（双层吉士汉堡、麦乐鸡等），白区选饮品或小食，两件只要 11 元。活动期间工作日 10:30 后供应，堂食、外带与麦乐送同享。','麦当劳中国','2026-11-28 09:00:00',''),(2,'巨无霸套餐限时 29.9 元','巨无霸 + 大薯条 + 中可乐，限时 29.9 元，到店与麦乐送同享。','巨无霸套餐（巨无霸 + 大薯条 + 中可乐）原价 35 元，活动期间限时 29.9 元。到店点餐、自助点餐机与麦乐送均可享受，每位会员每天限购 2 份。','麦乐送','2026-11-26 10:30:00',''),(3,'麦乐送满 39 元免配送费','门店 3 公里内配送，起送 20 元，满 39 元免 6 元配送费。','麦乐送服务范围覆盖门店周边 3 公里，起送金额 20 元，配送费 6 元；单笔实付满 39 元免配送费。高峰期预计 30 分钟送达，可在 App 内实时查看骑手位置。','麦乐送','2026-11-24 11:00:00',''),(4,'周三会员日：麦辣鸡腿堡买一送一','每周三会员日，麦辣鸡腿堡买一送一，堂食外带均可。','每周三为麦当劳会员日，到店出示会员码即可享受麦辣鸡腿堡买一送一。活动仅限堂食与外带，不与其他优惠同享，每位会员每周限享 1 次。','麦当劳会员中心','2026-11-22 08:30:00',''),(5,'早餐时段现磨咖啡第二杯半价','07:00–10:30 早餐时段，麦咖啡现磨咖啡第二杯半价。','早餐时段（07:00–10:30）购买任意麦咖啡现磨咖啡，第二杯享受半价优惠。可选拿铁、美式与卡布奇诺，冷热均可，第二杯价格较低者半价。','麦当劳中国','2026-11-20 07:30:00',''),(6,'儿童套餐本周赠「汪汪队」玩具','购买儿童套餐随机赠送汪汪队立大功玩具一款，数量有限。','本周购买儿童套餐（25 元）可随机获赠「汪汪队立大功」玩具一款，共 4 款可选，数量有限赠完即止。儿童套餐含主食、小食、饮品与玩具，适合 3–10 岁儿童。','门店公告','2026-11-18 09:20:00',''),(7,'金黄薯条第二份 5 折','下午茶时段 14:00–17:00，大薯条第二份 5 折。','每天 14:00–17:00 下午茶时段，购买大份金黄薯条，第二份享受 5 折优惠。薯条现点现炸，外脆内软，建议趁热享用。','麦当劳中国','2026-11-15 14:00:00',''),(8,'新品尝鲜：杨枝甘露麦旋风 14 元','芒果、西柚与椰奶风味冰淇淋，新品尝鲜价 14 元。','全新杨枝甘露麦旋风上线：香草冰淇淋加入芒果果肉、西柚粒与椰奶风味酱，口感清爽。新品尝鲜价 14 元，全国门店限量供应。','麦当劳中国','2026-11-12 10:00:00','');
/*!40000 ALTER TABLE `ljr_news` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ljr_orders`
--

DROP TABLE IF EXISTS `ljr_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ljr_orders` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` int unsigned NOT NULL COMMENT '下单用户 id',
  `items` text NOT NULL COMMENT '商品明细 JSON：[{id,title,spec,count,price}]',
  `amount` decimal(10,2) NOT NULL COMMENT '订单金额（服务端重算）',
  `status` varchar(20) NOT NULL DEFAULT 'paid' COMMENT '状态 paid 待取餐 / done 已完成 / cancelled 已取消',
  `remark` varchar(200) DEFAULT '' COMMENT '备注',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间',
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='李嘉蕊 24002120526 点餐订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ljr_orders`
--

LOCK TABLES `ljr_orders` WRITE;
/*!40000 ALTER TABLE `ljr_orders` DISABLE KEYS */;
INSERT INTO `ljr_orders` VALUES (1,2,'[{\"id\":1,\"title\":\"巨无霸\",\"spec\":\"单点\",\"count\":1,\"price\":23},{\"id\":3,\"title\":\"金黄薯条\",\"spec\":\"大份\",\"count\":1,\"price\":12}]',35.00,'done','少冰','2026-11-29 12:10:00'),(2,2,'[{\"id\":2,\"title\":\"麦辣鸡腿堡\",\"spec\":\"单点\",\"count\":2,\"price\":20},{\"id\":6,\"title\":\"可口可乐\",\"spec\":\"中杯\",\"count\":2,\"price\":9}]',58.00,'paid','堂食','2026-11-30 12:30:00'),(3,3,'[{\"id\":1,\"title\":\"巨无霸\",\"spec\":\"单点\",\"count\":1,\"price\":23}]',23.00,'done','','2026-11-28 18:20:00');
/*!40000 ALTER TABLE `ljr_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ljr_users`
--

DROP TABLE IF EXISTS `ljr_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ljr_users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) NOT NULL COMMENT '登录用户名',
  `password` varchar(200) NOT NULL COMMENT 'scrypt 加盐哈希（盐:哈希）',
  `nickname` varchar(50) NOT NULL COMMENT '昵称',
  `phone` varchar(20) DEFAULT '' COMMENT '手机号',
  `email` varchar(100) DEFAULT '' COMMENT '邮箱',
  `role` varchar(20) NOT NULL DEFAULT 'user' COMMENT '角色 user/admin',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 1 正常 0 禁用',
  `create_time` datetime NOT NULL COMMENT '注册时间',
  `last_login` datetime DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='李嘉蕊 24002120526 用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ljr_users`
--

LOCK TABLES `ljr_users` WRITE;
/*!40000 ALTER TABLE `ljr_users` DISABLE KEYS */;
INSERT INTO `ljr_users` VALUES (1,'admin','33d9c848c39eed3e7c6b5f5bb9e6788d:449b36e07b0877637b7d9a11cd70ef6e3b95c0f64c557920336365fe3dbca402','管理员','13800000001','admin@ljr.com','admin',1,'2026-11-18 10:00:00','2026-12-04 14:13:27'),(2,'lijiari','8e292dbaf44ad7997a85e9aca987ce70:12d23d12ae41fd2bdf83fa5811973aa0370a2fcb413776aa238e73885d2444b2','李嘉蕊','13800000002','lijiari@ljr.com','user',1,'2026-11-18 10:00:00','2026-12-04 14:13:20'),(3,'zhangwei','ce657b8a77ba930b36846dea0f73a5ff:39fac7126aa7af9e11baa089b887e49bda2c12f3b2cf3140e0156040cb5ed82d','张伟','13800000003','zhangwei@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-28 12:30:00'),(4,'wangfang','f1579806ffd4903b248f09e45e96d290:9880e051882f891054557422cf17cf13f5899e0f45417b227275351de7dab082','王芳','13800000004','wangfang@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-27 18:05:00'),(5,'liuyang','f30d727ece581aad8969d1b95ba78f48:7644ac6e1a3ecf2fb8d80ae916a0c06b253dc104d0add67f054802680a59d259','刘洋','13800000005','liuyang@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-26 11:45:00'),(6,'chenjing','f4db63b6b295972c6b831c739d09e27e:a38e7cb04f36c5b9110e96029ff8176f81bd955ac13b2af2da4c914f0aa485d6','陈静','13800000006','chenjing@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-25 19:15:00'),(7,'yangfan','41d9045b4fe75d84bd1424c7f36d2869:d0b13a3ea0f3a2f535d8d182d0d99cc7d07ca210758fa85437b1fa34c527eb0e','杨帆','13800000007','yangfan@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-24 08:40:00'),(8,'zhaolei','6c32e4a67b0b6a579f3806776aba530d:e3c7b5ccbedf3b89950a68b6b518de884fb714e7944ad774d4fcc524773daa94','赵磊','13800000008','zhaolei@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-23 21:00:00'),(9,'sunyue','5e02974e70ab00987762121b3f1c524f:d789c29efaa376af1937b50a4e55470db73c6bb5a3862c47799246629f8ddc8b','孙悦','13800000009','sunyue@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-22 13:20:00'),(10,'zhouqi','a018cf53642f72f2d057650ebb289f86:a87525b921b3017cade7ec069cc32bcc6626aeba3ff9166adee117d2c9f80a2f','周琪','13800000010','zhouqi@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-21 16:55:00'),(11,'wuhao','016f7ae0d5abb1aedb6521b90982826b:d55ce0f4d73506ea839a09ee25d3bf2f0f19bf7bd6acb96049946bb8d75fef4b','吴昊','13800000011','wuhao@ljr.com','user',1,'2026-11-18 10:00:00','2026-11-20 10:10:00'),(12,'xulin','da39f905134ecce3f0568ba03e6cd7e3:e6b478817b8f95c5dd04ccdefc90b378d78cc20697877cb7b3c5db1a4c3b753c','徐琳','13800000012','xulin@ljr.com','user',0,'2026-11-18 10:00:00','2026-11-19 09:00:00');
/*!40000 ALTER TABLE `ljr_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04 14:16:00

-- =====================================================================
-- 2026-12-09 App 移动端：会员积分 / 积分抽奖 / 麦麦商城
-- 姓名：李嘉蕊 学号：24002120526
-- =====================================================================

CREATE TABLE IF NOT EXISTS `LJR_member` (
  `user_id` INT NOT NULL COMMENT '用户 id，对应 LJR_users.id',
  `points` DECIMAL(10,1) NOT NULL DEFAULT 74.7 COMMENT '可用积分',
  `level` VARCHAR(20) NOT NULL DEFAULT '积分会员' COMMENT '会员等级',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 会员积分表';

CREATE TABLE IF NOT EXISTS `LJR_draw` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  `user_id` INT NOT NULL COMMENT '抽奖用户 id',
  `prize` VARCHAR(60) NOT NULL COMMENT '中奖奖品',
  `cost` INT NOT NULL DEFAULT 24 COMMENT '消耗积分',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '抽奖时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 积分抽奖记录表';

CREATE TABLE IF NOT EXISTS `LJR_mall` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(60) NOT NULL COMMENT '商品名称',
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '现价',
  `points` INT NOT NULL DEFAULT 0 COMMENT '所需积分',
  `img_url` VARCHAR(255) DEFAULT '' COMMENT '本地图片路径',
  `tag` VARCHAR(30) DEFAULT '' COMMENT '分组标签',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='李嘉蕊 24002120526 麦麦商城商品表';

INSERT INTO `LJR_member` (`user_id`, `points`, `level`) VALUES (1, 74.7, '积分会员');

INSERT INTO `LJR_mall` (`name`, `price`, `points`, `img_url`, `tag`, `sort`) VALUES
('新地', 2.90, 50, 'images/sundae.jpg', '积分兑美味', 1),
('麦乐鸡', 9.90, 100, 'images/nuggets.jpg', '积分兑美味', 2),
('巨无霸', 12.90, 300, 'images/burger.jpg', '积分兑美味', 3),
('薯条', 9.90, 80, 'images/fries.jpg', '人气好物', 4),
('麦咖啡拿铁', 9.90, 120, 'images/latte.jpg', '麦咖啡', 5),
('冰美式', 6.00, 60, 'images/iced-coffee.jpg', '麦咖啡', 6),
('麦满分', 7.00, 90, 'images/muffin.jpg', '早餐乐园', 7),
('麦辣鸡腿堡', 16.90, 260, 'images/chicken-burger.jpg', '人气好物', 8);
