import { test, expect } from '../../../fixtures';

/**
 * 广告场景管理下拉框筛选功能测试 - 广告格式
 * Advertisement Scene Management Dropdown Filter Testing - Ad Format
 * 
 * 测试CMS系统"广告管理-广告场景管理"页面的广告格式下拉框筛选功能
 * 
 * 运行命令：
 * npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-广告格式.spec.ts
 */

test.describe('广告场景管理-广告格式下拉框筛选测试', () => {
  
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
   * 前置步骤：登录并导航到内容分组管理页面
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
   * 测试用例：广告格式下拉框筛选 - 完整功能测试
   */
  test('广告格式下拉框：完整功能测试', async ({ advertisementPage }) => {
    test.setTimeout(120000);
    
    const FIELD_NAME = '请选择广告格式';
    
    interface TestCase {
      value: string;
      expectData: boolean;
      description: string;
    }
    
    // 测试数据：NATIVE、REWARD、INTERSTITIAL、AppOpen、Banner
    const testCases: TestCase[] = [
      { value: 'NATIVE', expectData: true, description: '预期有数据' },
      { value: 'REWARD', expectData: true, description: '预期有数据' },
      { value: 'INTERSTITIAL', expectData: false, description: '预期无数据' },
      { value: 'AppOpen', expectData: false, description: '预期无数据' },
      { value: 'Banner', expectData: false, description: '预期无数据' }
    ];
    
    // 1. 下拉框切换测试
    await stepWithTracking('下拉框切换测试', async () => {
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        
        await advertisementPage.clickReset();
        await advertisementPage.selectDropdown(FIELD_NAME, testCase.value);
        await advertisementPage.clickSearch();
        
        const selectedValue = await advertisementPage.getDropdownValue(testCase.value);
        const resultCount = await advertisementPage.getResultCount();
        
        console.log(`✓ 测试 ${i + 1}/${testCases.length}: "${testCase.value}" (${testCase.description}), 返回 ${resultCount} 条记录`);
        
        if (testCase.expectData) {
          expect(resultCount, `选择"${testCase.value}"应该有数据`).toBeGreaterThan(0);
        } else {
          expect(resultCount, `选择"${testCase.value}"应该无数据`).toBe(0);
        }
      }
      
      console.log('✓ 下拉框选项切换测试完成');
    });
    
    // 2. 下拉框搜索性能测试
    await stepWithTracking('搜索性能测试', async () => {
      const testOption = testCases[0].value;
      const maxDuration = 6000;
      
      await advertisementPage.clickReset();
      
      const startTime = Date.now();
      await advertisementPage.selectDropdown(FIELD_NAME, testOption);
      await advertisementPage.clickSearch();
      await advertisementPage.waitForResultsUpdate();
      
      const duration = Date.now() - startTime;
      
      expect(duration, `下拉框筛选应该在${maxDuration}ms内完成`).toBeLessThan(maxDuration);
      console.log(`✓ 搜索完成时间: ${duration}ms`);
      
      await advertisementPage.clickReset();
    });
  });

});
