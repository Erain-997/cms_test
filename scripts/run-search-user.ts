/**
 * 独立运行脚本：搜索用户
 * 运行方式：npx tsx scripts/run-search-user.ts [用户名]
 * 示例：npx tsx scripts/run-search-user.ts 子游-自动化专属
 */

import { BrowserManager } from '../src/utils/BrowserManager';
import { ConfigManager } from '../src/config/ConfigManager';
import { LoginPage } from '../src/pages/LoginPage';
import { UserManagementPage } from '../src/pages/UserManagementPage';
import { Logger } from '../src/utils/Logger';
import { TestConfig } from '../src/types/config.types';

const logger = new Logger('SearchUser');

async function main() {
  const browserManager = new BrowserManager();
  let reportFolder = '';
  
  try {
    // 获取命令行参数
    const searchUsername = process.argv[2];
    
    // 加载配置
    logger.info('加载配置...');
    const configManager = ConfigManager.load('test');
    
    // 如果没有提供用户名，使用配置中的默认值
    const username = searchUsername || configManager.getTestData('searchUsername');
    logger.info(`搜索目标用户: ${username}`);
    
    // 初始化浏览器
    logger.info('初始化浏览器...');
    await browserManager.initialize(
      configManager.getBrowserConfig(),
      configManager.get('video')
    );
    
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    // 获取完整的配置对象
    const testConfig: TestConfig = {
      environments: { test: configManager.getEnvConfig('test') },
      browser: configManager.getBrowserConfig(),
      retry: configManager.get('retry'),
      video: configManager.get('video'),
      screenshot: configManager.get('screenshot'),
      timeout: configManager.get('timeout'),
      testData: configManager.get('testData')
    };
    
    // 创建页面对象
    const loginPage = new LoginPage(page, agent, testConfig);
    const userManagementPage = new UserManagementPage(page, agent, testConfig);
    
    // 步骤 1: 登录
    logger.info('=== 步骤 1: 登录系统 ===');
    const envConfig = configManager.getEnvConfig('test');
    const loginSuccess = await loginPage.login(
      envConfig.credentials.username,
      envConfig.credentials.password
    );
    
    if (!loginSuccess) {
      logger.error('登录失败，退出程序');
      return;
    }
    
    // 步骤 2: 导航到用户管理
    logger.info('=== 步骤 2: 导航到用户管理 ===');
    await userManagementPage.navigateToUserManagement();
    
    // 步骤 3: 搜索用户
    logger.info('=== 步骤 3: 搜索用户 ===');
    const searchSuccess = await userManagementPage.searchUser(username);
    
    if (searchSuccess) {
      logger.success(`✅ 成功找到用户: ${username}`);
    } else {
      logger.warn(`⚠️ 未找到用户: ${username}`);
    }
    
    // 等待一段时间以便查看结果
    await new Promise(resolve => setTimeout(resolve, 3000));
    
  } catch (error) {
    logger.error('执行过程中发生错误', error as Error);
  } finally {
    // 关闭浏览器
    logger.info('关闭浏览器...');
    await browserManager.close();
    
    if (reportFolder) {
      logger.success(`\n✅ 测试完成！完整报告已保存到: ${reportFolder}`);
      logger.info(`📹 视频: ${reportFolder}/videos/`);
      logger.info(`📸 截图: ${reportFolder}/screenshots/`);
    }
  }
}

// 运行主函数
main().catch(error => {
  console.error('程序执行失败:', error);
  process.exit(1);
});
