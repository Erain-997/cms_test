# 筛选框测试迁移指南

## 📊 新旧方式对比

### 旧方式的问题

```typescript
// ❌ 每个测试文件都需要 100+ 行代码
// ❌ 修改需要编辑多个文件
// ❌ 代码重复，难以维护

// 文件：下拉筛选框-状态.spec.ts (约 150 行)
test.describe('广告场景管理-状态下拉框筛选测试', () => {
  let currentStepName = '';
  
  const stepWithTracking = async (name: string, body: () => Promise<void>) => {
    // ... 10 行代码
  };
  
  test.beforeEach(async ({ loginPage, advertisementPage, config }, testInfo) => {
    // ... 30 行代码
  });
  
  test.afterEach(async ({ browserManager, reportManager }, testInfo) => {
    // ... 40 行代码
  });
  
  test('状态下拉框：完整功能测试', async ({ advertisementPage }) => {
    const FIELD_NAME = '请选择状态';  // ← 需要修改
    
    const testCases = [                // ← 需要修改
      { value: '启用', expectData: true },
      { value: '禁用', expectData: true }
    ];
    
    // ... 50 行测试逻辑
  });
});
```

### 新方式的优势

```typescript
// ✅ 只需 3 行代码
// ✅ 只需修改配置文件
// ✅ 代码复用，易于维护

// 步骤 1：在 filterTestConfig.ts 中添加配置
'advertisement-scene-status': {
  pageType: 'advertisement',
  fieldName: '请选择状态',
  testCases: [
    { value: '启用', expectData: true },
    { value: '禁用', expectData: true }
  ]
}

// 步骤 2：创建测试文件（3 行）
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';
const config = getFilterTestConfig('advertisement-scene-status');
createFilterTestSuite(config);
```

## 🔄 迁移步骤

### 步骤 1：分析现有测试

找出需要迁移的测试文件，提取关键信息：

| 旧文件 | 页面类型 | 字段名称 | 筛选框类型 | 测试用例数 |
|--------|----------|----------|------------|------------|
| 下拉筛选框-状态.spec.ts | advertisement | 请选择状态 | dropdown | 2 |
| 下拉筛选框-广告格式.spec.ts | advertisement | 请选择广告格式 | dropdown | 5 |
| 筛选框-场景代码.spec.ts | advertisement | 请输入场景代码 | input | 4 |
| 筛选框-场景名称.spec.ts | advertisement | 请输入场景名称 | input | 4 |
| 下拉筛选框-内容团队.spec.ts | contentGroup | 内容团队 | dropdown | 3 |
| 筛选框-用户别名.spec.ts | contentGroup | 用户别名 | input | 3 |

### 步骤 2：添加配置

在 `filterTestConfig.ts` 中添加所有配置：

```typescript
export const FILTER_TEST_CONFIGS: Record<string, FilterTestConfig> = {
  // 广告管理 - 广告场景管理
  'advertisement-scene-status': { /* ... */ },
  'advertisement-scene-format': { /* ... */ },
  'advertisement-scene-code': { /* ... */ },
  'advertisement-scene-name': { /* ... */ },
  
  // 内容管理 - 内容分组管理
  'content-group-team': { /* ... */ },
  'content-group-user-alias': { /* ... */ },
};
```

### 步骤 3：生成新测试文件

```bash
# 方式 1：批量生成所有测试文件
npx ts-node tests/filter_testing/generateAllTests.ts

# 方式 2：逐个生成
npx ts-node tests/filter_testing/generateTestFile.ts advertisement-scene-status
npx ts-node tests/filter_testing/generateTestFile.ts advertisement-scene-format
# ... 其他配置
```

### 步骤 4：验证测试

```bash
# 运行新生成的测试文件
npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态-配置版.spec.ts

# 对比新旧测试结果
npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态.spec.ts
npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态-配置版.spec.ts
```

### 步骤 5：清理旧文件

验证通过后，删除旧的测试文件：

```bash
# 备份旧文件（可选）
mkdir -p tests/筛选框测试/backup
mv tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态.spec.ts tests/筛选框测试/backup/

# 或直接删除
rm tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态.spec.ts
```

## 📈 迁移效果对比

### 代码量对比

| 项目 | 旧方式 | 新方式 | 减少 |
|------|--------|--------|------|
| 单个测试文件 | ~150 行 | 3 行 | 98% |
| 6 个测试文件 | ~900 行 | 18 行 + 配置 | 95% |
| 维护成本 | 高 | 低 | - |

### 时间成本对比

| 任务 | 旧方式 | 新方式 | 节省 |
|------|--------|--------|------|
| 添加新测试 | 15-20 分钟 | 2-3 分钟 | 85% |
| 修改测试用例 | 5-10 分钟 | 1 分钟 | 90% |
| 批量修改 | 30-60 分钟 | 5 分钟 | 92% |

## 🎯 迁移示例

### 示例 1：下拉框测试迁移

#### 旧方式（150 行）

```typescript
// tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态.spec.ts
import { test, expect } from '../../../fixtures';

test.describe('广告场景管理-状态下拉框筛选测试', () => {
  let currentStepName = '';
  
  const stepWithTracking = async (name: string, body: () => Promise<void>) => {
    currentStepName = name;
    try {
      await test.step(name, body);
    } finally {
      currentStepName = '';
    }
  };
  
  test.beforeEach(async ({ loginPage, advertisementPage, config }, testInfo) => {
    testInfo.setTimeout(180000);
    
    await stepWithTracking('登录CMS系统', async () => {
      const envConfig = config.getEnvConfig('test');
      const loginSuccess = await loginPage.login(
        envConfig.credentials.username,
        envConfig.credentials.password
      );
      expect(loginSuccess, '登录应该成功').toBe(true);
    });
    
    await stepWithTracking('导航到广告场景管理页面', async () => {
      await advertisementPage.navigateToContentGroup();
      const resultCount = await advertisementPage.getResultCount();
      expect(resultCount, '页面应该加载完成').toBeGreaterThanOrEqual(0);
    });
  });
  
  test.afterEach(async ({ browserManager, reportManager }, testInfo) => {
    if (testInfo.status !== 'passed') {
      // ... 40 行截图逻辑
    }
  });
  
  test('状态下拉框：完整功能测试', async ({ advertisementPage }) => {
    test.setTimeout(120000);
    
    const FIELD_NAME = '请选择状态';
    
    const testCases = [
      { value: '启用', expectData: true, description: '预期有数据' },
      { value: '禁用', expectData: true, description: '预期有数据' }
    ];
    
    // ... 50 行测试逻辑
  });
});
```

#### 新方式（3 行 + 配置）

```typescript
// 1. 配置文件：filterTestConfig.ts
'advertisement-scene-status': {
  pageType: 'advertisement',
  pageName: '广告场景管理',
  navigationPath: '广告管理 > 广告场景管理',
  filterType: 'dropdown',
  fieldName: '请选择状态',
  fieldLabel: '状态',
  testCases: [
    { value: '启用', expectData: true, description: '预期有数据' },
    { value: '禁用', expectData: true, description: '预期有数据' }
  ],
  performanceTest: {
    enabled: true,
    maxDuration: 6000
  }
}

// 2. 测试文件：下拉筛选框-状态-配置版.spec.ts (3 行)
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';
const config = getFilterTestConfig('advertisement-scene-status');
createFilterTestSuite(config);
```

### 示例 2：输入框测试迁移

#### 旧方式（180 行）

```typescript
// tests/筛选框测试/广告管理/广告场景管理/筛选框-场景代码.spec.ts
import { test, expect } from '../../../fixtures';
import {
  runBasicFilterTest,
  runSpecialCharTest,
  runBoundaryTest,
  runPerformanceTest,
  runEmptyResultTest
} from '../../../filter_testing/filterTestHelpers';

test.describe('广告场景管理筛选功能测试', () => {
  // ... 100 行 beforeEach/afterEach 逻辑
  
  test('场景代码筛选框：完整功能测试', async ({ advertisementPage }) => {
    const FIELD_NAME = '请输入场景代码';
    
    await stepWithTracking('有效文本输入测试', async () => {
      const testCases = [
        { value: 'ziyou', expectData: true },
        { value: 'popup', expectData: false }
      ];
      await runBasicFilterTest(advertisementPage, FIELD_NAME, testCases);
    });
    
    // ... 更多测试步骤
  });
});
```

#### 新方式（3 行 + 配置）

```typescript
// 1. 配置文件：filterTestConfig.ts
'advertisement-scene-code': {
  pageType: 'advertisement',
  pageName: '广告场景管理',
  navigationPath: '广告管理 > 广告场景管理',
  filterType: 'input',
  fieldName: '请输入场景代码',
  fieldLabel: '场景代码',
  testCases: [
    { value: 'ziyou', expectData: true, description: '预期有数据' },
    { value: 'popup', expectData: false, description: '预期无数据' }
  ],
  performanceTest: {
    enabled: true,
    maxDuration: 5000
  }
}

// 2. 测试文件：筛选框-场景代码-配置版.spec.ts (3 行)
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';
const config = getFilterTestConfig('advertisement-scene-code');
createFilterTestSuite(config);
```

## ✅ 迁移检查清单

### 迁移前

- [ ] 备份现有测试文件
- [ ] 记录所有测试的配置信息
- [ ] 确保 `filterTestConfig.ts` 已创建
- [ ] 确保 `filterTestRunner.ts` 已创建

### 迁移中

- [ ] 在配置文件中添加所有测试配置
- [ ] 生成新的测试文件
- [ ] 运行新测试文件验证功能
- [ ] 对比新旧测试结果

### 迁移后

- [ ] 删除或归档旧测试文件
- [ ] 更新文档和 README
- [ ] 通知团队成员新的测试方式
- [ ] 更新 CI/CD 配置（如果需要）

## 🚀 快速迁移命令

```bash
# 1. 批量生成所有新测试文件
npx ts-node tests/filter_testing/generateAllTests.ts

# 2. 运行所有新测试验证
npx playwright test tests/筛选框测试/ --grep="配置版"

# 3. 备份旧文件
mkdir -p tests/筛选框测试/backup
find tests/筛选框测试 -name "*.spec.ts" ! -name "*配置版*" -exec mv {} tests/筛选框测试/backup/ \;

# 4. 重命名新文件（去掉"配置版"后缀）
find tests/筛选框测试 -name "*配置版.spec.ts" -exec rename 's/-配置版//' {} \;
```

## 📞 获取帮助

如果在迁移过程中遇到问题：

1. 查看 `README.md` - 详细使用文档
2. 查看 `QUICK_REFERENCE.md` - 快速参考
3. 查看 `filterTestConfig.ts` - 配置示例
4. 查看 `filterTestRunner.ts` - 运行器实现

## 💡 最佳实践

1. **逐步迁移**：先迁移 1-2 个测试，验证通过后再批量迁移
2. **保留备份**：迁移完成后保留旧文件一段时间
3. **团队沟通**：确保团队成员了解新的测试方式
4. **文档更新**：及时更新项目文档和 README
5. **CI/CD 更新**：更新持续集成配置以使用新测试

## 🎉 迁移完成

迁移完成后，你将获得：

- ✅ 98% 的代码减少
- ✅ 90% 的时间节省
- ✅ 更易维护的测试代码
- ✅ 更快的测试开发速度
- ✅ 更好的代码复用
