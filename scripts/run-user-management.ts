/**
 * 独立运行脚本：用户管理测试
 * 运行方式：npx tsx scripts/run-user-management.ts
 */

import { BrowserManager } from '../src/utils/BrowserManager';
import { ConfigManager } from '../src/config/ConfigManager';
import { LoginPage } from '../src/pages/LoginPage';
import { UserManagementPage } from '../src/pages/UserManagementPage';
import { Logger } from '../src/utils/Logger';
import { TestConfig } from '../src/types/config.types';

const logger = new Logger('Main');

async function main() {
  const browserManager = new BrowserManager();
  let reportFolder: string | undefined;
  
  try {
    // 加载配置
    logger.info('加载配置...');
    const configManager = ConfigManager.load('test');
    
    // 初始化浏览器
    logger.info('初始化浏览器...');
    await browserManager.initialize(
      configManager.getBrowserConfig(),
      configManager.get('video')
    );
    
    // 获取报告文件夹路径
    reportFolder = browserManager.getReportFolder();
    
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
    const username = configManager.getTestData('searchUsername');
    const searchSuccess = await userManagementPage.searchUser(username);
    
    if (!searchSuccess) {
      logger.error('搜索用户失败');
      return;
    }
    
    // 步骤 4: 修改用户昵称
    logger.info('=== 步骤 4: 修改用户昵称 ===');
    const updateSuccess = await userManagementPage.updateNicknameWithTimestamp(username);
    
    if (!updateSuccess) {
      logger.error('修改昵称失败');
      return;
    }
    
    logger.success('✅ 所有步骤完成！');
    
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
      logger.info(`📊 Midscene 缓存: ${reportFolder}/midscene-cache/`);
    }
  }
}

// 运行主函数
main().catch(error => {
  console.error('程序执行失败:', error);
  process.exit(1);
});
