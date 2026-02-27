import { test, expect } from './fixtures';

/**
 * 用户管理完整流程测试
 * 
 * 测试完整的用户管理流程：登录 → 导航 → 搜索 → 修改昵称
 */
test.describe('用户管理完整流程', () => {
  test('完整流程：登录 → 导航 → 搜索 → 修改昵称', async ({ 
    loginPage, 
    userManagementPage, 
    config 
  }) => {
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
    
    // Step 4: Update nickname with timestamp
    await test.step('修改用户昵称', async () => {
      const username = config.getTestData('searchUsername');
      const updateSuccess = await userManagementPage.updateNicknameWithTimestamp(username);
      expect(updateSuccess).toBe(true);
    });
  });
});
