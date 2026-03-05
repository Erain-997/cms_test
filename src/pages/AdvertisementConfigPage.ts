import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BasePage } from './BasePage';
import { TestConfig } from '../types/config.types';

/**
 * AdvertisementConfigPage - Page object for 广告配置管理 page
 * Handles all interactions with the 广告配置管理 filtering functionality
 */
export class AdvertisementConfigPage extends BasePage {
  private readonly selectors = {
    // 导航菜单
    firstLevelMenu: [
      '.ant-menu-item:has-text("广告管理")',
      '.ant-menu-submenu-title:has-text("广告管理")',
      'li.menu-item:has-text("广告管理")',
      '[role="menuitem"]:has-text("广告管理")',
      'span.ant-menu-title-content:has-text("广告管理")'
    ],
    
    secondLevelMenu: [
      '.ant-menu-item:has-text("广告配置管理")',
      'li.menu-item:has-text("广告配置管理")',
      '[role="menuitem"]:has-text("广告配置管理")',
      'span.ant-menu-title-content:has-text("广告配置管理")'
    ],
    
    // 清除按钮（输入框内的叉号）
    clearButton: [
      '.ant-input-clear-icon',
      '.el-input__clear',
      '.clear-icon',
      'input + .icon-close',
      '.input-suffix .close'
    ],
    
    // 搜索按钮
    searchButton: [
      'button:has-text("搜索")',
      'button:has-text("查询")',
      'button.search-btn',
      'button[type="submit"]',
      '.filter-actions button:first-child'
    ],
    
    // 重置按钮
    resetButton: [
      'button:has-text("重置")',
      'button:has-text("清空")',
      'button.reset-btn',
      '.filter-actions button:has-text("重置")'
    ],
    
    // 数据列表
    dataTable: [
      'table tbody',
      '.ant-table-tbody',
      '.el-table__body',
      '[role="table"]'
    ],
    
    tableRows: [
      'table tbody tr',
      '.ant-table-tbody tr',
      '.el-table__body tr',
      '[role="row"]'
    ],
    
    // 空数据提示
    emptyData: [
      '.ant-empty',
      '.el-table__empty-text',
      'text=暂无数据',
      '.no-data'
    ]
  };
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig) {
    super(page, agent, config);
  }

  /**
   * 导航到广告配置管理页面
   * Navigate to 广告配置管理 page
   */
  async navigateToContentGroup(): Promise<void> {
    try {
      this.logger.info('导航到广告配置管理页面');
      
      // 等待页面稳定
      await this.sleep(1000);
      
      // 点击广告管理菜单
      this.logger.info('尝试点击"广告管理"菜单...');
      
      let firstLevelSuccess = false;
      
      // 策略1: 尝试精确的菜单项选择器
      const menuSelectors = [
        '.ant-menu-item:has-text("广告管理"):not(:has-text("退出"))',
        '.ant-menu-submenu-title:has-text("广告管理")',
        'li[role="menuitem"]:has-text("广告管理"):not(:has-text("退出"))',
        '.ant-menu-submenu:has-text("广告管理") > .ant-menu-submenu-title'
      ];
      
      for (const selector of menuSelectors) {
        try {
          const element = this.page.locator(selector).first();
          const isVisible = await element.isVisible({ timeout: 2000 });
          
          if (isVisible) {
            const text = await element.textContent();
            this.logger.info(`找到元素，文本内容: "${text}"`);
            
            if (text && text.includes('广告管理') && !text.includes('退出')) {
              await element.click({ timeout: 2000 });
              this.logger.info(`✓ 成功点击"广告管理"菜单，使用选择器: ${selector}`);
              firstLevelSuccess = true;
              break;
            }
          }
        } catch (error) {
          this.logger.info(`选择器 ${selector} 失败，尝试下一个...`);
          continue;
        }
      }
      
      // 策略2: 如果常规选择器失败，使用 AI
      if (!firstLevelSuccess) {
        this.logger.info('常规选择器失败，尝试使用 AI...');
        try {
          await this.aiAct('click on the "广告管理" menu item in the sidebar, not the logout button');
          firstLevelSuccess = true;
          this.logger.info('✓ AI 成功点击"广告管理"菜单');
        } catch (error) {
          this.logger.error('AI 点击失败', error as Error);
        }
      }
      
      if (!firstLevelSuccess) {
        await this.screenshot('click-广告管理-failed');
        throw new Error('Failed to click 广告管理 menu');
      }
      
      await this.sleep(1000);
      
      // 点击广告配置管理子菜单
      this.logger.info('尝试点击"广告配置管理"子菜单...');
      const secondLevelSuccess = await this.smartClick(
        this.selectors.secondLevelMenu,
        'click on the "广告配置管理" submenu item'
      );
      
      if (!secondLevelSuccess) {
        await this.screenshot('click-广告配置管理-failed');
        throw new Error('Failed to click 广告配置管理 submenu');
      }
      
      // 等待页面加载
      await this.waitForSelector('table, .table, [role="table"]', { 
        timeout: 10000 
      });
      
      // 强制刷新页面，确保获取最新内容
      await this.page.reload({ waitUntil: 'networkidle' });
      
      await this.sleep(1000);
      
      this.logger.info('✓ 成功导航到广告配置管理页面');
      
    } catch (error) {
      this.logger.error('导航失败', error as Error);
      await this.screenshot('navigation-failed');
      throw error;
    }
  }
  
  /**
   * 填写筛选项
   */
  async fillFilter(placeholderText: string, value: string): Promise<boolean> {
    this.logger.info(`填写筛选项: ${placeholderText} = ${value}`);
    
    try {
      const input = this.page.locator(`input[placeholder="${placeholderText}"]`);
      await input.waitFor({ state: 'visible', timeout: 5000 });
      await input.clear();
      await input.fill(value);
      await this.sleep(300);
      return true;
    } catch (error) {
      this.logger.error(`填写筛选项失败: ${placeholderText}`, error as Error);
      return false;
    }
  }

  /**
   * 选择下拉框选项
   */
  async selectDropdown(labelText: string, optionText: string): Promise<boolean> {
    this.logger.info(`选择下拉框: ${labelText} = ${optionText}`);

    try {
      // 策略1: 自定义 cms-select 组件
      const cmsSelectSelectors = [
        `.cms-select:has(.cms-select__placeholder:has-text("${labelText}"))`,
        `.cms-select:has(.cms-select__selected-item:has-text("${labelText}"))`,
        `.ant-form-item:has(label:has-text("${labelText}")) .cms-select`,
        `.ant-row:has(label:has-text("${labelText}")) .cms-select`
      ];

      let selectElement = null;
      
      for (const selector of cmsSelectSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.count() > 0) {
          selectElement = element;
          this.logger.info(`✓ 找到 cms-select 下拉框，使用选择器: ${selector}`);
          break;
        }
      }

      if (selectElement) {
        await selectElement.waitFor({ state: 'visible', timeout: 5000 });
        this.logger.info(`点击打开下拉框...`);
        await selectElement.click();
        await this.sleep(800);

        this.logger.info(`等待下拉选项出现...`);
        const dropdownVisible = await Promise.race([
          this.page.waitForSelector('.cms-select-dropdown:visible, .cms-select__dropdown:visible', { timeout: 3000 }).then(() => 'cms'),
          this.page.waitForSelector('.ant-select-dropdown:visible', { timeout: 3000 }).then(() => 'ant'),
          this.page.waitForSelector('.el-select-dropdown:visible', { timeout: 3000 }).then(() => 'element')
        ]).catch(() => null);

        if (!dropdownVisible) {
          this.logger.error(`下拉选项未出现`);
          return false;
        }

        this.logger.info(`✓ 下拉选项已出现，类型: ${dropdownVisible}`);
        this.logger.info(`查找选项: ${optionText}`);
        
        let optionSelectors: string[] = [];
        
        if (dropdownVisible === 'cms') {
          optionSelectors = [
            `.cms-select-dropdown:visible .cms-select-dropdown__item:has-text("${optionText}")`,
            `.cms-select__dropdown:visible .cms-select__option:has-text("${optionText}")`,
            `.cms-select-dropdown:visible li:has-text("${optionText}")`,
            `.cms-select__dropdown:visible li:has-text("${optionText}")`
          ];
        } else if (dropdownVisible === 'ant') {
          optionSelectors = [
            `.ant-select-dropdown:visible .ant-select-item-option:text-is("${optionText}")`,
            `.ant-select-dropdown:visible .ant-select-item-option:has-text("${optionText}")`,
            `.ant-select-dropdown:visible .ant-select-item-option-content:text-is("${optionText}")`,
            `.ant-select-dropdown:visible .ant-select-item-option-content:has-text("${optionText}")`
          ];
        }

        let optionSelected = false;
        for (const selector of optionSelectors) {
          const option = this.page.locator(selector).first();
          const count = await option.count();
          this.logger.info(`尝试选择器 "${selector}": 找到 ${count} 个元素`);
          
          if (count > 0) {
            await option.click();
            await this.sleep(500);
            this.logger.info(`✓ 成功选择选项: ${optionText}`);
            optionSelected = true;
            break;
          }
        }

        if (!optionSelected) {
          this.logger.error(`未找到选项: ${optionText}`);
          return false;
        }

        return true;
      }

      this.logger.error(`未找到下拉框: ${labelText}`);
      return false;
    } catch (error) {
      this.logger.error(`选择下拉框失败: ${labelText}`, error as Error);
      return false;
    }
  }

  /**
   * 获取下拉框的当前选中值
   */
  async getDropdownValue(labelText: string): Promise<string> {
    this.logger.info(`获取下拉框值: ${labelText}`);
    try {
      const cmsSelectSelectors = [
        `.cms-select:has(.cms-select__placeholder:has-text("${labelText}"))`,
        `.ant-form-item:has(label:has-text("${labelText}")) .cms-select`
      ];

      for (const selector of cmsSelectSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.count() > 0) {
          const selectedItem = element.locator('.cms-select__selected-item span, .cms-select__selected-value');
          if (await selectedItem.count() > 0) {
            const text = await selectedItem.first().textContent();
            return text?.trim() || '';
          }
          
          const placeholder = element.locator('.cms-select__placeholder span');
          if (await placeholder.count() > 0) {
            const text = await placeholder.first().textContent();
            return text?.trim() || '';
          }
        }
      }

      return '';
    } catch (error) {
      this.logger.error(`获取下拉框值失败: ${labelText}`, error as Error);
      return '';
    }
  }
  
  /**
   * 点击搜索按钮
   */
  async clickSearch(): Promise<boolean> {
    this.logger.info('点击搜索按钮');
    try {
      const searchBtn = this.page.locator('button:has-text("搜索"), button:has-text("查询")').first();
      await searchBtn.waitFor({ state: 'visible', timeout: 5000 });
      await searchBtn.click();
      await this.sleep(300);
      return true;
    } catch (error) {
      this.logger.warn('直接定位搜索按钮失败，尝试使用AI');
      return await this.smartClick(this.selectors.searchButton, 'click on the search button');
    }
  }
  
  /**
   * 点击重置按钮
   */
  async clickReset(): Promise<boolean> {
    this.logger.info('点击重置按钮');
    try {
      const resetBtn = this.page.locator('button:has-text("重置"), button:has-text("清空")').first();
      await resetBtn.waitFor({ state: 'visible', timeout: 5000 });
      await resetBtn.click();
      await this.sleep(300);
      return true;
    } catch (error) {
      this.logger.warn('直接定位重置按钮失败，尝试使用AI');
      return await this.smartClick(this.selectors.resetButton, 'click on the reset button');
    }
  }
  
  /**
   * 获取筛选项的当前值
   */
  async getFilterValue(placeholderText: string): Promise<string> {
    this.logger.info(`获取筛选项值: ${placeholderText}`);
    try {
      const input = this.page.locator(`input[placeholder="${placeholderText}"]`);
      await input.waitFor({ state: 'visible', timeout: 5000 });
      return await input.inputValue();
    } catch (error) {
      this.logger.error(`获取筛选项值失败: ${placeholderText}`, error as Error);
      return '';
    }
  }
  
  /**
   * 获取结果列表的记录数
   */
  async getResultCount(): Promise<number> {
    await this.sleep(500);
    const rows = this.page.locator(this.selectors.tableRows[0]);
    return await rows.count();
  }
  
  /**
   * 验证筛选结果是否符合条件
   */
  async validateResults(filterName: string, expectedValue: string): Promise<boolean> {
    const count = await this.getResultCount();
    if (count === 0) return false;
    
    const rows = this.page.locator(this.selectors.tableRows[0]);
    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const text = await row.textContent();
      if (!text || !text.includes(expectedValue)) {
        this.logger.warn(`第 ${i + 1} 行不包含期望值: ${expectedValue}`);
        return false;
      }
    }
    return true;
  }
  
  /**
   * 等待结果列表更新
   */
  async waitForResultsUpdate(timeout: number = 10000): Promise<void> {
    try {
      await this.page.waitForSelector('.loading, .ant-spin', { 
        state: 'visible', 
        timeout: 2000 
      }).catch(() => {
        this.logger.info('未检测到加载指示器，使用固定等待时间');
      });
      
      await this.page.waitForSelector('.loading, .ant-spin', { 
        state: 'hidden', 
        timeout 
      }).catch(() => {
        this.logger.warn('加载指示器未消失，继续执行');
      });
      
      await this.sleep(500);
    } catch (error) {
      this.logger.error('等待结果更新超时', error as Error);
      await this.screenshot('results-update-timeout');
      throw error;
    }
  }
  
  /**
   * 执行搜索并验证
   */
  async searchAndVerify(
    placeholderText: string, 
    inputValue: string, 
    expectData: boolean | null = null
  ): Promise<{
    searchSuccess: boolean;
    actualFilterValue: string;
    resultCount: number;
  }> {
    this.logger.info(`执行搜索并验证: ${placeholderText} = "${inputValue}"`);
    
    await this.fillFilter(placeholderText, inputValue);
    const searchSuccess = await this.clickSearch();
    await this.waitForResultsUpdate();
    
    const actualFilterValue = await this.getFilterValue(placeholderText);
    const resultCount = await this.getResultCount();
    
    if (expectData !== null) {
      if (expectData) {
        if (resultCount > 0) {
          this.logger.info(`✓ 列表有数据: ${resultCount} 条记录（符合预期）`);
        } else {
          this.logger.warn('✗ 列表无数据（不符合预期：期望有数据）');
        }
      } else {
        if (resultCount === 0) {
          this.logger.info('✓ 列表无数据（符合预期）');
        } else {
          this.logger.warn(`✗ 列表有数据: ${resultCount} 条记录（不符合预期：期望无数据）`);
        }
      }
    }
    
    return {
      searchSuccess,
      actualFilterValue,
      resultCount
    };
  }
}
