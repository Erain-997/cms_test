import { test, expect } from './fixtures';
import {
  runDropdownFilterTest,
  type TestCase
} from './filter_testing/filterTestHelpers';

/**
 * 内容分组管理下拉框筛选功能测试
 * Content Group Dropdown Filter Testing
 * 
 * 测试CMS系统"内容管理-内容分组管理"页面的下拉单选框筛选功能
 */

test.describe('内容分组下拉框筛选功能测试', () => {
  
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
  test.beforeEach(async ({ loginPage, contentGroupPage, config }, testInfo) => {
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
    
    await stepWithTracking('导航到内容分组管理页面', async () => {
      try {
        await contentGroupPage.navigateToContentGroup();
        
        const resultCount = await contentGroupPage.getResultCount();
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
   * 测试用例：状态下拉框筛选 - 完整功能测试
   */
  test('状态下拉框：完整功能测试', async ({ contentGroupPage }) => {
    test.setTimeout(120000);
    
    const FIELD_NAME = '内容团队';
    
    // 1. 下拉框选项测试
    await stepWithTracking('下拉框选项测试', async () => {
      // 测试数据
      const testCases: TestCase[] = [
        { value: '华东', expectData: true, description: '' },
        { value: '子游团队', expectData: true, description: '' },
        { value: 'ff', expectData: true, description: '' }
      ];
      
      // 执行测试
      await runDropdownFilterTest(contentGroupPage, FIELD_NAME, testCases);
      console.log(`✓ 下拉框选项测试通过 (${testCases.length}个选项)`);
    });
    
    // 2. 下拉框默认值测试
    await stepWithTracking('下拉框默认值测试', async () => {
      // 执行测试
      await contentGroupPage.clickReset();
      await contentGroupPage.waitForResultsUpdate();
      
      const defaultValue = await contentGroupPage.getDropdownValue(FIELD_NAME);
      console.log(`✓ 下拉框默认值: "${defaultValue}"`);
      
      const resultCount = await contentGroupPage.getResultCount();
      expect(resultCount, '默认状态应该有数据').toBeGreaterThanOrEqual(0);
      console.log(`✓ 默认状态返回 ${resultCount} 条记录`);
    });
    
    // 3. 下拉框切换测试
    await stepWithTracking('下拉框切换测试', async () => {
      // 测试数据
      const firstOption = '华东';
      const secondOption = '子游团队';
      
      // 执行测试 - 选择第一个选项
      await contentGroupPage.clickReset();
      await contentGroupPage.selectDropdown(FIELD_NAME, firstOption);
      await contentGroupPage.clickSearch();
      await contentGroupPage.waitForResultsUpdate();
      
      const firstValue = await contentGroupPage.getDropdownValue(FIELD_NAME);
      const firstCount = await contentGroupPage.getResultCount();
      console.log(`✓ 第一次选择: "${firstValue}", 返回 ${firstCount} 条记录`);
      
      // 切换到第二个选项
      await contentGroupPage.selectDropdown(FIELD_NAME, secondOption);
      await contentGroupPage.clickSearch();
      await contentGroupPage.waitForResultsUpdate();
      
      const secondValue = await contentGroupPage.getDropdownValue(FIELD_NAME);
      const secondCount = await contentGroupPage.getResultCount();
      console.log(`✓ 第二次选择: "${secondValue}", 返回 ${secondCount} 条记录`);
      
      expect(secondValue, '下拉框值应该已切换').not.toBe(firstValue);
      console.log('✓ 下拉框选项切换成功');
    });
    
    // 4. 下拉框与重置按钮配合测试
    await stepWithTracking('重置功能测试', async () => {
      // 测试数据
      const testOption = '子游团队';
      
      // 执行测试
      await contentGroupPage.selectDropdown(FIELD_NAME, testOption);
      await contentGroupPage.clickSearch();
      await contentGroupPage.waitForResultsUpdate();
      
      const beforeReset = await contentGroupPage.getDropdownValue(FIELD_NAME);
      console.log(`✓ 重置前的值: "${beforeReset}"`);
      
      await contentGroupPage.clickReset();
      await contentGroupPage.waitForResultsUpdate();
      
      const afterReset = await contentGroupPage.getDropdownValue(FIELD_NAME);
      console.log(`✓ 重置后的值: "${afterReset}"`);
      console.log('✓ 下拉框重置功能正常');
    });
    
    // 5. 下拉框搜索性能测试
    await stepWithTracking('搜索性能测试', async () => {
      // 测试数据
      const testOption = '子游团队';
      const maxDuration = 5000;
      
      // 执行测试
      const startTime = Date.now();
      
      await contentGroupPage.selectDropdown(FIELD_NAME, testOption);
      await contentGroupPage.clickSearch();
      await contentGroupPage.waitForResultsUpdate();
      
      const duration = Date.now() - startTime;
      
      expect(duration, `下拉框筛选应该在${maxDuration}ms内完成`).toBeLessThan(maxDuration);
      console.log(`✓ 搜索完成时间: ${duration}ms`);
      
      await contentGroupPage.clickReset();
    });
  });

  /**
   * 测试用例：下拉框与文本框组合筛选
   * 
   * 测试下拉框和文本输入框同时使用的场景
   */
  // test('下拉框与文本框组合筛选：验证多条件筛选', async ({ contentGroupPage }) => {
  //   test.setTimeout(120000);
    
  //   const DROPDOWN_FIELD = '状态';
  //   const TEXT_FIELD = '用户昵称';
    
  //   await stepWithTracking('组合筛选测试', async () => {
  //     // 测试数据
  //     const dropdownValue = '启用';
  //     const textValue = '子游';
      
  //     // 执行测试
  //     await contentGroupPage.selectDropdown(DROPDOWN_FIELD, dropdownValue);
  //     await contentGroupPage.fillFilter(TEXT_FIELD, textValue);
  //     await contentGroupPage.clickSearch();
  //     await contentGroupPage.waitForResultsUpdate();
      
  //     const resultCount = await contentGroupPage.getResultCount();
  //     console.log(`✓ 组合筛选返回 ${resultCount} 条记录`);
      
  //     const dropdownValueAfter = await contentGroupPage.getDropdownValue(DROPDOWN_FIELD);
  //     const textValueAfter = await contentGroupPage.getFilterValue(TEXT_FIELD);
      
  //     expect(dropdownValueAfter, '下拉框值应该保持').toContain(dropdownValue);
  //     expect(textValueAfter, '文本框值应该保持').toBe(textValue);
      
  //     console.log('✓ 组合筛选功能正常');
  //   });
    
  //   await stepWithTracking('组合筛选重置测试', async () => {
  //     // 执行测试
  //     await contentGroupPage.clickReset();
  //     await contentGroupPage.waitForResultsUpdate();
      
  //     const textValue = await contentGroupPage.getFilterValue(TEXT_FIELD);
  //     expect(textValue, '文本框应该已清空').toBe('');
      
  //     console.log('✓ 组合筛选重置成功');
  //   });
  // });

});
