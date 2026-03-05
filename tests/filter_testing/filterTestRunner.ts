/**
 * 筛选框测试运行器
 * Filter Test Runner
 * 
 * 提供通用的测试运行逻辑，基于配置自动执行测试
 */

import { test, expect } from '../fixtures';
import type { FilterTestConfig } from './filterTestConfig';
import { PAGE_TYPE_TO_FIXTURE_NAME } from './filterTestConfig';
import type { ContentGroupPage } from '../../src/pages/ContentGroupPage';
import type { AdvertisementPage } from '../../src/pages/AdvertisementPage';

// ============================================
// 类型定义
// ============================================

type PageInstance = ContentGroupPage | AdvertisementPage;

// ============================================
// 测试运行器
// ============================================

/**
 * 创建筛选框测试套件
 * 
 * @param config - 筛选框测试配置
 * @returns 测试套件描述函数
 */
export function createFilterTestSuite(config: FilterTestConfig) {
  
  test.describe(`${config.pageName}-${config.fieldLabel}筛选测试`, () => {
    
    // 存储当前步骤名称，用于截图命名
    let currentStepName = '';
    
    // 自定义 test.step 包装器，记录当前步骤
    const stepWithTracking = async (name: string, body: () => Promise<void>) => {
      currentStepName = name;
      try {
        await test.step(name, body);
      } finally {
        currentStepName = '';
      }
    };
    
    /**
     * 前置步骤：登录并导航到目标页面
     */
    test.beforeEach(async ({ loginPage, contentGroupPage, advertisementPage, advertisementConfigPage, config: envConfig }, testInfo) => {
      testInfo.setTimeout(180000);
      
      // 动态获取页面实例
      const fixtureName = PAGE_TYPE_TO_FIXTURE_NAME[config.pageType];
      const pageMap: Record<string, any> = {
        contentGroupPage,
        advertisementPage,
        advertisementConfigPage
      };
      
      const pageInstance = pageMap[fixtureName];
      
      if (!pageInstance) {
        throw new Error(`页面实例未找到: ${fixtureName}。请确保在 fixtures.ts 中已定义。`);
      }
      
      await stepWithTracking('登录CMS系统', async () => {
        const env = envConfig.getEnvConfig('test');
        
        try {
          const loginSuccess = await loginPage.login(
            env.credentials.username,
            env.credentials.password
          );
          
          expect(loginSuccess, '登录应该成功').toBe(true);
        } catch (error) {
          console.error('[登录失败]', error);
          throw error;
        }
      });
      
      await stepWithTracking(`导航到${config.pageName}页面`, async () => {
        try {
          // 使用配置中的导航信息进行导航
          await navigateToPage(pageInstance, config.navigation.firstLevelMenu, config.navigation.secondLevelMenu);
          
          const resultCount = await pageInstance.getResultCount();
          expect(resultCount, '页面应该加载完成').toBeGreaterThanOrEqual(0);
        } catch (error) {
          console.error('[导航失败]', error);
          throw error;
        }
      });
    });
    
    /**
     * 后置步骤：失败时捕获截图
     */
    test.afterEach(async ({ browserManager, reportManager }, testInfo) => {
      if (testInfo.status !== 'passed') {
        try {
          const page = browserManager.getPage();
          
          if (page.isClosed()) {
            console.log(`[截图] 页面已关闭，跳过截图`);
            return;
          }
          
          const screenshotsPath = reportManager.getScreenshotsPath();
          
          // 使用当前步骤名称或测试标题
          const baseName = currentStepName || testInfo.title;
          const sanitizedName = baseName
            .replace(/[^a-z0-9\u4e00-\u9fa5]/gi, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
            .substring(0, 80);
          
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          const screenshotPath = `${screenshotsPath}/${sanitizedName}-${timestamp}.png`;
          
          console.log(`\n[截图] 失败步骤: ${baseName}`);
          console.log(`[截图] 保存路径: ${screenshotPath}`);
          
          await page.screenshot({ 
            path: screenshotPath,
            fullPage: true,
            timeout: 5000
          });
          
          await testInfo.attach('failure-screenshot', { 
            path: screenshotPath,
            contentType: 'image/png'
          });
          
          console.log(`[截图] ✓ 截图保存成功\n`);
        } catch (error) {
          console.error(`[截图] ✗ 截图失败: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    });
    
    /**
     * 测试用例：筛选框完整功能测试
     */
    test(`${config.fieldLabel}${config.filterType === 'dropdown' ? '下拉框' : '输入框'}：完整功能测试`, async ({ contentGroupPage, advertisementPage, advertisementConfigPage }) => {
      test.setTimeout(120000);
      
      // 动态获取页面实例
      const fixtureName = PAGE_TYPE_TO_FIXTURE_NAME[config.pageType];
      const pageMap: Record<string, any> = {
        contentGroupPage,
        advertisementPage,
        advertisementConfigPage
      };
      
      const page = pageMap[fixtureName];
      
      if (!page) {
        throw new Error(`页面实例未找到: ${fixtureName}`);
      }
      
      // 1. 筛选框选项/输入测试
      await stepWithTracking(`${config.filterType === 'dropdown' ? '下拉框选项' : '输入框'}测试`, async () => {
        for (let i = 0; i < config.testCases.length; i++) {
          const testCase = config.testCases[i];
          
          await page.clickReset();
          
          // 根据筛选框类型执行不同操作
          if (config.filterType === 'dropdown') {
            await page.selectDropdown(config.fieldName, testCase.value);
          } else {
            await page.fillFilter(config.fieldName, testCase.value);
          }
          
          await page.clickSearch();
          await page.waitForResultsUpdate();
          
          const resultCount = await page.getResultCount();
          
          console.log(`✓ 测试 ${i + 1}/${config.testCases.length}: "${testCase.value}" ${testCase.description ? `(${testCase.description})` : ''}, 返回 ${resultCount} 条记录`);
          
          if (testCase.expectData === true) {
            expect(resultCount, `选择"${testCase.value}"应该有数据`).toBeGreaterThan(0);
          } else if (testCase.expectData === false) {
            expect(resultCount, `选择"${testCase.value}"应该无数据`).toBe(0);
          }
        }
        
        console.log(`✓ ${config.filterType === 'dropdown' ? '下拉框选项' : '输入框'}测试完成`);
      });
      
      // 2. 性能测试（如果启用）
      if (config.performanceTest?.enabled) {
        await stepWithTracking('搜索性能测试', async () => {
          const testValue = config.performanceTest!.testValue || config.testCases[0].value;
          const maxDuration = config.performanceTest!.maxDuration;
          
          await page.clickReset();
          
          const startTime = Date.now();
          
          if (config.filterType === 'dropdown') {
            await page.selectDropdown(config.fieldName, testValue);
          } else {
            await page.fillFilter(config.fieldName, testValue);
          }
          
          await page.clickSearch();
          await page.waitForResultsUpdate();
          
          const duration = Date.now() - startTime;
          
          expect(duration, `筛选应该在${maxDuration}ms内完成`).toBeLessThan(maxDuration);
          console.log(`✓ 搜索完成时间: ${duration}ms`);
          
          await page.clickReset();
        });
      }
    });
  });
}

/**
 * 通用导航函数
 * 根据配置的菜单层级进行导航
 */
async function navigateToPage(
  page: PageInstance,
  firstLevelMenu: string,
  secondLevelMenu: string
): Promise<void> {
  const logger = (page as any).logger;
  
  logger.info(`导航到 ${firstLevelMenu} > ${secondLevelMenu}`);
  
  // 等待页面稳定
  await (page as any).sleep(1000);
  
  // 点击第一层级菜单
  logger.info(`尝试点击"${firstLevelMenu}"菜单...`);
  
  let firstLevelSuccess = false;
  
  // 策略1: 尝试精确的菜单项选择器
  const menuSelectors = [
    `.ant-menu-item:has-text("${firstLevelMenu}"):not(:has-text("退出"))`,
    `.ant-menu-submenu-title:has-text("${firstLevelMenu}")`,
    `li[role="menuitem"]:has-text("${firstLevelMenu}"):not(:has-text("退出"))`,
    `.ant-menu-submenu:has-text("${firstLevelMenu}") > .ant-menu-submenu-title`
  ];
  
  for (const selector of menuSelectors) {
    try {
      const element = (page as any).page.locator(selector).first();
      const isVisible = await element.isVisible({ timeout: 2000 });
      
      if (isVisible) {
        const text = await element.textContent();
        logger.info(`找到元素，文本内容: "${text}"`);
        
        if (text && text.includes(firstLevelMenu) && !text.includes('退出')) {
          await element.click({ timeout: 2000 });
          logger.info(`✓ 成功点击"${firstLevelMenu}"菜单，使用选择器: ${selector}`);
          firstLevelSuccess = true;
          break;
        }
      }
    } catch (error) {
      logger.info(`选择器 ${selector} 失败，尝试下一个...`);
      continue;
    }
  }
  
  // 策略2: 如果常规选择器失败，使用 AI
  if (!firstLevelSuccess) {
    logger.info('常规选择器失败，尝试使用 AI...');
    try {
      await (page as any).aiAct(`click on the "${firstLevelMenu}" menu item in the sidebar, not the logout button`);
      firstLevelSuccess = true;
      logger.info(`✓ AI 成功点击"${firstLevelMenu}"菜单`);
    } catch (error) {
      logger.error('AI 点击失败', error as Error);
    }
  }
  
  if (!firstLevelSuccess) {
    await (page as any).screenshot(`click-${firstLevelMenu}-failed`);
    throw new Error(`Failed to click ${firstLevelMenu} menu`);
  }
  
  await (page as any).sleep(1000);
  
  // 点击第二层级菜单
  logger.info(`尝试点击"${secondLevelMenu}"子菜单...`);
  
  let secondLevelSuccess = false;
  
  // 使用精确的 title 属性匹配，避免匹配到包含该文本的其他菜单项
  try {
    const menuItem = (page as any).page.locator(`li[role="menuitem"] span[title="${secondLevelMenu}"]`);
    const count = await menuItem.count();
    
    logger.info(`找到 ${count} 个匹配的菜单项`);
    
    if (count > 0) {
      // 验证文本完全匹配
      for (let i = 0; i < count; i++) {
        const text = await menuItem.nth(i).textContent();
        logger.info(`菜单项 ${i}: "${text?.trim()}"`);
        
        if (text?.trim() === secondLevelMenu) {
          await menuItem.nth(i).click({ timeout: 5000 });
          logger.info(`✓ 成功点击"${secondLevelMenu}"子菜单`);
          secondLevelSuccess = true;
          break;
        }
      }
    }
  } catch (error) {
    logger.error(`精确选择器失败: ${error}`);
  }
  
  // 如果精确选择器失败，尝试其他选择器
  if (!secondLevelSuccess) {
    const secondLevelSelectors = [
      `.ant-menu-item:has-text("${secondLevelMenu}")`,
      `li.menu-item:has-text("${secondLevelMenu}")`,
      `[role="menuitem"]:has-text("${secondLevelMenu}")`,
      `span.ant-menu-title-content:has-text("${secondLevelMenu}")`
    ];
    
    secondLevelSuccess = await (page as any).smartClick(
      secondLevelSelectors,
      `click on the "${secondLevelMenu}" submenu item`
    );
  }
  
  if (!secondLevelSuccess) {
    await (page as any).screenshot(`click-${secondLevelMenu}-failed`);
    throw new Error(`Failed to click ${secondLevelMenu} submenu`);
  }
  
  // 等待页面加载
  await (page as any).waitForSelector('table, .table, [role="table"]', { 
    timeout: 10000 
  });
  
  // 强制刷新页面，确保获取最新内容
  await (page as any).page.reload({ waitUntil: 'networkidle' });
  
  await (page as any).sleep(1000);
  
  logger.info(`✓ 成功导航到${secondLevelMenu}页面`);
}
