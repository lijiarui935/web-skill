# 麦当劳中国 · 移动端点餐平台

- 姓名：李嘉蕊
- 学号：24002120526
- 班级：电子商务 24005
- 课程：《高级网页设计 I》三级项目
- 选题来源：给定选题（麦当劳点餐平台）
- 所选端：**移动端**
- 项目类别：模仿 + 自研扩展
- 技术栈：原生 HTML5 / CSS3 / JavaScript + Node.js + Express + MySQL
- 后端端口：`8526`（学号后三位 526）
- 开发起止时间：2026-11-20 至 2026-12-04

## 一、项目简介

本项目是一个可在手机浏览器完整运行的麦当劳点餐平台，以 390×844 手机视口为验收基准，宽屏时以 430px 手机框居中预览。前台包含首页、菜单列表、菜单详情、优惠活动、登录、注册、个人中心等页面，后台包含菜单、优惠、用户三个实体的完整增删改查、搜索、分页与数据仪表盘；顶栏为汉堡菜单 + 居中 Logo + 右侧登录入口，底部为固定 Tab 导航。

页面数据全部来自后端真实接口，不使用任何前端框架、jQuery、Bootstrap 或外部 CDN；图片、图标、字体均为本地资源。项目同时接入大模型，提供 AI 点餐、在线客服、门店知识库（RAG）、菜品识别与语音点餐等扩展功能。

## 二、目录结构

```
fullstack-init/
├─ agents.md                              项目规则（项目宪法）
├─ readme.md                              项目说明
├─ start.bat                              一键启动后端
├─ 24002120526-李嘉蕊-prompt.md           提示词记录（≥10 条，追写）
├─ 24002120526-李嘉蕊-interface.md        接口文档
├─ 24002120526-李嘉蕊-database.md         数据库文档（含完整建表与测试数据 SQL）
├─ 24002120526-李嘉蕊.sql                 数据库导出文件
├─ frontend/                              前端静态资源（14 个移动端页面）
│  ├─ index.html                         首页（移动端官网风格：2+1+1 信息流 / 轮播 / 菜单 / 优惠）
│  ├─ gallery.html                       菜单列表页（二级）
│  ├─ detail.html                        菜单详情页（三级，URL 传参 id）
│  ├─ news.html                          优惠活动列表页
│  ├─ login.html                         登录页
│  ├─ register.html                      注册页
│  ├─ profile.html                       个人中心（资料 + 我的订单）
│  ├─ admin.html                         后台管理（三实体 CRUD + 仪表盘）
│  ├─ chat.html                          AI 点餐助手
│  ├─ service.html                       在线客服
│  ├─ kb.html                            门店知识库（RAG）
│  ├─ vision.html                        菜品识别
│  ├─ asr.html                           语音点餐
│  ├─ database.html                      数据库连接测试
│  ├─ css/LJR_main.css                   基础样式
│  ├─ css/LJR_mobile.css                 移动端覆盖样式（顶栏 / 抽屉 / 底部 Tab / 手机框）
│  ├─ js/                                各页面脚本（统一 LJR_ 前缀，含 LJR_mobile.js）
│  ├─ icons/LJR_icons.svg                本地 SVG 图标库
│  └─ images/                            本地餐品图片
└─ backend/                               后端服务
   ├─ app.js                              入口（端口 8526）
   ├─ package.json
   ├─ .env                                数据库与大模型凭据（不提交）
   ├─ db/LJR_pool.js                      MySQL 连接池
   ├─ routes/                             路由（LJR_ 前缀）
   ├─ controllers/                        控制器（LJR_ 前缀）
   └─ kb_samples/                         知识库样例文档
```

## 三、环境要求

| 项目 | 要求 |
|---|---|
| Node.js | 18 LTS 及以上（本项目实测 Node 20+） |
| MySQL | 8.x / 9.x，数据库名 `ljr_fullstack` |
| 浏览器 | Chrome / Edge 等现代浏览器（支持 Canvas、fetch、MediaRecorder） |
| 网络 | 调用大模型接口需联网；页面本身不依赖任何 CDN |
| 依赖 | 仅后端需要 `npm install`，前端原生 HTML/CSS/JS，无构建步骤 |

## 四、启动步骤

1. 安装后端依赖（首次）：
   ```
   cd backend
   npm install
   ```
2. 在 `backend/` 下创建 `.env`，填写数据库与大模型配置（参考 `.env.example` 或本文配置项）。
3. 导入数据库：在 MySQL 中创建 `ljr_fullstack`，执行 `24002120526-李嘉蕊-database.md` 内的 SQL，或直接导入 `24002120526-李嘉蕊.sql`。
4. 启动后端（二选一）：
   - 双击项目根目录的 `start.bat`；
   - 或在 `backend/` 下执行 `node app.js`。
5. 浏览器访问 <http://localhost:8526/>。
6. 在线预览（无需安装环境，静态演示模式）：
   <https://lijiarui935.github.io/web-skill/fullstack-init/frontend/index.html>
   - 线上版本由 `frontend/js/LJR_mock.js` 在浏览器内模拟接口，数据来自 `frontend/data/LJR_seed.json` 并存入 localStorage；
   - 需要真实 MySQL 数据与真实大模型能力时，请按第 1–5 步在本地运行。

## 五、配置项

全部配置写在 `backend/.env`（已被 `.gitignore` 排除，不随代码提交）：

| 配置项 | 说明 |
|---|---|
| `PORT` | 后端端口，固定 `8526` |
| `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | MySQL 连接信息 |
| `SILICONFLOW_API_KEY` | 硅基流动 API Key（文本对话、向量化、图像理解共用） |
| `SILICONFLOW_BASE_URL` | 硅基流动接口地址，兼容 OpenAI 格式 |
| `SILICONFLOW_MODEL` | 文本对话模型 `deepseek-ai/DeepSeek-V4-Flash` |
| `QINIU_API_KEY` | 七牛云 API Key（备用对话平台与语音识别） |
| `QINIU_BASE_URL` | 七牛接口地址 |
| `QINIU_MODEL` | 七牛文本模型 `deepseek/deepseek-v4-flash` |
| `VISION_MODEL` | 图像理解模型 `Qwen/Qwen3-VL-8B-Instruct` |
| `QINIU_ASR_MODEL` | 语音识别模型 `qwen-audio-3.0-asr-flash` |

> 说明：API Key 只存在于后端 `.env`，前端页面与 Git 仓库中均不出现明文。

## 六、页面清单（移动端，共 14 页）

| # | 页面 | 地址 | 层级 | 功能 |
|---|---|---|---|---|
| 01 | 首页 | `/index.html` | 一级 | 轮播图、分类入口、人气菜单、限时优惠、最近浏览、Canvas 粒子动画 |
| 02 | 菜单图鉴 | `/gallery.html` | 二级列表 | 分类 Tab、关键词搜索、分页，点击卡片进入详情 |
| 03 | 菜单详情 | `/detail.html?id=1` | 三级详情 | 图片、描述、价格、浏览量、同分类推荐、滚动进度、加入订单 |
| 04 | 优惠活动 | `/news.html` | 二级列表 | 读取优惠表，按发布时间倒序展示 |
| 05 | 登录 | `/login.html` | 功能页 | 表单校验、登录失败提示、令牌写入 localStorage |
| 06 | 注册 | `/register.html` | 功能页 | 用户名/昵称/密码/手机号校验，写入用户表 |
| 07 | 个人中心 | `/profile.html` | 功能页 | 资料读取与修改、我的订单、退出登录 |
| 08 | 后台管理 | `/admin.html` | 后台 | 菜单/优惠/用户 CRUD、搜索、分页、Canvas 仪表盘 |
| 09 | AI 点餐 | `/chat.html` | 扩展页 | 多轮对话，按预算推荐套餐 |
| 10 | 在线客服 | `/service.html` | 扩展页 | 客服人设约束，只答营业时间、招牌单品、配送范围 |
| 11 | 门店知识库 | `/kb.html` | 扩展页 | 文档上传、切片入库、RAG 检索问答 |
| 12 | 菜品识别 | `/vision.html` | 扩展页 | 上传图片，视觉模型识别菜品 |
| 13 | 语音点餐 | `/asr.html` | 扩展页 | 录音或上传音频，识别为点餐文字 |
| 14 | 数据库测试 | `/database.html` | 扩展页 | 输入账号密码，测试 MySQL 连接并返回版本 |

## 七、JavaScript 效果（≥6 个）

| # | 效果 | 所在页面 | 说明 |
|---|---|---|---|
| 1 | 轮播图 | 首页 | 3 张幻灯片自动播放、左右箭头、指示点切换、悬停暂停 |
| 2 | 分类 Tab | 菜单图鉴 | 从接口返回的分类动态生成，点击切换分类并重新请求 |
| 3 | 关键词搜索 | 菜单图鉴 / 首页 | 关键词传给 `keyword` 参数，支持 URL 直接带参 |
| 4 | 分页 | 菜单图鉴 / 后台 | 上一页、下一页、页码与总数显示 |
| 5 | 滚动监听 | 首页 / 详情 | 首页导航吸顶阴影；详情页顶部阅读进度条 |
| 6 | 本地存储 | 登录态 / 首页 | token 与用户信息存 localStorage；详情页写入最近浏览，首页读取展示 |
| 7 | 表单校验 | 登录 / 注册 / 个人中心 | 用户名、密码、手机号、邮箱实时校验与错误提示 |
| 8 | 后台弹窗 CRUD | 后台管理 | 新增/编辑弹窗、删除确认、搜索与分页 |
| 9 | 订单筛选 | 个人中心 | 全部 / 待取餐 / 已完成 / 已取消切换 |
| 10 | Canvas 粒子动画 | 首页 | 金色粒子连线背景，随窗口尺寸自适应 |

## 八、动画（≥3 处，覆盖 Canvas / transition / animation）

1. **Canvas 动画**：首页轮播上方的金色粒子连线（`requestAnimationFrame`）。
2. **CSS transition**：导航下划线、卡片悬停位移与图片缩放、按钮颜色过渡。
3. **CSS animation**：卡片淡入 `LJR_fade_up`、轮播指示点呼吸 `LJR_dot_pulse`。
4. **Canvas 仪表盘**：后台分类浏览量柱状图带生长动画，数据来自统计接口。

## 九、接口一览（统一响应 `{ code, msg, data }`）

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/health` | GET | 服务健康检查 |
| `/api/db-test` | POST | 测试 MySQL 连接，返回数据库版本 |
| `/api/menu/list` | GET | 菜单分页列表，支持 `page`、`pageSize`、`category`、`keyword` |
| `/api/menu/detail/:id` | GET | 菜单详情，浏览量 +1，返回同分类推荐 |
| `/api/menu/search` | GET | 菜单搜索（列表接口的搜索别名） |
| `/api/news` | GET | 优惠活动列表（按发布时间倒序） |
| `/api/offers/list` | GET | 优惠分页列表 |
| `/api/offers/detail/:id` | GET | 优惠详情 |
| `/api/offers/search` | GET | 优惠搜索 |
| `/api/gallery` | GET | 图文列表（兼容早期页面） |
| `/api/user/register` | POST | 注册，密码 scrypt 加盐哈希 |
| `/api/user/login` | POST | 登录，返回 2 小时 HMAC-SHA256 令牌 |
| `/api/user/profile` | GET / PUT | 读取 / 修改个人资料 |
| `/api/order/create` | POST | 创建订单，服务端按数据库价格重算金额 |
| `/api/order/list` | GET | 当前用户订单列表，支持状态筛选 |
| `/api/order/status` | POST | 修改订单状态 |
| `/api/admin/stat/overview` | GET | 仪表盘统计（需管理员） |
| `/api/admin/menu` | GET / POST | 菜单列表 / 新增（需管理员） |
| `/api/admin/menu/:id` | PUT / DELETE | 菜单修改 / 删除（需管理员） |
| `/api/admin/offers` | GET / POST | 优惠列表 / 新增（需管理员） |
| `/api/admin/offers/:id` | PUT / DELETE | 优惠修改 / 删除（需管理员） |
| `/api/admin/users` | GET / POST | 用户列表 / 新增（需管理员） |
| `/api/admin/users/:id` | PUT / DELETE | 用户修改 / 删除（需管理员） |
| `/api/chat` | POST | 大模型对话（字符串或 messages 数组） |
| `/api/kb/upload` | POST | 上传知识库文档并切片入库 |
| `/api/kb/ask` | POST | 基于知识库检索问答 |
| `/api/vision/describe` | POST | 图像理解 |
| `/api/asr/transcribe` | POST | 语音转文字 |

- 未登录访问 `/api/admin/*` 返回 HTTP 401；普通用户返回 HTTP 403。
- 详细请求参数与响应示例见 `24002120526-李嘉蕊-interface.md`。

## 十、数据库

数据库名 `ljr_fullstack`，共 4 张表，均以 `LJR_` 开头：

| 表 | 说明 | 测试数据 |
|---|---|---|
| `LJR_gallery` | 菜单（标题、描述、价格、图片、分类、浏览量） | 8 条 |
| `LJR_news` | 优惠活动（标题、摘要、正文、来源、发布时间） | 8 条 |
| `LJR_users` | 用户（用户名、scrypt 密码、昵称、手机、邮箱、角色、状态） | 12 条 |
| `LJR_orders` | 订单（用户、商品 JSON、金额、状态、备注） | 3 条 |

完整建表与测试数据 SQL 见 `24002120526-李嘉蕊-database.md`，导出文件见 `24002120526-李嘉蕊.sql`。

## 十一、测试账号

| 账号 | 密码 | 角色 | 用途 |
|---|---|---|---|
| `admin` | `admin123` | 管理员 | 登录后台管理、仪表盘、三实体 CRUD |
| `lijiari` | `123456` | 普通用户 | 个人中心、我的订单、加入订单 |
| `xulin` | `123456` | 普通用户（禁用） | 验证禁用账号登录拦截 |

## 十二、提交物清单

| 提交物 | 文件名 |
|---|---|
| 项目报告（Word / PDF） | `24002120526-李嘉蕊-三级项目报告.docx` / `.pdf` |
| 源码压缩包 | `24002120526-李嘉蕊.zip` |
| 提示词记录 | `24002120526-李嘉蕊-prompt.md` |
| 接口文档 | `24002120526-李嘉蕊-interface.md` |
| 数据库文档 | `24002120526-李嘉蕊-database.md` |
| 数据库导出 | `24002120526-李嘉蕊.sql` |
| 项目规则 | `agents.md` |
| 演示视频 | `24002120526-李嘉蕊-演示视频.mp4`（需本机录制，报告内说明录制步骤） |

## 十三、说明

- 本项目为课程作业演示，不产生真实交易，不收集真实用户信息。
- 页面文案、图片仅用于课堂练习，麦当劳相关商标与图片版权归原权利人所有。
- 所有图标来自本地 `frontend/icons/LJR_icons.svg` 与 `frontend/fonts/`，无外部 CDN 请求。
