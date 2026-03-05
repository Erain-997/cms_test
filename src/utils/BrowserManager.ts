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
  private reportFolder: string = ''; // 初始化为空字符串
  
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
    
    // Launch browser with maximized window
    this.browser = await chromium.launch({
      headless: config.headless,
      args: [
        ...(config.args || []),
        // '--start-maximized' // 启动时最大化窗口
      ],
      slowMo: config.slowMo
    });
    
    // Create context with video recording if enabled
    const contextOptions: any = {
      viewport: config.headless 
        ? config.viewport  // 无头模式使用配置的视口
        : { width: 1920, height: 1080 } // 有头模式使用大视口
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
    
  //   // 设置页面缩放为 80%，让更多内容可见
  //   try {
  //     // 方法1: 使用 CDP 设置页面缩放
  //     const client = await this.context.newCDPSession(this.page);
  //     await client.send('Emulation.setPageScaleFactor', { pageScaleFactor: 0.8 });
  //     console.log('[BrowserManager] 页面缩放设置为 80% (CDP)');
  //   } catch (error) {
  //     console.warn('[BrowserManager] CDP 缩放失败，尝试 CSS 缩放:', error);
      
  //     // 方法2: 使用 CSS zoom 作为备选方案
  //     try {
  //       await this.page.addInitScript(() => {
  //         // @ts-ignore - 这段代码在浏览器中执行
  //         window.addEventListener('DOMContentLoaded', () => {
  //           // @ts-ignore
  //           document.body.style.zoom = '0.8';
  //         });
  //       });
  //       console.log('[BrowserManager] 页面缩放设置为 80% (CSS)');
  //     } catch (cssError) {
  //       console.warn('[BrowserManager] CSS 缩放也失败:', cssError);
  //     }
  //   }
    
    // Initialize Midscene agent with custom cache
    this.agent = new PlaywrightAgent(this.page, {
      cache: {
        id: 'cms-automation-cache'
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
