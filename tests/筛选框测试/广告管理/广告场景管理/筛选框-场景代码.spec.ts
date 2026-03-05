import { test, expect } from '../../../fixtures';
import {
  runBasicFilterTest,
  runSpecialCharTest,
  runBoundaryTest,
  runPerformanceTest,
  runEmptyResultTest,
  type TestCase,
  type BoundaryTestCase
} from '../../../filter_testing/filterTestHelpers';

/**
 * 广告场景管理筛选功能测试
 * Advertisement Scene Management Filter Testing
 * npx playwright test tests/筛选框测试/广告管理/广告场景管理/筛选框-场景代码.spec.ts
 * 测试CMS系统"广告管理-广告场景管理"页面的筛选功能
 */

test.describe('广告场景管理筛选功能测试', () => {
  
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
   * 前置步骤：登录并导航到广告场景管理页面
   */
  test.beforeEach(async ({ loginPage, advertisementPage, config }, testInfo) => {
    testInfo.setTimeout(180000);
    
    await stepWithTracking('登录CMS系统', async () => {
      const envConfig = config.getEnvConfig('test');
      
      try {
        const loginSuccess = await loginPage.login(
          envConfig.credentials.username,
          envConfig.credentials.password
        );
        
        expect(loginSuccess, '登录应该成功').toBe(true);
      } catch (error) {
        console.error('[登录失败]', error);
        throw error;
      }
    });
    
    await stepWithTracking('导航到广告场景管理页面', async () => {
      try {
        await advertisementPage.navigateToContentGroup();
        
        const resultCount = await advertisementPage.getResultCount();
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
   * 测试用例：场景代码筛选框 - 完整功能测试
   */
  test('场景代码筛选框：完整功能测试', async ({ advertisementPage }) => {
    test.setTimeout(180000);
    
    const FIELD_NAME = '请输入场景代码';
    
    // 1. 有效文本输入测试
    await stepWithTracking('有效文本输入测试', async () => {
      // 测试数据
      const testCases: TestCase[] = [
        { value: 'ziyou', expectData: true, description: '预期有数据' },
        { value: 'popup', expectData: false, description: '预期无数据' },
        { value: 'test', expectData: false, description: '预期无数据' },
        { value: 'notexist', expectData: false, description: '预期无数据' }
      ];
      
      // 执行测试
      await runBasicFilterTest(advertisementPage, FIELD_NAME, testCases);
      console.log(`✓ 有效文本输入测试通过 (${testCases.length}个测试值)`);
    });
    
    // 2. 数字输入测试
    await stepWithTracking('数字输入测试', async () => {
      // 测试数据
      const testCases: TestCase[] = [
        { value: '123', expectData: false },
        { value: '0', expectData: false },
        { value: '-1', expectData: false }
      ];
      
      // 执行测试
      await runBasicFilterTest(advertisementPage, FIELD_NAME, testCases);
      console.log(`✓ 数字输入测试通过 (${testCases.length}个测试值)`);
    });
    
    // 3. 特殊字符处理测试
    await stepWithTracking('特殊字符处理测试', async () => {
      // 测试数据
      const testCases: TestCase[] = [
        { value: '-', expectData: false, description: '特殊字符' },
        { value: '@#$', expectData: false, description: '特殊字符组合' },
        { value: '%^', expectData: false, description: '特殊字符组合' }
      ];
      
      // 执行测试
      await runSpecialCharTest(advertisementPage, FIELD_NAME, testCases);
      console.log(`✓ 特殊字符处理测试通过 (${testCases.length}个测试值)`);
    });
    
    // 4. 边界值测试
    await stepWithTracking('边界值测试', async () => {
      // 测试数据
      const testCases: BoundaryTestCase[] = [
        { name: '空值', value: ' ', expectedValue: ' ' },
        { name: '单字符', value: 'A', expectedValue: 'A' },
        { 
          name: '超长文本', 
          value: 'banner-200个字符@#$%^&*()_+>:"{}|黄金合适的话帅滴很大丰收大丰收还得是黑色红烧豆结尾字符@#$%^&*()_+>:"{}|黄金合适的话帅滴很大丰收大丰收还得是黑色红烧豆结尾这是字符@#$%^&*()_+>:"{}|黄金合适的话帅滴很大丰收大丰收还得是黑色红烧豆结尾这是字符@#$%^&*()_+>:"{}|黄金合适的话帅滴很大丰收大点点点丰收还得是黑色红烧豆是范德萨发大水这是结尾' 
        },
        { name: '最大长度', value: 'A'.repeat(200) }
      ];
      
      // 执行测试
      await runBoundaryTest(advertisementPage, FIELD_NAME, testCases);
      console.log('✓ 边界值测试通过 (空值、单字符、超长文本、最大长度)');
    });
    
    // 5. 搜索性能测试
    await stepWithTracking('搜索性能测试', async () => {
      // 测试数据
      const searchValue = '奖励';
      const maxDuration = 5000;
      
      // 执行测试
      await runPerformanceTest(advertisementPage, FIELD_NAME, searchValue, maxDuration);
    });
    
    // 6. 空结果测试
    await stepWithTracking('空结果测试', async () => {
      // 执行测试
      await runEmptyResultTest(advertisementPage, FIELD_NAME);
    });
  });

});
