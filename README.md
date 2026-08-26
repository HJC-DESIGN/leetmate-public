# LeetMate · 双人 LeetCode 打卡积分系统

LeetMate 是给两个人共同坚持 LeetCode 使用的 Web App。两位用户可以在不同网络、不同设备上分别注册，通过邀请码组成固定双人小组，手动记录题目、积累积分、保持个人与共同连续打卡，并兑换双方自定义的奖励。

所有核心业务数据都保存在 PostgreSQL。项目不使用本机文件、SQLite 或 localStorage 保存账号、打卡、积分和奖励。

## 已实现功能

- 邮箱密码注册、登录、退出和持久 Session
- 创建小组、6 位邀请码、邀请链接、并发安全的两人上限
- 手动新增、编辑、删除题目；同日同题防重复
- 每题固定 `+1`；删除追加 `-1` 反向流水
- 每日目标、个人当前/最长 streak、双人共同 streak
- 双人 Dashboard、今日进度、今日题目和双方积分
- 月度打卡日历与日期详情
- 小组自定义奖励、并发安全兑换、取消退款、搭档确认兑现
- 周/月双人趋势、累计/本周/本月、难度与积分统计
- 浅色/深色模式、移动端底部导航、PWA、加载/错误/空状态
- Vercel + Supabase PostgreSQL 部署配置

## 技术栈

- Next.js 16 App Router、React 19、TypeScript strict
- Tailwind CSS 4、shadcn/ui、Lucide、Recharts
- PostgreSQL、Prisma ORM 7、`@prisma/adapter-pg`
- Auth.js 5 Credentials、bcrypt
- Zod、React Server Actions、Vitest

## 项目结构

```text
src/
  app/                 页面、布局、Route Handlers、Server Actions
  components/          按 dashboard/checkin/calendar/rewards 等产品域拆分
  lib/                 数据库、会话、权限、日期与纯业务规则
  schemas/             Zod 输入校验
  services/            数据访问和事务业务逻辑
  generated/prisma/    npm install 自动生成，不提交
prisma/
  schema.prisma        PostgreSQL 数据模型
  migrations/          可审计的生产迁移
  seed.ts              两个 demo 账号、30 天打卡、10 个奖励
tests/                  数据库不变量测试
docs/ARCHITECTURE.md    架构与边界
DEPLOYMENT.md           Vercel + Supabase 完整部署步骤
```

## 环境要求

- Node.js `>= 20.19`（推荐 Node.js 22 LTS）
- npm 10+
- PostgreSQL 15+；本地可选 Docker Desktop

## 本地安装

```bash
npm install
```

在本机自行创建不纳入 Git 的 `.env` 并填写开发配置。真实数据库连接、认证密钥和部署变量只能保存在本机或云平台的加密环境变量中，不要提交到仓库；所需配置项和生产部署步骤见 [DEPLOYMENT.md](./DEPLOYMENT.md)。

启动本地 PostgreSQL：

```bash
docker compose up -d
```

初始化数据库并生成 demo 数据：

```bash
npm run db:migrate
npm run db:seed
```

启动应用：

```bash
npm run dev
```

访问 `http://localhost:3000`。

## Demo 账号

执行 seed 后可使用：

- `demo1@example.com`
- `demo2@example.com`
- 默认密码：`.env` 中的 `SEED_DEMO_PASSWORD`

Seed 创建一个两人小组、过去 30 天的题目和积分流水，以及 10 个自定义奖励。Seed 只用于开发或独立预览库，不应在已有真实用户的生产库反复运行。

## Prisma 命令

```bash
npm run db:generate        # 生成 Prisma Client
npm run db:migrate         # 本地创建/应用开发迁移
npm run db:migrate:deploy  # 生产环境只应用已提交迁移
npm run db:seed            # 显式生成 demo 数据
npm run db:studio          # 打开 Prisma Studio
```

Prisma 7 的 CLI 使用 `DIRECT_URL`；Vercel 运行时使用 `DATABASE_URL`。两者分开可以让 Serverless 查询走 Transaction Pooler，而迁移走 Session Pooler/直连。

## 质量检查

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## 部署

生产部署请完整阅读 [DEPLOYMENT.md](./DEPLOYMENT.md)。流程包括：

1. 在 Supabase 创建空 PostgreSQL 项目。
2. 配置运行池化连接和迁移连接。
3. 先执行 `npm run db:migrate:deploy`。
4. 将仓库导入 Vercel 并配置全部环境变量。
5. 两台不同设备分别注册，用邀请码完成真实双人组队。

## 核心安全与一致性

- 每个 Server Action 都重新验证 Session 和资源归属。
- 前端不能传积分值；打卡固定由服务端生成 `+1`。
- 打卡与积分、兑换与扣分、取消与退款均为数据库事务。
- `PointTransaction` 由 PostgreSQL 触发器保护为 append-only。
- 小组两人上限由事务行锁与数据库触发器共同保证。
- Supabase public schema 的业务表启用 RLS 且不建立匿名策略；应用只通过服务端数据库连接访问。
- 业务日期按小组 IANA 时区计算，服务器时间戳保存 UTC。

产品实现边界和关键设计见 [架构文档](./docs/ARCHITECTURE.md)。
