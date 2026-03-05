# 快速开始指南

## 5分钟快速上手

### 1. 创建 ContentGroupPage

在 `src/pages/ContentGroupPage.ts` 创建页面对象：

```typescript
import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BasePage } from './BasePage';
import { TestConfig } from '../types/config.types';

export class ContentGroupPage extends BasePage {
  private readonly selectors = {
    contentManagement: ['text=内容管理', '[title*="内容管理"]'],
    contentGroupManagement: ['text=内容分组管理', '[title*="内容分组管理"]'],
    
    filterInputs: {
      groupName: [
        'input[placeholder*="分组名称"]',
        'input[name*="groupName"]',
        '.filter-item:has-text("分组名称") input'
      ],
      groupCode: [
        'input[placeholder*="分组编码"]',
        'input[name*="groupCode"]'
      ]
    },
    
    searchButton: [
      'button:has-text("搜索")',
      'button:has-text("查询")',
      'button[type="submit"]'
    ],
    
    resetButton: [
      'button:has-text("重置")',
      'button:has-text("清空")'
    ],
    
    tableRows: ['table tbody tr', '.ant-table-tbody tr']
  };
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig) {
    super(page, agent, config);
  }
  
  async navigateToContentGroup(): Promise<void> {
    await this.smartClick(this.selectors.contentManagement, 'click content management');
    await this.sleep(1000);
    await this.smartClick(this.selectors.contentGroupManagement, 'click content group management');
    await this.sleep(2000);
  }
  
  async fillFilter(filterName: string, value: string): Promise<boolean> {
    const selectors = this.selectors.filterInputs[filterName];
    return await this.smartFill(selectors, value, `fill ${filterName} with "${value}"`);
  }
  
  async clickSearch(): Promise<boolean> {
    return await this.smartClick(this.selectors.searchButton, 'click search button');
  }
  
  async clickReset(): Promise<boolean> {
    return await this.smartClick(this.selectors.resetButton, 'click reset button');
  }
  
  async getResultCount(): Promise<number> {
    await this.sleep(500);
    return await this.page.locator(this.selectors.tableRows[0]).count();
  }
  
  async validateResults(filterName: string, expectedValue: string): Promise<boolean> {
    const count = await this.getResultCount();
    if (count === 0) return false;
    
    const rows = this.page.locator(this.selectors.tableRows[0]);
    for (let i = 0; i < count; i++) {
      const text = await rows.nth(i).textContent();
      if (!text || !text.includes(expectedValue)) {
        return false;
      }
    }
    return true;
  }
  
  async waitForResultsUpdate(timeout: number = 10000): Promise<void> {
    await this.sleep(2000); // 简单等待，可以优化为智能等待
  }
}
```

### 2. 更新 Fixtures

在 `tests/fixtures.ts` 添加 ContentGroupPage：

```typescript
import { ContentGroupPage } from '../src/pages/ContentGroupPage';

type TestFixtures = {
  agent: PlaywrightAgent;
  config: ConfigManager;
  loginPage: LoginPage;
  userManagementPage: UserManagementPage;
  contentGroupPage: ContentGroupPage; // 新增
};

export const test = base.extend<TestFixtures>({
  // ... 其他fixtures
  
  contentGroupPage: async ({ page, agent, config }, use) => {
    const testConfig = config.get('');
    const contentGroupPage = new ContentGroupPage(page, agent, testConfig);
    await use(contentGroupPage);
  }
});
```

### 3. 创建测试文件

在 `tests/content-group-filter.spec.ts` 创建测试：

```typescript
import { test, expect } from './fixtures';

test.describe('内容分组筛选功能测试', () => {
  
  test.beforeEach(async ({ loginPage, contentGroupPage, config }) => {
    // 登录
    const envConfig = config.getEnvConfig('test');
    const loginSuccess = await loginPage.login(
      envConfig.credentials.username,
      envConfig.credentials.password
    );
    expect(loginSuccess).toBe(true);
    
    // 导航到内容分组管理页面
    await contentGroupPage.navigateToContentGroup();
  });
  
  test('应该能够搜索分组名称', async ({ contentGroupPage }) => {
    await contentGroupPage.fillFilter('groupName', '测试分组');
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate();
    
    const count = await contentGroupPage.getResultCount();
    expect(count).toBeGreaterThan(0);
    
    const isValid = await contentGroupPage.validateResults('groupName', '测试分组');
    expect(isValid).toBe(true);
  });
  
  test('应该能够重置筛选条件', async ({ contentGroupPage }) => {
    await contentGroupPage.fillFilter('groupName', '测试分组');
    await contentGroupPage.clickReset();
    
    const value = await contentGroupPage.getFilterValue('groupName');
    expect(value).toBe('');
  });
});
```

### 4. 配置测试数据

在 `config/test.config.ts` 添加测试数据：

```typescript
export default {
  // ... 其他配置
  testData: {
    contentGroupFilter: {
      validInputs: {
        groupName: ['测试分组', '自动化测试', '分组A'],
        groupCode: ['TEST001', 'AUTO002', 'GROUP003']
      }
    }
  }
};
```

### 5. 运行测试

```bash
# 运行所有测试
npx playwright test tests/content-group-filter.spec.ts

# 运行特定测试
npx playwright test tests/content-group-filter.spec.ts -g "搜索分组名称"

# 调试模式
npx playwright test tests/content-group-filter.spec.ts --debug

# 查看报告
npx playwright show-report
```

## 常用命令

```bash
# 运行测试（无头模式）
npx playwright test tests/content-group-filter.spec.ts

# 运行测试（有头模式）
npx playwright test tests/content-group-filter.spec.ts --headed

# 运行测试（慢速模式，便于观察）
npx playwright test tests/content-group-filter.spec.ts --headed --slow-mo=1000

# 运行特定测试
npx playwright test tests/content-group-filter.spec.ts -g "属性4"

# 调试模式（逐步执行）
npx playwright test tests/content-group-filter.spec.ts --debug

# 生成代码（录制操作）
npx playwright codegen https://cms-test.colff.team/

# 查看HTML报告
npx playwright show-report

# 运行并生成视频
npx playwright test tests/content-group-filter.spec.ts --video=on
```

## 目录结构

```
project/
├── src/
│   ├── pages/
│   │   ├── BasePage.ts
│   │   ├── LoginPage.ts
│   │   ├── UserManagementPage.ts
│   │   └── ContentGroupPage.ts          # 新增
│   ├── config/
│   │   └── ConfigManager.ts
│   └── utils/
│       ├── Logger.ts
│       └── ReportManager.ts
├── tests/
│   ├── fixtures.ts                      # 更新
│   ├── login.spec.ts
│   ├── search-user.spec.ts
│   └── content-group-filter.spec.ts     # 新增
├── config/
│   └── test.config.ts                   # 更新
└── .kiro/
    └── specs/
        └── content-group-filter-testing/
            ├── requirements.md
            ├── design.md
            ├── design-summary.md
            ├── test-example.md
            └── quick-start.md           # 本文件
```

## 核心概念

### 1. 智能选择器

使用多个备选选择器，自动fallback：

```typescript
const selectors = [
  'input[placeholder*="分组名称"]',  // 优先
  'input[name*="groupName"]',       // 备选1
  '.filter-item input'              // 备选2
];

await this.smartFill(selectors, value, 'AI fallback instruction');
```

### 2. AI Fallback

当所有选择器失败时，使用AI：

```typescript
await this.smartClick(
  selectors,
  'click on the search button'  // AI会理解这个指令
);
```

### 3. 等待策略

```typescript
// 简单等待
await this.sleep(1000);

// 等待元素
await this.waitForSelector('table');

// 智能等待（推荐）
await this.waitForResultsUpdate();
```

### 4. 结果验证

```typescript
// 获取结果数量
const count = await contentGroupPage.getResultCount();

// 验证结果准确性
const isValid = await contentGroupPage.validateResults('groupName', '测试分组');
```

## 调试技巧

### 1. 使用截图

```typescript
await this.screenshot('debug-point-1');
```

### 2. 查看日志

```typescript
this.logger.info('当前步骤');
this.logger.warn('警告信息');
this.logger.error('错误信息');
```

### 3. 使用调试模式

```bash
npx playwright test --debug
```

在代码中添加断点：
```typescript
await page.pause(); // 暂停执行
```

### 4. 查看元素

```bash
npx playwright codegen https://cms-test.colff.team/
```

## 常见问题

### Q: 选择器找不到元素？
A: 
1. 检查选择器是否正确
2. 添加更多备选选择器
3. 使用AI fallback
4. 增加等待时间

### Q: 测试不稳定？
A: 
1. 增加等待时间
2. 使用智能等待
3. 添加重试机制
4. 检查网络状态

### Q: 如何处理动态内容？
A: 
1. 使用waitForResultsUpdate()
2. 等待加载指示器消失
3. 使用page.waitForLoadState()

### Q: 如何提高测试速度？
A: 
1. 使用并行执行
2. 复用登录状态
3. 减少不必要的等待
4. 使用无头模式

## 下一步

1. ✅ 完成ContentGroupPage基础实现
2. ✅ 创建基础测试用例
3. ⬜ 添加更多选择器（根据实际页面）
4. ⬜ 实现完整的验证方法
5. ⬜ 添加所有属性测试
6. ⬜ 添加边界测试
7. ⬜ 优化等待机制
8. ⬜ 集成CI/CD

## 参考文档

- [完整设计文档](./design.md)
- [设计总结](./design-summary.md)
- [测试示例](./test-example.md)
- [需求文档](./requirements.md)
