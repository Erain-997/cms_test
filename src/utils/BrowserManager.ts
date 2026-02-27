import { Browser, BrowserContext, Page, chromium } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BrowserConfig, VideoConfig } from '../types/config.types';
import * as path from 'path';
import * as fs from 'fs';

/**
 * BrowserManager - Manages browser lifecycle and configuration
 */
export class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private agent: PlaywrightAgent | null = null;
  private reportFolder: string;
  
  /**
   * Initialize browser with configuration
   * @param config Browser configuration
   * @param videoConfig Video recording configuration
   */
  async initialize(config: BrowserConfig, videoConfig?: VideoConfig): Promise<void> {
    // Generate report folder with timestamp
    const timestamp = new Date().toISOString()
      .replace(/T/, '_')
      .replace(/\..+/, '')
      .replace(/:/g, '-');
    this.reportFolder = process.env.REPORT_FOLDER || `test-reports/${timestamp}`;
    
    // Create report folder structure
    this.createReportFolders();
    
    // Launch browser
    this.browser = await chromium.launch({
      headless: config.headless,
      args: config.args,
      slowMo: config.slowMo
    });
    
    // Create context with video recording if enabled
    const contextOptions: any = {
      viewport: config.viewport
    };
    
    if (videoConfig?.enabled) {
      contextOptions.recordVideo = {
        dir: path.join(this.reportFolder, 'videos'),
        size: videoConfig.size
      };
    }
    
    this.context = await this.browser.newContext(contextOptions);
    
    // Create page
    this.page = await this.context.newPage();
    
    // Initialize Midscene agent with custom cache path
    this.agent = new PlaywrightAgent(this.page, {
      cache: {
        id: 'cms-automation-cache',
        path: path.join(this.reportFolder, 'midscene-cache')
      }
    });
  }
  
  /**
   * Create report folder structure
   */
  private createReportFolders(): void {
    const folders = [
      this.reportFolder,
      path.join(this.reportFolder, 'videos'),
      path.join(this.reportFolder, 'screenshots'),
      path.join(this.reportFolder, 'midscene-cache'),
      path.join(this.reportFolder, 'logs')
    ];
    
    folders.forEach(folder => {
      if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder, { recursive: true });
      }
    });
  }
  
  /**
   * Get report folder path
   */
  getReportFolder(): string {
    return this.reportFolder;
  }
  
  /**
   * Get current page
   * @returns Page instance
   */
  getPage(): Page {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }
    return this.page;
  }
  
  /**
   * Get Midscene agent
   * @returns PlaywrightAgent instance
   */
  getAgent(): PlaywrightAgent {
    if (!this.agent) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }
    return this.agent;
  }
  
  /**
   * Get browser context
   * @returns BrowserContext instance
   */
  getContext(): BrowserContext {
    if (!this.context) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }
    return this.context;
  }
  
  /**
   * Create a new page in the same context
   * @returns New page instance
   */
  async newPage(): Promise<Page> {
    if (!this.context) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }
    return await this.context.newPage();
  }
  
  /**
   * Take screenshot
   * @param name Screenshot name
   * @returns Screenshot path
   */
  async screenshot(name: string): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name}-${timestamp}.png`;
    const screenshotPath = path.join(this.reportFolder, 'screenshots', filename);
    
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    
    return screenshotPath;
  }
  
  /**
   * Close browser and cleanup resources
   */
  async close(): Promise<void> {
    if (this.page) {
      await this.page.close().catch(() => {});
      this.page = null;
    }
    
    if (this.context) {
      await this.context.close().catch(() => {});
      this.context = null;
    }
    
    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
    }
    
    this.agent = null;
  }
}
