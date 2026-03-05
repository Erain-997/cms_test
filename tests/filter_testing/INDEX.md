# 📚 筛选框测试集中配置 - 文档索引

## 🎯 快速导航

### 🚀 新手入门

| 文档 | 说明 | 阅读时间 |
|------|------|----------|
| [开始使用.md](./开始使用.md) | 5 分钟快速上手指南 | 5 分钟 |
| [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) | 快速参考卡片 | 3 分钟 |
| [示例对比.md](./示例对比.md) | 新旧方式对比示例 | 10 分钟 |

### 📖 详细文档

| 文档 | 说明 | 阅读时间 |
|------|------|----------|
| [README.md](./README.md) | 完整使用文档 | 15 分钟 |
| [方案总结.md](./方案总结.md) | 方案概览和核心价值 | 10 分钟 |
| [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) | 从旧方式迁移到新方式 | 15 分钟 |

### 💻 核心文件

| 文件 | 说明 | 类型 |
|------|------|------|
| [filterTestConfig.ts](./filterTestConfig.ts) | 集中配置文件（核心） | TypeScript |
| [filterTestRunner.ts](./filterTestRunner.ts) | 测试运行器（通用逻辑） | TypeScript |
| [filterTestHelpers.ts](./filterTestHelpers.ts) | 测试辅助函数 | TypeScript |

### 🔧 工具脚本

| 文件 | 说明 | 用途 |
|------|------|------|
| [generateTestFile.ts](./generateTestFile.ts) | 单文件生成器 | 生成单个测试文件 |
| [generateAllTests.ts](./generateAllTests.ts) | 批量生成器 | 批量生成所有测试文件 |

## 📋 按使用场景查找

### 场景 1：我是新手，想快速上手

1. 阅读 [开始使用.md](./开始使用.md)（5 分钟）
2. 查看 [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)（3 分钟）
3. 运行示例测试（5 分钟）

**总耗时：约 15 分钟**

### 场景 2：我想了解完整功能

1. 阅读 [README.md](./README.md)（15 分钟）
2. 阅读 [方案总结.md](./方案总结.md)（10 分钟）
3. 查看 [filterTestConfig.ts](./filterTestConfig.ts) 配置示例（5 分钟）

**总耗时：约 30 分钟**

### 场景 3：我想从旧方式迁移

1. 阅读 [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)（15 分钟）
2. 查看 [示例对比.md](./示例对比.md)（10 分钟）
3. 执行迁移步骤（30 分钟）

**总耗时：约 1 小时**

### 场景 4：我想添加新测试

1. 查看 [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) 的"三步添加新测试"（1 分钟）
2. 在 [filterTestConfig.ts](./filterTestConfig.ts) 中添加配置（2 分钟）
3. 运行生成器（1 分钟）

**总耗时：约 5 分钟**

### 场景 5：我想修改现有测试

1. 打开 [filterTestConfig.ts](./filterTestConfig.ts)
2. 找到对应的配置 ID
3. 修改配置
4. 重新运行测试

**总耗时：约 2 分钟**

### 场景 6：我遇到了问题

1. 查看 [README.md](./README.md) 的"故障排除"部分
2. 查看 [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) 的"常见问题"部分
3. 查看配置示例 [filterTestConfig.ts](./filterTestConfig.ts)

## 📊 文档概览

### 文档类型

```
📚 文档索引
├── 🚀 入门文档
│   ├── 开始使用.md          - 5 分钟快速上手
│   ├── QUICK_REFERENCE.md   - 快速参考卡片
│   └── 示例对比.md          - 新旧方式对比
│
├── 📖 详细文档
│   ├── README.md            - 完整使用文档
│   ├── 方案总结.md          - 方案概览
│   └── MIGRATION_GUIDE.md   - 迁移指南
│
├── 💻 核心代码
│   ├── filterTestConfig.ts     - 配置文件
│   ├── filterTestRunner.ts     - 测试运行器
│   └── filterTestHelpers.ts    - 辅助函数
│
└── 🔧 工具脚本
    ├── generateTestFile.ts     - 单文件生成器
    └── generateAllTests.ts     - 批量生成器
```

### 文档关系

```
开始使用.md
    ↓
QUICK_REFERENCE.md ←→ README.md
    ↓                     ↓
示例对比.md          方案总结.md
    ↓                     ↓
MIGRATION_GUIDE.md ←------┘
```

## 🎯 推荐阅读路径

### 路径 1：快速上手（推荐新手）

```
开始使用.md → QUICK_REFERENCE.md → 实践操作
```

**适合：**
- 第一次使用
- 想快速上手
- 时间有限

**耗时：** 约 15 分钟

### 路径 2：深入理解（推荐进阶）

```
README.md → 方案总结.md → filterTestConfig.ts → 实践操作
```

**适合：**
- 想深入了解
- 需要定制功能
- 负责维护

**耗时：** 约 30 分钟

### 路径 3：迁移升级（推荐迁移）

```
示例对比.md → MIGRATION_GUIDE.md → 执行迁移 → 验证测试
```

**适合：**
- 从旧方式迁移
- 升级现有测试
- 团队推广

**耗时：** 约 1 小时

## 📝 文档更新日志

### 2024-03-05

- ✅ 创建核心配置文件 `filterTestConfig.ts`
- ✅ 创建测试运行器 `filterTestRunner.ts`
- ✅ 创建单文件生成器 `generateTestFile.ts`
- ✅ 创建批量生成器 `generateAllTests.ts`
- ✅ 创建详细文档 `README.md`
- ✅ 创建快速参考 `QUICK_REFERENCE.md`
- ✅ 创建迁移指南 `MIGRATION_GUIDE.md`
- ✅ 创建方案总结 `方案总结.md`
- ✅ 创建示例对比 `示例对比.md`
- ✅ 创建开始使用 `开始使用.md`
- ✅ 创建文档索引 `INDEX.md`（本文件）

## 🔗 快速链接

### 常用文档

- [开始使用](./开始使用.md) - 5 分钟快速上手
- [快速参考](./QUICK_REFERENCE.md) - 常用命令和配置
- [配置文件](./filterTestConfig.ts) - 查看和修改配置

### 常用命令

```bash
# 查看帮助
npx ts-node tests/filter_testing/generateTestFile.ts --help

# 生成测试文件
npx ts-node tests/filter_testing/generateTestFile.ts <config-id>

# 批量生成
npx ts-node tests/filter_testing/generateAllTests.ts

# 运行测试
npx playwright test tests/筛选框测试/
```

## 💡 提示

### 第一次使用？

从 [开始使用.md](./开始使用.md) 开始，只需 5 分钟！

### 需要快速查找？

查看 [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)，所有常用信息都在这里。

### 想深入了解？

阅读 [README.md](./README.md) 和 [方案总结.md](./方案总结.md)。

### 需要迁移？

查看 [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) 和 [示例对比.md](./示例对比.md)。

## 🎉 开始使用

选择一个适合你的路径，开始使用吧！

```bash
# 快速上手
cat tests/filter_testing/开始使用.md

# 查看快速参考
cat tests/filter_testing/QUICK_REFERENCE.md

# 查看详细文档
cat tests/filter_testing/README.md
```

祝你使用愉快！🚀
