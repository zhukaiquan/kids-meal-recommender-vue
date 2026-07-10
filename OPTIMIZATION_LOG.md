# 项目优化记录

## 2026-07-10：仓库结构收敛

- 目标：统一主分支、worktree 和前端技术栈，为后续功能迭代建立唯一基线。
- 成功标准：只保留 `main` 和根工作区；Vue 3 + TypeScript + Vite 成为唯一实现；测试与生产构建通过。
- 禁止范围：不修改推荐逻辑、交互流程或产品功能。
- 改动内容：
  - 将 V1.5 线性快进为 `main`。
  - 移除重复 V1.5 worktree。
  - 删除已合并的 Vanilla/V1.5 开发分支。
  - 将旧工程实验线保存为 `archive/meal-ticket-v1-engineering-2026-07-10` 标签后删除活动分支。
  - 新增根目录 `README.md`，明确唯一应用目录、技术栈、完成度、运行命令和分支约定。
  - 更新开发规格状态，避免继续显示为“准备开发”。
- 验证结果：
  - `npm test`：28 项通过，0 项失败。
  - `npm run build`：TypeScript 检查、Vite 生产构建和 PWA 构建通过。
  - `node docs/prototypes/meal-ticket-demo.test.mjs`：通过。
  - 本地只保留 `main` 和一个 worktree。
- 剩余风险：
  - 跨天状态切换仍是下一轮 P0 功能目标。
  - `npm ci` 出现 `source-map` 和 `glob` 的上游弃用警告，本轮未升级依赖。
