---
inclusion: auto
description: "项目规则"
---

# AI Test Engineering Global Rules

本文件是 **AI驱动测试工程体系** 的总入口文件。

## 核心目标

* 统一需求结构
* 自动生成测试用例
* 自动识别需求变更影响
* 自动生成回归测试范围
* 支持 Markdown 与 XMind 两种测试用例格式

## 规范文件索引

本体系包含以下规范文件，AI 执行任务时必须遵循：

1. **requirement_writing_rules.md** - 需求编写规范
   - 需求编号规范
   - 需求文档模板
   - 需求质量标准
   - 依赖关系描述

2. **testcase_writing_rules.md** - 测试用例编写规范
   - 用例编号规范
   - Markdown 格式规范
   - XMind 格式规范
   - 测试覆盖原则

3. **change_management_rules.md** - 需求变更管理规范
   - 变更影响链路
   - 精准更新策略
   - 回归测试生成
   - 变更执行流程

## 优先级规则

当执行任务时，AI 必须遵循以下优先级：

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

## 一、目录结构规范

```
.kiro/steering
│
├── global_rules.md                    # 总入口文件
├── requirement_writing_rules.md       # 需求编写规范
├── testcase_writing_rules.md          # 测试用例编写规范
├── change_management_rules.md         # 需求变更管理规范
│
├── requirement_index.md               # 需求索引
├── testcase_index.md                  # 测试用例索引
├── dependency_map.md                  # 依赖关系图
│
├── requirements/                      # 需求文档目录
│   └── MODULE-XXX.md
│
├── testcases/                         # 测试用例目录
│   └── TC-MODULE-XXX.md
│
└── assets/                            # 资源文件目录
    └── screenshots/
```

### 目录规则

1. 所有需求文档统一存放在 `requirements/` 目录
2. 所有测试用例统一存放在 `testcases/` 目录
3. 索引文件位于根目录，便于快速查询
4. 规范文件位于根目录，便于 AI 加载

---

## 二、编号规范快速参考

### 需求编号

- 主需求：`MODULE-XXX` (如 ADS-100)
- 子需求：`MODULE-XXX-YYY` (如 ADS-100-001)

### 测试用例编号

- 主用例：`TC-MODULE-XXX` (如 TC-ADS-100)
- 子用例：`TC-MODULE-XXX-YYY` (如 TC-ADS-100-001)

### 模块前缀

| 前缀 | 模块 |
|-----|------|
| ADS | 广告管理 |
| PAY | 支付管理 |
| USER | 用户管理 |
| CONTENT | 内容管理 |
| RECOMMEND | 推荐系统 |

详细规范请参考 `requirement_writing_rules.md`

---

## 三、质量标准

### 需求质量标准

- 可理解：语言清晰无歧义
- 可测试：子需求原子化
- 可追溯：编号唯一且关联明确
- 完整性：功能和非功能需求完整

### 测试覆盖率标准

| 优先级 | 覆盖率要求 |
|-------|----------|
| P0 | 100% |
| P1 | ≥ 90% |
| P2 | ≥ 80% |

---

## 四、AI 任务类型

AI 支持以下任务类型：

1. **生成需求文档**
   - 参考：requirement_writing_rules.md
   - 输出：requirements/MODULE-XXX.md

2. **生成测试用例**
   - 参考：testcase_writing_rules.md
   - 输出：testcases/TC-MODULE-XXX.md
   - 格式：Markdown 或 XMind

3. **需求变更处理**
   - 参考：change_management_rules.md
   - 执行：精准更新链路

4. **生成回归测试范围**
   - 参考：change_management_rules.md
   - 输出：回归测试清单

5. **分析依赖关系**
   - 参考：dependency_map.md
   - 输出：依赖影响分析

---

## 五、最终目标

通过 AI 实现：

```
需求 → 自动生成测试用例
需求变更 → 自动识别影响
自动生成回归测试范围
自动生成 XMind 测试树
```

提升测试工程效率与质量。
