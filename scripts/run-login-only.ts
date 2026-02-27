/**
 * 独立运行脚本：仅测试登录
 * 运行方式：npx tsx scripts/run-login-only.ts
 */

import { BrowserManager } from '../src/utils/BrowserManager';
import { ConfigManager } from '../src/config/ConfigManager';
import { LoginPage } from '../src/pages/LoginPage';
import { Logger } from '../src/utils/Logger';
import { TestConfig } from '../src/types/config.types';

const logger = new Logger('LoginTest');

async function main() {
  const browserManager = new BrowserManager();
  let reportFolder = '';
  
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
    
    // 创建登录页面对象
    const loginPage = new LoginPage(page, agent, testConfig);
    
    // 执行登录
    logger.info('=== 开始登录测试 ===');
    const envConfig = configManager.getEnvConfig('test');
    const loginSuccess = await loginPage.login(
      envConfig.credentials.username,
      envConfig.credentials.password
    );
    
    if (loginSuccess) {
      logger.success('✅ 登录测试成功！');
    } else {
      logger.error('❌ 登录测试失败！');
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
