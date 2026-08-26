# LeetMate 架构设计

本文记录 LeetMate 实现前确定的技术边界、数据一致性约束与部署边界。

## 系统边界

- Next.js App Router 同时承载页面、Server Actions 和少量 Route Handlers。
- Auth.js 使用邮箱密码登录；密码仅保存 bcrypt 哈希。
- PostgreSQL 是账号、小组、打卡、积分和奖励的唯一权威数据源。
- Prisma Client 只在服务端数据访问层使用，客户端组件不接触数据库连接或机密环境变量。
- Vercel 运行时使用 PostgreSQL 池化连接，Prisma CLI 使用独立直连执行迁移。

## 关键业务不变量

1. 一个账号最多属于一个双人小组；一个小组最多两人。
2. 同一用户、同一题号、同一业务日期只能存在一条打卡记录。
3. 完成题目的积分固定为 `+1`，由服务端生成，前端不能指定。
4. 积分是 append-only 流水之和；删除打卡、取消兑换都新增反向流水。
5. 打卡、反向积分、奖励兑换等多表写入必须位于同一数据库事务。
6. 所有小组资源读取和写入必须重新校验当前账号的小组成员身份。
7. 时间戳保存为 UTC；“今天”与 streak 使用小组 `timezone` 计算的业务日期。

## 数据模型

- `User`：账号、密码哈希和个人资料。
- `Group`：双人组、邀请码和业务时区。
- `GroupMember`：账号与小组关系；`userId` 唯一。
- `ProblemRecord`：手动 LeetCode 打卡；同日同题复合唯一。
- `DailyGoal`：按生效日期保存目标历史，而非覆盖旧目标。
- `PointTransaction`：不可更新/删除的积分流水。
- `Reward`：小组自定义奖励；删除采用停用语义。
- `RewardRedemption`：兑换成本快照、兑换状态和兑现人。

数据库迁移额外提供数值检查、积分符号检查、双人上限并发触发器和流水只追加触发器。应用服务仍会执行同样的校验，以返回友好的中文错误。

## 页面路由

| 范围 | 路由 |
| --- | --- |
| 公共 | `/`、`/login`、`/register`、`/join/[inviteCode]` |
| 核心 | `/dashboard`、`/group`、`/checkin` |
| 数据 | `/history`、`/calendar`、`/statistics` |
| 奖励 | `/rewards`、`/rewards/history` |
| 账号 | `/settings` |

## 代码组织

```text
src/
  app/                 路由、布局、Server Actions、Route Handlers
  components/          按产品域拆分的 UI 与通用组件
  lib/                 数据库、身份、日期、权限等基础能力
  services/            事务和复杂业务规则
  schemas/             Zod 输入校验
  generated/prisma/    postinstall 自动生成，不提交
prisma/
  schema.prisma
  migrations/
  seed.ts
tests/                  跨模块业务与数据库不变量测试
docs/                   架构和部署文档
```

## Phase 交付顺序

严格执行 Phase 1 到 Phase 10：基础设施、数据库、认证、小组、打卡、Dashboard、日历、奖励、统计、体验完善。每阶段完成后运行 lint、typecheck、test、build，全部通过才进入下一阶段。
