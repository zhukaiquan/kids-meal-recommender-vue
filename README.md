# 智能饭票抽签机

这是一个帮助家庭减少“这一餐做什么”决策负担的单餐推荐工具。用户先选择早餐、午餐或晚餐，再生成、微调并确认当前餐次的饭票。

## 当前实现

- 唯一应用目录：`apps/meal-ticket-v1`
- 主技术栈：Vue 3、TypeScript、Vite
- 数据存储：`localStorage`，并镜像到 IndexedDB
- 当前阶段：V1 核心流程已实现，Vue/TypeScript/Vite Phase 0 迁移已完成

已经具备：

- 早餐、午餐、晚餐串行选择。
- 生成当前餐、换整餐、换单项、确认当前餐。
- 基础时间、过敏项和预设模板配置。
- 7 天内尽量避免确认过的同名菜。
- 本地持久化、基础事件记录和错误恢复页。
- 自动化测试、TypeScript 检查、生产构建和 PWA 构建。

尚未完成：

- 跨天时保留历史和偏好，同时重置当天饭票。
- 首次生成前确认“无过敏”或完成过敏配置。
- 用户编辑模板结构，而不只是选择内置模板。
- 将“其他”忌口文本转为推荐约束。
- 可供运营查看的指标汇总或导出。

下一轮唯一优先目标：修复跨天状态切换，并补回归测试。

## 本地运行

```bash
cd apps/meal-ticket-v1
npm install
npm run dev
```

验证：

```bash
npm test
npm run build
```

## 项目文档

- 开发规格：`docs/superpowers/specs/2026-07-06-meal-ticket-dev-ready-spec.md`
- 交互对齐：`docs/superpowers/specs/2026-07-06-meal-ticket-interaction-alignment.md`
- 角色验收：`docs/superpowers/reports/2026-07-07-meal-ticket-role-acceptance.md`
- 原始实现计划：`docs/superpowers/plans/2026-07-07-meal-ticket-v1-implementation.md`

## 分支约定

- `main` 是唯一长期主线。
- 功能分支只用于短期开发，验证完成后合并并删除。
- worktree 只用于确有隔离需要的任务，任务结束后移除。
