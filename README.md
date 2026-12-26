# 多模态情绪识别虚拟陪伴软件（aiemotion）

面向情绪管理与心理健康关怀的智能陪伴系统，覆盖多模态情绪识别记录、
情绪标签与趋势分析、虚拟陪伴角色对话、心理评估与日记、放松资源收藏
等业务环节，帮助用户记录情绪变化、获得陪伴支持并管理个人心理健康数据。

## 在线演示

- 演示地址：<https://siyosi.github.io/aiemotion/>
- 演示账号：`admin` / `123456`

> GitHub Pages 只能托管静态网页，无法运行 Express 后端和 MySQL，因此在线
> 演示版使用前端内置的演示数据（由 `aiemotion.sql` 的种子数据生成）。
> 登录、查询、新增、编辑、删除、搜索和分页均可正常操作，修改保存在
> 访问者自己浏览器的 localStorage 中，不会影响其他访问者；清除浏览器
> 数据后会恢复初始演示数据。本地开发模式则连接真实的 Express 后端与
> MySQL 数据库。

## 功能模块

| 模块 | 功能 |
| --- | --- |
| 首页大屏 | 情绪记录、用户、多模态数据、标签等核心指标，以及情绪分布、近 30 天趋势和最近活动 |
| 情绪识别 | 情绪记录、多模态数据（文本/语音/面部/视频/图片）、情绪标签、用户标签、情绪趋势的增删改查与统计 |
| 虚拟陪伴 | 陪伴角色、对话会话、对话消息管理 |
| 心理健康 | 心理评估（抑郁/焦虑/压力/睡眠）、情绪日记、提醒任务 |
| 资源板块 | 放松资源浏览与个人收藏管理 |
| 系统管理 | AI 模型配置查看（类型、版本、准确率、响应时间、状态等） |
| 个人中心 | 个人信息查看与修改、密码修改 |
| 系统账户 | 用户注册与登录（JWT 认证） |

各列表页均支持条件筛选与分页。

## 技术栈

- 前端：React 18 + Ant Design 5 + React Router + Axios
- 数据可视化：ECharts / Recharts
- 后端：Node.js + Express 4（JWT 认证、Helmet、CORS、Morgan 日志）
- 数据库：MySQL（mysql2 连接池）
- 在线演示部署：GitHub Pages + GitHub Actions 自动构建发布

## 项目结构

```text
aiemotion/
├── client/            # React 前端
│   ├── public/        # 静态资源与 index.html
│   └── src/
│       ├── pages/     # 各业务页面（情绪识别/虚拟陪伴/心理健康/资源/系统）
│       ├── components/# 公共组件（Layout 布局等）
│       ├── contexts/  # 登录状态上下文
│       └── utils/
│           ├── api.js     # 接口请求封装
│           ├── mockApi.js # 在线演示模式的数据接口模拟
│           └── mockData.js# 由 aiemotion.sql 生成的演示数据
├── server/            # Express 后端
│   ├── config/        # 数据库连接配置
│   ├── routes/        # 接口路由（按模块拆分）
│   └── server.js      # 程序入口
├── aiemotion.sql      # 建库、建表与演示种子数据（20 张表）
└── .github/workflows/ # GitHub Pages 自动部署配置
```

## 本地运行

### 环境要求

- Node.js 18 或更高版本
- MySQL 8.0 或更高版本

### 1. 导入数据库

```bash
mysql -u root -p < aiemotion.sql
```

脚本会创建 `aiemotion` 数据库、20 张业务表，并写入演示种子数据，
其中包含初始账号 `admin` / `123456`。

### 2. 启动后端

将 `server/.env.example` 复制为 `server/.env`，按本地环境修改 MySQL
连接信息：

```ini
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=aiemotion
DB_PORT=3306
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

然后启动后端服务（默认监听 5001 端口）：

```bash
cd server
npm install
npm start
```

> 注意：真实的 `.env` 包含数据库密码，已通过 `.gitignore` 排除，
> 请勿将其提交到 GitHub。

### 3. 启动前端

```bash
cd client
npm install
npm start
```

浏览器打开 <http://localhost:3000> 即可。开发模式下前端通过代理
将 `/api` 请求转发到本地 Express 后端（5001 端口）。

## 接口概览

后端接口统一以 `/api` 为前缀，主要资源包括：

- 账户：`POST /api/auth/register`、`POST /api/auth/login`、
  `GET/PUT /api/auth/profile`、`PUT /api/auth/change-password`
- 首页大屏：`GET /api/dashboard/overview`、
  `GET /api/dashboard/emotion-distribution`、
  `GET /api/dashboard/emotion-trend`、`GET /api/dashboard/media-stats`、
  `GET /api/dashboard/top-tags`、`GET /api/dashboard/recent-activities`
- 情绪识别：`/api/emotions`、`/api/media`、`/api/emotion-tags`、
  `/api/user-tags`、`/api/trends`（含 `/stats/summary` 统计接口）
- 虚拟陪伴：`/api/roles`、`/api/sessions`、`/api/messages`
- 心理健康：`/api/assessments`、`/api/diaries`、`/api/reminders`
- 资源板块：`/api/resources`、`/api/collections`
- 系统管理：`GET /api/models`

各资源均提供查询（支持分页与条件筛选）、新增、修改和删除接口。

## 在线部署

仓库已配置 GitHub Actions 工作流
（`.github/workflows/deploy.yml`）：每次向 `main` 分支推送代码后，
会自动构建前端并发布到 GitHub Pages。首次使用时需在仓库
**Settings → Pages** 中将 Source 设置为 **GitHub Actions**。
