# 筛选框测试集中配置使用指南

## 📋 概述

这个集中配置方案让你可以通过简单的配置文件来管理所有筛选框测试，无需重复编写测试代码。

## 🎯 核心文件

```
tests/filter_testing/
├── filterTestConfig.ts      # 集中配置文件（核心）
├── filterTestRunner.ts      # 测试运行器（通用逻辑）
├── filterTestHelpers.ts     # 测试辅助函数
└── README.md               # 使用指南（本文件）
```

## 🚀 快速开始

### 1️⃣ 添加新的测试配置

在 `filterTestConfig.ts` 中添加配置：

```typescript
export const FILTER_TEST_CONFIGS: Record<string, FilterTestConfig> = {
  
  // 配置 ID：模块-页面-字段
  'advertisement-scene-status': {
    // 页面信息
    pageType: 'advertisement',           // 页面类型：'contentGroup' | 'advertisement'
    pageName: '广告场景管理',             // 页面名称
    navigationPath: '广告管理 > 广告场景管理',  // 导航路径（用于文档）
    
    // 筛选框信息
    filterType: 'dropdown',              // 筛选框类型：'dropdown' | 'input'
    fieldName: '请选择状态',              // 字段名称（用于定位元素）
    fieldLabel: '状态',                  // 字段标签（用于显示）
    
    // 测试用例
    testCases: [
      { value: '启用', expectData: true, description: '预期有数据' },
      { value: '禁用', expectData: true, description: '预期有数据' }
    ],
    
    // 性能测试配置（可选）
    performanceTest: {
      enabled: true,
      maxDuration: 6000  // 毫秒
    }
  },
  
  // 添加更多配置...
};
```

### 2️⃣ 创建测试文件

创建一个简单的测试文件（只需 3 行代码）：

```typescript
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

// 使用配置 ID 创建测试套件
const config = getFilterTestConfig('advertisement-scene-status');
createFilterTestSuite(config);
```

### 3️⃣ 运行测试

```bash
npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态-新版.spec.ts
```

## 📝 配置说明

### FilterTestConfig 配置项

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `pageType` | `'contentGroup' \| 'advertisement'` | ✅ | 页面类型 |
| `pageName` | `string` | ✅ | 页面名称 |
| `navigationPath` | `string` | ✅ | 导航路径（用于文档） |
| `filterType` | `'dropdown' \| 'input'` | ✅ | 筛选框类型 |
| `fieldName` | `string` | ✅ | 字段名称（用于定位元素） |
| `fieldLabel` | `string` | ✅ | 字段标签（用于显示） |
| `testCases` | `TestCase[]` | ✅ | 测试用例数组 |
| `performanceTest` | `object` | ❌ | 性能测试配置 |

### TestCase 配置项

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `value` | `string` | ✅ | 测试值 |
| `expectData` | `boolean \| null` | ❌ | 是否期望有数据（true=有数据，false=无数据，null=不验证） |
| `description` | `string` | ❌ | 测试描述 |

## 📚 完整示例

### 示例 1：下拉框测试

```typescript
// 1. 在 filterTestConfig.ts 中添加配置
'advertisement-scene-format': {
  pageType: 'advertisement',
  pageName: '广告场景管理',
  navigationPath: '广告管理 > 广告场景管理',
  
  filterType: 'dropdown',
  fieldName: '请选择广告格式',
  fieldLabel: '广告格式',
  
  testCases: [
    { value: '横版视频', expectData: true },
    { value: '竖版视频', expectData: true },
    { value: '图片', expectData: true }
  ],
  
  performanceTest: {
    enabled: true,
    maxDuration: 6000
  }
}

// 2. 创建测试文件
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

const config = getFilterTestConfig('advertisement-scene-format');
createFilterTestSuite(config);
```

### 示例 2：输入框测试

```typescript
// 1. 在 filterTestConfig.ts 中添加配置
'content-group-user-alias': {
  pageType: 'contentGroup',
  pageName: '内容分组管理',
  navigationPath: '内容管理 > 内容分组管理',
  
  filterType: 'input',
  fieldName: '用户别名',
  fieldLabel: '用户别名',
  
  testCases: [
    { value: '张三', expectData: true, description: '常见用户别名' },
    { value: '李四', expectData: true, description: '常见用户别名' },
    { value: '不存在的用户', expectData: false, description: '不存在的用户' }
  ],
  
  performanceTest: {
    enabled: true,
    maxDuration: 5000
  }
}

// 2. 创建测试文件
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

const config = getFilterTestConfig('content-group-user-alias');
createFilterTestSuite(config);
```

## 🔧 高级用法

### 获取所有配置

```typescript
import { getAllConfigIds, getConfigsByPageType } from './filterTestConfig';

// 获取所有配置 ID
const allIds = getAllConfigIds();
console.log(allIds);

// 获取特定页面的所有配置
const advertisementConfigs = getConfigsByPageType('advertisement');
console.log(advertisementConfigs);
```

### 批量生成测试文件

你可以编写脚本批量生成测试文件：

```typescript
import { getAllConfigIds, getFilterTestConfig } from './filterTestConfig';
import * as fs from 'fs';

const configIds = getAllConfigIds();

configIds.forEach(configId => {
  const config = getFilterTestConfig(configId);
  const testContent = `
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

const config = getFilterTestConfig('${configId}');
createFilterTestSuite(config);
  `.trim();
  
  // 根据配置生成文件路径
  const filePath = `tests/筛选框测试/${config.navigationPath}/${config.fieldLabel}.spec.ts`;
  fs.writeFileSync(filePath, testContent);
});
```

## ✅ 优势

### 旧方式（分散配置）
- ❌ 每个测试文件 100+ 行代码
- ❌ 修改需要编辑多个文件
- ❌ 代码重复，难以维护
- ❌ 新增测试需要复制粘贴

### 新方式（集中配置）
- ✅ 每个测试文件只需 3 行代码
- ✅ 只需修改配置文件
- ✅ 代码复用，易于维护
- ✅ 新增测试只需添加配置

## 📊 对比示例

### 旧方式
```typescript
// 文件：下拉筛选框-状态.spec.ts (100+ 行)
test.describe('广告场景管理-状态下拉框筛选测试', () => {
  test.beforeEach(async ({ loginPage, advertisementPage, config }) => {
    // 登录逻辑...
    // 导航逻辑...
  });
  
  test('状态下拉框：完整功能测试', async ({ advertisementPage }) => {
    const FIELD_NAME = '请选择状态';
    const testCases = [
      { value: '启用', expectData: true },
      { value: '禁用', expectData: true }
    ];
    // 测试逻辑...
  });
});
```

### 新方式
```typescript
// 文件：filterTestConfig.ts (配置)
'advertisement-scene-status': {
  pageType: 'advertisement',
  fieldName: '请选择状态',
  testCases: [
    { value: '启用', expectData: true },
    { value: '禁用', expectData: true }
  ]
}

// 文件：下拉筛选框-状态-新版.spec.ts (3 行)
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

const config = getFilterTestConfig('advertisement-scene-status');
createFilterTestSuite(config);
```

## 🎓 最佳实践

1. **配置 ID 命名规范**：使用 `{模块}-{页面}-{字段}` 格式
   - 例如：`advertisement-scene-status`

2. **测试用例描述**：为每个测试用例添加清晰的描述
   ```typescript
   { value: '启用', expectData: true, description: '预期有数据' }
   ```

3. **性能测试**：根据实际情况设置合理的超时时间
   ```typescript
   performanceTest: {
     enabled: true,
     maxDuration: 6000  // 根据实际情况调整
   }
   ```

4. **分组管理**：在配置文件中使用注释分组
   ```typescript
   // ==========================================
   // 广告管理 - 广告场景管理
   // ==========================================
   ```

## 🐛 故障排除

### 问题 1：找不到配置
```
Error: 找不到配置 ID: xxx
```
**解决方案**：检查配置 ID 是否在 `filterTestConfig.ts` 中定义

### 问题 2：页面实例未找到
```
Error: contentGroupPage 未在测试上下文中找到
```
**解决方案**：确保 `fixtures.ts` 中正确导出了页面实例

### 问题 3：元素定位失败
```
Error: 找不到元素
```
**解决方案**：检查 `fieldName` 是否与页面上的实际字段名称匹配

## 📞 支持

如有问题，请查看：
- `filterTestConfig.ts` - 配置示例
- `filterTestRunner.ts` - 运行器实现
- `filterTestHelpers.ts` - 辅助函数

## 🔄 迁移指南

### 从旧方式迁移到新方式

1. 在 `filterTestConfig.ts` 中添加配置
2. 创建新的测试文件（3 行代码）
3. 运行测试验证
4. 删除旧的测试文件

示例：
```bash
# 1. 添加配置到 filterTestConfig.ts
# 2. 创建新测试文件
# 3. 运行测试
npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态-新版.spec.ts

# 4. 验证通过后，删除旧文件
rm tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态.spec.ts
```
