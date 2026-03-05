# 脚本使用指南

本框架提供两种运行方式：

1. **独立脚本运行**：使用 `npx tsx` 直接运行，类似于原来的 `cms-user-management-fast.ts`
2. **Playwright Test 运行**：使用 Playwright 测试框架运行，适合 CI/CD 和批量测试

## 独立脚本运行

### 1. 完整用户管理流程

运行完整的测试流程：登录 → 导航到用户管理 → 搜索用户 → 修改昵称

```bash
# 使用 npm script
npm run run:user-management

# 或直接使用 tsx
npx tsx scripts/run-user-management.ts
```

**特点**：
- 有头模式运行，可以看到浏览器操作
- 自动录制视频到 `test-results/videos/`
- 详细的控制台日志输出
- 执行完成后等待 3 秒再关闭浏览器

### 2. 仅测试登录

只测试登录功能，不执行后续操作：

```bash
# 使用 npm script
npm run run:login

# 或直接使用 tsx
npx tsx scripts/run-login-only.ts
```

**用途**：
- 快速验证登录功能是否正常
- 测试验证码识别
- 调试登录相关问题

### 3. 搜索指定用户

搜索特定用户，支持命令行参数：

```bash
# 使用默认用户名（从配置文件读取）
npm run run:search

# 搜索指定用户
npx tsx scripts/run-search-user.ts 子游-自动化专属

# 搜索其他用户
npx tsx scripts/run-search-user.ts 张三
```

**用途**：
- 快速查找用户是否存在
- 验证搜索功能
- 调试搜索相关问题

## Playwright Test 运行

### 运行所有测试

```bash
# 默认无头模式
npm test

# 有头模式（可以看到浏览器）
npm run test:headed

# 指定浏览器
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### 运行指定测试文件

```bash
# 运行用户管理测试
npx playwright test tests/user-management.spec.ts

# 运行示例测试
npx playwright test tests/examples/simple-login.spec.ts
npx playwright test tests/examples/complete-workflow.spec.ts
npx playwright test tests/examples/error-handling.spec.ts
```

### 运行指定测试用例

使用 `-g` 参数匹配测试名称：

```bash
# 运行包含"登录"的测试
npx playwright test -g "登录"

# 运行完整流程测试
npx playwright test -g "完整流程"

# 运行错误处理测试
npx playwright test -g "错误处理"
```

### 调试模式

```bash
# 调试模式（会暂停在每个操作）
npm run test:debug

# 调试指定测试
npx playwright test tests/user-management.spec.ts --debug

# UI 模式（交互式调试）
npm run test:ui
```

### 查看测试报告

```bash
# 打开 HTML 报告
npm run test:report

# 报告文件位置
# - HTML: playwright-report/index.html
# - JSON: test-results/results.json
```

## 创建自定义脚本

你可以创建自己的独立脚本，参考现有脚本的模式：

```typescript
// scripts/my-custom-script.ts
import { BrowserManager } from '../src/utils/BrowserManager';
import { ConfigManager } from '../src/config/ConfigManager';
import { LoginPage } from '../src/pages/LoginPage';
import { Logger } from '../src/utils/Logger';

const logger = new Logger('MyScript');

async function main() {
  const browserManager = new BrowserManager();
  
  try {
    const config = ConfigManager.load('test');
    await browserManager.initialize(
      config.getBrowserConfig(),
      config.get('video')
    );
    
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    // 你的自定义逻辑
    const loginPage = new LoginPage(page, agent, config);
    // ... 更多操作
    
  } catch (error) {
    logger.error('执行失败', error as Error);
  } finally {
    await browserManager.close();
  }
}

main().catch(error => {
  console.error('程序执行失败:', error);
  process.exit(1);
});
```

运行自定义脚本：

```bash
npx tsx scripts/my-custom-script.ts
```

## 配置说明

### 环境变量

在 `.env` 文件中配置：

```env
# 测试环境
TEST_USERNAME=your_username
TEST_PASSWORD=your_password
TEST_BASE_URL=https://cms-test.colff.team/

# 运行模式
HEADLESS=false              # 独立脚本默认有头模式
VIDEO_ENABLED=true          # 是否录制视频
MAX_RETRIES=3               # 验证码识别最大重试次数

# 测试数据
SEARCH_USERNAME=子游-自动化专属
```

### 切换环境

修改脚本中的环境参数：

```typescript
// 使用测试环境
const config = ConfigManager.load('test');

// 使用预发布环境
const config = ConfigManager.load('staging');
```

## 常见用法场景

### 场景 1: 快速验证功能

```bash
# 快速测试登录是否正常
npm run run:login

# 快速测试完整流程
npm run run:user-management
```

### 场景 2: 调试特定问题

```bash
# 调试登录问题
npx tsx scripts/run-login-only.ts

# 调试搜索问题
npx tsx scripts/run-search-user.ts 测试用户
```

### 场景 3: CI/CD 集成

```bash
# 在 CI 环境运行所有测试
CI=true npm test

# 只运行核心测试
npx playwright test tests/user-management.spec.ts
```

### 场景 4: 批量测试

```bash
# 运行所有示例测试
npx playwright test tests/examples/

# 并行运行测试
npx playwright test --workers=4
```

## 视频和截图

### 视频录制

- **独立脚本**：自动录制到 `test-results/videos/`
- **Playwright Test**：失败时录制（CI 模式）或总是录制（本地模式）

### 截图

- 测试失败时自动截图
- 手动截图：在代码中调用 `await page.screenshot({ path: 'screenshot.png' })`

### 查看结果

```bash
# 视频位置
ls test-results/videos/

# 截图位置
ls test-results/screenshots/

# Playwright 报告（包含视频和截图链接）
npm run test:report
```

## 性能优化

### 并行执行

```bash
# 使用 4 个 worker 并行执行
npx playwright test --workers=4

# 使用所有可用 CPU
npx playwright test --workers=100%
```

### 选择性执行

```bash
# 只运行失败的测试
npx playwright test --last-failed

# 只运行特定标签的测试
npx playwright test --grep @smoke
```

## 故障排查

### 问题 1: 脚本运行失败

```bash
# 检查依赖是否安装
npm install

# 检查 Playwright 浏览器是否安装
npx playwright install
```

### 问题 2: 找不到元素

- 查看视频录制，确认页面状态
- 检查选择器是否正确
- 增加等待时间

### 问题 3: 验证码识别失败

- 查看日志中的识别结果
- 检查验证码图片是否清晰
- 增加重试次数（修改 `MAX_RETRIES`）

## 总结

- **快速测试**：使用独立脚本 (`npm run run:*`)
- **完整测试**：使用 Playwright Test (`npm test`)
- **调试**：使用 `--debug` 或 `--ui` 模式
- **CI/CD**：使用 Playwright Test 配合环境变量
