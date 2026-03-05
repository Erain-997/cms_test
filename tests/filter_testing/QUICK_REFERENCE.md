# 筛选框测试快速参考

## 🎯 三步添加新测试

### 1️⃣ 添加配置（filterTestConfig.ts）

```typescript
'your-config-id': {
  pageType: 'contentGroup' | 'advertisement',
  pageName: '页面名称',
  navigationPath: '模块 > 页面',
  filterType: 'dropdown' | 'input',
  fieldName: '字段名称',
  fieldLabel: '字段标签',
  testCases: [
    { value: '测试值1', expectData: true, description: '描述' },
    { value: '测试值2', expectData: false }
  ],
  performanceTest: {
    enabled: true,
    maxDuration: 5000
  }
}
```

### 2️⃣ 生成测试文件

```bash
# 方式 1：自动生成单个文件
npx ts-node tests/filter_testing/generateTestFile.ts your-config-id

# 方式 2：批量生成所有文件
npx ts-node tests/filter_testing/generateAllTests.ts

# 方式 3：手动创建（3 行代码）
# 创建 .spec.ts 文件，内容如下：
import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';
const config = getFilterTestConfig('your-config-id');
createFilterTestSuite(config);
```

### 3️⃣ 运行测试

```bash
npx playwright test tests/筛选框测试/模块/页面/文件名.spec.ts
```

## 📋 配置模板

### 下拉框配置模板

```typescript
'module-page-field': {
  pageType: 'advertisement',
  pageName: '广告场景管理',
  navigationPath: '广告管理 > 广告场景管理',
  filterType: 'dropdown',
  fieldName: '请选择状态',
  fieldLabel: '状态',
  testCases: [
    { value: '启用', expectData: true },
    { value: '禁用', expectData: true }
  ],
  performanceTest: { enabled: true, maxDuration: 6000 }
}
```

### 输入框配置模板

```typescript
'module-page-field': {
  pageType: 'contentGroup',
  pageName: '内容分组管理',
  navigationPath: '内容管理 > 内容分组管理',
  filterType: 'input',
  fieldName: '用户别名',
  fieldLabel: '用户别名',
  testCases: [
    { value: '张三', expectData: true },
    { value: '不存在', expectData: false }
  ],
  performanceTest: { enabled: true, maxDuration: 5000 }
}
```

## 🔧 常用命令

```bash
# 查看所有可用配置
npx ts-node tests/filter_testing/generateTestFile.ts --help

# 生成单个测试文件
npx ts-node tests/filter_testing/generateTestFile.ts <config-id>

# 批量生成所有测试文件
npx ts-node tests/filter_testing/generateAllTests.ts

# 强制覆盖已存在的文件
npx ts-node tests/filter_testing/generateAllTests.ts --force

# 运行所有筛选框测试
npx playwright test tests/筛选框测试/

# 运行特定模块的测试
npx playwright test tests/筛选框测试/广告管理/

# 运行特定页面的测试
npx playwright test tests/筛选框测试/广告管理/广告场景管理/
```

## 📝 配置字段说明

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `pageType` | string | 页面类型 | `'contentGroup'` 或 `'advertisement'` |
| `pageName` | string | 页面名称 | `'广告场景管理'` |
| `navigationPath` | string | 导航路径 | `'广告管理 > 广告场景管理'` |
| `filterType` | string | 筛选框类型 | `'dropdown'` 或 `'input'` |
| `fieldName` | string | 字段名称（用于定位） | `'请选择状态'` |
| `fieldLabel` | string | 字段标签（用于显示） | `'状态'` |
| `testCases` | array | 测试用例数组 | 见下方 |
| `performanceTest` | object | 性能测试配置 | 见下方 |

### TestCase 字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `value` | string | ✅ | 测试值 |
| `expectData` | boolean/null | ❌ | 是否期望有数据 |
| `description` | string | ❌ | 测试描述 |

### PerformanceTest 字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `enabled` | boolean | ✅ | 是否启用性能测试 |
| `maxDuration` | number | ✅ | 最大允许时间（毫秒） |
| `testValue` | string | ❌ | 测试值（默认使用第一个测试用例） |

## 🎨 配置 ID 命名规范

格式：`{模块}-{页面}-{字段}`

示例：
- `advertisement-scene-status` - 广告场景管理的状态字段
- `content-group-team` - 内容分组管理的团队字段
- `user-management-role` - 用户管理的角色字段

## ✅ 检查清单

添加新测试前，确保：

- [ ] 配置 ID 遵循命名规范
- [ ] `pageType` 正确（contentGroup 或 advertisement）
- [ ] `fieldName` 与页面实际字段名称匹配
- [ ] 至少有 1 个测试用例
- [ ] 测试用例的 `expectData` 设置正确
- [ ] 性能测试的 `maxDuration` 合理

## 🐛 常见问题

### Q: 找不到配置 ID
A: 检查配置 ID 是否在 `filterTestConfig.ts` 中定义

### Q: 元素定位失败
A: 检查 `fieldName` 是否与页面上的实际字段名称匹配

### Q: 测试超时
A: 增加 `performanceTest.maxDuration` 的值

### Q: 页面实例未找到
A: 确保 `fixtures.ts` 中正确导出了页面实例

## 📚 相关文件

- `filterTestConfig.ts` - 配置文件（核心）
- `filterTestRunner.ts` - 测试运行器
- `filterTestHelpers.ts` - 辅助函数
- `README.md` - 详细文档
- `generateTestFile.ts` - 单文件生成器
- `generateAllTests.ts` - 批量生成器

## 💡 最佳实践

1. **配置优先**：先在配置文件中定义，再生成测试文件
2. **描述清晰**：为每个测试用例添加描述
3. **合理超时**：根据实际情况设置性能测试超时
4. **分组管理**：使用注释在配置文件中分组
5. **版本控制**：配置文件纳入版本控制，生成的测试文件可选

## 🚀 快速示例

```bash
# 1. 编辑配置文件
vim tests/filter_testing/filterTestConfig.ts

# 2. 添加配置（复制模板，修改值）

# 3. 生成测试文件
npx ts-node tests/filter_testing/generateTestFile.ts your-config-id

# 4. 运行测试
npx playwright test tests/筛选框测试/模块/页面/文件名.spec.ts

# 5. 查看报告
npx playwright show-report
```

## 📞 获取帮助

```bash
# 查看生成器帮助
npx ts-node tests/filter_testing/generateTestFile.ts --help

# 查看所有可用配置
npx ts-node tests/filter_testing/generateTestFile.ts
```
