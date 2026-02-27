import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BasePage } from './BasePage';
import { TestConfig } from '../types/config.types';

/**
 * UserManagementPage - Handles user management operations
 */
export class UserManagementPage extends BasePage {
  // Page element selectors
  private readonly selectors = {
    systemManagement: ['text=系统管理', '[title*="系统管理"]', 'span:has-text("系统管理")'],
    userManagement: ['text=用户管理', '[title*="用户管理"]', 'span:has-text("用户管理")'],
    searchInput: [
      'input[placeholder*="用户名"]',
      'input[placeholder*="姓名"]',
      'input[placeholder*="名称"]',
      'input[placeholder*="搜索"]',
      'input[placeholder*="查询"]',
      'input[name*="name"]',
      'input[name*="username"]',
      'input[type="search"]',
      '.search-input input',
      '.search-box input',
      'form input[type="text"]:first-child'
    ],
    searchButton: [
      'button:has-text("搜索")',
      'button:has-text("查询")',
      'button:has-text("Search")',
      'button[type="submit"]',
      '.search-button',
      '.btn-search',
      'button.primary:has-text("搜")',
      'button.ant-btn-primary:has-text("搜")',
      'button.el-button--primary:has-text("搜")',
      'form button[type="submit"]',
      'form button:first-of-type'
    ],
    tableRows: ['table tbody tr', '[role="table"] [role="row"]'],
    editButton: [
      'table tbody tr:first-child button:has-text("修改")',
      'table tbody tr:first-child a:has-text("修改")',
      'table tbody tr:first-child button:has-text("编辑")',
      'table tbody tr:first-child a:has-text("编辑")',
      'table tbody tr button:has-text("修改")',
      'table tbody tr a:has-text("修改")',
      'table tbody tr button:has-text("编辑")',
      'table tbody tr a:has-text("编辑")',
      '[role="table"] [role="row"] button:has-text("修改")',
      '.table-row button:has-text("修改")',
      'td.action button:first-child',
      'td:last-child button:first-child'
    ],
    nicknameInput: [
      '.modal input[placeholder*="昵称"]',
      '.dialog input[placeholder*="昵称"]',
      '.ant-modal input[placeholder*="昵称"]',
      '.el-dialog input[placeholder*="昵称"]',
      '.ivu-modal input[placeholder*="昵称"]',
      '.modal input[name*="nickname"]',
      '.dialog input[name*="nickname"]',
      '.ant-modal input[name*="nickname"]',
      '.el-dialog input[name*="nickname"]',
      '.modal label:has-text("昵称") + input',
      '.dialog label:has-text("昵称") + input',
      '.ant-modal label:has-text("昵称") + input',
      '.el-dialog label:has-text("昵称") + input',
      '.modal label:has-text("昵称") ~ input',
      '.dialog label:has-text("昵称") ~ input',
      '.modal form input[placeholder*="昵称"]',
      '.dialog form input[placeholder*="昵称"]',
      '.ant-modal-body input[placeholder*="昵称"]',
      '.el-dialog__body input[placeholder*="昵称"]',
      '[role="dialog"] input[placeholder*="昵称"]',
      '[role="dialog"] input[name*="nickname"]'
    ],
    confirmButton: [
      '.modal button:has-text("确定")',
      '.dialog button:has-text("确定")',
      '.ant-modal button:has-text("确定")',
      '.el-dialog button:has-text("确定")',
      '.ivu-modal button:has-text("确定")',
      '.modal button:has-text("确认")',
      '.dialog button:has-text("确认")',
      '.ant-modal button:has-text("确认")',
      '.modal button:has-text("保存")',
      '.dialog button:has-text("保存")',
      '.ant-modal button:has-text("保存")',
      '.modal-footer button.primary',
      '.dialog-footer button.primary',
      '.ant-modal-footer button.ant-btn-primary',
      '.el-dialog__footer button.el-button--primary',
      '.modal button[type="submit"]',
      '.dialog button[type="submit"]',
      '.ant-modal button[type="submit"]',
      '[role="dialog"] button:has-text("确定")',
      '[role="dialog"] button:has-text("确认")',
      '[role="dialog"] button:has-text("保存")',
      '[role="dialog"] button[type="submit"]'
    ]
  };
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig) {
    super(page, agent, config);
  }
  
  /**
   * Navigate to user management page
   */
  async navigateToUserManagement(): Promise<void> {
    this.logger.info('导航到用户管理页面');
    
    // Click system management
    this.logger.step(1, '点击系统管理');
    const systemMgmtSuccess = await this.smartClick(
      this.selectors.systemManagement,
      'click on system management menu'
    );
    
    if (!systemMgmtSuccess) {
      throw new Error('Failed to click system management');
    }
    
    await this.sleep(1000);
    
    // Click user management
    this.logger.step(2, '点击用户管理');
    const userMgmtSuccess = await this.smartClick(
      this.selectors.userManagement,
      'click on user management menu'
    );
    
    if (!userMgmtSuccess) {
      throw new Error('Failed to click user management');
    }
    
    await this.sleep(2000);
    
    // Wait for table to load
    this.logger.info('等待用户列表加载');
    await this.waitForSelector('table, .table, [role="table"]', { timeout: 10000 });
    await this.sleep(1000);
  }
  
  /**
   * Search for user by username
   * @param username Username to search
   * @returns True if search successful and has results
   */
  async searchUser(username: string): Promise<boolean> {
    this.logger.info(`搜索用户: ${username}`);
    
    // Fill search input
    const fillSuccess = await this.smartFill(
      this.selectors.searchInput,
      username,
      `type "${username}" in the search input field for username`
    );
    
    if (!fillSuccess) {
      this.logger.error('未找到搜索输入框');
      return false;
    }
    
    this.logger.info(`✓ 已输入搜索关键词: ${username}`);
    await this.sleep(500);
    
    // Click search button or press Enter
    const clickSuccess = await this.smartClick(
      this.selectors.searchButton,
      'click on the search button'
    );
    
    if (!clickSuccess) {
      this.logger.warn('⚠️ 未找到搜索按钮，尝试按 Enter 键');
      await this.page.keyboard.press('Enter');
    }
    
    // Wait for search results
    await this.sleep(2000);
    this.logger.info('✓ 搜索完成，等待结果加载');
    
    // Check if has results
    const hasResults = await this.page.locator(this.selectors.tableRows[0]).count() > 0;
    
    if (!hasResults) {
      this.logger.warn('⚠️ 未找到搜索结果，可能用户不存在');
      return false;
    }
    
    this.logger.success('找到搜索结果');
    return true;
  }
  
  /**
   * Update user nickname with timestamp
   * @param username Username to update
   * @returns True if update successful
   */
  async updateNicknameWithTimestamp(username: string): Promise<boolean> {
    this.logger.info(`修改用户昵称: ${username}`);
    
    try {
      // Click edit button
      this.logger.step(1, '点击编辑按钮');
      const editClicked = await this.smartClick(
        this.selectors.editButton,
        'click on the edit/modify button in the first row of the search result'
      );
      
      if (!editClicked) {
        this.logger.error('未找到编辑按钮');
        return false;
      }
      
      // Wait for edit modal
      this.logger.step(2, '等待编辑弹窗');
      await this.sleep(1000);
      
      // Generate new nickname with timestamp
      const now = new Date();
      const timeString = `${now.getHours()}点${now.getMinutes()}分`;
      const newNickname = `${username}${timeString}`;
      
      this.logger.info(`新昵称: ${newNickname}`);
      
      // Fill nickname - try selectors first, then fallback to AI
      this.logger.step(3, '填写昵称');
      
      let nicknameInput = null;
      for (const selector of this.selectors.nicknameInput) {
        const input = this.page.locator(selector).first();
        const count = await input.count();
        if (count > 0) {
          const isVisible = await input.isVisible().catch(() => false);
          if (isVisible) {
            nicknameInput = input;
            this.logger.info(`✓ 找到昵称输入框: ${selector}`);
            break;
          }
        }
      }
      
      if (nicknameInput) {
        await nicknameInput.fill(newNickname);
        this.logger.info(`✓ 昵称已填写: ${newNickname}`);
      } else {
        this.logger.warn('⚠️ 未找到昵称输入框，使用 AI 填写');
        await this.agent.aiAct(`fill the user nickname field with "${newNickname}" in the modal/dialog`);
      }
      
      await this.sleep(1000);
      
      // Click confirm button - try selectors first, then fallback to AI
      this.logger.step(4, '点击确定按钮');
      
      let confirmClicked = false;
      for (const selector of this.selectors.confirmButton) {
        try {
          const button = this.page.locator(selector).first();
          const isVisible = await button.isVisible({ timeout: 2000 });
          if (isVisible) {
            await button.click();
            confirmClicked = true;
            this.logger.info(`✓ 点击确定按钮: ${selector}`);
            break;
          }
        } catch (e) {
          continue;
        }
      }
      
      if (!confirmClicked) {
        this.logger.warn('⚠️ 未找到确定按钮，使用 AI 点击');
        await this.agent.aiAct('click on the confirm/OK/save button in the modal/dialog');
      }
      
      await this.sleep(2000);
      this.logger.success('昵称修改成功');
      
      return true;
      
    } catch (error) {
      this.logger.error('修改昵称失败', error as Error);
      await this.screenshot('update-nickname-error');
      return false;
    }
  }
}
