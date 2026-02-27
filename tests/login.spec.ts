import { test, expect } from './fixtures';

/**
 * 登录测试
 * 
 * 仅测试登录功能
 */
test.describe('登录测试', () => {
  test('用户可以成功登录系统', async ({ loginPage, config }) => {
    await test.step('执行登录', async () => {
      const envConfig = config.getEnvConfig('test');
      const loginSuccess = await loginPage.login(
        envConfig.credentials.username,
        envConfig.credentials.password
      );
      
      expect(loginSuccess).toBe(true);
    });
  });
});
