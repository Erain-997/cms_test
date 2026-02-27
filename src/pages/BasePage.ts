import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { TestConfig } from '../types/config.types';
import { Logger } from '../utils/Logger';

/**
 * BasePage - Base class for all page objects
 * Provides common functionality for page interactions
 */
export abstract class BasePage {
  protected page: Page;
  protected agent: PlaywrightAgent;
  protected config: TestConfig;
  protected logger: Logger;
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig) {
    this.page = page;
    this.agent = agent;
    this.config = config;
    this.logger = new Logger(this.constructor.name);
  }
  
  /**
   * Navigate to URL
   * @param url Target URL
   * @param options Navigation options
   */
  async goto(url: string, options?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' }): Promise<void> {
    await this.page.goto(url, options);
  }
  
  /**
   * Click element
   * @param selector Element selector
   * @param options Click options
   */
  async click(selector: string, options?: { timeout?: number }): Promise<void> {
    await this.page.click(selector, options);
  }
  
  /**
   * Fill input field
   * @param selector Input selector
   * @param value Value to fill
   */
  async fill(selector: string, value: string): Promise<void> {
    await this.page.fill(selector, value);
  }
  
  /**
   * Get text content
   * @param selector Element selector
   * @returns Text content
   */
  async getText(selector: string): Promise<string> {
    const element = this.page.locator(selector).first();
    return await element.textContent() || '';
  }
  
  /**
   * Check if element is visible
   * @param selector Element selector
   * @param timeout Timeout in milliseconds
   * @returns True if visible
   */
  async isVisible(selector: string, timeout?: number): Promise<boolean> {
    try {
      const element = this.page.locator(selector).first();
      return await element.isVisible({ timeout: timeout || 5000 });
    } catch {
      return false;
    }
  }
  
  /**
   * Wait for selector
   * @param selector Element selector
   * @param options Wait options
   */
  async waitForSelector(selector: string, options?: { timeout?: number; state?: 'attached' | 'detached' | 'visible' | 'hidden' }): Promise<void> {
    if (options) {
      await this.page.waitForSelector(selector, options);
    } else {
      await this.page.waitForSelector(selector);
    }
  }
  
  /**
   * Wait for navigation
   * @param options Navigation options
   */
  async waitForNavigation(options?: { timeout?: number; waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' }): Promise<void> {
    await this.page.waitForLoadState(options?.waitUntil || 'load', { timeout: options?.timeout });
  }
  
  /**
   * Sleep for specified milliseconds
   * @param ms Milliseconds to sleep
   */
  async sleep(ms: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, ms));
  }
  
  /**
   * Smart click with multiple selectors and AI fallback
   * @param selectors Array of selectors to try
   * @param fallbackAI AI instruction if all selectors fail
   * @returns True if click succeeded
   */
  async smartClick(selectors: string[], fallbackAI?: string): Promise<boolean> {
    // Try each selector in order
    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        const isVisible = await element.isVisible({ timeout: 2000 });
        
        if (isVisible) {
          await element.click({ timeout: 2000 });
          this.logger.info(`✓ 点击成功，选择器: ${selector}`);
          return true;
        }
      } catch {
        continue;
      }
    }
    
    // All selectors failed, try AI fallback
    if (fallbackAI) {
      try {
        await this.agent.aiAct(fallbackAI);
        this.logger.info(`✓ AI 操作成功: ${fallbackAI}`);
        return true;
      } catch (error) {
        this.logger.error('AI 操作失败', error as Error);
        await this.screenshot('smart-click-failed');
        return false;
      }
    }
    
    // All attempts failed
    this.logger.warn('⚠️ 所有选择器和 AI 操作都失败');
    await this.screenshot('smart-click-failed');
    return false;
  }
  
  /**
   * Smart fill with multiple selectors and AI fallback
   * @param selectors Array of selectors to try
   * @param value Value to fill
   * @param fallbackAI AI instruction if all selectors fail
   * @returns True if fill succeeded
   */
  async smartFill(selectors: string[], value: string, fallbackAI?: string): Promise<boolean> {
    // Try each selector in order
    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        const isVisible = await element.isVisible({ timeout: 2000 });
        
        if (isVisible) {
          await element.fill(value);
          this.logger.info(`✓ 填写成功，选择器: ${selector}`);
          return true;
        }
      } catch {
        continue;
      }
    }
    
    // All selectors failed, try AI fallback
    if (fallbackAI) {
      try {
        await this.agent.aiAct(fallbackAI);
        this.logger.info(`✓ AI 操作成功: ${fallbackAI}`);
        return true;
      } catch (error) {
        this.logger.error('AI 操作失败', error as Error);
        await this.screenshot('smart-fill-failed');
        return false;
      }
    }
    
    // All attempts failed
    this.logger.warn('⚠️ 所有选择器和 AI 操作都失败');
    await this.screenshot('smart-fill-failed');
    return false;
  }
  
  /**
   * AI action - perform action using natural language
   * @param instruction Natural language instruction
   */
  async aiAct(instruction: string): Promise<void> {
    this.logger.info(`AI 操作: ${instruction}`);
    await this.agent.aiAct(instruction);
  }
  
  /**
   * AI query - get information using natural language
   * @param question Natural language question
   * @returns Answer from AI
   */
  async aiQuery(question: string): Promise<string> {
    this.logger.info(`AI 查询: ${question}`);
    const answer = await this.agent.aiString(question);
    this.logger.info(`AI 回答: ${answer}`);
    return answer;
  }
  
  /**
   * Take screenshot
   * @param name Screenshot name
   */
  async screenshot(name: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name}-${timestamp}.png`;
    
    // Get report folder from environment or use default
    const reportFolder = process.env.REPORT_FOLDER || 'test-reports/latest';
    const screenshotPath = `${reportFolder}/screenshots/${filename}`;
    
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    this.logger.info(`Screenshot saved: ${screenshotPath}`);
  }
}
