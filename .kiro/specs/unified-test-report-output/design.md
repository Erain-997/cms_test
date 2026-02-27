# 设计文档：统一测试报告输出

## 概述

当前测试运行后的输出分散在多个位置（`midscene_run/`、`test-results/`、`videos/`），导致查看和管理测试结果不便。本设计旨在创建一个统一的报告输出结构，将每次测试运行的所有产出（日志、报告、截图、视频、trace）组织在一个时间戳命名的文件夹中，便于追踪和管理。

## 架构

```mermaid
graph TD
    A[测试运行] --> B[ReportManager]
    B --> C[创建报告目录]
    C --> D[test-reports/YYYY-MM-DD_HH-mm-ss/]
    D --> E[artifacts/]
    D --> F[videos/]
    D --> G[screenshots/]
    D --> H[traces/]
    D --> I[midscene-cache/]
    D --> J[logs/]
    D --> K[html-report/]
    D --> L[results.json]
    D --> M[metadata.json]
    
    N[Playwright Config] --> B
    O[BrowserManager] --> B
    P[Midscene Agent] --> B
```

## 主要工作流程

```mermaid
sequenceDiagram
    participant Test as 测试执行
    participant RM as ReportManager
    participant PW as Playwright
    participant MS as Midscene
    participant FS as 文件系统
    
    Test->>RM: 初始化报告管理器
    RM->>FS: 创建时间戳目录结构
    RM->>PW: 配置输出路径
    RM->>MS: 配置缓存路径
    
    Test->>PW: 运行测试
    PW->>FS: 保存 artifacts/screenshots/videos/traces
    
    Test->>MS: AI 操作
    MS->>FS: 保存 midscene-cache
    
    Test->>RM: 测试完成
    RM->>FS: 生成 metadata.json
    RM->>Test: 返回报告路径
```

## 组件和接口

### 组件 1: ReportManager

**目的**: 管理测试报告的目录结构和元数据

**接口**:
```typescript
interface IReportManager {
  initialize(): string;
  getReportFolder(): string;
  getArtifactsPath(): string;
  getVideosPath(): string;
  getScreenshotsPath(): string;
  getTracesPath(): string;
  getMidsceneCachePath(): string;
  getLogsPath(): string;
  saveMetadata(metadata: ReportMetadata): Promise<void>;
  finalize(): Promise<ReportSummary>;
}
```

**职责**:
- 创建时间戳命名的报告目录
- 提供各类输出的标准路径
- 生成和保存报告元数据
- 提供报告摘要信息


### 组件 2: ReportStructure

**目的**: 定义统一的报告目录结构

**接口**:
```typescript
interface ReportStructure {
  root: string;                    // test-reports/YYYY-MM-DD_HH-mm-ss/
  artifacts: string;               // artifacts/ (Playwright 测试产物)
  videos: string;                  // videos/ (测试录屏)
  screenshots: string;             // screenshots/ (截图)
  traces: string;                  // traces/ (Playwright traces)
  midsceneCache: string;           // midscene-cache/ (Midscene AI 缓存)
  logs: string;                    // logs/ (日志文件)
  htmlReport: string;              // html-report/ (HTML 报告)
  resultsJson: string;             // results.json (JSON 结果)
  metadata: string;                // metadata.json (元数据)
}
```

**职责**:
- 定义标准目录结构
- 提供路径访问方法
- 确保目录创建

### 组件 3: PlaywrightConfigAdapter

**目的**: 适配 Playwright 配置以使用统一报告路径

**接口**:
```typescript
interface IPlaywrightConfigAdapter {
  applyReportPaths(config: PlaywrightConfig, reportFolder: string): PlaywrightConfig;
}
```

**职责**:
- 修改 Playwright 配置的输出路径
- 配置 reporter 输出位置
- 配置 artifacts、videos、screenshots、traces 路径

### 组件 4: BrowserManagerAdapter

**目的**: 适配 BrowserManager 以使用统一报告路径

**接口**:
```typescript
interface IBrowserManagerAdapter {
  configureReportPaths(browserManager: BrowserManager, reportFolder: string): void;
}
```

**职责**:
- 配置 BrowserManager 的报告路径
- 配置 Midscene 缓存路径
- 配置视频录制路径

## 数据模型

### 模型 1: ReportMetadata

```typescript
interface ReportMetadata {
  reportId: string;                // 唯一标识符
  timestamp: string;               // ISO 8601 格式时间戳
  startTime: string;               // 测试开始时间
  endTime?: string;                // 测试结束时间
  duration?: number;               // 测试持续时间（毫秒）
  environment: {
    nodeVersion: string;
    playwrightVersion: string;
    midsceneVersion: string;
    os: string;
    ci: boolean;
  };
  configuration: {
    headless: boolean;
    workers: number;
    retries: number;
    baseURL?: string;
  };
  testSummary?: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
  };
}
```

**验证规则**:
- `reportId` 必须是唯一的 UUID
- `timestamp` 必须是有效的 ISO 8601 格式
- `startTime` 必须早于或等于 `endTime`
- `duration` 必须是非负数

### 模型 2: ReportSummary

```typescript
interface ReportSummary {
  reportFolder: string;
  metadata: ReportMetadata;
  artifacts: {
    videos: number;
    screenshots: number;
    traces: number;
    logs: number;
  };
  reports: {
    htmlReport: boolean;
    jsonResults: boolean;
  };
}
```

**验证规则**:
- `reportFolder` 必须是有效的文件系统路径
- 所有计数必须是非负整数

### 模型 3: ReportConfig

```typescript
interface ReportConfig {
  baseDir: string;                 // 基础目录，默认 'test-reports'
  timestampFormat: string;         // 时间戳格式，默认 'YYYY-MM-DD_HH-mm-ss'
  includeMetadata: boolean;        // 是否生成 metadata.json
  cleanupOldReports: boolean;      // 是否清理旧报告
  maxReportsToKeep: number;        // 保留的最大报告数量
}
```

**验证规则**:
- `baseDir` 不能为空
- `maxReportsToKeep` 必须大于 0


## 核心函数的形式化规范

### 函数 1: createReportStructure()

```typescript
function createReportStructure(baseDir: string, timestamp: string): ReportStructure
```

**前置条件**:
- `baseDir` 是非空字符串
- `timestamp` 是有效的时间戳格式字符串
- 进程有文件系统写权限

**后置条件**:
- 返回有效的 `ReportStructure` 对象
- 所有目录路径都已创建
- 目录结构符合标准规范
- 如果目录已存在，不会覆盖现有内容

**循环不变式**: N/A（无循环）

### 函数 2: generateTimestamp()

```typescript
function generateTimestamp(format: string): string
```

**前置条件**:
- `format` 是有效的日期格式字符串

**后置条件**:
- 返回格式化的时间戳字符串
- 时间戳反映当前时间
- 时间戳字符串适合用作文件系统路径

**循环不变式**: N/A（无循环）

### 函数 3: saveMetadata()

```typescript
async function saveMetadata(reportFolder: string, metadata: ReportMetadata): Promise<void>
```

**前置条件**:
- `reportFolder` 是有效的目录路径
- `reportFolder` 目录已存在
- `metadata` 对象通过验证规则
- 进程有文件系统写权限

**后置条件**:
- `metadata.json` 文件已创建在 `reportFolder` 中
- 文件内容是格式化的 JSON
- 如果文件已存在，会被覆盖
- 抛出异常时不会留下部分写入的文件

**循环不变式**: N/A（无循环）

### 函数 4: collectArtifactStats()

```typescript
async function collectArtifactStats(reportFolder: string): Promise<ArtifactStats>
```

**前置条件**:
- `reportFolder` 是有效的目录路径
- `reportFolder` 目录已存在
- 进程有文件系统读权限

**后置条件**:
- 返回包含所有产物统计的对象
- 统计数字准确反映文件数量
- 不会修改任何文件或目录
- 如果子目录不存在，对应计数为 0

**循环不变式**: 
- 遍历文件时：已统计的文件数量保持准确

### 函数 5: cleanupOldReports()

```typescript
async function cleanupOldReports(baseDir: string, maxToKeep: number): Promise<number>
```

**前置条件**:
- `baseDir` 是有效的目录路径
- `baseDir` 目录已存在
- `maxToKeep` 是正整数
- 进程有文件系统读写权限

**后置条件**:
- 返回删除的报告数量
- 保留最新的 `maxToKeep` 个报告
- 旧报告目录及其内容被完全删除
- 如果报告数量 ≤ `maxToKeep`，不删除任何内容

**循环不变式**:
- 遍历报告目录时：已处理的目录按时间排序
- 删除操作时：保留的报告数量不超过 `maxToKeep`


## 算法伪代码

### 主处理算法：初始化报告管理器

```pascal
ALGORITHM initializeReportManager(config)
INPUT: config of type ReportConfig
OUTPUT: reportManager of type ReportManager

BEGIN
  ASSERT config.baseDir ≠ ∅
  ASSERT config.maxReportsToKeep > 0
  
  // 步骤 1: 生成时间戳和报告文件夹路径
  timestamp ← generateTimestamp(config.timestampFormat)
  reportFolder ← path.join(config.baseDir, timestamp)
  
  // 步骤 2: 创建目录结构
  structure ← createReportStructure(config.baseDir, timestamp)
  
  ASSERT directoryExists(structure.root)
  ASSERT directoryExists(structure.artifacts)
  ASSERT directoryExists(structure.videos)
  
  // 步骤 3: 初始化元数据
  metadata ← {
    reportId: generateUUID(),
    timestamp: timestamp,
    startTime: getCurrentISOTime(),
    environment: collectEnvironmentInfo(),
    configuration: extractTestConfig()
  }
  
  // 步骤 4: 保存初始元数据
  IF config.includeMetadata THEN
    saveMetadata(reportFolder, metadata)
  END IF
  
  // 步骤 5: 清理旧报告（如果启用）
  IF config.cleanupOldReports THEN
    deletedCount ← cleanupOldReports(config.baseDir, config.maxReportsToKeep)
  END IF
  
  // 步骤 6: 创建并返回报告管理器实例
  reportManager ← new ReportManager(structure, metadata, config)
  
  ASSERT reportManager.getReportFolder() = reportFolder
  
  RETURN reportManager
END
```

**前置条件**:
- config 已验证且格式正确
- 进程有文件系统读写权限
- baseDir 路径有效

**后置条件**:
- 报告目录结构已创建
- 元数据已保存（如果启用）
- 旧报告已清理（如果启用）
- 返回可用的 ReportManager 实例

**循环不变式**: N/A（无显式循环）

### 目录结构创建算法

```pascal
ALGORITHM createReportStructure(baseDir, timestamp)
INPUT: baseDir of type String, timestamp of type String
OUTPUT: structure of type ReportStructure

BEGIN
  ASSERT baseDir ≠ ∅ AND timestamp ≠ ∅
  
  // 步骤 1: 构建根路径
  rootPath ← path.join(baseDir, timestamp)
  
  // 步骤 2: 定义子目录列表
  subdirectories ← [
    'artifacts',
    'videos', 
    'screenshots',
    'traces',
    'midscene-cache',
    'logs',
    'html-report'
  ]
  
  // 步骤 3: 创建所有目录
  FOR each subdir IN subdirectories DO
    ASSERT subdir ≠ ∅
    
    fullPath ← path.join(rootPath, subdir)
    createDirectoryRecursive(fullPath)
    
    ASSERT directoryExists(fullPath)
  END FOR
  
  // 步骤 4: 构建结构对象
  structure ← {
    root: rootPath,
    artifacts: path.join(rootPath, 'artifacts'),
    videos: path.join(rootPath, 'videos'),
    screenshots: path.join(rootPath, 'screenshots'),
    traces: path.join(rootPath, 'traces'),
    midsceneCache: path.join(rootPath, 'midscene-cache'),
    logs: path.join(rootPath, 'logs'),
    htmlReport: path.join(rootPath, 'html-report'),
    resultsJson: path.join(rootPath, 'results.json'),
    metadata: path.join(rootPath, 'metadata.json')
  }
  
  ASSERT allPathsValid(structure)
  
  RETURN structure
END
```

**前置条件**:
- baseDir 和 timestamp 是非空字符串
- 进程有文件系统写权限

**后置条件**:
- 所有必需的目录已创建
- 返回的结构对象包含所有有效路径
- 目录创建是幂等的（重复调用不会出错）

**循环不变式**:
- 遍历 subdirectories 时：所有已处理的目录都已成功创建

### 清理旧报告算法

```pascal
ALGORITHM cleanupOldReports(baseDir, maxToKeep)
INPUT: baseDir of type String, maxToKeep of type Integer
OUTPUT: deletedCount of type Integer

BEGIN
  ASSERT baseDir ≠ ∅
  ASSERT maxToKeep > 0
  ASSERT directoryExists(baseDir)
  
  // 步骤 1: 获取所有报告目录
  allReports ← listDirectories(baseDir)
  
  // 步骤 2: 按时间戳排序（最新的在前）
  sortedReports ← sortByTimestampDescending(allReports)
  
  // 步骤 3: 确定需要删除的报告
  IF length(sortedReports) ≤ maxToKeep THEN
    RETURN 0
  END IF
  
  reportsToDelete ← sortedReports[maxToKeep..end]
  deletedCount ← 0
  
  // 步骤 4: 删除旧报告
  FOR each report IN reportsToDelete DO
    ASSERT directoryExists(report)
    
    deleteDirectoryRecursive(report)
    deletedCount ← deletedCount + 1
    
    ASSERT NOT directoryExists(report)
  END FOR
  
  ASSERT length(listDirectories(baseDir)) ≤ maxToKeep
  
  RETURN deletedCount
END
```

**前置条件**:
- baseDir 是有效的目录路径
- maxToKeep 是正整数
- 进程有文件系统读写权限

**后置条件**:
- 保留最新的 maxToKeep 个报告
- 返回删除的报告数量
- 如果报告数量不超过 maxToKeep，不删除任何内容

**循环不变式**:
- 遍历 reportsToDelete 时：已删除的报告数量 = deletedCount
- 删除后：剩余报告数量 ≤ maxToKeep


### 产物统计收集算法

```pascal
ALGORITHM collectArtifactStats(reportFolder)
INPUT: reportFolder of type String
OUTPUT: stats of type ArtifactStats

BEGIN
  ASSERT reportFolder ≠ ∅
  ASSERT directoryExists(reportFolder)
  
  // 步骤 1: 初始化统计对象
  stats ← {
    videos: 0,
    screenshots: 0,
    traces: 0,
    logs: 0
  }
  
  // 步骤 2: 统计各类产物
  artifactTypes ← [
    {dir: 'videos', ext: '.webm', key: 'videos'},
    {dir: 'screenshots', ext: '.png', key: 'screenshots'},
    {dir: 'traces', ext: '.zip', key: 'traces'},
    {dir: 'logs', ext: '.log', key: 'logs'}
  ]
  
  FOR each type IN artifactTypes DO
    ASSERT stats[type.key] ≥ 0
    
    dirPath ← path.join(reportFolder, type.dir)
    
    IF directoryExists(dirPath) THEN
      files ← listFiles(dirPath)
      
      FOR each file IN files DO
        IF file.endsWith(type.ext) THEN
          stats[type.key] ← stats[type.key] + 1
        END IF
      END FOR
    END IF
    
    ASSERT stats[type.key] ≥ 0
  END FOR
  
  ASSERT allCountsNonNegative(stats)
  
  RETURN stats
END
```

**前置条件**:
- reportFolder 是有效的目录路径
- reportFolder 目录已存在
- 进程有文件系统读权限

**后置条件**:
- 返回准确的产物统计
- 所有计数都是非负整数
- 不修改任何文件或目录

**循环不变式**:
- 外层循环：已处理的产物类型统计准确
- 内层循环：当前类型的文件计数准确

## 示例用法

### 示例 1: 基本使用

```typescript
// 初始化报告管理器
const config: ReportConfig = {
  baseDir: 'test-reports',
  timestampFormat: 'YYYY-MM-DD_HH-mm-ss',
  includeMetadata: true,
  cleanupOldReports: true,
  maxReportsToKeep: 10
};

const reportManager = new ReportManager(config);
await reportManager.initialize();

// 获取报告路径
const reportFolder = reportManager.getReportFolder();
console.log(`报告将保存到: ${reportFolder}`);

// 配置 Playwright
const playwrightConfig = {
  outputDir: reportManager.getArtifactsPath(),
  reporter: [
    ['html', { outputFolder: reportManager.getHtmlReportPath() }],
    ['json', { outputFile: path.join(reportFolder, 'results.json') }]
  ],
  use: {
    video: 'on',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  }
};

// 配置 BrowserManager
const browserManager = new BrowserManager();
await browserManager.initialize(
  { headless: true },
  { 
    enabled: true, 
    dir: reportManager.getVideosPath() 
  }
);

// 配置 Midscene
const agent = new PlaywrightAgent(page, {
  cache: {
    path: reportManager.getMidsceneCachePath()
  }
});

// 测试完成后
await reportManager.finalize();
```

### 示例 2: 查看报告摘要

```typescript
// 完成测试后获取摘要
const summary = await reportManager.finalize();

console.log('测试报告摘要:');
console.log(`报告位置: ${summary.reportFolder}`);
console.log(`视频: ${summary.artifacts.videos} 个`);
console.log(`截图: ${summary.artifacts.screenshots} 个`);
console.log(`Traces: ${summary.artifacts.traces} 个`);
console.log(`日志: ${summary.artifacts.logs} 个`);

if (summary.metadata.testSummary) {
  console.log(`测试结果: ${summary.metadata.testSummary.passed}/${summary.metadata.testSummary.total} 通过`);
}
```

### 示例 3: 环境变量覆盖

```typescript
// 支持通过环境变量指定报告文件夹
const reportFolder = process.env.REPORT_FOLDER || reportManager.getReportFolder();

// 在 CI 环境中使用固定名称
if (process.env.CI === 'true') {
  process.env.REPORT_FOLDER = 'test-reports/ci-latest';
}
```

### 示例 4: 集成到现有测试脚本

```typescript
// scripts/run-user-management.ts
import { ReportManager } from '../src/utils/ReportManager';

async function runTests() {
  const reportManager = new ReportManager({
    baseDir: 'test-reports',
    timestampFormat: 'YYYY-MM-DD_HH-mm-ss',
    includeMetadata: true,
    cleanupOldReports: true,
    maxReportsToKeep: 10
  });
  
  await reportManager.initialize();
  
  // 设置环境变量供 Playwright 使用
  process.env.REPORT_FOLDER = reportManager.getReportFolder();
  
  try {
    // 运行测试
    const browserManager = new BrowserManager();
    await browserManager.initialize(
      { headless: false },
      { enabled: true, dir: reportManager.getVideosPath() }
    );
    
    // ... 执行测试逻辑 ...
    
    await browserManager.close();
    
    // 完成并显示摘要
    const summary = await reportManager.finalize();
    displayReportSummary(summary);
    
  } catch (error) {
    console.error('测试执行失败:', error);
    throw error;
  }
}
```


## 正确性属性

### 属性 1: 目录结构完整性

```typescript
// 对于任何有效的报告文件夹，所有必需的子目录都必须存在
∀ reportFolder ∈ ValidReportFolders:
  directoryExists(reportFolder) ∧
  directoryExists(path.join(reportFolder, 'artifacts')) ∧
  directoryExists(path.join(reportFolder, 'videos')) ∧
  directoryExists(path.join(reportFolder, 'screenshots')) ∧
  directoryExists(path.join(reportFolder, 'traces')) ∧
  directoryExists(path.join(reportFolder, 'midscene-cache')) ∧
  directoryExists(path.join(reportFolder, 'logs')) ∧
  directoryExists(path.join(reportFolder, 'html-report'))
```

### 属性 2: 时间戳唯一性

```typescript
// 在同一秒内创建的多个报告文件夹不会冲突
∀ t1, t2 ∈ Timestamps:
  t1 ≠ t2 ⟹ generateReportFolder(t1) ≠ generateReportFolder(t2)
```

### 属性 3: 元数据一致性

```typescript
// 元数据中的时间戳必须与报告文件夹名称一致
∀ reportFolder ∈ ValidReportFolders:
  ∃ metadata ∈ ReportMetadata:
    metadata.timestamp = extractTimestampFromPath(reportFolder)
```

### 属性 4: 清理操作安全性

```typescript
// 清理操作后，保留的报告数量不超过配置的最大值
∀ baseDir ∈ Directories, maxToKeep ∈ PositiveIntegers:
  let initialCount = countReports(baseDir)
  let deletedCount = cleanupOldReports(baseDir, maxToKeep)
  let finalCount = countReports(baseDir)
  ⟹ finalCount ≤ maxToKeep ∧
    finalCount = min(initialCount, maxToKeep) ∧
    deletedCount = max(0, initialCount - maxToKeep)
```

### 属性 5: 产物统计准确性

```typescript
// 统计的产物数量必须与实际文件数量一致
∀ reportFolder ∈ ValidReportFolders:
  let stats = collectArtifactStats(reportFolder)
  ⟹ stats.videos = countFiles(path.join(reportFolder, 'videos'), '.webm') ∧
    stats.screenshots = countFiles(path.join(reportFolder, 'screenshots'), '.png') ∧
    stats.traces = countFiles(path.join(reportFolder, 'traces'), '.zip') ∧
    stats.logs = countFiles(path.join(reportFolder, 'logs'), '.log')
```

### 属性 6: 路径隔离性

```typescript
// 不同测试运行的输出不会相互干扰
∀ run1, run2 ∈ TestRuns:
  run1 ≠ run2 ⟹ 
    run1.reportFolder ∩ run2.reportFolder = ∅ ∧
    ¬pathIsSubdirectory(run1.reportFolder, run2.reportFolder) ∧
    ¬pathIsSubdirectory(run2.reportFolder, run1.reportFolder)
```

### 属性 7: 配置路径一致性

```typescript
// Playwright 和 Midscene 的配置路径必须指向同一报告文件夹
∀ config ∈ TestConfigurations:
  let reportFolder = config.reportManager.getReportFolder()
  ⟹ config.playwright.outputDir.startsWith(reportFolder) ∧
    config.midscene.cache.path.startsWith(reportFolder) ∧
    config.browserManager.videoDir.startsWith(reportFolder)
```

## 错误处理

### 错误场景 1: 文件系统权限不足

**条件**: 进程没有创建目录或写入文件的权限

**响应**: 
- 抛出 `FileSystemPermissionError` 异常
- 包含详细的错误信息（路径、操作类型）
- 记录错误日志

**恢复**: 
- 提示用户检查文件系统权限
- 建议使用其他目录或以管理员权限运行

### 错误场景 2: 磁盘空间不足

**条件**: 创建目录或保存文件时磁盘空间不足

**响应**:
- 抛出 `DiskSpaceError` 异常
- 尝试清理旧报告以释放空间
- 记录错误日志

**恢复**:
- 自动触发清理操作（如果启用）
- 提示用户手动清理磁盘空间
- 降级到最小化输出模式

### 错误场景 3: 无效的配置参数

**条件**: 提供的配置参数不符合验证规则

**响应**:
- 抛出 `ConfigValidationError` 异常
- 详细说明哪个参数无效及原因
- 提供有效的参数示例

**恢复**:
- 使用默认配置值
- 提示用户修正配置

### 错误场景 4: 报告文件夹已存在

**条件**: 生成的报告文件夹路径已存在（极少见，同一秒内多次运行）

**响应**:
- 在时间戳后添加序号后缀（如 `_1`, `_2`）
- 记录警告日志
- 继续正常执行

**恢复**:
- 自动使用带序号的文件夹名
- 确保不覆盖现有报告

### 错误场景 5: 元数据保存失败

**条件**: 保存 metadata.json 时发生错误

**响应**:
- 记录错误日志
- 不中断测试执行
- 标记元数据为不可用

**恢复**:
- 测试继续执行
- 在报告摘要中标注元数据缺失
- 提供手动生成元数据的方法


## 测试策略

### 单元测试方法

**ReportManager 类测试**:
- 测试 `initialize()` 创建正确的目录结构
- 测试 `getReportFolder()` 返回正确的路径
- 测试 `saveMetadata()` 正确保存元数据
- 测试 `finalize()` 生成准确的摘要
- 测试配置验证逻辑

**工具函数测试**:
- 测试 `generateTimestamp()` 生成有效的时间戳
- 测试 `createReportStructure()` 创建完整的目录结构
- 测试 `collectArtifactStats()` 准确统计文件
- 测试 `cleanupOldReports()` 正确清理旧报告

**边界条件测试**:
- 空目录的统计
- maxReportsToKeep = 1 的清理
- 同一秒内多次初始化
- 无效的配置参数

### 属性测试方法

**属性测试库**: fast-check (TypeScript/JavaScript)

**属性 1: 目录创建幂等性**
```typescript
// 多次创建相同的报告结构应该是安全的
fc.assert(
  fc.property(
    fc.string(), // baseDir
    fc.string(), // timestamp
    (baseDir, timestamp) => {
      const structure1 = createReportStructure(baseDir, timestamp);
      const structure2 = createReportStructure(baseDir, timestamp);
      return deepEqual(structure1, structure2) &&
             allDirectoriesExist(structure1);
    }
  )
);
```

**属性 2: 清理操作保留最新报告**
```typescript
// 清理后保留的报告应该是最新的
fc.assert(
  fc.property(
    fc.array(fc.string()), // 报告时间戳列表
    fc.integer({ min: 1, max: 10 }), // maxToKeep
    (timestamps, maxToKeep) => {
      const sorted = timestamps.sort().reverse();
      const kept = sorted.slice(0, maxToKeep);
      const deleted = cleanupOldReports(baseDir, maxToKeep);
      const remaining = listReports(baseDir);
      return remaining.every(r => kept.includes(r));
    }
  )
);
```

**属性 3: 统计数字非负性**
```typescript
// 产物统计结果必须是非负整数
fc.assert(
  fc.property(
    fc.string(), // reportFolder
    (reportFolder) => {
      const stats = collectArtifactStats(reportFolder);
      return stats.videos >= 0 &&
             stats.screenshots >= 0 &&
             stats.traces >= 0 &&
             stats.logs >= 0;
    }
  )
);
```

**属性 4: 时间戳格式一致性**
```typescript
// 生成的时间戳应该符合指定格式
fc.assert(
  fc.property(
    fc.constantFrom('YYYY-MM-DD_HH-mm-ss', 'YYYYMMDD-HHmmss'),
    (format) => {
      const timestamp = generateTimestamp(format);
      return isValidTimestamp(timestamp, format);
    }
  )
);
```

### 集成测试方法

**端到端测试场景**:

1. **完整测试流程集成**
   - 初始化 ReportManager
   - 运行实际的 Playwright 测试
   - 验证所有产物都保存在正确位置
   - 验证元数据准确性
   - 验证报告摘要完整性

2. **多次运行隔离性**
   - 连续运行多个测试
   - 验证每次运行的输出独立
   - 验证没有文件冲突或覆盖

3. **清理功能集成**
   - 创建超过 maxReportsToKeep 的报告
   - 触发清理操作
   - 验证保留的是最新的报告
   - 验证旧报告完全删除

4. **错误恢复测试**
   - 模拟磁盘空间不足
   - 模拟权限错误
   - 验证错误处理和恢复机制

**测试覆盖目标**:
- 代码覆盖率 > 90%
- 分支覆盖率 > 85%
- 所有错误场景都有测试用例

## 性能考虑

### 性能要求

1. **目录创建性能**
   - 创建完整目录结构应在 100ms 内完成
   - 支持并发创建（多个测试同时运行）

2. **元数据保存性能**
   - 保存元数据应在 50ms 内完成
   - 不阻塞测试执行

3. **统计收集性能**
   - 统计产物数量应在 200ms 内完成（假设 < 1000 个文件）
   - 使用流式处理避免内存溢出

4. **清理操作性能**
   - 清理单个报告应在 1s 内完成
   - 支持异步清理，不阻塞新测试

### 优化策略

1. **延迟初始化**
   - 只在需要时创建子目录
   - 避免预先创建所有可能的目录

2. **缓存机制**
   - 缓存报告文件夹路径
   - 缓存环境信息（不会变化）

3. **异步操作**
   - 元数据保存使用异步 I/O
   - 清理操作在后台执行

4. **批量操作**
   - 批量创建目录
   - 批量删除旧报告

## 安全考虑

### 安全要求

1. **路径注入防护**
   - 验证所有路径参数
   - 防止目录遍历攻击（`../` 等）
   - 限制报告只能创建在指定的基础目录下

2. **文件权限控制**
   - 报告文件使用适当的权限（644）
   - 报告目录使用适当的权限（755）
   - 不暴露敏感信息

3. **资源限制**
   - 限制报告文件夹的最大数量
   - 限制单个报告的最大大小
   - 防止磁盘空间耗尽

4. **敏感信息保护**
   - 元数据中不包含密码或密钥
   - 日志中不记录敏感信息
   - 支持配置敏感字段过滤

### 安全措施

1. **输入验证**
```typescript
function validatePath(path: string): boolean {
  // 防止路径遍历
  if (path.includes('..')) return false;
  // 防止绝对路径注入
  if (path.startsWith('/')) return false;
  // 防止特殊字符
  if (/[<>:"|?*]/.test(path)) return false;
  return true;
}
```

2. **权限检查**
```typescript
function ensureWritePermission(dir: string): void {
  try {
    fs.accessSync(dir, fs.constants.W_OK);
  } catch (error) {
    throw new FileSystemPermissionError(`No write permission for ${dir}`);
  }
}
```

3. **资源配额**
```typescript
const MAX_REPORTS = 100;
const MAX_REPORT_SIZE = 1024 * 1024 * 1024; // 1GB

function enforceQuota(baseDir: string): void {
  const reportCount = countReports(baseDir);
  if (reportCount > MAX_REPORTS) {
    cleanupOldReports(baseDir, MAX_REPORTS / 2);
  }
}
```

## 依赖项

### 核心依赖

1. **Node.js 内置模块**
   - `fs` / `fs/promises` - 文件系统操作
   - `path` - 路径处理
   - `os` - 操作系统信息

2. **Playwright**
   - `@playwright/test` - 测试框架和配置

3. **Midscene**
   - `@midscene/web` - AI 测试代理

4. **工具库**
   - `dayjs` - 日期时间处理（已在项目中）
   - `uuid` - 生成唯一标识符（已在项目中）

### 开发依赖

1. **TypeScript**
   - `typescript` - 类型系统
   - `@types/node` - Node.js 类型定义

2. **测试工具**
   - `fast-check` - 属性测试库（需要添加）

### 版本要求

- Node.js >= 18.0.0
- Playwright >= 1.40.0
- Midscene >= 1.4.0
- TypeScript >= 5.0.0

## 迁移计划

### 现有代码迁移

1. **playwright.config.ts**
   - 修改输出路径配置
   - 使用 ReportManager 提供的路径
   - 保持向后兼容（支持 REPORT_FOLDER 环境变量）

2. **BrowserManager.ts**
   - 集成 ReportManager
   - 修改视频和截图路径
   - 修改 Midscene 缓存路径

3. **测试脚本**
   - 更新 `scripts/run-user-management.ts`
   - 更新 `scripts/view-latest-report.ts`
   - 添加报告摘要显示

### 向后兼容性

- 保留 `REPORT_FOLDER` 环境变量支持
- 如果设置了环境变量，使用指定路径而不是自动生成
- 保持现有的目录结构（只是统一到一个根目录下）

### 迁移步骤

1. 实现 ReportManager 类
2. 更新 playwright.config.ts
3. 更新 BrowserManager.ts
4. 更新测试脚本
5. 添加单元测试
6. 运行集成测试
7. 更新文档

