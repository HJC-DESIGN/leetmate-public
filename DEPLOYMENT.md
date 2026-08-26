# LeetMate 部署：Vercel + Supabase PostgreSQL

本文给出从空 Supabase 项目到公网 LeetMate 的完整生产流程。部署后，电脑无需保持开机；两位用户可从不同网络和设备访问同一个 Vercel 地址，账号与业务数据保存在云 PostgreSQL。

## 1. 准备代码仓库

在项目根目录初始化 Git，并推送到你自己的 GitHub 私有或公开仓库：

```bash
git init
git add .
git commit -m "feat: build LeetMate MVP"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/leetmate.git
git push -u origin main
```

确认 `.env`、`.env.local`、环境变量模板和 `.vercel` 均未提交。真实配置只保存在本机或云平台的加密环境变量中。

## 2. 创建 Supabase PostgreSQL

1. 登录 Supabase，创建一个新项目和强数据库密码。
2. 等待数据库完成初始化。
3. 打开项目的 **Connect** 面板。
4. 复制 **Transaction Pooler** 连接串（端口 `6543`），作为 `DATABASE_URL`。
5. 复制 **Session Pooler** 连接串（端口 `5432`），作为 `DIRECT_URL`。如果执行迁移的网络支持 IPv6，也可以用 Direct connection。

推荐格式：

```env
DATABASE_URL="postgresql://postgres.PROJECT_REF:PASSWORD@REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.PROJECT_REF:PASSWORD@REGION.pooler.supabase.com:5432/postgres"
```

密码中如有 `@`、`:`、`/`、`#` 等字符，必须进行 URL 编码。不要把真实连接串提交到 Git。

Transaction Pooler 用于 Vercel Serverless 运行查询；Session Pooler/直连用于 Prisma migration。不要用端口 `6543` 执行 migration。

## 3. 首次生产迁移

在本机创建一个不会提交的 `.env.production.local`，填入生产 `DIRECT_URL` 和 `DATABASE_URL`。最直接的方式是临时将值放入本机 `.env`，迁移完成后恢复开发配置。

先检查迁移，再部署：

```bash
npm ci
npx prisma migrate status
npm run db:migrate:deploy
```

`db:migrate:deploy` 只应用仓库中已审核的 migration，不会修改 migration 文件，也不会重置生产数据。

不要在真实生产库执行 `prisma migrate dev`。不要默认执行 `npm run db:seed`；Seed 会写入 demo 账号和演示数据。

### 可选：GitHub Actions 手动迁移

仓库包含 `.github/workflows/migrate-production.yml`。在 GitHub 的 `production` Environment 中添加：

- `PRODUCTION_DIRECT_URL`
- `PRODUCTION_DATABASE_URL`

然后从 Actions 手动运行 **Migrate production database**。手动触发避免每个 Preview 或并发 Vercel build 同时执行迁移。

## 4. 创建 Vercel 项目

1. 登录 Vercel，选择 **Add New → Project**。
2. 导入刚才的 GitHub 仓库。
3. Framework Preset 选择 Next.js；Root Directory 保持仓库根目录。
4. `vercel.json` 已指定 `npm ci`、`npm run build` 和新加坡区域 `sin1`。
5. 暂时不要让真实用户使用，先完成环境变量配置与数据库迁移。

## 5. Vercel 环境变量

在 **Project Settings → Environment Variables** 添加：

| 变量 | Production 值 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | Supabase Transaction Pooler `:6543` | 应用运行查询 |
| `DIRECT_URL` | Supabase Session Pooler `:5432` 或 Direct | Prisma generate/migration |
| `AUTH_SECRET` | 至少 32 字节随机值 | Auth.js 签名密钥 |
| `AUTH_TRUST_HOST` | `true` | 信任 Vercel Host |
| `AUTH_URL` | `https://YOUR_PROJECT.vercel.app` | 正式应用地址 |
| `NEXTAUTH_URL` | 同 `AUTH_URL` | 兼容 Auth.js/NextAuth 部署 |
| `NEXT_PUBLIC_APP_URL` | 同 `AUTH_URL` | Metadata 与分享链接绝对地址 |

可在本地运行 `npx auth secret` 生成 `AUTH_SECRET`，然后只把值填入 Vercel。不要提交、分享或复用真实密钥。

Production 必须配置全部变量。Preview 最好使用独立 Supabase 项目或数据库分支；不要让不受信任的 Preview 连接真实生产用户库。

环境变量更新只影响之后的新部署；修改后需要 Redeploy。

## 6. 部署与验收

触发 Vercel Production Deploy。部署成功后依次检查：

1. 打开 `https://YOUR_PROJECT.vercel.app/register` 注册账号 A。
2. A 创建双人小组，复制邀请码或 `/join/XXXXXX` 链接。
3. 在另一台设备或无痕浏览器注册账号 B。
4. B 打开邀请链接并加入；第三个账号应看到“小组已满”。
5. A 打卡一道题，确认 Dashboard、历史、日历、统计和积分都增加 1。
6. 重复提交同日同题，确认不会再次加分。
7. 创建 1 分奖励并兑换，确认余额扣除、兑换状态为待兑现。
8. B 登录并确认兑现。

测试两台设备时不要共享同一浏览器 Cookie；使用不同设备、不同浏览器配置文件或无痕窗口。

## 7. 后续迁移发布方案

每次修改 `prisma/schema.prisma` 时：

1. 在本地开发 PostgreSQL 执行 `npm run db:migrate -- --name meaningful_name`。
2. 阅读生成的 SQL，确认不会意外删列、丢数据或长时间锁表。
3. 提交 Schema 与 migration。
4. 发布前备份生产库；先对 Preview/测试库执行 `db:migrate:deploy`。
5. 对向后兼容的 migration，先执行生产迁移，再发布应用代码。
6. 破坏性变更采用 expand/migrate/contract：先加新结构，回填并双写，最后在后续版本删除旧结构。

Vercel build 不自动运行 migration，这是有意设计：自动扩缩容或并行 Preview build 不应竞争生产数据库迁移锁。

## 8. 备份与恢复

- 启用并确认 Supabase 项目可用的备份策略。
- 重大迁移前使用 Supabase 备份或 `pg_dump` 生成可恢复快照。
- `PointTransaction` 是 append-only；业务纠错通过新增反向流水，不直接更新/删除旧流水。
- 不要用 seed、`prisma migrate reset` 或手工 `DROP TABLE` 操作生产库。

## 9. 常见部署问题

### `P1001` / 无法连接数据库

- Vercel 运行连接应使用 Transaction Pooler `6543`。
- 迁移应使用 Session Pooler `5432` 或可达的 Direct connection。
- 检查密码是否 URL 编码、项目是否暂停、环境变量是否配置到 Production。

### `prepared statement ... already exists`

确认 Transaction Pooler URL 带有 `pgbouncer=true`，并使用当前项目的 `@prisma/adapter-pg` 配置。

### `relation ... does not exist`

数据库 migration 尚未执行，或 Vercel 连接了另一个 Supabase 项目。运行 `npm run db:migrate:deploy` 并核对连接串。

### 登录后反复回到登录页

检查 `AUTH_SECRET`、`AUTH_URL`、`NEXTAUTH_URL` 与实际 HTTPS 域名。自定义域名启用后，更新这三个 URL 变量并重新部署。

### 连接数耗尽

确认 Vercel 使用 Transaction Pooler 和 `connection_limit=1`。不要把 Direct connection 当作 Serverless 运行连接。

## 10. 域名与 PWA

Vercel 免费域名即可使用，不需要应用商店上架。手机浏览器打开生产 URL 后，可使用“添加到主屏幕”。Service Worker 只缓存版本化静态资源，不缓存账号页面或用户业务数据；离线缓存不是核心数据来源。
