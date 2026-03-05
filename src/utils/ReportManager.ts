/**
 * ReportManager - 统一测试报告输出管理
 * 
 * 管理测试报告的目录结构、元数据和产物统计
 */

/**
 * 报告目录结构接口
 * 定义统一的报告目录结构和路径
 */
export interface ReportStructure {
  /** 报告根目录路径 (test-reports/YYYY-MM-DD_HH-mm-ss/) */
  root: string;
  /** Playwright 测试产物目录 (artifacts/) */
  artifacts: string;
  /** 测试录屏目录 (videos/) */
  videos: string;
  /** 截图目录 (screenshots/) */
  screenshots: string;
  /** Playwright traces 目录 (traces/) */
  traces: string;
  /** Midscene AI 缓存目录 (midscene-cache/) */
  midsceneCache: string;
  /** 日志文件目录 (logs/) */
  logs: string;
  /** HTML 报告目录 (html-report/) */
  htmlReport: string;
  /** JSON 结果文件路径 (results.json) */
  resultsJson: string;
  /** 元数据文件路径 (metadata.json) */
  metadata: string;
}

/**
 * 报告配置接口
 * 定义报告管理器的配置选项
 */
export interface ReportConfig {
  /** 基础目录，默认 'test-reports' */
  baseDir: string;
  /** 时间戳格式，默认 'YYYY-MM-DD_HH-mm-ss' */
  timestampFormat: string;
  /** 是否生成 metadata.json */
  includeMetadata: boolean;
  /** 是否清理旧报告 */
  cleanupOldReports: boolean;
  /** 保留的最大报告数量 */
  maxReportsToKeep: number;
}

/**
 * 报告元数据接口
 * 包含测试运行的详细信息
 */
export interface ReportMetadata {
  /** 唯一标识符 (UUID) */
  reportId: string;
  /** ISO 8601 格式时间戳 */
  timestamp: string;
  /** 测试开始时间 */
  startTime: string;
  /** 测试结束时间 */
  endTime?: string;
  /** 测试持续时间（毫秒） */
  duration?: number;
  /** 环境信息 */
  environment: {
    /** Node.js 版本 */
    nodeVersion: string;
    /** Playwright 版本 */
    playwrightVersion: string;
    /** Midscene 版本 */
    midsceneVersion: string;
    /** 操作系统 */
    os: string;
    /** 是否在 CI 环境中运行 */
    ci: boolean;
  };
  /** 配置信息 */
  configuration: {
    /** 是否无头模式 */
    headless: boolean;
    /** 并行工作进程数 */
    workers: number;
    /** 重试次数 */
    retries: number;
    /** 基础 URL */
    baseURL?: string;
  };
  /** 测试结果摘要 */
  testSummary?: {
    /** 总测试数 */
    total: number;
    /** 通过的测试数 */
    passed: number;
    /** 失败的测试数 */
    failed: number;
    /** 跳过的测试数 */
    skipped: number;
  };
}

/**
 * 产物统计接口
 * 统计各类测试产物的数量
 */
export interface ArtifactStats {
  /** 视频文件数量 */
  videos: number;
  /** 截图文件数量 */
  screenshots: number;
  /** Trace 文件数量 */
  traces: number;
  /** 日志文件数量 */
  logs: number;
}

/**
 * 报告摘要接口
 * 包含报告的完整摘要信息
 */
export interface ReportSummary {
  /** 报告文件夹路径 */
  reportFolder: string;
  /** 报告元数据 */
  metadata: ReportMetadata;
  /** 产物统计 */
  artifacts: ArtifactStats;
  /** 报告文件状态 */
  reports: {
    /** 是否存在 HTML 报告 */
    htmlReport: boolean;
    /** 是否存在 JSON 结果 */
    jsonResults: boolean;
  };
}

/**
 * ReportManager 接口
 * 定义报告管理器的核心功能
 */
export interface IReportManager {
  /**
   * 初始化报告管理器
   * 创建报告目录结构并返回报告文件夹路径
   * @returns 报告文件夹路径
   */
  initialize(): string;

  /**
   * 获取报告文件夹路径
   * @returns 报告根目录路径
   */
  getReportFolder(): string;

  /**
   * 获取 artifacts 目录路径
   * @returns artifacts 目录路径
   */
  getArtifactsPath(): string;

  /**
   * 获取 videos 目录路径
   * @returns videos 目录路径
   */
  getVideosPath(): string;

  /**
   * 获取 screenshots 目录路径
   * @returns screenshots 目录路径
   */
  getScreenshotsPath(): string;

  /**
   * 获取 traces 目录路径
   * @returns traces 目录路径
   */
  getTracesPath(): string;

  /**
   * 获取 midscene-cache 目录路径
   * @returns midscene-cache 目录路径
   */
  getMidsceneCachePath(): string;

  /**
   * 获取 logs 目录路径
   * @returns logs 目录路径
   */
  getLogsPath(): string;

  /**
   * 保存报告元数据
   * @param metadata 要保存的元数据
   */
  saveMetadata(metadata: ReportMetadata): Promise<void>;

  /**
   * 完成报告并生成摘要
   * @returns 报告摘要信息
   */
  finalize(): Promise<ReportSummary>;

  /**
   * 清理旧的测试报告
   * @param maxToKeep 要保留的最大报告数量
   * @returns 删除的报告数量
   */
  cleanupOldReports(maxToKeep: number): Promise<number>;

  /**
   * 格式化报告摘要为可读的字符串
   *
   * @param summary - 报告摘要对象
   * @returns 格式化的摘要字符串
   */
  formatSummary(summary: ReportSummary): string;


    /**
     * 打印报告摘要到控制台
     *
     * @param summary - 报告摘要对象
     */
    printSummary(summary: ReportSummary): void;


}

import * as fs from 'fs';
import * as path from 'path';

/**
 * 创建报告目录结构
 * 
 * 根据基础目录和时间戳创建完整的报告目录结构，包括所有必需的子目录。
 * 目录创建是幂等的，重复调用不会出错。
 * 
 * @param baseDir - 基础目录路径（如 'test-reports'）
 * @param timestamp - 时间戳字符串（如 '2024-01-15_14-30-00'）
 * @returns ReportStructure 对象，包含所有目录路径
 * 
 * @throws {Error} 如果目录创建失败
 * 
 * @example
 * ```typescript
 * const structure = createReportStructure('test-reports', '2024-01-15_14-30-00');
 * console.log(structure.root); // 'test-reports/2024-01-15_14-30-00'
 * console.log(structure.videos); // 'test-reports/2024-01-15_14-30-00/videos'
 * ```
 */
export function createReportStructure(baseDir: string, timestamp: string): ReportStructure {
  // 验证输入参数
  if (!baseDir || baseDir.trim() === '') {
    throw new Error('baseDir cannot be empty');
  }
  if (!timestamp || timestamp.trim() === '') {
    throw new Error('timestamp cannot be empty');
  }

  // 构建根路径
  const rootPath = path.join(baseDir, timestamp);

  // 定义所有需要创建的子目录
  const subdirectories = [
    'artifacts',
    'videos',
    'screenshots',
    'traces',
    'midscene-cache',
    'logs',
    'html-report'
  ];

  // 递归创建所有目录（幂等操作）
  for (const subdir of subdirectories) {
    const fullPath = path.join(rootPath, subdir);
    fs.mkdirSync(fullPath, { recursive: true });
  }

  // 构建并返回结构对象
  const structure: ReportStructure = {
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
  };

  return structure;
}
/**
 * 生成时间戳字符串
 *
 * 根据指定的格式生成当前时间的时间戳字符串，用于报告文件夹命名。
 * 支持的格式占位符：
 * - YYYY: 四位年份
 * - MM: 两位月份（01-12）
 * - DD: 两位日期（01-31）
 * - HH: 两位小时（00-23）
 * - mm: 两位分钟（00-59）
 * - ss: 两位秒数（00-59）
 *
 * @param format - 时间戳格式字符串（如 'YYYY-MM-DD_HH-mm-ss'）
 * @returns 格式化的时间戳字符串
 *
 * @throws {Error} 如果格式字符串为空
 *
 * @example
 * ```typescript
 * const timestamp1 = generateTimestamp('YYYY-MM-DD_HH-mm-ss');
 * // 返回: '2024-01-15_14-30-45'
 *
 * const timestamp2 = generateTimestamp('YYYYMMDD-HHmmss');
 * // 返回: '20240115-143045'
 * ```
 */
export function generateTimestamp(format: string): string {
  // 验证输入参数
  if (!format || format.trim() === '') {
    throw new Error('format cannot be empty');
  }

  const now = new Date();

  // 提取日期时间组件并补零
  const year = now.getFullYear().toString();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');

  // 替换格式占位符
  let timestamp = format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);

  return timestamp;
}

/**
 * ReportManager 类
 * 
 * 管理测试报告的目录结构、元数据和产物统计。
 * 提供统一的接口来访问报告的各个子目录路径。
 */
export class ReportManager implements IReportManager {
  private structure: ReportStructure | null = null;
  private config: ReportConfig;

  /**
   * 创建 ReportManager 实例
   * 
   * @param config - 报告配置选项
   */
  constructor(config: Partial<ReportConfig> = {}) {
    // 使用默认配置并合并用户配置
    this.config = {
      baseDir: config.baseDir || 'test-reports',
      timestampFormat: config.timestampFormat || 'YYYY-MM-DD_HH-mm-ss',
      includeMetadata: config.includeMetadata !== undefined ? config.includeMetadata : true,
      cleanupOldReports: config.cleanupOldReports !== undefined ? config.cleanupOldReports : false,
      maxReportsToKeep: config.maxReportsToKeep || 10
    };
  }

  /**
   * 初始化报告管理器
   * 
   * 创建报告目录结构并返回报告文件夹路径。
   * 必须在使用其他方法之前调用此方法。
   * 
   * @returns 报告文件夹路径
   * @throws {Error} 如果目录创建失败
   */
  initialize(): string {
    // 生成时间戳
    const timestamp = generateTimestamp(this.config.timestampFormat);
    
    // 创建目录结构
    this.structure = createReportStructure(this.config.baseDir, timestamp);
    
    return this.structure.root;
  }

  /**
   * 使用已存在的报告目录初始化
   * 
   * @param existingPath - 已存在的报告目录路径
   * @throws {Error} 如果目录不存在
   */
  initializeFromExisting(existingPath: string): void {
    if (!fs.existsSync(existingPath)) {
      throw new Error(`Report folder does not exist: ${existingPath}`);
    }

    // 从已存在的路径构建结构对象
    this.structure = {
      root: existingPath,
      artifacts: path.join(existingPath, 'artifacts'),
      videos: path.join(existingPath, 'videos'),
      screenshots: path.join(existingPath, 'screenshots'),
      traces: path.join(existingPath, 'traces'),
      midsceneCache: path.join(existingPath, 'midscene-cache'),
      logs: path.join(existingPath, 'logs'),
      htmlReport: path.join(existingPath, 'html-report'),
      resultsJson: path.join(existingPath, 'results.json'),
      metadata: path.join(existingPath, 'metadata.json')
    };

    // 确保所有子目录存在
    const subdirs = [
      this.structure.artifacts,
      this.structure.videos,
      this.structure.screenshots,
      this.structure.traces,
      this.structure.midsceneCache,
      this.structure.logs,
      this.structure.htmlReport
    ];

    for (const dir of subdirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  /**
   * 获取报告文件夹路径
   * 
   * @returns 报告根目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getReportFolder(): string {
    this.ensureInitialized();
    return this.structure!.root;
  }

  /**
   * 获取 artifacts 目录路径
   * 
   * @returns artifacts 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getArtifactsPath(): string {
    this.ensureInitialized();
    return this.structure!.artifacts;
  }

  /**
   * 获取 videos 目录路径
   * 
   * @returns videos 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getVideosPath(): string {
    this.ensureInitialized();
    return this.structure!.videos;
  }

  /**
   * 获取 screenshots 目录路径
   * 
   * @returns screenshots 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getScreenshotsPath(): string {
    this.ensureInitialized();
    return this.structure!.screenshots;
  }

  /**
   * 获取 traces 目录路径
   * 
   * @returns traces 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getTracesPath(): string {
    this.ensureInitialized();
    return this.structure!.traces;
  }

  /**
   * 获取 midscene-cache 目录路径
   * 
   * @returns midscene-cache 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getMidsceneCachePath(): string {
    this.ensureInitialized();
    return this.structure!.midsceneCache;
  }

  /**
   * 获取 logs 目录路径
   * 
   * @returns logs 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getLogsPath(): string {
    this.ensureInitialized();
    return this.structure!.logs;
  }

  /**
   * 获取 html-report 目录路径
   * 
   * @returns html-report 目录路径
   * @throws {Error} 如果 ReportManager 未初始化
   */
  getHtmlReportPath(): string {
    this.ensureInitialized();
    return this.structure!.htmlReport;
  }

  /**
   * 保存报告元数据
   * 
   * @param metadata - 要保存的元数据
   * @throws {Error} 如果 ReportManager 未初始化或保存失败
   */
  async saveMetadata(metadata: ReportMetadata): Promise<void> {
    this.ensureInitialized();
    // TODO: 实现元数据保存逻辑（任务 1.2.3）
    throw new Error('saveMetadata not implemented yet');
  }

  /**
   * 收集产物统计信息
   * 
   * 统计报告文件夹中各类测试产物的数量。
   * 
   * @returns 产物统计对象
   * @throws {Error} 如果 ReportManager 未初始化
   */
  async collectArtifactStats(): Promise<ArtifactStats> {
    this.ensureInitialized();
    
    const stats: ArtifactStats = {
      videos: 0,
      screenshots: 0,
      traces: 0,
      logs: 0
    };

    // 定义产物类型配置
    const artifactTypes = [
      { dir: this.structure!.videos, ext: '.webm', key: 'videos' as keyof ArtifactStats },
      { dir: this.structure!.screenshots, ext: '.png', key: 'screenshots' as keyof ArtifactStats },
      { dir: this.structure!.traces, ext: '.zip', key: 'traces' as keyof ArtifactStats },
      { dir: this.structure!.logs, ext: '.log', key: 'logs' as keyof ArtifactStats }
    ];

    // 统计每种类型的产物
    for (const type of artifactTypes) {
      if (fs.existsSync(type.dir)) {
        try {
          const files = fs.readdirSync(type.dir);
          stats[type.key] = files.filter(file => file.endsWith(type.ext)).length;
        } catch (error) {
          // 如果读取目录失败，保持计数为 0
          console.warn(`Failed to read directory ${type.dir}:`, error);
        }
      }
    }

    return stats;
  }

  /**
   * 收集测试结果统计
   * 
   * 从 Playwright 的 results.json 文件中读取并解析测试结果统计信息。
   * 
   * @returns 测试结果摘要对象，如果文件不存在或解析失败则返回 undefined
   * @throws {Error} 如果 ReportManager 未初始化
   */
  async collectTestResults(): Promise<ReportMetadata['testSummary'] | undefined> {
    this.ensureInitialized();
    
    const resultsJsonPath = this.structure!.resultsJson;
    
    // 检查 results.json 是否存在
    if (!fs.existsSync(resultsJsonPath)) {
      return undefined;
    }
    
    try {
      // 读取并解析 JSON 文件
      const resultsContent = await fs.promises.readFile(resultsJsonPath, 'utf-8');
      const results = JSON.parse(resultsContent);
      
      // 初始化统计计数器
      let total = 0;
      let passed = 0;
      let failed = 0;
      let skipped = 0;
      
      // 解析 Playwright 的 results.json 格式
      // Playwright 的 JSON reporter 格式包含 suites 数组
      if (results.suites && Array.isArray(results.suites)) {
        // 递归遍历所有测试套件和测试用例
        const processTests = (suite: any) => {
          if (suite.specs && Array.isArray(suite.specs)) {
            for (const spec of suite.specs) {
              if (spec.tests && Array.isArray(spec.tests)) {
                for (const test of spec.tests) {
                  total++;
                  
                  // 根据测试结果状态分类
                  if (test.results && Array.isArray(test.results) && test.results.length > 0) {
                    const lastResult = test.results[test.results.length - 1];
                    const status = lastResult.status;
                    
                    if (status === 'passed') {
                      passed++;
                    } else if (status === 'failed') {
                      failed++;
                    } else if (status === 'skipped') {
                      skipped++;
                    }
                  }
                }
              }
            }
          }
          
          // 递归处理嵌套的测试套件
          if (suite.suites && Array.isArray(suite.suites)) {
            for (const nestedSuite of suite.suites) {
              processTests(nestedSuite);
            }
          }
        };
        
        // 处理所有顶层测试套件
        for (const suite of results.suites) {
          processTests(suite);
        }
      }
      
      // 返回测试结果摘要
      return {
        total,
        passed,
        failed,
        skipped
      };
      
    } catch (error) {
      console.warn(`Failed to parse test results from ${resultsJsonPath}:`, error);
      return undefined;
    }
  }

  /**
   * 完成报告并生成摘要
   * 
   * @returns 报告摘要信息
   * @throws {Error} 如果 ReportManager 未初始化
   */
  async finalize(): Promise<ReportSummary> {
    this.ensureInitialized();
    
    // 收集产物统计
    const artifacts = await this.collectArtifactStats();
    
    // 收集测试结果统计
    const testSummary = await this.collectTestResults();
    
    // 读取元数据（如果存在）
    let metadata: ReportMetadata | null = null;
    const metadataPath = this.structure!.metadata;
    
    if (fs.existsSync(metadataPath)) {
      try {
        const metadataContent = await fs.promises.readFile(metadataPath, 'utf-8');
        metadata = JSON.parse(metadataContent);
      } catch (error) {
        console.warn(`Failed to read metadata from ${metadataPath}:`, error);
      }
    }
    
    // 如果没有元数据文件，创建一个基本的元数据对象
    if (!metadata) {
      // 从报告文件夹路径中提取时间戳
      const timestamp = path.basename(this.structure!.root);
      
      metadata = {
        reportId: 'unknown',
        timestamp,
        startTime: new Date().toISOString(),
        environment: {
          nodeVersion: process.version,
          playwrightVersion: 'unknown',
          midsceneVersion: 'unknown',
          os: process.platform,
          ci: process.env.CI === 'true'
        },
        configuration: {
          headless: false,
          workers: 1,
          retries: 0
        }
      };
    }
    
    // 将测试结果统计添加到元数据中
    if (testSummary) {
      metadata.testSummary = testSummary;
    }
    
    // 检查报告文件是否存在
    const htmlReportExists = fs.existsSync(this.structure!.htmlReport) && 
                             fs.readdirSync(this.structure!.htmlReport).length > 0;
    const jsonResultsExists = fs.existsSync(this.structure!.resultsJson);
    
    // 构建并返回报告摘要
    const summary: ReportSummary = {
      reportFolder: this.structure!.root,
      metadata,
      artifacts,
      reports: {
        htmlReport: htmlReportExists,
        jsonResults: jsonResultsExists
      }
    };
    
    return summary;
  }

  /**
   * 确保 ReportManager 已初始化
   * 
   * @throws {Error} 如果未调用 initialize()
   * @private
   */
  private ensureInitialized(): void {
    if (!this.structure) {
      throw new Error('ReportManager not initialized. Call initialize() first.');
    }
  }


  /**
   * 格式化报告摘要为可读的字符串
   *
   * @param summary - 报告摘要对象
   * @returns 格式化的摘要字符串
   */
  formatSummary(summary: ReportSummary): string {
    const lines: string[] = [];

    lines.push('');
    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('                    测试报告摘要');
    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('');

    // 报告位置
    lines.push(`📁 报告位置: ${summary.reportFolder}`);
    lines.push('');

    // 测试结果（如果有）
    if (summary.metadata.testSummary) {
      const { total, passed, failed, skipped } = summary.metadata.testSummary;
      const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';

      lines.push('📊 测试结果:');
      lines.push(`   总计: ${total} | 通过: ${passed} | 失败: ${failed} | 跳过: ${skipped}`);
      lines.push(`   通过率: ${passRate}%`);
      lines.push('');
    }

    // 测试持续时间
    if (summary.metadata.duration !== undefined) {
      const durationSec = (summary.metadata.duration / 1000).toFixed(2);
      lines.push(`⏱️  测试持续时间: ${durationSec}s`);
      lines.push('');
    }

    // 产物统计
    lines.push('📦 测试产物:');
    lines.push(`   视频: ${summary.artifacts.videos} 个`);
    lines.push(`   截图: ${summary.artifacts.screenshots} 个`);
    lines.push(`   Traces: ${summary.artifacts.traces} 个`);
    lines.push(`   日志: ${summary.artifacts.logs} 个`);
    lines.push('');

    // 报告文件
    lines.push('📄 报告文件:');
    lines.push(`   HTML 报告: ${summary.reports.htmlReport ? '✓ 已生成' : '✗ 未生成'}`);
    lines.push(`   JSON 结果: ${summary.reports.jsonResults ? '✓ 已生成' : '✗ 未生成'}`);
    lines.push('');

    // 环境信息
    lines.push('🖥️  运行环境:');
    lines.push(`   Node.js: ${summary.metadata.environment.nodeVersion}`);
    lines.push(`   Playwright: ${summary.metadata.environment.playwrightVersion}`);
    lines.push(`   Midscene: ${summary.metadata.environment.midsceneVersion}`);
    lines.push(`   操作系统: ${summary.metadata.environment.os}`);
    lines.push(`   CI 环境: ${summary.metadata.environment.ci ? '是' : '否'}`);
    lines.push('');

    // 测试配置
    lines.push('⚙️  测试配置:');
    lines.push(`   Headless: ${summary.metadata.configuration.headless ? '是' : '否'}`);
    lines.push(`   Workers: ${summary.metadata.configuration.workers}`);
    lines.push(`   Retries: ${summary.metadata.configuration.retries}`);
    if (summary.metadata.configuration.baseURL) {
      lines.push(`   Base URL: ${summary.metadata.configuration.baseURL}`);
    }
    lines.push('');

    lines.push('═══════════════════════════════════════════════════════════');
    lines.push('');

    return lines.join('\n');
  }


    /**
     * 打印报告摘要到控制台
     *
     * @param summary - 报告摘要对象
     */
    printSummary(summary: ReportSummary): void {
      const formatted = this.formatSummary(summary);
      console.log(formatted);
    }

  /**
   * 获取所有报告目录列表
   * 
   * 扫描基础目录，返回所有报告文件夹的路径列表。
   * 报告文件夹按时间戳命名，此方法会验证目录名称格式。
   * 
   * @returns 报告文件夹路径数组，如果基础目录不存在则返回空数组
   * 
   * @example
   * ```typescript
   * const reportManager = new ReportManager({ baseDir: 'test-reports' });
   * const reports = await reportManager.listReports();
   * // 返回: ['test-reports/2024-01-15_14-30-00', 'test-reports/2024-01-15_15-45-30']
   * ```
   */
  async listReports(): Promise<string[]> {
      const baseDir = this.config.baseDir;

      // 检查基础目录是否存在
      if (!fs.existsSync(baseDir)) {
        return [];
      }

      try {
        // 读取基础目录中的所有条目
        const entries = await fs.promises.readdir(baseDir, { withFileTypes: true });

        // 过滤出目录，并构建完整路径
        const reportDirs = entries
          .filter(entry => entry.isDirectory())
          .map(entry => path.join(baseDir, entry.name))
          .filter(dirPath => this.isValidReportDirectory(dirPath));

        // 按时间戳排序（最新的在前）
        return this.sortReportsByTimestamp(reportDirs);

      } catch (error) {
        console.warn(`Failed to list reports in ${baseDir}:`, error);
        return [];
      }
    }
  /**
   * 按时间戳排序报告目录列表
   *
   * 将报告目录按时间戳降序排序（最新的在前）。
   * 支持多种时间戳格式：
   * - YYYY-MM-DD_HH-mm-ss
   * - YYYYMMDD-HHmmss
   *
   * @param reportDirs - 报告目录路径数组
   * @returns 排序后的报告目录路径数组（最新的在前）
   * @private
   */
  private sortReportsByTimestamp(reportDirs: string[]): string[] {
    return reportDirs.sort((a, b) => {
      const nameA = path.basename(a);
      const nameB = path.basename(b);

      // 提取时间戳并转换为可比较的格式
      const timestampA = this.normalizeTimestamp(nameA);
      const timestampB = this.normalizeTimestamp(nameB);

      // 降序排序（最新的在前）
      return timestampB.localeCompare(timestampA);
    });
  }

  /**
   * 标准化时间戳格式以便比较
   *
   * 将不同格式的时间戳转换为统一的可比较格式：YYYYMMDDHHmmss
   *
   * @param timestamp - 时间戳字符串
   * @returns 标准化后的时间戳字符串
   * @private
   */
  private normalizeTimestamp(timestamp: string): string {
    // 移除所有分隔符（-, _, :）
    return timestamp.replace(/[-_:]/g, '');
  }

  /**
   * 验证目录是否是有效的报告目录
   * 
   * 检查目录名称是否符合时间戳格式，以确保只返回有效的报告目录。
   * 
   * @param dirPath - 要验证的目录路径
   * @returns 如果是有效的报告目录则返回 true
   * @private
   */
  private isValidReportDirectory(dirPath: string): boolean {
    const dirName = path.basename(dirPath);
    
    // 检查目录名称是否符合时间戳格式
    // 支持常见的时间戳格式：YYYY-MM-DD_HH-mm-ss 或 YYYYMMDD-HHmmss
    const timestampPattern = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$|^\d{8}-\d{6}$/;
    
    return timestampPattern.test(dirName);
  }

  /**
   * 清理旧的测试报告
   *
   * 删除超过指定数量的旧报告，保留最新的 N 个报告。
   * 报告按时间戳排序，最新的报告会被保留。
   *
   * @param maxToKeep - 要保留的最大报告数量（必须大于 0）
   * @returns 删除的报告数量
   *
   * @throws {Error} 如果 maxToKeep 不是正整数
   *
   * @example
   * ```typescript
   * const reportManager = new ReportManager({ baseDir: 'test-reports' });
   * const deletedCount = await reportManager.cleanupOldReports(10);
   * console.log(`Deleted ${deletedCount} old reports`);
   * ```
   */
  async cleanupOldReports(maxToKeep: number): Promise<number> {
    // 验证参数
    if (!Number.isInteger(maxToKeep) || maxToKeep <= 0) {
      throw new Error(`maxToKeep must be a positive integer, got: ${maxToKeep}`);
    }

    try {
      // 获取所有报告目录（已按时间戳降序排序）
      const allReports = await this.listReports();

      // 如果报告数量不超过限制，无需清理
      if (allReports.length <= maxToKeep) {
        return 0;
      }

      // 确定需要删除的报告（保留最新的 maxToKeep 个）
      const reportsToDelete = allReports.slice(maxToKeep);
      let deletedCount = 0;

      // 删除旧报告
      for (const reportPath of reportsToDelete) {
        try {
          // 递归删除报告目录及其所有内容
          await fs.promises.rm(reportPath, { recursive: true, force: true });
          deletedCount++;
          console.log(`Deleted old report: ${path.basename(reportPath)}`);
        } catch (error) {
          console.warn(`Failed to delete report ${reportPath}:`, error);
          // 继续删除其他报告，不中断整个清理过程
        }
      }

      return deletedCount;

    } catch (error) {
      console.error('Failed to cleanup old reports:', error);
      throw error;
    }
  }


}
