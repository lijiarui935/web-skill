# 接口记录 · 李嘉蕊 24002120526

> 规则：每次创建或修改接口后追加写入，禁止覆盖。
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功。

---

## GET /api/health

- 路径：`/api/health`
- 方法：`GET`
- 请求参数：无
- 响应示例：
```json
{
  "code": 0,
  "msg": "ok",
  "data": { "name": "李嘉蕊", "studentId": "24002120526", "port": 8526, "time": "2026/11/20 10:30:00" }
}
```
- 修改时间：2026-11-20

---

## POST /api/db-test

- 路径：`/api/db-test`
- 方法：`POST`
- 请求参数（JSON）：
```json
{ "username": "root", "password": "你的数据库密码" }
```
- 成功响应示例：
```json
{ "code": 0, "msg": "数据库连接成功", "data": { "version": "9.0.1", "user": "root", "host": "localhost" } }
```
- 失败响应示例：
```json
{ "code": 1, "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)", "data": { "errorCode": "ER_ACCESS_DENIED_ERROR" } }
```
- 说明：连接参数中的密码只用于本次测试，不写入日志、不写入数据库
- 修改时间：2026-11-20

---

## GET /api/news

- 路径：`/api/news`
- 方法：`GET`
- 请求参数：无
- 响应示例：
```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    {
      "id": 1,
      "title": "国产开源大模型发布新一代推理版本",
      "summary": "数学与代码能力大幅提升……",
      "content": "……",
      "source": "科技日报",
      "publish_time": "2026-11-18T09:00:00.000Z",
      "cover_img": ""
    }
  ]
}
```
- 排序：按 `publish_time` 倒序
- 修改时间：2026-11-20

---

## GET /api/gallery

- 路径：`/api/gallery`
- 方法：`GET`
- 请求参数：无
- 响应示例：
```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    {
      "id": 1,
      "title": "大模型推理集群",
      "description": "万卡集群通过高速互联支撑大模型训练与推理……",
      "img_url": "images/LJR_gallery_1.jpg",
      "category": "人工智能",
      "views": 1860,
      "create_time": "2026-11-10T02:00:00.000Z"
    }
  ]
}
```
- 排序：按 `create_time` 倒序
- 修改时间：2026-11-20

---

## POST /api/chat · AI 聊天（2026-11-25）

- 功能：转发请求到硅基流动 Chat Completions（`https://api.siliconflow.cn/v1/chat/completions`），密钥从 `backend/.env` 的 `SILICONFLOW_API_KEY` 读取，模型 `SILICONFLOW_MODEL`（默认 `deepseek-ai/DeepSeek-V4-Flash`）
- 请求体（只保留最近 20 条，单条最长 4000 字）：

```json
{
  "messages": [
    { "role": "system", "content": "你是「星轨科技资讯站」的 AI 助手……" },
    { "role": "user", "content": "用一句话介绍你自己" }
  ]
}
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "reply": "我是 Qwen，由阿里云开发的大型语言模型……",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "usage": { "prompt_tokens": 28, "completion_tokens": 46, "total_tokens": 74 },
    "elapsed": 1199
  }
}
```

- 失败响应：`{ "code": 400 | 401 | 500 | 502, "msg": "原因", "data": null }`
  - 400：messages 不是非空数组
  - 401：硅基流动密钥无效
  - 500：`.env` 未配置 `SILICONFLOW_API_KEY`
  - 502：上游超时或返回异常

### 补充：多平台切换参数（2026-11-25）

请求体新增可选字段 `provider`：

```json
{
  "provider": "siliconflow",
  "messages": [ { "role": "user", "content": "你好" } ]
}
```

| provider | 读取的 .env 变量 | BaseURL | 默认模型 |
|---|---|---|---|
| `siliconflow`（默认） | `SILICONFLOW_API_KEY` / `SILICONFLOW_BASE_URL` / `SILICONFLOW_MODEL` | https://api.siliconflow.cn/v1 | deepseek-ai/DeepSeek-V4-Flash |
| `qiniu` | `QINIU_API_KEY` / `QINIU_BASE_URL` / `QINIU_MODEL` | https://api.qnaigc.com/v1 | deepseek/deepseek-v4-flash |

响应 `data` 增加 `provider` 字段；未配置对应 Key 时返回 `code=500`，提示缺少哪个变量。

### 知识库（RAG）接口（2026-11-25）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/kb/upload` | multipart/form-data，字段名 `file`；支持 txt/md/pdf/doc/docx/pptx；单文件 ≤20MB |
| GET | `/api/kb/list` | 返回 `{ list, total }` |
| DELETE | `/api/kb/:id` | 删除某个知识库文件及其向量 |
| POST | `/api/kb/ask` | 请求 `{ question, topK?, provider? }`，返回 `{ answer, sources[], model, usage, elapsed }` |

处理流程：解析纯文本 → 按 450 字切片（重叠 80 字）→ `BAAI/bge-m3` 向量化（1024 维）→ 余弦相似度取 TopK → 拼进 system 提示词 → 调大模型。
控制台会打印 `[→ 发送给大模型]` 和 `[← 收到大模型返回]` 两段完整 JSON，便于答辩展示。

### 图像识别接口（2026-11-25）

`POST /api/vision/describe`，multipart/form-data：

| 字段 | 必填 | 说明 |
|---|---|---|
| `image` | 是 | 图片文件，jpg / png / webp / gif / bmp，≤10MB |
| `prompt` | 否 | 自定义提问，默认「请用三句话描述这张图片…」 |

返回：

```json
{
  "code": 0,
  "data": {
    "description": "这是一碗热气腾腾的麻婆豆腐…",
    "model": "Qwen/Qwen3-VL-8B-Instruct",
    "fileName": "dish-1.jpg",
    "mimeType": "image/jpeg",
    "size": 153600,
    "prompt": "用两句话描述这张图片",
    "usage": { "total_tokens": 900 },
    "elapsed": 5750
  }
}
```

实现要点：multer 内存存储（不落盘）→ 图片转 base64 data URL → 以 OpenAI 多模态格式 `content:[{type:"image_url"},{type:"text"}]` 发给视觉模型 → 取 `choices[0].message.content`。
控制台同样打印 `[图像识别 → 发送给大模型]`（base64 截断显示）与 `[图像识别 ← 收到大模型返回]`。

### 语音识别接口（2026-11-25）

`POST /api/asr/transcribe`，multipart/form-data，字段名 `audio`：
- 支持 mp3 / wav / m4a / webm / ogg / flac / aac / amr，≤20MB
- 音频只在内存中中转，不落盘

返回：

```json
{
  "code": 0,
  "data": {
    "text": "今天天气不错，我们一起去公园散步吧，顺便买2斤苹果。",
    "model": "qwen-audio-3.0-asr-flash",
    "fileName": "recording.wav",
    "mimeType": "audio/wav",
    "size": 226734,
    "duration": 5,
    "elapsed": 2217
  }
}
```

上游：七牛 `POST https://api.qnaigc.com/v1/audio/transcriptions`，模型 `qwen-audio-3.0-asr-flash`（表单字段 `model` + `file`），返回 `{ text, usage:{seconds,type} }`。
控制台打印 `[语音识别 → 发送给模型]`（音频只打元信息）与 `[语音识别 ← 收到模型返回]`。

---

## 主题调整（2026-11-30）

站点整体改为「麦当劳点餐 App」主题，接口路径、请求字段、响应结构全部保持不变，仅业务数据与示例文案变化：

- `GET /api/news`：`LJR_news` 表改为麦当劳优惠活动（限时套餐、会员日、新品），仍按 `publish_time` 倒序；
- `GET /api/gallery`：`LJR_gallery` 表改为菜单图鉴（汉堡、小食、甜品、饮品），字段不变；
- `POST /api/chat`：system 示例改为「你是「麦当劳点餐 App」的 AI 点餐助手……」，在线客服人设改为只答营业时间、招牌单品、配送范围；
- `POST /api/kb/ask`：system 提示改为「麦当劳点餐 App 门店知识库问答助手」，只依据上传的门店资料回答；
- `POST /api/vision/describe`：默认提问改为识别餐品名称、食材、份量与口味；
- `POST /api/asr/transcribe`：示例语音内容改为点餐语句「来一份巨无霸套餐和一杯可乐」。

修改时间：2026-11-30

---

## 三级项目新增接口（2026-11-30）

> 统一响应格式仍是 `{ code, msg, data }`；鉴权接口需带请求头 `Authorization: Bearer <token>`。
> 未登录访问受保护接口返回 HTTP 401 `{ code: 401, msg: "未登录或登录已过期，请重新登录" }`；普通用户访问后台接口返回 HTTP 403。

### GET /api/menu/list

- 路径：`/api/menu/list`
- 方法：`GET`
- 请求参数（query）：

| 参数 | 必填 | 说明 |
|---|---|---|
| `page` | 否 | 页码，默认 1 |
| `pageSize` | 否 | 每页条数，默认 8，最大 50 |
| `category` | 否 | 分类筛选，如 `汉堡` |
| `keyword` | 否 | 标题/描述模糊搜索 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [{ "id": 1, "title": "巨无霸", "description": "双层牛肉饼……", "img_url": "images/LJR_gallery_1.jpg", "category": "汉堡", "views": 3210, "create_time": "2026-11-28T02:00:00.000Z" }],
    "total": 8, "page": 1, "pageSize": 8, "totalPages": 1,
    "categories": [{ "category": "汉堡", "count": 2 }]
  }
}
```

### GET /api/menu/detail/:id

- 路径：`/api/menu/detail/1`
- 方法：`GET`
- 请求参数：路径参数 `id`（菜单主键）
- 说明：每次请求把 `views` 加 1，并返回同分类推荐 `related`（最多 3 条）
- 响应示例：`{ "code": 0, "msg": "查询成功", "data": { "id": 1, "title": "巨无霸", "views": 3211, "related": [] } }`

### GET /api/menu/search

- 路径：`/api/menu/search?keyword=鸡`
- 方法：`GET`
- 请求参数：`keyword`（必填，匹配标题/描述/分类）
- 响应示例：`{ "code": 0, "msg": "搜索成功", "data": { "keyword": "鸡", "total": 3, "list": [] } }`

### GET /api/offers/list · /api/offers/detail/:id · /api/offers/search

- 与菜单接口结构一致，数据源为 `LJR_news`（优惠活动），按 `publish_time` 倒序
- `/api/offers/list` 支持 `page`、`pageSize`（默认 5）、`keyword`
- `/api/offers/detail/:id` 返回 `title / summary / content / source / publish_time / cover_img`
- `/api/offers/search?keyword=麦乐送` 匹配标题、摘要、正文，最多 20 条

### POST /api/user/register

- 请求体：

```json
{ "username": "testuser01", "password": "123456", "nickname": "测试用户", "phone": "13800000013" }
```

- 校验：用户名 4-20 位字母/数字/下划线；密码 6-32 位；昵称 2-20 字；手机号 11 位
- 成功响应：`{ "code": 0, "msg": "注册成功，请登录", "data": { "id": 13, "username": "testuser01", "nickname": "测试用户" } }`
- 说明：密码经 `crypto.scryptSync` 加盐哈希后入库，数据库不保存明文

### POST /api/user/login

- 请求体：`{ "username": "admin", "password": "admin123" }`
- 成功响应：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJpZCI6MSwidXNlcm5hbWUiOiJhZG1pbiIsInJvbGUiOiJhZG1pbiIsImV4cCI6MTc5NjAyODg4ODA4NH0.4Ro0GQCs1Bep7MCNY72XKNsVEbVwghQVHDUrjRFHzhk",
    "user": { "id": 1, "username": "admin", "nickname": "管理员", "role": "admin", "status": 1 }
  }
}
```

- 失败响应：`{ "code": 1, "msg": "用户名或密码错误" }`；禁用账号返回「该账号已被禁用，请联系管理员」
- 令牌：HMAC-SHA256 签名，有效期 2 小时

### GET /api/user/profile · PUT /api/user/profile

- 需登录（`Authorization: Bearer <token>`）
- `GET` 返回当前用户资料（不含密码）
- `PUT` 请求体 `{ "nickname": "李嘉蕊", "phone": "13800000002", "email": "lijiari@ljr.com" }`，只允许修改昵称、手机、邮箱

### 移动端点餐订单接口（均需登录）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/order/create` | 创建订单，请求体 `{ items: [{ id, spec, count }], remark }`，金额按数据库价格重算（套餐 +6 元），默认状态 `paid` |
| GET | `/api/order/list` | 订单分页列表，支持 `page`、`pageSize`（≤30）、`status`，返回 `list/total/page/pageSize/counts` |
| POST | `/api/order/status` | 修改订单状态，请求体 `{ id, status }`，仅允许本人把 `paid` 改为 `done` 或 `cancelled` |

- 创建成功响应示例：

```json
{
  "code": 0,
  "msg": "下单成功",
  "data": {
    "id": 1,
    "user_id": 2,
    "items": [{ "id": 1, "title": "巨无霸", "spec": "套餐", "count": 2, "price": 29 }],
    "amount": 58,
    "status": "paid",
    "remark": "",
    "create_time": "2026-11-30 10:20:00"
  }
}
```

- 列表响应中的 `counts`：`{ "paid": 1, "done": 2, "cancelled": 0 }`，用于订单页状态 Tab 的角标
- 未带令牌或令牌过期统一返回 HTTP 401：`{ "code": 401, "msg": "未登录或登录已过期，请重新登录" }`
- 数量限制：单个商品 1–20 份，单笔订单最多 30 种商品

### 后台管理接口（均需管理员登录）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/admin/stat/overview` | 仪表盘统计：菜单/优惠/用户总数、总浏览量、分类分布、浏览量 Top5、近 6 个月优惠数 |
| GET | `/api/admin/menu` | 菜单分页列表，支持 `page`、`pageSize`、`keyword` |
| POST | `/api/admin/menu` | 新增菜单 `{ title, description, img_url, category, views }` |
| PUT | `/api/admin/menu/:id` | 修改菜单 |
| DELETE | `/api/admin/menu/:id` | 删除菜单 |
| GET | `/api/admin/offers` | 优惠分页列表，支持 `keyword` |
| POST / PUT / DELETE | `/api/admin/offers[/:id]` | 优惠增删改 `{ title, summary, content, source, publish_time }` |
| GET | `/api/admin/users` | 用户分页列表，支持 `keyword` |
| POST | `/api/admin/users` | 新增用户 `{ username, password, nickname, phone, email, role }` |
| PUT | `/api/admin/users/:id` | 修改昵称、手机、邮箱、角色、状态 |
| DELETE | `/api/admin/users/:id` | 删除用户（不能删除当前登录账号） |

- 统计响应示例：

```json
{
  "code": 0,
  "msg": "统计成功",
  "data": {
    "menuCount": 8, "menuViews": 18161, "offersCount": 8, "userCount": 12, "activeUserCount": 11,
    "categories": [{ "name": "小食", "count": 2, "views": "5680" }],
    "topViewed": [{ "id": 3, "title": "金黄薯条", "category": "小食", "views": 3540 }],
    "months": [{ "month": "2026-06", "count": 2 }]
  }
}
```

修改时间：2026-11-30
