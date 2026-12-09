# agents.md · 项目宪法

> 姓名：李嘉蕊 | 学号：24002120526 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 本项目为 **移动端**麦当劳点餐平台，页面以 390×844 手机视口设计与验收，宽屏（≥600px）时以 430px 宽度居中显示手机框预览
  - 移动端样式统一放在 `css/LJR_mobile.css`，在所有页面中于 `css/LJR_main.css` 之后引入；顶栏为左侧汉堡菜单、居中 Logo、右侧登录入口，底部为固定 Tab 导航（首页 / 菜单 / AI / 我的），并使用 `env(safe-area-inset-bottom)` 适配全面屏
  - 移动端交互（抽屉菜单、遮罩、底部 Tab 注入）统一放在 `js/LJR_mobile.js`
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录
  - `fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格
  - 所有接口以 `/api/` 为前缀
  - 端口固定为 `8526`（学号 24002120526 后三位为 526，即 8526）
- 使用 `express.static` 托管 `frontend/` 静态资源目录
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业
- 后端依赖安装前先把 npm 源切换为国内镜像：
  - `npm config set registry https://registry.npmmirror.com`
  - 依赖安装：`npm i 包名`
- 数据库：MySQL（用户名 root、密码：****）
  - 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`、`PORT`）
  - 不得出现在代码或 agents.md 中，`.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `LJR_` 开头
- 每个文件头部包含注释块：
  - 姓名：李嘉蕊 | 学号：24002120526 | 时间：yyyy-mm-dd | 大模型：DeepSeek-V4.1-Flash

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `24002120526-李嘉蕊-prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- `24002120526-李嘉蕊-interface.md`（项目根目录）：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- `24002120526-李嘉蕊-database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功，非 0 表示失败

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外
