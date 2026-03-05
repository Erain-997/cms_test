import { Page } from 'playwright';
import { PlaywrightAgent } from '@midscene/web/playwright';
import { BasePage } from './BasePage';
import { TestConfig } from '../types/config.types';
import { PopupHandler } from '../utils/PopupHandler';

/**
 * LoginPage - Handles CMS login flow with captcha recognition
 */
export class LoginPage extends BasePage {
  private popupHandler: PopupHandler;
  
  // Page element selectors
  private readonly selectors = {
    passwordLoginTab: 'text=密码登陆',
    usernameInput: ['input[placeholder*="用户名"]', 'input[type="text"]'],
    passwordInput: ['input[placeholder*="密码"]', 'input[type="password"]'],
    captchaInput: ['input[placeholder*="验证码"]', 'input.captcha-input'],
    captchaImage: ['img[src*="captcha"]', '.captcha-img'],
    loginButton: ['button:has-text("登录")', 'button:has-text("登 录")', 'button[type="submit"]'],
    menuIndicator: ['.menu', '.sidebar', 'nav']
  };
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig) {
    super(page, agent, config);
    this.popupHandler = new PopupHandler(page);
  }
  
  /**
   * Login to CMS
   * @param username Username
   * @param password Password
   * @param maxRetries Maximum retry times for captcha recognition
   * @returns True if login successful
   */
  async login(username: string, password: string, maxRetries: number = 10): Promise<boolean> {
    this.logger.info(`开始登录，用户名: ${username}`);
    
    // Navigate to login page
    const baseUrl = this.config.environments.test?.baseUrl || 'https://cms-test.colff.team/';
    this.logger.info(`导航到登录页面: ${baseUrl}`);
    
    try {
      // 使用 domcontentloaded 而不是 networkidle，避免等待所有网络请求完成
      await this.goto(baseUrl, { waitUntil: 'domcontentloaded' });
      this.logger.info('✓ 页面加载完成');
      
      // 额外等待一下确保页面元素渲染
      await this.sleep(1000);
    } catch (error) {
      this.logger.error('页面导航失败', error as Error);
      throw error;
    }
    
    // Switch to password login
    await this.switchToPasswordLogin();
    
    // Fill credentials
    await this.fillCredentials(username, password);
    
    // Check if captcha is required
    const needsCaptcha = await this.hasCaptcha();
    
    if (!needsCaptcha) {
      this.logger.info('✓ 无需验证码，直接登录');
      await this.submitLogin();
      
      const success = await this.isLoginSuccessful();
      if (success) {
        this.logger.success('登录成功！');
        await this.handlePostLoginPopup();
        return true;
      }
    }
    
    // Captcha recognition and retry loop
    this.logger.info('需要输入验证码');
    let loginSuccess = false;
    let retryCount = 0;
    
    while (!loginSuccess && retryCount < maxRetries) {
      retryCount++;
      this.logger.info(`=== 第 ${retryCount} 次尝试登录 ===`);
      
      try {
        // Recognize captcha
        const captchaCode = await this.recognizeCaptcha();
        
        // Fill captcha
        await this.fillCaptcha(captchaCode);
        
        // Submit login
        await this.submitLogin();
        
        // Check login status
        const success = await this.isLoginSuccessful();
        
        if (success) {
          loginSuccess = true;
          this.logger.success('登录成功！');
          await this.handlePostLoginPopup();
        } else {
          this.logger.warn('❌ 登录失败，验证码可能错误');
          
          // 会自动刷新, 暂时注释 Refresh captcha for next attempt
          // if (retryCount < maxRetries) {
          //   await this.refreshCaptcha();
          // }
        }
      } catch (error) {
        this.logger.error(`第 ${retryCount} 次尝试出错`, error as Error);
        if (retryCount < maxRetries) {
          await this.sleep(1000);
        }
      }
    }
    
    if (!loginSuccess) {
      this.logger.error(`❌ 登录失败！已重试 ${maxRetries} 次`);
    }
    
    return loginSuccess;
  }
  
  /**
   * Switch to password login tab
   */
  private async switchToPasswordLogin(): Promise<void> {
    this.logger.step(1, '切换到密码登录');
    try {
      await this.page.click(this.selectors.passwordLoginTab, { timeout: 2000 });
      await this.sleep(500);
    } catch {
      this.logger.info('已在密码登录页面');
    }
  }
  
  /**
   * Fill login credentials
   * @param username Username
   * @param password Password
   */
  private async fillCredentials(username: string, password: string): Promise<void> {
    this.logger.step(2, '填写用户名和密码');
    
    // Fill username
    const usernameSuccess = await this.smartFill(
      this.selectors.usernameInput,
      username,
      `fill username field with "${username}"`
    );
    
    if (!usernameSuccess) {
      throw new Error('Failed to fill username');
    }
    
    // Fill password
    const passwordSuccess = await this.smartFill(
      this.selectors.passwordInput,
      password,
      `fill password field with "${password}"`
    );
    
    if (!passwordSuccess) {
      throw new Error('Failed to fill password');
    }
  }
  
  /**
   * Check if captcha is required
   * @returns True if captcha input is visible
   */
  private async hasCaptcha(): Promise<boolean> {
    try {
      const captchaInput = this.page.locator(this.selectors.captchaInput[0]).first();
      const count = await captchaInput.count();
      if (count === 0) return false;
      
      return await captchaInput.isVisible({ timeout: 1000 });
    } catch {
      return false;
    }
  }
  
  /**
   * Submit login form
   */
  private async submitLogin(): Promise<void> {
    const success = await this.smartClick(
      this.selectors.loginButton,
      'click on the login button'
    );
    
    if (!success) {
      throw new Error('Failed to click login button');
    }
    
    await this.sleep(2000);
  }
  
  /**
   * Check if login was successful
   * @returns True if logged in
   */
  private async isLoginSuccessful(): Promise<boolean> {
    const currentUrl = this.page.url();
    const hasMenu = await this.page.locator(this.selectors.menuIndicator[0]).count() > 0;
    
    return !currentUrl.includes('login') || hasMenu;
  }
  
  /**
   * Handle post-login popup
   */
  private async handlePostLoginPopup(): Promise<void> {
    this.logger.info('处理登录后弹窗');
    await this.sleep(1000);
    await this.popupHandler.closePopup();
  }
  
  /**
   * Recognize captcha using AI
   * @returns Captcha code
   */
  private async recognizeCaptcha(): Promise<string> {
    this.logger.info('AI 识别验证码');
    const captchaCode = await this.aiQuery('What is the text/code shown in the captcha image?');
    this.logger.info(`识别到的验证码: ${captchaCode}`);
    return captchaCode;
  }
  
  /**
   * Fill captcha input
   * @param code Captcha code
   */
  private async fillCaptcha(code: string): Promise<void> {
    const captchaInput = this.page.locator(this.selectors.captchaInput[0]).first();
    await captchaInput.clear();
    await captchaInput.fill(code);
  }
  
  /**
   * Refresh captcha image
   */
  private async refreshCaptcha(): Promise<void> {
    try {
      await this.smartClick(
        this.selectors.captchaImage,
        'click on the captcha image to refresh'
      );
      await this.sleep(800);
    } catch {
      this.logger.warn('无法刷新验证码');
    }
  }
}
