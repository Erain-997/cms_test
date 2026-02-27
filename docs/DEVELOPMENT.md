# 开发文档

## 项目架构

### 设计模式

本项目采用 **Page Object Model (POM)** 设计模式，将页面元素和操作封装为对象，提高代码可维护性和可复用性。

### 核心组件

#### 1. BasePage (基础页面类)

所有页面对象的基类，提供通用功能：

- 基础元素操作（click、fill、getText）
- 智能元素定位（smartClick、smartFill）
- AI 辅助操作（aiAct、aiQuery）
- 等待和截图功能

#### 2. Page Objects (页面对象)

每个页面对应一个 Page Object 类：

- **LoginPage**: 处理登录流程，包括验证码识别
- **UserManagementPage**: 处理用户管理操作

#### 3. Utils (工具类)

- **BrowserManager**: 管理浏览器生命周期
- **ConfigManager**: 管理配置和环境变量
- **Logger**: 统一日志记录
- **RetryHelper**: 提供重试机制
- **PopupHandler**: 处理弹窗和对话框

## 开发指南

### 添加新的 Page Object

1. 在 `src/pages/` 目录创建新文件

```typescript
import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BasePage } from './BasePage';
import { TestConfig } from '../types/config.types';

export class NewPage extends BasePage {
  // 定义页面元素选择器
  private readonly selectors = {
    button: ['button.primary', 'button[type="submit"]'],
    input: ['input[name="field"]', 'input.field-input']
  };
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig) {
    super(page, agent, config);
  }
  
  // 实现页面操作方法
  async performAction(): Promise<boolean> {
    const success = await this.smartClick(
      this.selectors.button,
      'click on the submit button'
    );
    return success;
  }
}
```

2. 在 `tests/fixtures.ts` 中添加 fixture

```typescript
export const test = base.extend<TestFixtures>({
  newPage: async ({ browserManager, config }, use) => {
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    const newPage = new NewPage(page, agent, config);
    await use(newPage);
  }
});
```

### 编写测试用例

1. 创建测试文件 `tests/feature.spec.ts`

```typescript
import { test, expect } from './fixtures';

test.describe('功能测试', () => {
  test('测试用例名称', async ({ newPage, config }) => {
    // 使用 test.step 分离测试步骤
    await test.step('步骤 1', async () => {
      const result = await newPage.performAction();
      expect(result).toBe(true);
    });
    
    await test.step('步骤 2', async () => {
      // 更多操作
    });
  });
});
```

### 智能元素定位

使用 `smartClick` 和 `smartFill` 方法，提供多个选择器和 AI 降级：

```typescript
// 多选择器策略
const success = await this.smartClick(
  [
    'button.primary',
    'button[type="submit"]',
    '.submit-btn'
  ],
  'click on the submit button'  // AI 降级指令
);
```

### 使用重试机制

```typescript
import { RetryHelper } from '../utils/RetryHelper';

const result = await RetryHelper.retry(
  async () => {
    return await someOperation();
  },
  {
    maxRetries: 3,
    delay: 1000,
    onRetry: (attempt, error) => {
      console.log(`重试第 ${attempt} 次`, error);
    }
  }
);
```

### 日志记录

```typescript
import { Logger } from '../utils/Logger';

const logger = new Logger('MyComponent');

logger.info('信息日志');
logger.warn('警告日志');
logger.error('错误日志', error);
logger.step(1, '步骤描述');
logger.success('成功消息');
```

### 配置管理

```typescript
import { ConfigManager } from '../config/ConfigManager';

const config = ConfigManager.load('test');

// 获取配置值
const baseUrl = config.get('environments.test.baseUrl');
const maxRetries = config.get('retry.maxRetries', 3);

// 获取环境配置
const envConfig = config.getEnvConfig('test');
console.log(envConfig.credentials.username);

// 获取测试数据
const testData = config.getTestData('searchUsername');
```

## 调试技巧

### 1. 使用 Debug 模式

```bash
npm run test:debug
```

在代码中添加断点：

```typescript
await page.pause();  // Playwright 会暂停，打开调试器
```

### 2. 慢动作模式

在配置中设置 `slowMo`：

```typescript
browser: {
  slowMo: 1000  // 每个操作延迟 1 秒
}
```

### 3. 查看元素定位过程

Logger 会自动记录所有元素定位尝试：

```
✓ 点击成功，选择器: button.primary
⚠️ 所有选择器都失败，尝试 AI 操作
✓ AI 操作成功: click on the submit button
```

### 4. 截图调试

在任何位置添加截图：

```typescript
await this.screenshot('debug-point-1');
```

### 5. 视频回放

测试失败时，视频会自动保存到 `test-results/videos/`，可以回放查看整个执行过程。

## 最佳实践

### 1. 选择器策略

- 优先使用稳定的选择器（ID、data-testid）
- 提供多个备选选择器
- 使用 AI 降级作为最后手段

```typescript
private readonly selectors = {
  button: [
    '[data-testid="submit-button"]',  // 最稳定
    'button#submit',                   // 次选
    'button.primary',                  // 备选
    'button[type="submit"]'            // 通用
  ]
};
```

### 2. 等待策略

- 避免使用固定延迟 `sleep()`
- 优先使用条件等待 `waitForSelector()`

```typescript
// 不好的做法
await this.sleep(2000);

// 好的做法
await this.waitForSelector('.result', { timeout: 5000 });
```

### 3. 错误处理

- 使用 try-catch 捕获错误
- 记录详细的错误信息
- 失败时截图保存状态

```typescript
try {
  await this.performAction();
} catch (error) {
  this.logger.error('操作失败', error as Error);
  await this.screenshot('action-failed');
  throw error;
}
```

### 4. 测试数据管理

- 不要在测试代码中硬编码数据
- 使用配置文件管理测试数据
- 使用环境变量管理敏感信息

```typescript
// 不好的做法
const username = '子游-自动化专属';

// 好的做法
const username = config.getTestData('searchUsername');
```

### 5. 测试独立性

- 每个测试应该独立运行
- 不依赖其他测试的执行顺序
- 测试前后清理状态

## 性能优化

### 1. 并行执行

在 `playwright.config.ts` 中配置：

```typescript
workers: 4,  // 并行执行 4 个测试
fullyParallel: true
```

### 2. 复用浏览器上下文

使用 fixtures 复用浏览器实例：

```typescript
test.beforeAll(async ({ browserManager }) => {
  // 浏览器只初始化一次
});
```

### 3. 选择性视频录制

```typescript
video: 'retain-on-failure'  // 只在失败时保存视频
```

## 故障排查

### 常见问题

#### 1. 元素定位失败

**症状**: 测试报错 "Element not found"

**解决方案**:
- 检查选择器是否正确
- 增加等待时间
- 添加更多备选选择器
- 使用 AI 降级

#### 2. 验证码识别失败

**症状**: 登录重试 3 次后失败

**解决方案**:
- 检查验证码图片是否清晰
- 查看视频录制，确认 AI 识别过程
- 增加重试次数

#### 3. 测试超时

**症状**: 测试运行超过配置的超时时间

**解决方案**:
- 增加超时配置
- 检查网络连接
- 优化等待策略

#### 4. CI 环境失败

**症状**: 本地通过，CI 环境失败

**解决方案**:
- 确保 CI 环境变量配置正确
- 使用 headless 模式
- 检查 CI 环境的资源限制

## 贡献指南

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码

### 提交规范

使用语义化提交消息：

```
feat: 添加新功能
fix: 修复 bug
docs: 更新文档
refactor: 重构代码
test: 添加测试
chore: 构建/工具变动
```

### Pull Request 流程

1. Fork 项目
2. 创建特性分支
3. 编写代码和测试
4. 确保所有测试通过
5. 提交 PR，描述变更内容
