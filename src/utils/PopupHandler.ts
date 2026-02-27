import { Page } from 'playwright';

/**
 * PopupHandler - Unified popup and dialog handling
 */

export interface PopupCloseOptions {
  timeout?: number;
  waitAfterClose?: number;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class PopupHandler {
  private page: Page;
  
  // Common popup close button selectors
  private readonly closeSelectors = [
    // Close button text
    'button:has-text("关闭")',
    'button:has-text("取消")',
    'button:has-text("我知道了")',
    'button:has-text("确定")',
    'button:has-text("×")',
    'button:has-text("✕")',
    'button:has-text("Close")',
    'button:has-text("Cancel")',
    // Close icons
    '.close',
    '.modal-close',
    '.dialog-close',
    '.popup-close',
    '[class*="close"]',
    // Common UI framework close buttons
    '.ant-modal-close',
    '.el-dialog__close',
    '.ivu-modal-close',
    // ARIA labels
    '[aria-label="Close"]',
    '[aria-label="关闭"]',
    // Overlay/mask (click to close)
    '.modal-mask',
    '.dialog-mask',
    '.overlay'
  ];
  
  constructor(page: Page) {
    this.page = page;
  }
  
  /**
   * Close popup using various strategies
   * @param options Close options
   * @returns True if popup was closed, false otherwise
   */
  async closePopup(options: PopupCloseOptions = {}): Promise<boolean> {
    const { timeout = 5000, waitAfterClose = 500 } = options;
    
    console.log('检查并关闭弹窗...');
    
    // Try to close by selector
    const closedBySelector = await this.tryCloseBySelector(timeout);
    if (closedBySelector) {
      await sleep(waitAfterClose);
      return true;
    }
    
    // Try to close by ESC key
    const closedByEscape = await this.tryCloseByEscape();
    if (closedByEscape) {
      await sleep(waitAfterClose);
      return true;
    }
    
    console.log('⚠️ 未找到弹窗或弹窗已关闭');
    return false;
  }
  
  /**
   * Check if popup exists
   * @returns True if popup is visible
   */
  async hasPopup(): Promise<boolean> {
    const popupSelectors = [
      '.modal',
      '.dialog',
      '[role="dialog"]',
      '.ant-modal',
      '.el-dialog',
      '.ivu-modal',
      '.popup'
    ];
    
    for (const selector of popupSelectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 1000 })) {
          return true;
        }
      } catch {
        continue;
      }
    }
    
    return false;
  }
  
  /**
   * Wait for popup to appear
   * @param timeout Timeout in milliseconds
   * @returns True if popup appeared
   */
  async waitForPopup(timeout: number = 5000): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      if (await this.hasPopup()) {
        return true;
      }
      await sleep(100);
    }
    
    return false;
  }
  
  /**
   * Handle confirm dialog
   * @param accept True to accept, false to reject
   */
  async handleConfirmDialog(accept: boolean): Promise<void> {
    this.page.on('dialog', async dialog => {
      if (dialog.type() === 'confirm') {
        if (accept) {
          await dialog.accept();
        } else {
          await dialog.dismiss();
        }
      }
    });
  }
  
  /**
   * Handle alert dialog
   * @returns Alert message
   */
  async handleAlert(): Promise<string> {
    return new Promise((resolve) => {
      this.page.once('dialog', async dialog => {
        const message = dialog.message();
        await dialog.accept();
        resolve(message);
      });
    });
  }
  
  /**
   * Try to close popup by clicking close button
   */
  private async tryCloseBySelector(timeout: number): Promise<boolean> {
    for (const selector of this.closeSelectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 1000 })) {
          await element.click({ timeout: 2000 });
          console.log(`✓ 已关闭弹窗，使用选择器: ${selector}`);
          return true;
        }
      } catch {
        continue;
      }
    }
    
    return false;
  }
  
  /**
   * Try to close popup by pressing ESC key
   */
  private async tryCloseByEscape(): Promise<boolean> {
    try {
      await this.page.keyboard.press('Escape');
      await sleep(500);
      console.log('✓ 已尝试按 ESC 键关闭弹窗');
      return true;
    } catch {
      return false;
    }
  }
}
