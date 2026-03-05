# CMS 自动化测试框架

基于 Playwright + Midscene + TypeScript 的企业级 CMS 自动化测试框架，采用 Page Object Model 设计模式，提供智能元素定位、AI 辅助操作、验证码识别等功能。

## 特性

- ✅ **Page Object Model**: 模块化、可维护的测试架构
- 🤖 **AI 辅助**: 使用 Midscene 实现验证码识别和智能降级
- 🎯 **智能定位**: 多选择器策略 + AI 降级，提高测试稳定性
- 🔄 **重试机制**: 灵活的重试策略，应对网络波动和临时性问题
- 🌍 **多环境支持**: 轻松切换测试、预发布、生产环境
- 📹 **视频录制**: 自动录制测试执行过程，快速定位问题
- 📊 **详细报告**: HTML、JSON 多种格式的测试报告
- 🔒 **安全管理**: 环境变量管理敏感信息，日志自动脱敏

## 项目结构

```
cms-automation-framework/
├── src/
│   ├── pages/              # Page Objects
│   │   ├── BasePage.ts     # 基础页面类
│   │   ├── LoginPage.ts    # 登录页面
│   │   └── UserManagementPage.ts  # 用户管理页面
│   ├── utils/              # 工具类
│   │   ├── BrowserManager.ts     # 浏览器管理
│   │   ├── ConfigManager.ts      # 配置管理
│   │   ├── Logger.ts             # 日志记录
│   │   ├── RetryHelper.ts        # 重试助手
│   │   └── PopupHandler.ts       # 弹窗处理
│   ├── config/             # 配置管理
│   └── types/              # TypeScript 类型定义
├── tests/                  # 测试用例
│   ├── fixtures.ts         # 测试 fixtures
│   └── user-management.spec.ts  # 用户管理测试
├── config/                 # 环境配置
│   ├── test.config.ts      # 测试环境配置
│   └── staging.config.ts   # 预发布环境配置
├── .env.example            # 环境变量模板
├── playwright.config.ts    # Playwright 配置
├── tsconfig.json           # TypeScript 配置
└── package.json            # 项目依赖

```

## 安装

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0

### 安装步骤

1. 克隆项目

```bash
git clone <repository-url>
cd cms-automation-framework
```

2. 安装依赖

```bash
npm install
npm install @midscene/web playwright @playwright/test tsx --save-dev
```

3. 安装 Playwright 浏览器

```bash
npx playwright install
```

4. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入实际的用户名和密码
```

## 快速开始

详细的脚本使用指南请查看 [SCRIPTS.md](docs/SCRIPTS.md)

### 方式 1: 使用独立脚本运行（推荐用于快速测试）

类似于原来的 `npx tsx cms-user-management-fast.ts` 运行方式：

```bash
# 运行完整的用户管理流程（登录 → 导航 → 搜索 → 修改昵称）
npm run run:user-management

# 仅测试登录功能
npm run run:login

# 搜索指定用户
npm run run:search
# 或指定用户名
npx tsx scripts/run-search-user.ts 子游-自动化专属
```

**特点**：
- ✅ 有头模式运行，可以看到浏览器操作
- ✅ 自动录制视频
- ✅ 详细的控制台日志
- ✅ 类似原来的 `npx tsx` 运行方式

### 方式 2: 使用 Playwright Test 运行（推荐用于 CI/CD）

```bash
# 运行所有测试
npm test

# 运行测试（有头模式，可以看到浏览器）
npm run test:headed

# 调试模式
npm run test:debug

# UI 模式（交互式测试）
npm run test:ui

# 运行指定的测试文件
npx playwright test tests/user-management.spec.ts

# 运行指定的测试用例（使用 -g 匹配测试名称）
npx playwright test -g "完整流程"
npx playwright test -g "登录"
```

### 查看测试报告

```bash
npm run test:report
```

## 配置说明

### 环境变量

在 `.env` 文件中配置：

```env
# 测试环境
TEST_USERNAME=your_username
TEST_PASSWORD=your_password
TEST_BASE_URL=https://cms-test.colff.team/

# 测试配置
HEADLESS=false              # 是否无头模式
VIDEO_ENABLED=true          # 是否录制视频
MAX_RETRIES=3               # 最大重试次数
SEARCH_USERNAME=子游-自动化专属  # 测试数据
```

### 多环境配置

在 `config/` 目录下创建不同环境的配置文件：

- `test.config.ts` - 测试环境
- `staging.config.ts` - 预发布环境
- `prod.config.ts` - 生产环境（谨慎使用）

## 编写测试用例

### 基本示例

```typescript
import { test, expect } from './fixtures';

test('用户登录测试', async ({ loginPage, config }) => {
  const envConfig = config.getEnvConfig('test');
  const success = await loginPage.login(
    envConfig.credentials.username,
    envConfig.credentials.password
  );
  expect(success).toBe(true);
});
```

### 使用 Page Object

```typescript
test('搜索用户', async ({ userManagementPage, config }) => {
  await userManagementPage.navigateToUserManagement();
  
  const username = config.getTestData('searchUsername');
  const success = await userManagementPage.searchUser(username);
  
  expect(success).toBe(true);
});
```

## CI/CD 集成

### GitHub Actions 示例

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Run tests
        env:
          TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
          CI: true
        run: npm test
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## 调试技巧

### 1. 使用 Debug 模式

```bash
npm run test:debug
```

### 2. 使用 UI 模式

```bash
npm run test:ui
```

### 3. 查看视频录制

测试失败时，视频会自动保存到 `test-results/videos/` 目录。

### 4. 查看截图

失败的测试会自动截图，保存到 `test-results/screenshots/` 目录。

### 5. 查看日志

所有操作都有详细的日志输出，包括：
- 步骤信息
- 元素定位过程
- AI 操作记录
- 错误信息

## 常见问题

### Q: 验证码识别失败怎么办？

A: 框架会自动重试 3 次。如果仍然失败，可以：
1. 检查验证码图片是否清晰
2. 增加重试次数（修改 `MAX_RETRIES` 环境变量）
3. 查看视频录制，确认验证码识别过程

### Q: 元素定位失败怎么办？

A: 框架使用智能定位策略：
1. 首先尝试多个预定义选择器
2. 如果都失败，使用 AI 降级策略
3. 如果仍然失败，会截图保存当前页面状态

可以在 Page Object 中添加更多选择器，或优化 AI 指令。

### Q: 如何在 CI 环境运行？

A: 设置环境变量 `CI=true`，框架会自动：
- 使用 headless 模式
- 只在失败时保存视频
- 使用 CI 友好的日志格式

## 贡献指南

欢迎贡献！请遵循以下步骤：

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue。
