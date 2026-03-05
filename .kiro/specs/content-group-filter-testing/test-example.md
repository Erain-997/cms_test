# 测试用例示例

本文档提供了基于设计文档的测试用例实现示例，展示如何使用ContentGroupPage进行筛选功能测试。

## 基础测试用例结构

```typescript
import { test, expect } from './fixtures';

test.describe('内容分组筛选功能测试', () => {
  
  // 前置条件：登录系统
  test.beforeEach(async ({ loginPage, contentGroupPage, config }) => {
    const envConfig = config.getEnvConfig('test');
    
    // 登录
    const loginSuccess = await loginPage.login(
      envConfig.credentials.username,
      envConfig.credentials.password
    );
    expect(loginSuccess).toBe(true);
    
    // 导航到内容分组管理页面
    await contentGroupPage.navigateToContentGroup();
  });
  
  // 测试实现...
});
```

## 属性测试示例

### 属性 1: 有效文本输入接受

```typescript
/**
 * Feature: content-group-filter-testing, Property 1: 有效文本输入接受
 * 验证筛选输入框接受并正确显示有效文本
 */
test.describe('属性1: 有效文本输入接受', () => {
  const validInputs = ['测试分组', '自动化测试', '分组A', '分组123', '测试-分组'];
  
  for (const input of validInputs) {
    test(`应该接受有效文本: "${input}"`, async ({ contentGroupPage }) => {
      await test.step('填写筛选项', async () => {
        const success = await contentGroupPage.fillFilter('groupName', input);
        expect(success).toBe(true);
      });
      
      await test.step('验证输入值', async () => {
        const value = await contentGroupPage.getFilterValue('groupName');
        expect(value).toBe(input);
      });
    });
  }
});
```

### 属性 4: 筛选结果准确性

```typescript
/**
 * Feature: content-group-filter-testing, Property 4: 筛选结果准确性
 * 验证返回的所有记录都满足筛选条件
 */
test.describe('属性4: 筛选结果准确性', () => {
  const testCases = [
    { filterName: 'groupName', value: '测试分组' },
    { filterName: 'groupCode', value: 'TEST001' },
    { filterName: 'groupName', value: '自动化' }
  ];
  
  for (const testCase of testCases) {
    test(`筛选 ${testCase.filterName}="${testCase.value}" 的结果应该准确`, async ({ contentGroupPage }) => {
      await test.step('填写筛选条件', async () => {
        await contentGroupPage.fillFilter(testCase.filterName, testCase.value);
      });
      
      await test.step('执行搜索', async () => {
        await contentGroupPage.clickSearch();
        await contentGroupPage.waitForResultsUpdate();
      });
      
      await test.step('验证结果准确性', async () => {
        const resultCount = await contentGroupPage.getResultCount();
        
        if (resultCount > 0) {
          const isValid = await contentGroupPage.validateResults(
            testCase.filterName, 
            testCase.value
          );
          expect(isValid).toBe(true);
        } else {
          // 如果没有结果，应该显示空数据提示
          const hasEmptyMessage = await contentGroupPage.isVisible('.ant-empty', 2000);
          expect(hasEmptyMessage).toBe(true);
        }
      });
    });
  }
});
```

### 属性 5: 多条件筛选交集

```typescript
/**
 * Feature: content-group-filter-testing, Property 5: 多条件筛选交集
 * 验证多个筛选条件返回满足所有条件的结果
 */
test('属性5: 多条件筛选应该返回交集结果', async ({ contentGroupPage }) => {
  const filters = {
    groupName: '测试分组',
    status: '启用'
  };
  
  await test.step('填写多个筛选条件', async () => {
    for (const [filterName, value] of Object.entries(filters)) {
      await contentGroupPage.fillFilter(filterName, value);
    }
  });
  
  await test.step('执行搜索', async () => {
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate();
  });
  
  await test.step('验证所有结果满足所有条件', async () => {
    const resultCount = await contentGroupPage.getResultCount();
    
    if (resultCount > 0) {
      // 验证每个条件
      for (const [filterName, value] of Object.entries(filters)) {
        const isValid = await contentGroupPage.validateResults(filterName, value);
        expect(isValid).toBe(true);
      }
    }
  });
});
```

### 属性 6: 清除按钮完整生命周期

```typescript
/**
 * Feature: content-group-filter-testing, Property 6: 清除按钮完整生命周期
 * 验证清除按钮的显示、功能和隐藏逻辑
 */
test('属性6: 清除按钮生命周期应该正确', async ({ contentGroupPage }) => {
  const filterName = 'groupName';
  const testValue = '测试分组';
  
  await test.step('输入内容前，清除按钮应该不可见', async () => {
    const isVisible = await contentGroupPage.isClearButtonVisible(filterName);
    expect(isVisible).toBe(false);
  });
  
  await test.step('输入内容后，清除按钮应该可见', async () => {
    await contentGroupPage.fillFilter(filterName, testValue);
    const isVisible = await contentGroupPage.isClearButtonVisible(filterName);
    expect(isVisible).toBe(true);
  });
  
  await test.step('点击清除按钮后，输入框应该被清空', async () => {
    await contentGroupPage.clickClear(filterName);
    const value = await contentGroupPage.getFilterValue(filterName);
    expect(value).toBe('');
  });
  
  await test.step('清空后，清除按钮应该隐藏', async () => {
    const isVisible = await contentGroupPage.isClearButtonVisible(filterName);
    expect(isVisible).toBe(false);
  });
  
  await test.step('点击清除按钮不应该触发搜索', async () => {
    // 先填写并搜索
    await contentGroupPage.fillFilter(filterName, testValue);
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate();
    const countBefore = await contentGroupPage.getResultCount();
    
    // 清除输入
    await contentGroupPage.clickClear(filterName);
    await contentGroupPage.sleep(1000);
    
    // 结果数应该保持不变
    const countAfter = await contentGroupPage.getResultCount();
    expect(countAfter).toBe(countBefore);
  });
});
```

### 属性 7: 重置功能完整性

```typescript
/**
 * Feature: content-group-filter-testing, Property 7: 重置功能完整性
 * 验证重置按钮清空所有筛选条件并恢复默认状态
 */
test('属性7: 重置功能应该完整', async ({ contentGroupPage }) => {
  const filters = {
    groupName: '测试分组',
    groupCode: 'TEST001',
    status: '启用'
  };
  
  await test.step('填写多个筛选条件', async () => {
    for (const [filterName, value] of Object.entries(filters)) {
      await contentGroupPage.fillFilter(filterName, value);
    }
  });
  
  await test.step('执行搜索', async () => {
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate();
  });
  
  await test.step('点击重置按钮', async () => {
    await contentGroupPage.clickReset();
    await contentGroupPage.sleep(500);
  });
  
  await test.step('验证所有筛选条件被清空', async () => {
    const allValues = await contentGroupPage.getAllFilterValues();
    
    for (const [filterName, value] of Object.entries(allValues)) {
      expect(value).toBe('');
    }
  });
  
  await test.step('验证显示完整数据列表', async () => {
    // 重置后应该显示所有数据
    const resultCount = await contentGroupPage.getResultCount();
    expect(resultCount).toBeGreaterThan(0);
  });
});
```

## 边界情况测试示例

### 空值输入

```typescript
test('边界: 应该正确处理空值输入', async ({ contentGroupPage }) => {
  await test.step('尝试输入空值', async () => {
    await contentGroupPage.fillFilter('groupName', '');
  });
  
  await test.step('执行搜索', async () => {
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate();
  });
  
  await test.step('验证返回所有数据或保持原状态', async () => {
    // 空值搜索应该返回所有数据或不执行搜索
    const resultCount = await contentGroupPage.getResultCount();
    expect(resultCount).toBeGreaterThanOrEqual(0);
  });
});
```

### 超长文本

```typescript
test('边界: 应该限制超长文本输入', async ({ contentGroupPage, config }) => {
  const tooLongText = config.getTestData('contentGroupFilter.invalidInputs.tooLong');
  
  await test.step('尝试输入超长文本', async () => {
    await contentGroupPage.fillFilter('groupName', tooLongText);
  });
  
  await test.step('验证输入被限制或截断', async () => {
    const value = await contentGroupPage.getFilterValue('groupName');
    expect(value.length).toBeLessThanOrEqual(100); // 假设最大长度为100
  });
});
```

### 无匹配结果

```typescript
test('边界: 无匹配结果应该显示空列表', async ({ contentGroupPage }) => {
  const nonExistentValue = '不存在的分组名称_' + Date.now();
  
  await test.step('搜索不存在的内容', async () => {
    await contentGroupPage.fillFilter('groupName', nonExistentValue);
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate();
  });
  
  await test.step('验证显示空结果', async () => {
    const resultCount = await contentGroupPage.getResultCount();
    expect(resultCount).toBe(0);
    
    // 应该显示空数据提示
    const hasEmptyMessage = await contentGroupPage.isVisible('.ant-empty', 2000);
    expect(hasEmptyMessage).toBe(true);
  });
});
```

## 性能测试示例

### 搜索响应时间

```typescript
test('示例: 搜索应该在3秒内完成', async ({ contentGroupPage }) => {
  await test.step('填写筛选条件', async () => {
    await contentGroupPage.fillFilter('groupName', '测试分组');
  });
  
  await test.step('测量搜索响应时间', async () => {
    const startTime = Date.now();
    
    await contentGroupPage.clickSearch();
    await contentGroupPage.waitForResultsUpdate(3000);
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    expect(duration).toBeLessThan(3000);
  });
});
```

### 重置响应时间

```typescript
test('示例: 重置应该在500毫秒内完成', async ({ contentGroupPage }) => {
  await test.step('填写筛选条件', async () => {
    await contentGroupPage.fillFilter('groupName', '测试分组');
    await contentGroupPage.fillFilter('groupCode', 'TEST001');
  });
  
  await test.step('测量重置响应时间', async () => {
    const startTime = Date.now();
    
    await contentGroupPage.clickReset();
    
    // 验证所有输入框已清空
    const allValues = await contentGroupPage.getAllFilterValues();
    const allEmpty = Object.values(allValues).every(v => v === '');
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    expect(allEmpty).toBe(true);
    expect(duration).toBeLessThan(500);
  });
});
```

## 特殊字符测试示例

```typescript
test('属性3: 应该正确处理特殊字符', async ({ contentGroupPage, config }) => {
  const specialChars = config.getTestData('contentGroupFilter.invalidInputs.specialChars');
  
  for (const specialChar of specialChars) {
    await test.step(`测试特殊字符: ${specialChar.substring(0, 20)}...`, async () => {
      // 尝试输入特殊字符
      await contentGroupPage.fillFilter('groupName', specialChar);
      
      // 执行搜索
      await contentGroupPage.clickSearch();
      await contentGroupPage.waitForResultsUpdate();
      
      // 验证系统没有崩溃或报错
      const pageUrl = contentGroupPage.page.url();
      expect(pageUrl).not.toContain('error');
      
      // 清空输入
      await contentGroupPage.clickReset();
    });
  }
});
```

## 数据驱动测试示例

```typescript
test.describe('数据驱动: 多组测试数据验证', () => {
  const testDataSets = [
    { groupName: '测试分组A', groupCode: 'TEST001', status: '启用' },
    { groupName: '测试分组B', groupCode: 'TEST002', status: '禁用' },
    { groupName: '测试分组C', groupCode: 'TEST003', status: '启用' },
    { groupName: '自动化测试', groupCode: 'AUTO001', status: '启用' },
    { groupName: '分组测试', groupCode: 'GROUP001', status: '禁用' }
  ];
  
  for (const testData of testDataSets) {
    test(`验证筛选: ${testData.groupName}`, async ({ contentGroupPage }) => {
      await test.step('填写筛选条件', async () => {
        await contentGroupPage.fillFilter('groupName', testData.groupName);
      });
      
      await test.step('执行搜索并验证', async () => {
        await contentGroupPage.clickSearch();
        await contentGroupPage.waitForResultsUpdate();
        
        const resultCount = await contentGroupPage.getResultCount();
        if (resultCount > 0) {
          const isValid = await contentGroupPage.validateResults('groupName', testData.groupName);
          expect(isValid).toBe(true);
        }
      });
      
      await test.step('重置筛选条件', async () => {
        await contentGroupPage.clickReset();
      });
    });
  }
});
```

## 运行测试

```bash
# 运行所有筛选测试
npx playwright test tests/content-group-filter.spec.ts

# 运行特定属性测试
npx playwright test tests/content-group-filter.spec.ts -g "属性4"

# 运行边界测试
npx playwright test tests/content-group-filter.spec.ts -g "边界"

# 调试模式
npx playwright test tests/content-group-filter.spec.ts --debug

# 生成报告
npx playwright show-report
```
