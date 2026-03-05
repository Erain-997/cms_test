# 快速开始指南

## 🚀 5 分钟上手

### 1. 安装依赖

```bash
npm install
npx playwright install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入你的用户名和密码
```

### 3. 运行测试

#### 方式 A: 独立脚本（类似原来的 npx tsx 方式）

```bash
# 完整流程：登录 → 导航 → 搜索 → 修改昵称
npm run run:user-management

# 仅测试登录
npm run run:login

# 搜索用户
npm run run:search
```

#### 方式 B: Playwright Test

```bash
# 运行所有测试
npm test

# 有头模式（可以看到浏览器）
npm run test:headed

# 运行指定测试
npx playwright test tests/user-management.spec.ts
```

## 📝 常用命令

### 独立脚本运行

| 命令 | 说明 |
|------|------|
| `npm run run:user-management` | 完整用户管理流程 |
| `npm run run:login` | 仅测试登录 |
| `npm run run:search` | 搜索用户（使用默认用户名） |
| `npx tsx scripts/run-search-user.ts 张三` | 搜索指定用户 |

### Playwright Test 运行

| 命令 | 说明 |
|------|------|
| `npm test` | 运行所有测试（无头模式） |
| `npm run test:headed` | 运行所有测试（有头模式） |
| `npm run test:debug` | 调试模式 |
| `npm run test:ui` | UI 模式（交互式） |
| `npm run test:report` | 查看测试报告 |

### 运行指定测试

```bash
# 运行指定文件
npx playwright test tests/user-management.spec.ts

# 运行指定用例（使用 -g 匹配名称）
npx playwright test -g "登录"
npx playwright test -g "完整流程"
npx playwright test -g "搜索"

# 运行示例测试
npx playwright test tests/examples/simple-login.spec.ts
npx playwright test tests/examples/complete-workflow.spec.ts
npx playwright test tests/examples/error-handling.spec.ts
```

## 🎯 两种运行方式的区别

### 独立脚本 (`npm run run:*`)

- ✅ 类似原来的 `npx tsx cms-user-management-fast.ts`
- ✅ 有头模式，可以看到浏览器操作
- ✅ 适合快速测试和调试
- ✅ 可以传递命令行参数
- ✅ 简单直接，易于理解

### Playwright Test (`npm test`)

- ✅ 适合 CI/CD 集成
- ✅ 支持并行执行
- ✅ 自动生成测试报告
- ✅ 支持多浏览器测试
- ✅ 更强大的断言和测试组织

## 📹 查看测试结果

### 视频录制

所有测试都会自动录制视频：

```bash
# 视频保存位置
ls test-results/videos/
```

### 截图

测试失败时自动截图：

```bash
# 截图保存位置
ls test-results/screenshots/
```

### 测试报告

```bash
# 打开 HTML 报告
npm run test:report
```

## 🔧 常见问题

### Q: 如何运行指定的测试用例？

```bash
# 使用 -g 参数匹配测试名称
npx playwright test -g "登录"
npx playwright test -g "完整流程"
```

### Q: 如何在有头模式下运行？

```bash
# 独立脚本默认就是有头模式
npm run run:user-management

# Playwright Test 使用 --headed
npm run test:headed
# 或
npx playwright test --headed
```

### Q: 如何调试测试？

```bash
# 方式 1: 使用 debug 模式
npm run test:debug

# 方式 2: 使用 UI 模式
npm run test:ui

# 方式 3: 在代码中添加断点
await page.pause();  // 会暂停并打开调试器
```

### Q: 验证码识别失败怎么办？

- 框架会自动重试 3 次
- 查看视频录制，确认验证码图片
- 可以增加重试次数（修改 `.env` 中的 `MAX_RETRIES`）

### Q: 如何切换测试环境？

修改 `.env` 文件中的环境变量：

```env
# 测试环境
TEST_BASE_URL=https://cms-test.colff.team/

# 预发布环境
# TEST_BASE_URL=https://cms-staging.ffff.team/
```

## 📚 更多文档

- [完整 README](README.md) - 详细的项目介绍
- [脚本使用指南](docs/SCRIPTS.md) - 所有脚本的详细说明
- [开发文档](docs/DEVELOPMENT.md) - 如何添加新功能和测试

## 🎉 开始使用

现在你可以运行第一个测试了：

```bash
# 运行完整流程
npm run run:user-management
```

或者

```bash
# 运行 Playwright 测试
npm test
```

祝测试愉快！🚀
