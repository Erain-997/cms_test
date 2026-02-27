import { test as base } from '@playwright/test';
import { BrowserManager } from '../src/utils/BrowserManager';
import { ConfigManager } from '../src/config/ConfigManager';
import { LoginPage } from '../src/pages/LoginPage';
import { UserManagementPage } from '../src/pages/UserManagementPage';
import { TestConfig } from '../src/types/config.types';

/**
 * Test fixtures for CMS automation tests
 */
type TestFixtures = {
  browserManager: BrowserManager;
  config: ConfigManager;
  loginPage: LoginPage;
  userManagementPage: UserManagementPage;
};

export const test = base.extend<TestFixtures>({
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
  }
});

export { expect } from '@playwright/test';
