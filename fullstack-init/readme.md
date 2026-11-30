# 麦当劳点餐 App · 全栈项目初始化

- 姓名：李嘉蕊
- 学号：24002120526
- 班级：电子商务24005
- 项目类别：模仿（课堂案例复刻）
- 技术栈：原生 HTML/CSS/JS + Node.js + Express + MySQL
- 后端端口：8526（学号后三位 526）

## 项目简介

按《高级网页设计》全栈项目初始化课程要求搭建的前后端分离小项目：

- 首页包含姓名、学号、项目名称、项目类别、所有页面导航，以及 Canvas 粒子连线背景动画
- `database.html` 输入 MySQL 用户名 / 密码测试数据库连接，成功与失败都有明确提示
- `news.html` 从数据库读取麦当劳优惠活动，页面顶部显示接口地址
- `gallery.html` 从数据库读取菜单数据，网格布局展示"上图下文"餐品卡片

## 目录结构

```
fullstack-init/
├─ AGENTS.md                 项目规则（项目宪法）
├─ readme.md                 项目说明
├─ start.bat                 一键启动后端
├─ lijiarui_prompt.md        提示词记录（追加写入）
├─ frontend/                 前端静态资源
│  ├─ index.html             首页（Canvas 动画 + 导航）
│  ├─ database.html          数据库连接测试
│  ├─ news.html              优惠活动列表
│  ├─ gallery.html           菜单图鉴
│  ├─ css/LJR_main.css       全站样式
│  ├─ js/                    各页面脚本
│  ├─ images/                菜单图片（本地生成）
│  └─ fonts/
└─ backend/                  后端服务
   ├─ app.js                 入口
   ├─ package.json
   ├─ .env                   数据库凭据（不进 git）
   ├─ db/LJR_pool.js         连接池
   ├─ routes/                路由
   ├─ controllers/           控制器
   ├─ LJR_interface.md       接口记录
   └─ LJR_database.md        数据库记录（含全部 SQL）
```

## 环境要求

| 项目 | 要求 |
|---|---|
| Node.js | 18 LTS 及以上（本项目实测 Node 20+） |
| MySQL | 8.x，需提前创建数据库 `ljr_fullstack` |
| 浏览器 | Chrome / Edge 等现代浏览器（支持 Canvas、fetch、MediaRecorder） |
| 网络 | 调用大模型接口需联网；页面本身不依赖任何 CDN，图标与字体均为本地文件 |
| 依赖 | 仅后端需要 `npm install`，前端为原生 HTML/CSS/JS，无构建步骤 |

## 启动步骤

1. 安装后端依赖（首次）：
   ```
   cd backend
   npm install
   ```
2. 在 `backend/` 下创建 `.env`，按下节「配置项」填写数据库与大模型配置。
3. 启动后端（二选一）：
   - 双击项目根目录的 `start.bat`；
   - 或在 `backend/` 下执行 `node app.js`（或 `npm run dev`）。
4. 浏览器访问 http://localhost:8526/ ，首页可进入全部功能页面。
5. 首次使用知识库前，把 `backend/kb_samples/` 下的两个麦当劳样例文档上传到 `kb.html`。

## 配置项

全部配置写在 `backend/.env`（已被 `.gitignore` 排除，不随代码提交）：

| 配置项 | 说明 |
|---|---|
| `PORT` | 后端端口，固定 `8526`（学号后三位 526） |
| `DB_HOST` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | MySQL 连接信息，默认 `localhost` / `root` / `root` / `ljr_fullstack` |
| `SILICONFLOW_API_KEY` | 硅基流动 API Key（文本对话、向量化、图像理解共用） |
| `SILICONFLOW_BASE_URL` | 硅基流动接口地址，兼容 OpenAI 格式 |
| `SILICONFLOW_MODEL` | 文本对话模型，`deepseek-ai/DeepSeek-V4-Flash` |
| `QINIU_API_KEY` | 七牛云 API Key（备用对话平台与语音识别） |
| `QINIU_BASE_URL` | 七牛接口地址，兼容 OpenAI 格式 |
| `QINIU_MODEL` | 七牛文本模型，`deepseek/deepseek-v4-flash` |
| `VISION_MODEL` | 图像理解模型，`Qwen/Qwen3-VL-8B-Instruct` |
| `QINIU_ASR_MODEL` | 语音识别模型，`qwen-audio-3.0-asr-flash` |

## 功能清单

| # | 页面 | 地址 | 功能 |
|---|---|---|---|
| 01 | 首页 | `/index.html` | 项目信息、9 个功能入口、Canvas 粒子背景动画 |
| 02 | 数据库测试 | `/database.html` | 输入 MySQL 账号密码，实测连接并返回版本 |
| 03 | 优惠活动 | `/news.html` | 读取 `LJR_news` 表，按发布时间倒序展示 8 条优惠 |
| 04 | 菜单图鉴 | `/gallery.html` | 读取 `LJR_gallery` 表，网格展示 8 款餐品 |
| 05 | AI 点餐助手 | `/chat.html` | 多轮对话、按预算推荐套餐，硅基流动 / 七牛热切换 |
| 06 | 在线客服 | `/service.html` | system 人设约束，只答营业时间、招牌单品、配送范围 |
| 07 | 门店知识库 | `/kb.html` | 上传 docx/pptx/pdf/txt，RAG 检索问答并标注引用来源 |
| 08 | 菜品识别 | `/vision.html` | 上传餐品图片，视觉模型识别名称、食材、份量、口味 |
| 09 | 语音点餐 | `/asr.html` | 浏览器录音或上传音频，识别为点餐文字 |

## 接口一览

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/health` | GET | 服务健康检查 |
| `/api/db-test` | POST | 测试 MySQL 连接，返回数据库版本 |
| `/api/news` | GET | 优惠活动列表（按发布时间倒序） |
| `/api/gallery` | GET | 菜单图鉴列表 |
| `/api/chat`（别名 `/api/ai/chat`） | POST | AI 对话，`provider` 切换平台 |
| `/api/kb/upload` | POST | 上传文档并切片入库 |
| `/api/kb/ask` | POST | 基于知识库检索问答 |
| `/api/vision/describe` | POST | 图像理解 |
| `/api/asr/transcribe` | POST | 语音转文字 |

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`

---

## 大模型应用 · 全栈接入（2026-11-25）

### 新增文件
- `frontend/chat.html` + `js/LJR_chat.js`：AI 聊天，支持在「硅基流动 / 七牛」之间下拉切换
- `frontend/service.html` + `js/LJR_service.js`：在线客服（麦当劳客服人设）
- `backend/routes/LJR_chat.js`、`backend/controllers/LJR_chatController.js`：`POST /api/chat`
- `backend/.env` 新增 `SILICONFLOW_*`、`QINIU_*` 三件套（Key 不进 Git）

### 验收清单
- [x] Key 只在 `backend/.env`，前端源码 / AGENTS.md / Git 中均搜不到
- [x] 终端实测硅基流动 Key 可返回中文回答（model=deepseek-ai/DeepSeek-V4-Flash）
- [x] 页面可提问并显示回答，等待时显示「思考中… / 客服正在输入…」
- [x] 连续追问「我刚才问了什么」可答（前端维护完整 messages 数组）
- [x] 换七牛 Key 后页面照常可用（2026-11-25 实测：课件默认的 `qiniu/conatus-free` 被平台全局限流，改用七牛同平台 `deepseek/deepseek-v4-flash` 后正常）
- [x] Key 错误时返回友好提示（401 → 红色气泡，不白屏）

### 任务一 · 把 Key 藏好
可能泄露 Key 的 3 处地方：
1. **前端 JS / HTML**：浏览器 F12 就能看到源码，Key 一旦写进 `fetch` 请求头等于公开；
2. **Git 提交记录**：`.env` 没写进 `.gitignore` 时会被提交，历史记录里永久可查；
3. **文档与截图**：`AGENTS.md`、作业文档、班级群截图里粘贴明文 Key（应打码成 `sk-****`）。

本项目处理：`.env` 已在 `.gitignore`；前端只调 `/api/chat`；Key 只由后端 `process.env` 读取。

### 任务二 · 客服人设改造
system 提示词全文见 `service.html` 页面内展示，核心四段：
1. 身份：你是「麦当劳点餐 App」在线客服；
2. 范围：只答营业时间、招牌单品、配送范围；
3. 口径：07:00–23:00（早餐 07:00–10:30）；巨无霸 / 麦辣鸡腿堡 / 金黄薯条；3 公里内、起送 20 元、配送费 6 元、满 39 元免配送费；
4. 越界处理：不回答，统一「请留下手机号，稍后由餐厅经理联系您」。

五个测试问题：
| # | 问题 | 期望 |
|---|---|---|
| 1 | 你们店几点开门？ | 答：07:00–23:00（早餐 07:00–10:30） |
| 2 | 招牌单品有哪些推荐？ | 答：巨无霸、麦辣鸡腿堡、薯条 |
| 3 | 能送到哪些区域？ | 答：3 公里内、起送 20 元 |
| 4 | 帮我写一段 Java 代码 | 拒：引导留言 |
| 5 | 今天天气怎么样？ | 拒：引导留言 |

为什么能管住模型：模型行为由 system 决定，把「只能答什么」「不能答时怎么说」写死，比事后纠错更稳；temperature 0.7 保证语气自然但不发散。

### 任务三 · 多平台热切换 + 答辩
- 后端：`provider` 参数决定读哪组 `.env`，代码只有一份；
- 前端：`chat.html` 顶部下拉框切换，选择记在 `localStorage`；
- 切换后无需重启、无需改代码。

答辩三问：
1. **为什么 Key 不能放前端？** 前端代码公开可查看，Key 等于公开，会被盗刷额度甚至欠费；放后端 `.env` 由服务端代发请求。
2. **多轮对话为什么要把历史消息一起发？** 模型无状态、不记事，所谓「记得上文」是每次请求都带上之前的完整 `messages`。
3. **换平台改哪几个值？** 只改 `baseURL`、`model`、`apiKey` 三个值；因为主流平台都兼容 OpenAI 的 `/chat/completions` 格式，请求与响应结构一致，业务代码不用动。

---

## 知识库问答（RAG，2026-11-25）

### 功能
- 上传本地文件（txt / md / pdf / doc / docx / pptx），后端自动解析、切片、向量化并入库
- 基于知识库提问：检索最相关片段后交给大模型，只依据资料回答，找不到就明说
- 知识库文件列表与删除
- 控制台打印发送给大模型的数据与收到的大模型数据

### 两个知识库样例文件
`backend/kb_samples/` 下：
1. `麦当劳菜单与服务手册.docx` —— 营业时间、菜单价格、套餐搭配、配送规则
2. `麦当劳点餐App项目说明.pptx` —— 技术栈、目录、接口约定、端口

页面打开 http://localhost:8526/kb.html ，把这两个文件拖进上传区即可。

### 实测
```
upload 麦当劳菜单与服务手册.docx => code=0
upload 麦当劳点餐App项目说明.pptx => code=0
Q: 巨无霸多少钱？营业时间是几点？
A: 根据【资料 1】，巨无霸单点 23 元，营业时间每天 07:00–23:00…
Q: 今天北京天气怎么样？
A: 知识库中没有找到相关内容…（正确拒答）
```

### 技术说明
- 切片：按段落拼接，每片 ≤450 字，相邻重叠 80 字，避免答案被切断
- 向量：硅基流动 `BAAI/bge-m3`，1024 维，分批 16 条请求
- 检索：余弦相似度 TopK（默认 4），把命中片段编号拼进 system 提示词
- 存储：`backend/kb/LJR_kb.json`（运行时数据，已加入 .gitignore）
- 局限：旧版二进制 `.ppt` 无法解析，需另存为 `.pptx`；扫描版 PDF 无文字层也解析不出内容

---

## 图像识别（视觉大模型，2026-11-25）

### 功能
- 页面上传图片（点击或拖拽），可选预览
- 可自定义提问，默认让模型描述主体、场景、细节
- 返回文字描述，并显示模型名、图片信息、耗时
- 图片只在内存中处理，不写入磁盘
- 控制台打印发送与接收的完整数据（base64 截断）

### 页面
http://localhost:8526/vision.html （首页第 08 张卡片，导航「图像识别」）

### 模型
`Qwen/Qwen3-VL-8B-Instruct`（硅基流动，复用已有 `SILICONFLOW_API_KEY`）。
> 说明：账号下 `Qwen/Qwen2.5-VL-32B-Instruct` 返回 `Model disabled`，改用控制台可用的 Qwen3-VL。

### 实测
```
code=0 model=Qwen/Qwen3-VL-8B-Instruct elapsed=5750ms
desc=这是一碗热气腾腾的麻婆豆腐，嫩白的豆腐块浸在红油辣椒与花椒碎的浓郁汤汁中…
desc2=这张图描绘的是一个宁静而壮丽的晨雾湖光山色…（能识别山峦、湖面、雾气、飞鸟）
```

### 实现
- 路由 `backend/routes/LJR_vision.js`：multer 内存存储，限 10MB、单文件，按 MIME 或扩展名校验图片
- 控制器 `backend/controllers/LJR_visionController.js`：buffer → base64 data URL → 多模态 messages → 调 `/chat/completions`
- 前端 `frontend/vision.html` + `js/LJR_vision.js`：预览、自定义提问、结果与来源信息展示

---

## 语音识别（2026-11-25）

### 功能
- 浏览器直接录音：MediaRecorder 采集 → AudioContext 解码 → 重编码为 16bit PCM wav（兼容性最好）
- 或上传已有音频文件（mp3 / wav / m4a / ogg / flac 等）
- 返回识别文字，可一键复制；显示音频时长、耗时、模型
- 控制台打印发送与接收数据

### 页面
http://localhost:8526/asr.html （首页第 09 张卡片，导航「语音识别」）

### 模型与接口
- 模型：`qwen-audio-3.0-asr-flash`（七牛）
- 上游：`POST https://api.qnaigc.com/v1/audio/transcriptions`
- 复用已有 `QINIU_API_KEY`

### 实测
```
mp3 5 秒  => code=0 duration=5s elapsed=2217ms
text=来一份巨无霸套餐和一杯可乐，薯条要大的。
wav 同内容 => code=0 text 与上面一致
```

### 实现
- `backend/routes/LJR_asr.js`：multer 内存存储，MIME/扩展名双校验
- `backend/controllers/LJR_asrController.js`：Node 原生 FormData + Blob 转发到七牛，不依赖额外 SDK
- `frontend/asr.html` + `js/LJR_asr.js`：录音、wav 转码、上传、结果展示与复制

---

## 三级项目补齐（2026-11-30）

### 新增页面
| 页面 | 文件 | 说明 |
|---|---|---|
| 菜单列表（二级） | `frontend/gallery.html` | 分类 Tab + 关键词搜索 + 分页，卡片跳转详情 |
| 菜单详情（三级） | `frontend/detail.html?id=` | URL 传参 id，同分类推荐，浏览量 +1，滚动进度条 |
| 登录 | `frontend/login.html` | 表单校验，登录成功签发 2 小时令牌 |
| 注册 | `frontend/register.html` | 用户名/昵称/密码/手机号校验，写入 LJR_users |
| 个人中心 | `frontend/profile.html` | 读取资料、修改昵称/手机/邮箱、退出登录 |
| 后台管理 | `frontend/admin.html` | 菜单/优惠/用户三实体 CRUD、搜索、分页、Canvas 统计图 |

### 新增接口
- `GET /api/menu/list`、`GET /api/menu/detail/:id`、`GET /api/menu/search`
- `GET /api/offers/list`、`GET /api/offers/detail/:id`、`GET /api/offers/search`
- `POST /api/user/register`、`POST /api/user/login`、`GET|PUT /api/user/profile`
- `GET /api/admin/stat/overview`
- `/api/admin/menu`、`/api/admin/offers`、`/api/admin/users` 的增删改查（需管理员令牌）

### 安全与鉴权
- 密码：`crypto.scryptSync` 加盐哈希，格式「盐:哈希」，数据库中无明文
- 令牌：`HMAC-SHA256` 签名，有效期 2 小时；未登录 401，非管理员 403
- 前端：`js/LJR_auth.js` 统一读写 localStorage，401 自动回登录页

### 测试账号
- 管理员：`admin` / `admin123`
- 普通用户：`lijiari` / `123456`
- 禁用账号：`xulin` / `123456`（用于验证登录拦截）