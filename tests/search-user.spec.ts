import { test, expect } from './fixtures';

/**
 * 搜索用户测试
 * npx playwright test tests/search-user.spec.ts
 * 测试登录后搜索用户的功能
 */
test.describe('搜索用户测试', () => {
  test('可以搜索指定用户', async ({ loginPage, userManagementPage, config }) => {
    // Step 1: Login
    await test.step('登录系统', async () => {
      const envConfig = config.getEnvConfig('test');
      const loginSuccess = await loginPage.login(
        envConfig.credentials.username,
        envConfig.credentials.password
      );
      expect(loginSuccess).toBe(true);
    });
    
    // Step 2: Navigate to user management
    await test.step('导航到用户管理', async () => {
      await userManagementPage.navigateToUserManagement();
    });
    
    // Step 3: Search user
    await test.step('搜索用户', async () => {
      const username = config.getTestData('searchUsername');
      const searchSuccess = await userManagementPage.searchUser(username);
      expect(searchSuccess).toBe(true);
    });
  });
  
  test('搜索不存在的用户应该返回空结果', async ({ loginPage, userManagementPage, config }) => {
    // Step 1: Login
    await test.step('登录系统', async () => {
      const envConfig = config.getEnvConfig('test');
      const loginSuccess = await loginPage.login(
        envConfig.credentials.username,
        envConfig.credentials.password
      );
      expect(loginSuccess).toBe(true);
    });
    
    // Step 2: Navigate to user management
    await test.step('导航到用户管理', async () => {
      await userManagementPage.navigateToUserManagement();
    });
    
    // Step 3: Search non-existent user
    await test.step('搜索不存在的用户', async () => {
      const searchSuccess = await userManagementPage.searchUser('不存在的用户名_' + Date.now());
      expect(searchSuccess).toBe(false);
    });
  });
});
