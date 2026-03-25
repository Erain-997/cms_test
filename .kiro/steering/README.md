[toc]
# AI Test Engineering 规范体系

## 文件结构

```
.kiro/steering/
├── README.md                          # 本文件 - 快速导航
├── global_rules.md                    # 总入口 - 规范索引
├── requirement_writing_rules.md       # 需求编写规范
├── testcase_writing_rules.md          # 测试用例编写规范
├── change_management_rules.md         # 需求变更管理规范 ?? 规则外, 结果集->plan.md(执行思路)->
│
├── requirement_index.md               # 需求索引
├── testcase_index.md                  # 测试用例索引
├── dependency_map.md                  # 依赖关系图
│
├── requirements/                      # 需求文档
│   └── MODULE-XXX.md
│
├── testcases/                         # 测试用例
│   └── TC-MODULE-XXX.md
│
└── assets/                            # 资源文件
    └── screenshots/
```

---

## 规范文件说明

### 1. global_rules.md
**作用**：总入口文件，提供规范体系概览

**内容**：
- 规范文件索引
- 目录结构规范
- 编号规范快速参考
- 质量标准
- AI 任务类型

**使用场景**：
- 了解整体规范体系
- 快速查找具体规范文件

---

### 2. requirement_writing_rules.md
**作用**：需求编写的完整规范

**内容**：
- 需求编号规范（主需求、子需求）
- 需求文档标准模板
- 需求编写规则（质量标准、原子化原则）
- 需求编写示例（完整示例）
- 需求评审检查清单
- 需求维护规范

**使用场景**：
- 编写新需求文档
- 评审需求文档质量
- 维护需求文档

---

### 3. testcase_writing_rules.md
**作用**：测试用例编写的完整规范

**内容**：
- 测试用例编号规范
- 测试覆盖原则（功能、逻辑、数据、异常）
- Markdown 格式规范（模板、示例）
- XMind 格式规范（结构、示例）
- AI 生成测试用例策略
- 质量检查清单
- 格式转换指南

**使用场景**：
- 编写测试用例（Markdown 或 XMind）
- AI 自动生成测试用例
- 格式转换

---

### 4. change_management_rules.md
**作用**：需求变更的精准管理规范

**内容**：
- 变更影响链路
- 变更类型定义（新增、修改、删除、依赖变更）
- 精准更新策略（最小化修改范围）
- 变更执行流程（6步流程）
- 变更示例（3个完整示例）
- 回归测试范围生成
- 变更检查清单

**使用场景**：
- 需求变更时精准更新
- 避免大范围文件修改
- 生成回归测试范围

---

## 优化亮点

### 1. 文件拆分清晰
- 每个文件职责单一
- 避免内容重复
- 便于维护和查找

### 2. 精准变更管理
- 定义变更影响链路
- 最小化修改范围策略
- 避免大范围文件修改

### 3. 完整示例
- 每个规范都有完整示例
- 需求文档示例（ADS-100）
- 测试用例示例（TC-ADS-100）
- 变更示例（3种类型）

### 4. 双格式支持
- Markdown 格式（详细文档）
- XMind 格式（思维导图）
- 格式转换指南

### 5. AI 友好
- 清晰的规则优先级
- 明确的任务类型
- 完整的生成策略

---

## 使用指南

### 场景1：编写新需求
1. 参考 `requirement_writing_rules.md`
2. 使用标准模板
3. 遵循编号规范
4. 完成评审检查清单

### 场景2：编写测试用例
1. 参考 `testcase_writing_rules.md`
2. 选择格式（Markdown 或 XMind）
3. 遵循测试覆盖原则
4. 完成质量检查清单

### 场景3：需求变更
1. 参考 `change_management_rules.md`
2. 识别变更类型
3. 分析影响范围
4. 执行精准更新
5. 生成回归测试范围

### 场景4：AI 自动生成
1. AI 读取对应规范文件
2. 遵循生成策略
3. 输出标准格式文档
4. 自动更新索引

---

## 规则优先级

```
change_management_rules.md (变更场景)
>
requirement_writing_rules.md (需求编写)
>
testcase_writing_rules.md (用例编写)
>
global_rules.md (通用规范)
```

---

## 快速参考

### 编号规范
- 需求：`MODULE-XXX` / `MODULE-XXX-YYY`
- 用例：`TC-MODULE-XXX` / `TC-MODULE-XXX-YYY`

### 质量标准
- P0 覆盖率：100%
- P1 覆盖率：≥ 90%
- P2 覆盖率：≥ 80%

### 变更原则
- 最小化修改范围
- 精准定位更新
- 保留历史记录
- 同步需求与用例

---

通过本规范体系，实现 AI 驱动的测试工程自动化。
