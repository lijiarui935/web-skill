# 安全自查 · API Key 管理

姓名：李嘉蕊　学号：24002120526　日期：2026-11-25

## 一、检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| `.env` 是否在 `.gitignore` 中 | 是，第 2 行为 `.env` | `01-gitignore-git-untracked.png` |
| `.env` 是否被 Git 跟踪 | 否，`git ls-files` 无输出 | `01-gitignore-git-untracked.png` |
| 前端代码是否残留 Key | 否，`sk-` 在 `frontend/` 中 0 命中 | `02-frontend-no-key.png` |
| `.env` 中 Key 是否打码 | 是，截图统一为 `sk-****` | `03-env-masked.png` |

## 二、截图

### 1. .gitignore 已忽略 .env，且未被 Git 跟踪

![gitignore 与 git 未跟踪](security/01-gitignore-git-untracked.png)

```text
PS ...\fullstack-init> git check-ignore -v backend/.env
.gitignore:2:.env	backend/.env
PS ...\fullstack-init> git ls-files | Select-String "\.env"
（无输出）
```

### 2. 前端代码中搜索不到 Key

![前端无 Key](security/02-frontend-no-key.png)

前端只调用 `/api/chat`、`/api/kb/*`、`/api/vision/*`、`/api/asr/*`，所有密钥只在后端 `.env` 读取。

### 3. .env 打码截图

![.env 打码](security/03-env-masked.png)

> 截图中的 Key 已统一涂成 `sk-****`，文档与截图中不出现任何明文。

## 三、可能泄露 Key 的 3 个地方

1. **前端代码**
   HTML/JS 是公开的，按 F12 就能看源码和网络请求。把 Key 写进 `fetch` 的请求头等于公开，别人可以直接拿去刷额度。
   **本项目做法**：前端只请求自己的后端接口，Key 只在 `backend/.env`，由后端读取后转发。

2. **Git 仓库**
   `.env` 如果没写进 `.gitignore`，一次 `git add .` 就会提交；即使之后删除，历史记录里仍能翻出来。
   **本项目做法**：`.gitignore` 第 2 行忽略 `.env`，并已用 `git check-ignore` 与 `git ls-files` 验证从未被跟踪。

3. **文档与截图**
   作业文档、聊天记录、演示截图里直接贴明文 Key，文件一旦外发就等于泄露。
   **本项目做法**：文档、readme、提示词记录一律写 `sk-****`；截图前先打码。

## 四、附加防护

- `.env` 不参与构建，前端产物里不会出现任何 `sk-` 字符串
- 后端对上游 401/403 做了分类提示，Key 失效时页面报「Key 无效」，不会把 Key 回显到前端
- 两组 Key 分别对应硅基流动与七牛，泄露一组不影响另一组，便于单独吊销
