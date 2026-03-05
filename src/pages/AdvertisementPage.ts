import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BasePage } from './BasePage';
import { TestConfig } from '../types/config.types';

/**
 * ContentGroupPage - Page object for Content Group Management page
 * Handles all interactions with the content group filtering functionality
 */
export class AdvertisementPage extends BasePage {
  private readonly selectors = {
    // 导航菜单
    advertisementManagement: [
      '.ant-menu-item:has-text("广告管理")',
      '.ant-menu-submenu-title:has-text("广告管理")',
      'li.menu-item:has-text("广告管理")',
      '[role="menuitem"]:has-text("广告管理")',
      'span.ant-menu-title-content:has-text("广告管理")'
    ],
    
    advertisementSceneManagement: [
      '.ant-menu-item:has-text("广告场景管理")',
      'li.menu-item:has-text("广告场景管理")',
      '[role="menuitem"]:has-text("广告场景管理")',
      'span.ant-menu-title-content:has-text("广告场景管理")'
    ],
    advertisementConfigManagement: [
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
   * 导航到内容分组管理页面
   * Navigate to Content Group Management page
   */
  async navigateToContentGroup(): Promise<void> {
    try {
      this.logger.info('导航到广告场景管理页面');
      
      // 等待页面稳定
      await this.sleep(1000);
      
      // 点击广告管理菜单
      this.logger.info('尝试点击"广告管理"菜单...');
      
      // 先尝试使用更精确的选择器
      let contentMgmtSuccess = false;
      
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
            // 获取元素文本确认
            const text = await element.textContent();
            this.logger.info(`找到元素，文本内容: "${text}"`);
            
            // 确保不是退出登录按钮
            if (text && text.includes('广告管理') && !text.includes('退出')) {
              await element.click({ timeout: 2000 });
              this.logger.info(`✓ 成功点击"广告管理"菜单，使用选择器: ${selector}`);
              contentMgmtSuccess = true;
              break;
            }
          }
        } catch (error) {
          this.logger.info(`选择器 ${selector} 失败，尝试下一个...`);
          continue;
        }
      }
      
      // 策略2: 如果常规选择器失败，使用 AI
      if (!contentMgmtSuccess) {
        this.logger.info('常规选择器失败，尝试使用 AI...');
        try {
          await this.aiAct('click on the "广告管理" menu item in the sidebar, not the logout button');
          contentMgmtSuccess = true;
          this.logger.info('✓ AI 成功点击"广告管理"菜单');
        } catch (error) {
          this.logger.error('AI 点击失败', error as Error);
        }
      }
      
      if (!contentMgmtSuccess) {
        await this.screenshot('click-advertisement-management-failed');
        throw new Error('Failed to click advertisement management menu');
      }
      
      await this.sleep(1000);
      
      // 点击广告场景管理子菜单
      this.logger.info('尝试点击"广告场景管理"子菜单...');
      const adSceneSuccess = await this.smartClick(
        this.selectors.advertisementSceneManagement,
        'click on the "广告场景管理" submenu item'
      );

      // 点击广告场景管理子菜单
      this.logger.info('尝试点击"广告场景管理"子菜单...');
      const adConfigSuccess = await this.smartClick(
        this.selectors.advertisementConfigManagement,
        'click on the "广告场景管理" submenu item'
      );
      
      if (!adSceneSuccess) {
        await this.screenshot('click-scene-management-failed');
        throw new Error('Failed to click advertisement scene management submenu');
      }
      if (!adConfigSuccess) {
        await this.screenshot('click-scene-management-failed');
        throw new Error('Failed to click advertisement config management submenu');
      }
      
      // 等待页面加载
      await this.waitForSelector('table, .table, [role="table"]', { 
        timeout: 10000 
      });
      
      // 强制刷新页面，确保获取最新内容
      await this.page.reload({ waitUntil: 'networkidle' });
      
      await this.sleep(1000);
      
      this.logger.info('✓ 成功导航到广告场景管理页面');
      
    } catch (error) {
      this.logger.error('导航失败', error as Error);
      await this.screenshot('navigation-failed');
      throw error;
    }
  }
  
  /**
   * 填写筛选项
   * Fill filter field
   * @param placeholderText 筛选框的 placeholder 文案 (例如: "用户昵称", "分组名称")
   * @param value 筛选值
   * @returns 是否填写成功
   */
  async fillFilter(placeholderText: string, value: string): Promise<boolean> {
    this.logger.info(`填写筛选项: ${placeholderText} = ${value}`);
    
    try {
      // 通过 placeholder 定位输入框
      const input = this.page.locator(`input[placeholder="${placeholderText}"]`);
      
      // 等待输入框可见
      await input.waitFor({ state: 'visible', timeout: 5000 });
      
      // 清空并填写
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
   * Select dropdown option
   * @param labelText 下拉框的 label 文本 (例如: "内容团队", "状态", "类型")
   * @param optionText 要选择的选项文本
   * @returns 是否选择成功
   */
  async selectDropdown(labelText: string, optionText: string): Promise<boolean> {
    this.logger.info(`选择下拉框: ${labelText} = ${optionText}`);

    try {
      // 策略1: 自定义 cms-select 组件（Vue3）
      const cmsSelectSelectors = [
        `.cms-select:has(.cms-select__placeholder:has-text("${labelText}"))`,
        `.cms-select:has(.cms-select__selected-item:has-text("${labelText}"))`,
        `.ant-form-item:has(label:has-text("${labelText}")) .cms-select`,
        `.ant-row:has(label:has-text("${labelText}")) .cms-select`
      ];

      let selectElement = null;
      let usedSelector = '';
      
      
      for (const selector of cmsSelectSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.count() > 0) {
          selectElement = element;
          usedSelector = selector;
          this.logger.info(`✓ 找到 cms-select 下拉框，使用选择器: ${selector}`);
          break;
        }
      }

      // 策略2: Ant Design Select 组件
      if (!selectElement) {
        const antSelectSelectors = [
          `.ant-form-item:has(label:text-is("${labelText}")) .ant-select`,
          `.ant-form-item:has(label:has-text("${labelText}")) .ant-select`,
          `.ant-form-item-label:has-text("${labelText}") ~ .ant-form-item-control .ant-select`,
          `.ant-row:has(label:has-text("${labelText}")) .ant-select`
        ];

        for (const selector of antSelectSelectors) {
          const element = this.page.locator(selector).first();
          if (await element.count() > 0) {
            selectElement = element;
            usedSelector = selector;
            this.logger.info(`✓ 找到 ant-select 下拉框，使用选择器: ${selector}`);
            break;
          }
        }
      }

      // 策略3: 通过 placeholder 定位
      if (!selectElement) {
        const placeholderSelectors = [
          `.cms-select:has(.cms-select__placeholder:text-is("${labelText}"))`,
          `.ant-select:has(.ant-select-selection-placeholder:text-is("${labelText}"))`,
          `.ant-select:has(.ant-select-selection-placeholder:has-text("${labelText}"))`
        ];

        for (const selector of placeholderSelectors) {
          const element = this.page.locator(selector).first();
          if (await element.count() > 0) {
            selectElement = element;
            usedSelector = selector;
            this.logger.info(`✓ 找到下拉框(通过placeholder)，使用选择器: ${selector}`);
            break;
          }
        }
      }

      // 如果找到了下拉框元素，执行点击和选择
      if (selectElement) {
        // 等待元素可见
        await selectElement.waitFor({ state: 'visible', timeout: 5000 });
        
        // 点击打开下拉框
        this.logger.info(`点击打开下拉框...`);
        await selectElement.click();
        await this.sleep(800);

        // 等待下拉选项出现 - 支持多种下拉框类型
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

        // 选择选项 - 根据下拉框类型使用不同的选择器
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
        } else if (dropdownVisible === 'element') {
          optionSelectors = [
            `.el-select-dropdown:visible .el-select-dropdown__item:has-text("${optionText}")`,
            `.el-select-dropdown:visible li:has-text("${optionText}")`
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
          this.logger.error(`未找到选项: ${optionText}，下拉框已打开但选项不存在`);
          
          // 尝试使用 AI 作为最后的手段
          this.logger.info(`尝试使用 AI 选择选项...`);
          try {
            await this.aiAct(`click on the option "${optionText}" in the visible dropdown`);
            await this.sleep(500);
            this.logger.info(`✓ AI 成功选择选项`);
            return true;
          } catch (aiError) {
            this.logger.error(`AI 选择失败: ${aiError}`);
            return false;
          }
        }

        return true;
      }

      // 策略4: 如果前面都找不到，尝试使用 AI 定位整个流程
      this.logger.info(`常规方法未找到下拉框，尝试使用 AI 定位: ${labelText}`);
      try {
        await this.aiAct(`click on the dropdown/select field labeled "${labelText}"`);
        await this.sleep(800);
        
        // 等待下拉选项出现
        await Promise.race([
          this.page.waitForSelector('.cms-select-dropdown:visible, .cms-select__dropdown:visible', { timeout: 3000 }),
          this.page.waitForSelector('.ant-select-dropdown:visible', { timeout: 3000 }),
          this.page.waitForSelector('.el-select-dropdown:visible', { timeout: 3000 })
        ]);
        
        // 选择选项
        await this.aiAct(`click on the option "${optionText}" in the dropdown`);
        await this.sleep(500);
        
        this.logger.info(`✓ AI 成功选择下拉框选项`);
        return true;
      } catch (aiError) {
        this.logger.error(`AI 定位失败: ${aiError}`);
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
   * Get current selected value of dropdown
   * @param labelText 下拉框的 label 文本或 placeholder 文本
   * @returns 当前选中的文本
   */
  async getDropdownValue(labelText: string): Promise<string> {
    this.logger.info(`获取下拉框值: ${labelText}`);

    try {
      // 策略1: 自定义 cms-select 组件 - 通过 placeholder 或已选中项定位
      const cmsSelectSelectors = [
        `.cms-select:has(.cms-select__placeholder:has-text("${labelText}"))`,
        `.cms-select:has(.cms-select__selected-item:has-text("${labelText}"))`,
        `.cms-select:has(.cms-select__placeholder:text-is("${labelText}"))`,
        `.ant-form-item:has(label:has-text("${labelText}")) .cms-select`,
        `.ant-row:has(label:has-text("${labelText}")) .cms-select`
      ];

      let selectElement = null;
      for (const selector of cmsSelectSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.count() > 0) {
          selectElement = element;
          
          // 尝试获取已选中的项
          const selectedItem = selectElement.locator('.cms-select__selected-item span, .cms-select__selected-value, .cms-select__selected-item');
          if (await selectedItem.count() > 0) {
            const text = await selectedItem.first().textContent();
            if (text?.trim()) {
              this.logger.info(`✓ 获取到 cms-select 选中值: ${text}`);
              return text.trim();
            }
          }
          
          // 如果没有选中项，返回 placeholder
          const placeholder = selectElement.locator('.cms-select__placeholder span, .cms-select__placeholder');
          if (await placeholder.count() > 0) {
            const text = await placeholder.first().textContent();
            if (text?.trim()) {
              this.logger.info(`✓ 获取到 cms-select placeholder: ${text}`);
              return text.trim();
            }
          }
          
          // 找到元素但没有获取到值，继续尝试下一个选择器
          this.logger.debug(`找到 cms-select 元素但未获取到值，尝试下一个选择器: ${selector}`);
        }
      }

      // 策略2: Ant Design Select 组件
      if (!selectElement) {
        const antSelectSelectors = [
          `.ant-form-item:has(label:text-is("${labelText}")) .ant-select`,
          `.ant-form-item:has(label:has-text("${labelText}")) .ant-select`,
          `.ant-form-item-label:has-text("${labelText}") ~ .ant-form-item-control .ant-select`,
          `.ant-row:has(label:has-text("${labelText}")) .ant-select`
        ];

        for (const selector of antSelectSelectors) {
          const element = this.page.locator(selector).first();
          if (await element.count() > 0) {
            selectElement = element;
            
            // 尝试获取已选中的项
            const selectedItem = selectElement.locator('.ant-select-selection-item');
            if (await selectedItem.count() > 0) {
              const text = await selectedItem.textContent();
              if (text?.trim()) {
                this.logger.info(`✓ 获取到 ant-select 选中值: ${text}`);
                return text.trim();
              }
            }

            // 如果没有选中项，返回 placeholder
            const placeholder = selectElement.locator('.ant-select-selection-placeholder');
            if (await placeholder.count() > 0) {
              const text = await placeholder.textContent();
              if (text?.trim()) {
                this.logger.info(`✓ 获取到 ant-select placeholder: ${text}`);
                return text.trim();
              }
            }
            
            // 找到元素但没有获取到值，继续尝试下一个选择器
            this.logger.debug(`找到 ant-select 元素但未获取到值，尝试下一个选择器: ${selector}`);
          }
        }
      }

      // 策略3: Element Plus Select 组件
      if (!selectElement) {
        const elSelectSelectors = [
          `.ant-form-item:has(label:has-text("${labelText}")) .el-select`,
          `.ant-row:has(label:has-text("${labelText}")) .el-select`
        ];

        for (const selector of elSelectSelectors) {
          const element = this.page.locator(selector).first();
          if (await element.count() > 0) {
            const selectedItem = element.locator('.el-select__selected-item, .el-select__placeholder');
            if (await selectedItem.count() > 0) {
              const text = await selectedItem.first().textContent();
              if (text?.trim()) {
                this.logger.info(`✓ 获取到 el-select 值: ${text}`);
                return text.trim();
              }
            }
            // 找到元素但没有获取到值，继续尝试下一个选择器
            this.logger.debug(`找到 el-select 元素但未获取到值，尝试下一个选择器: ${selector}`);
          }
        }
      }

      // 策略4: 通过 placeholder 定位（包括已选中的情况）
      if (!selectElement) {
        // 尝试找到包含该 placeholder 的下拉框（即使已经选中）
        const allCmsSelects = this.page.locator('.cms-select');
        const count = await allCmsSelects.count();
        
        for (let i = 0; i < count; i++) {
          const select = allCmsSelects.nth(i);
          const text = await select.textContent();
          
          // 如果文本包含 labelText 或者是选中的值
          if (text && (text.includes(labelText) || text.trim() === labelText)) {
            // 尝试获取选中项
            const selectedItem = select.locator('.cms-select__selected-item span, .cms-select__selected-item');
            if (await selectedItem.count() > 0) {
              const selectedText = await selectedItem.first().textContent();
              this.logger.info(`✓ 获取到 cms-select 选中值 (遍历): ${selectedText}`);
              return selectedText?.trim() || '';
            }
            
            // 尝试获取 placeholder
            const placeholder = select.locator('.cms-select__placeholder span, .cms-select__placeholder');
            if (await placeholder.count() > 0) {
              const placeholderText = await placeholder.first().textContent();
              this.logger.info(`✓ 获取到 cms-select placeholder (遍历): ${placeholderText}`);
              return placeholderText?.trim() || '';
            }
          }
        }
      }

      // 策略5: 尝试原生 select 元素
      const nativeSelect = this.page.locator(`select[placeholder="${labelText}"], label:has-text("${labelText}") + select, label:has-text("${labelText}") ~ select`);
      if (await nativeSelect.count() > 0) {
        const selectedOption = nativeSelect.first().locator('option:checked');
        if (await selectedOption.count() > 0) {
          const text = await selectedOption.textContent();
          this.logger.info(`✓ 获取到原生 select 值: ${text}`);
          return text?.trim() || '';
        }
      }

      this.logger.warn(`未找到下拉框或未获取到值: ${labelText}`);
      return '';
    } catch (error) {
      this.logger.error(`获取下拉框值失败: ${labelText}`, error as Error);
      return '';
    }
  }

  
  /**
   * 点击搜索按钮
   * Click search button
   * @returns 是否点击成功
   */
  async clickSearch(): Promise<boolean> {
    this.logger.info('点击搜索按钮');
    
    try {
      // 尝试直接定位搜索按钮
      const searchBtn = this.page.locator('button:has-text("搜索"), button:has-text("查询")').first();
      await searchBtn.waitFor({ state: 'visible', timeout: 5000 });
      await searchBtn.click();
      await this.sleep(300);
      return true;
    } catch (error) {
      this.logger.warn('直接定位搜索按钮失败，尝试使用AI');
      return await this.smartClick(
        this.selectors.searchButton,
        'click on the search button'
      );
    }
  }
  
  /**
   * 点击重置按钮
   * Click reset button
   * @returns 是否点击成功
   */
  async clickReset(): Promise<boolean> {
    this.logger.info('点击重置按钮');
    
    try {
      // 尝试直接定位重置按钮
      const resetBtn = this.page.locator('button:has-text("重置"), button:has-text("清空")').first();
      await resetBtn.waitFor({ state: 'visible', timeout: 5000 });
      await resetBtn.click();
      await this.sleep(300);
      return true;
    } catch (error) {
      this.logger.warn('直接定位重置按钮失败，尝试使用AI');
      return await this.smartClick(
        this.selectors.resetButton,
        'click on the reset button'
      );
    }
  }
  
  /**
   * 点击清除按钮（输入框内的叉号）
   * Click clear button (X icon in input field)
   * @param placeholderText 筛选框的 placeholder 文案 (例如: "用户昵称", "分组名称")
   * @returns 是否点击成功
   */
  async clickClear(placeholderText: string): Promise<boolean> {
    this.logger.info(`点击清除按钮: ${placeholderText}`);
    
    try {
      const input = this.page.locator(`input[placeholder="${placeholderText}"]`);
      
      // 先聚焦输入框，使清除按钮可见
      await input.focus();
      await this.sleep(300);
      
      // 查找清除按钮（通常在输入框的父元素或兄弟元素中）
      const clearButton = input.locator('xpath=ancestor::*[contains(@class, "input")]//i[contains(@class, "clear")]');
      
      // 如果找不到，尝试其他常见的清除按钮选择器
      const clearSelectors = [
        'xpath=ancestor::*[contains(@class, "input")]//i[contains(@class, "clear")]',
        'xpath=following-sibling::*[contains(@class, "clear")]',
        'xpath=ancestor::*[contains(@class, "input")]//*[contains(@class, "icon-close")]',
        'xpath=ancestor::*[contains(@class, "input")]//*[contains(@class, "clear-icon")]'
      ];
      
      for (const selector of clearSelectors) {
        try {
          const btn = input.locator(selector);
          if (await btn.isVisible({ timeout: 1000 })) {
            await btn.click();
            await this.sleep(300);
            return true;
          }
        } catch {
          continue;
        }
      }
      
      this.logger.warn(`未找到清除按钮: ${placeholderText}`);
      return false;
    } catch (error) {
      this.logger.error(`点击清除按钮失败: ${placeholderText}`, error as Error);
      return false;
    }
  }
  
  /**
   * 获取筛选项的当前值
   * Get current value of filter field
   * @param placeholderText 筛选框的 placeholder 文案 (例如: "用户昵称", "分组名称")
   * @returns 当前值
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
   * Get result count
   * @returns 记录数
   */
  async getResultCount(): Promise<number> {
    await this.sleep(500); // 等待DOM更新
    
    const rows = this.page.locator(this.selectors.tableRows[0]);
    return await rows.count();
  }
  
  /**
   * 验证筛选结果是否符合条件
   * Validate filter results
   * @param filterName 筛选项名称
   * @param expectedValue 期望值
   * @returns 是否所有结果都符合条件
   */
  async validateResults(filterName: string, expectedValue: string): Promise<boolean> {
    const count = await this.getResultCount();
    
    if (count === 0) {
      return false;
    }
    
    // 获取所有行的数据并验证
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
   * Wait for results to update
   * @param timeout 超时时间（毫秒）
   */
  async waitForResultsUpdate(timeout: number = 10000): Promise<void> {
    try {
      // 等待加载指示器出现
      await this.page.waitForSelector('.loading, .ant-spin', { 
        state: 'visible', 
        timeout: 2000 
      }).catch(() => {
        // 如果没有加载指示器，直接等待固定时间
        this.logger.info('未检测到加载指示器，使用固定等待时间');
      });
      
      // 等待加载指示器消失
      await this.page.waitForSelector('.loading, .ant-spin', { 
        state: 'hidden', 
        timeout 
      }).catch(() => {
        this.logger.warn('加载指示器未消失，继续执行');
      });
      
      // 额外等待确保DOM更新完成
      await this.sleep(500);
      
    } catch (error) {
      this.logger.error('等待结果更新超时', error as Error);
      await this.screenshot('results-update-timeout');
      throw error;
    }
  }
  
  /**
   * 检查清除按钮是否可见
   * Check if clear button is visible
   * @param placeholderText 筛选框的 placeholder 文案 (例如: "用户昵称", "分组名称")
   * @returns 是否可见
   */
  async isClearButtonVisible(placeholderText: string): Promise<boolean> {
    this.logger.info(`检查清除按钮是否可见: ${placeholderText}`);
    
    try {
      const input = this.page.locator(`input[placeholder="${placeholderText}"]`);
      await input.focus();
      await this.sleep(300);
      
      const clearSelectors = [
        'xpath=ancestor::*[contains(@class, "input")]//i[contains(@class, "clear")]',
        'xpath=following-sibling::*[contains(@class, "clear")]',
        'xpath=ancestor::*[contains(@class, "input")]//*[contains(@class, "icon-close")]',
        'xpath=ancestor::*[contains(@class, "input")]//*[contains(@class, "clear-icon")]'
      ];
      
      for (const selector of clearSelectors) {
        try {
          const btn = input.locator(selector);
          if (await btn.isVisible({ timeout: 1000 })) {
            return true;
          }
        } catch {
          continue;
        }
      }
      
      return false;
    } catch (error) {
      this.logger.error(`检查清除按钮失败: ${placeholderText}`, error as Error);
      return false;
    }
  }
  
  /**
   * 获取所有筛选项的值
   * Get all filter values
   * @param placeholderTexts 筛选框 placeholder 文案数组 (例如: ["用户昵称", "分组名称"])
   * @returns 筛选项键值对
   */
  async getAllFilterValues(placeholderTexts: string[]): Promise<Record<string, string>> {
    const values: Record<string, string> = {};
    
    for (const placeholderText of placeholderTexts) {
      values[placeholderText] = await this.getFilterValue(placeholderText);
    }
    
    return values;
  }
  
  /**
   * 验证列表有数据
   * Verify that the result list has data
   * @returns 结果数量
   */
  async expectListHasData(): Promise<number> {
    this.logger.info('验证列表有数据');
    
    const resultCount = await this.getResultCount();
    
    if (resultCount > 0) {
      this.logger.info(`✓ 列表有数据: ${resultCount} 条记录`);
    } else {
      this.logger.warn('✗ 列表无数据');
    }
    
    return resultCount;
  }
  
  /**
   * 验证列表无数据
   * Verify that the result list has no data
   * @returns 结果数量
   */
  async expectListHasNoData(): Promise<number> {
    this.logger.info('验证列表无数据');
    
    const resultCount = await this.getResultCount();
    
    if (resultCount === 0) {
      this.logger.info('✓ 列表无数据（符合预期）');
    } else {
      this.logger.warn(`✗ 列表有数据: ${resultCount} 条记录（不符合预期）`);
    }
    
    return resultCount;
  }
  
  /**
   * 验证筛选项的值
   * Verify filter input value matches expected value
   * @param placeholderText 筛选框的 placeholder 文案
   * @param expectedValue 期望的值
   * @returns 实际值
   */
  async expectFilterValue(placeholderText: string, expectedValue: string): Promise<string> {
    this.logger.info(`验证筛选项 "${placeholderText}" 的值是否为 "${expectedValue}"`);
    
    const actualValue = await this.getFilterValue(placeholderText);
    
    if (actualValue === expectedValue) {
      this.logger.info(`✓ 筛选项值匹配: "${actualValue}"`);
    } else {
      this.logger.warn(`✗ 筛选项值不匹配: 期望 "${expectedValue}", 实际 "${actualValue}"`);
    }
    
    return actualValue;
  }
  
  /**
   * 执行搜索并验证（组合方法）
   * Execute search and verify results
   * @param placeholderText 筛选框的 placeholder 文案
   * @param inputValue 输入的值
   * @param expectData 是否期望有数据（true: 有数据, false: 无数据, null: 不验证）
   * @returns 验证结果对象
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
    
    // 1. 填写筛选项
    await this.fillFilter(placeholderText, inputValue);
    
    // 2. 点击搜索
    const searchSuccess = await this.clickSearch();
    
    // 3. 等待结果更新
    await this.waitForResultsUpdate();
    
    // 4. 获取筛选项的实际值
    const actualFilterValue = await this.getFilterValue(placeholderText);
    
    // 5. 获取结果数量
    const resultCount = await this.getResultCount();
    
    // 6. 记录数据验证结果（仅记录，不断言）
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
  
  /**
   * 查找可见元素
   * Find visible element from multiple selectors
   * @param selectors 选择器数组
   * @returns 元素或null
   */
  private async findVisibleElement(selectors: string[]): Promise<any> {
    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        const isVisible = await element.isVisible({ timeout: 1000 });
        if (isVisible) {
          return element;
        }
      } catch {
        continue;
      }
    }
    return null;
  }
}
