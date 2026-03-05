import { test as base } from '@playwright/test';
import { BrowserManager } from '../src/utils/BrowserManager';
import { ConfigManager } from '../src/config/ConfigManager';
import { ReportManager } from '../src/utils/ReportManager';
import { LoginPage } from '../src/pages/LoginPage';
import { UserManagementPage } from '../src/pages/UserManagementPage';
import { ContentGroupPage } from '../src/pages/ContentGroupPage';
import { TestConfig } from '../src/types/config.types';
import { AdvertisementPage } from '../src/pages/AdvertisementPage';
import { AdvertisementConfigPage } from '../src/pages/AdvertisementConfigPage';

// Get or create global report manager instance
// IMPORTANT: This must be initialized ONCE per test run, not per test
let globalReportManager: ReportManager | null = null;

function getReportManager(): ReportManager {
  if (!globalReportManager) {
    globalReportManager = new ReportManager({
      baseDir: 'test-reports',
      timestampFormat: 'YYYY-MM-DD_HH-mm-ss',
      includeMetadata: true,
      cleanupOldReports: false,
      maxReportsToKeep: 10
    });
    
    // 检查是否已经有 REPORT_FOLDER 环境变量（从 playwright.config.ts 设置）
    if (process.env.REPORT_FOLDER) {
      // 复用已存在的报告目录
      globalReportManager.initializeFromExisting(process.env.REPORT_FOLDER);
      console.log(`[Fixtures] 复用已存在的报告目录: ${process.env.REPORT_FOLDER}`);
    } else {
      // 创建新的报告目录
      const reportFolder = globalReportManager.initialize();
      process.env.REPORT_FOLDER = reportFolder;
      console.log(`[Fixtures] 创建新的报告目录: ${reportFolder}`);
    }
  }
  return globalReportManager;
}

/**
 * Test fixtures for CMS automation tests
 */
type TestFixtures = {
  browserManager: BrowserManager;
  config: ConfigManager;
  loginPage: LoginPage;
  userManagementPage: UserManagementPage;
  contentGroupPage: ContentGroupPage;
  advertisementPage: AdvertisementPage;
  advertisementConfigPage: AdvertisementConfigPage;
};

type WorkerFixtures = {
  reportManager: ReportManager;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // reportManager is a worker-scoped fixture (shared across all tests in a worker)
  reportManager: [async ({}, use) => {
    const reportManager = getReportManager();
    await use(reportManager);
  }, { scope: 'worker' }],
  
  browserManager: async ({}, use) => {
    const browserManager = new BrowserManager();
    const config = ConfigManager.load('test');
    
    await browserManager.initialize(
      config.getBrowserConfig(),
      config.get('video')
    );
    
    await use(browserManager);
    
    await browserManager.close();
  },
  
  config: async ({}, use) => {
    const config = ConfigManager.load('test');
    await use(config);
  },
  
  loginPage: async ({ browserManager, config }, use) => {
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    const testConfig: TestConfig = {
      environments: { test: config.getEnvConfig('test') },
      browser: config.getBrowserConfig(),
      retry: config.get('retry'),
      video: config.get('video'),
      screenshot: config.get('screenshot'),
      timeout: config.get('timeout'),
      testData: config.get('testData')
    };
    
    const loginPage = new LoginPage(page, agent, testConfig);
    await use(loginPage);
  },
  
  userManagementPage: async ({ browserManager, config }, use) => {
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    const testConfig: TestConfig = {
      environments: { test: config.getEnvConfig('test') },
      browser: config.getBrowserConfig(),
      retry: config.get('retry'),
      video: config.get('video'),
      screenshot: config.get('screenshot'),
      timeout: config.get('timeout'),
      testData: config.get('testData')
    };
    
    const userManagementPage = new UserManagementPage(page, agent, testConfig);
    await use(userManagementPage);
  },
  
  contentGroupPage: async ({ browserManager, config }, use) => {
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    const testConfig: TestConfig = {
      environments: { test: config.getEnvConfig('test') },
      browser: config.getBrowserConfig(),
      retry: config.get('retry'),
      video: config.get('video'),
      screenshot: config.get('screenshot'),
      timeout: config.get('timeout'),
      testData: config.get('testData')
    };
    
    const contentGroupPage = new ContentGroupPage(page, agent, testConfig);
    await use(contentGroupPage);
  },
  advertisementPage: async ({ browserManager, config }, use) => {
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    const testConfig: TestConfig = {
      environments: { test: config.getEnvConfig('test') },
      browser: config.getBrowserConfig(),
      retry: config.get('retry'),
      video: config.get('video'),
      screenshot: config.get('screenshot'),
      timeout: config.get('timeout'),
      testData: config.get('testData')
    };
    
    const advertisementPage = new AdvertisementPage(page, agent, testConfig);
    await use(advertisementPage);
  },
  
  advertisementConfigPage: async ({ browserManager, config }, use) => {
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    const testConfig: TestConfig = {
      environments: { test: config.getEnvConfig('test') },
      browser: config.getBrowserConfig(),
      retry: config.get('retry'),
      video: config.get('video'),
      screenshot: config.get('screenshot'),
      timeout: config.get('timeout'),
      testData: config.get('testData')
    };
    
    const advertisementConfigPage = new AdvertisementConfigPage(page, agent, testConfig);
    await use(advertisementConfigPage);
  }
});

export { expect } from '@playwright/test';
