# 设计文档: CMS 自动化测试框架

## 概述

本设计文档描述了一个基于 Playwright + Midscene + TypeScript 的企业级 CMS 自动化测试框架。该框架采用 Page Object Model (POM) 设计模式，将现有的单体脚本重构为模块化、可维护、可扩展的测试项目架构。框架支持验证码识别、视频录制、配置管理、报告生成和 CI/CD 集成。

核心目标是提供一个健壮的测试基础设施，使测试用例编写更简单，维护成本更低，同时支持团队协作和持续集成。

## 架构

```mermaid
graph TD
    A[测试用例 Tests] --> B[Page Objects]
    A --> C[工具函数 Utils]
    B --> D[基础页面 BasePage]
    B --> E[登录页面 LoginPage]
    B --> F[用户管理页面 UserManagementPage]
    C --> G[配置管理 ConfigManager]
    C --> H[重试机制 RetryHelper]
    C --> I[弹窗处理 PopupHandler]
    C --> J[视频录制 VideoRecorder]
    D --> K[Playwright Browser]
    D --> L[Midscene Agent]
    A --> M[测试报告 Reports]
    A --> N[CI/CD Pipeline]
```

## 主要工作流程

```mermaid
sequenceDiagram
    participant Test as 测试用例
    participant Config as 配置管理
    participant Browser as 浏览器管理
    participant Login as 登录页面
    participant UserMgmt as 用户管理页面
    participant Report as 报告生成
    
    Test->>Config: 加载配置
    Test->>Browser: 初始化浏览器(带视频录制)
    Test->>Login: 执行登录
    Login->>Login: 识别验证码(AI)
    Login->>Login: 重试机制
    Login-->>Test: 登录成功
    Test->>UserMgmt: 导航到用户管理
    Test->>UserMgmt: 搜索用户
    Test->>UserMgmt: 修改用户信息
    Test->>UserMgmt: 保存修改
    UserMgmt-->>Test: 操作完成
    Test->>Browser: 关闭浏览器
    Test->>Report: 生成测试报告


## 组件和接口

### 组件 1: BasePage (基础页面类)

**目的**: 提供所有页面对象的基础功能，封装 Playwright 和 Midscene 的通用操作

**接口**:
```typescript
abstract class BasePage {
  protected page: Page;
  protected agent: PlaywrightAgent;
  protected config: TestConfig;
  
  constructor(page: Page, agent: PlaywrightAgent, config: TestConfig);
  
  // 导航
  async goto(url: string, options?: NavigationOptions): Promise<void>;
  
  // 元素操作
  async click(selector: string, options?: ClickOptions): Promise<void>;
  async fill(selector: string, value: string): Promise<void>;
  async getText(selector: string): Promise<string>;
  async isVisible(selector: string, timeout?: number): Promise<boolean>;
  
  // 智能操作（带重试和多选择器）
  async smartClick(selectors: string[], fallbackAI?: string): Promise<boolean>;
  async smartFill(selectors: string[], value: string, fallbackAI?: string): Promise<boolean>;
  
  // 等待
  async waitForSelector(selector: string, options?: WaitOptions): Promise<void>;
  async waitForNavigation(options?: NavigationOptions): Promise<void>;
  async sleep(ms: number): Promise<void>;
  
  // AI 辅助操作
  async aiAct(instruction: string): Promise<void>;
  async aiQuery(question: string): Promise<string>;
  
  // 截图
  async screenshot(name: string): Promise<void>;
}
```

**职责**:
- 封装 Playwright 和 Midscene API
- 提供智能元素定位（多选择器 + AI 降级）
- 统一错误处理和日志记录
- 提供截图和调试功能

### 组件 2: LoginPage (登录页面)

**目的**: 处理 CMS 登录流程，包括验证码识别和重试机制

**接口**:
```typescript
class LoginPage extends BasePage {
  // 页面元素选择器
  private readonly selectors = {
    passwordLoginTab: 'text=密码登陆',
    usernameInput: ['input[placeholder*="用户名"]', 'input[type="text"]'],
    passwordInput: ['input[placeholder*="密码"]', 'input[type="password"]'],
    captchaInput: ['input[placeholder*="验证码"]', 'input.captcha-input'],
    captchaImage: ['img[src*="captcha"]', '.captcha-img'],
    loginButton: ['button:has-text("登录")', 'button[type="submit"]'],
    menuIndicator: ['.menu', '.sidebar', 'nav']
  };
  
  // 登录方法
  async login(username: string, password: string, maxRetries?: number): Promise<boolean>;
  
  // 内部方法
  private async switchToPasswordLogin(): Promise<void>;
  private async fillCredentials(username: string, password: string): Promise<void>;
  private async hasCaptcha(): Promise<boolean>;
  private async recognizeCaptcha(): Promise<string>;
  private async fillCaptcha(code: string): Promise<void>;
  private async refreshCaptcha(): Promise<void>;
  private async submitLogin(): Promise<void>;
  private async isLoginSuccessful(): Promise<boolean>;
  private async handlePostLoginPopup(): Promise<void>;
}
```

**职责**:
- 执行登录流程
- AI 识别验证码
- 实现重试机制（最多 3 次）
- 处理登录后弹窗
- 验证登录状态

### 组件 3: UserManagementPage (用户管理页面)

**目的**: 处理用户管理相关操作（搜索、编辑、删除等）

**接口**:
```typescript
class UserManagementPage extends BasePage {
  // 页面元素选择器
  private readonly selectors = {
    searchInput: [
      'input[placeholder*="用户名"]',
      'input[placeholder*="姓名"]',
      'input[placeholder*="搜索"]',
      'input[name*="username"]'
    ],
    searchButton: [
      'button:has-text("搜索")',
      'button:has-text("查询")',
      'button[type="submit"]'
    ],
    tableRows: ['table tbody tr', '[role="table"] [role="row"]'],
    editButton: [
      'table tbody tr:first-child button:has-text("修改")',
      'table tbody tr button:has-text("编辑")'
    ],
    nicknameInput: [
      '.modal input[placeholder*="昵称"]',
      '.dialog input[name*="nickname"]',
      '.ant-modal input[placeholder*="昵称"]'
    ],
    confirmButton: [
      '.modal button:has-text("确定")',
      '.ant-modal-footer button.ant-btn-primary',
      '[role="dialog"] button:has-text("确认")'
    ]
  };
  
  // 导航到用户管理页面
  async navigateToUserManagement(): Promise<void>;
  
  // 搜索用户
  async searchUser(username: string): Promise<boolean>;
  
  // 编辑用户
  async editUser(username: string, updates: UserUpdateData): Promise<boolean>;
  
  // 修改昵称（追加时间戳）
  async updateNicknameWithTimestamp(username: string): Promise<boolean>;
  
  // 内部方法
  private async clickSystemManagement(): Promise<void>;
  private async clickUserManagement(): Promise<void>;
  private async waitForTableLoad(): Promise<void>;
  private async fillSearchInput(username: string): Promise<void>;
  private async clickSearchButton(): Promise<void>;
  private async hasSearchResults(): Promise<boolean>;
  private async clickEditButton(): Promise<void>;
  private async waitForEditModal(): Promise<void>;
  private async updateNicknameField(newValue: string): Promise<void>;
  private async clickConfirmButton(): Promise<void>;
}
```

**职责**:
- 导航到用户管理模块
- 搜索用户
- 编辑用户信息
- 处理编辑弹窗
- 验证操作结果

### 组件 4: PopupHandler (弹窗处理器)

**目的**: 统一处理各种弹窗、对话框、提示框

**接口**:
```typescript
class PopupHandler {
  private page: Page;
  
  constructor(page: Page);
  
  // 关闭弹窗
  async closePopup(options?: PopupCloseOptions): Promise<boolean>;
  
  // 检测弹窗
  async hasPopup(): Promise<boolean>;
  
  // 等待弹窗出现
  async waitForPopup(timeout?: number): Promise<boolean>;
  
  // 处理确认对话框
  async handleConfirmDialog(accept: boolean): Promise<void>;
  
  // 处理警告框
  async handleAlert(): Promise<string>;
  
  // 内部方法
  private async tryCloseBySelector(selectors: string[]): Promise<boolean>;
  private async tryCloseByEscape(): Promise<boolean>;
}
```

**职责**:
- 检测和关闭各种弹窗
- 处理浏览器原生对话框
- 支持多种关闭策略

### 组件 5: RetryHelper (重试助手)

**目的**: 提供通用的重试机制

**接口**:
```typescript
class RetryHelper {
  // 重试执行函数
  static async retry<T>(
    fn: () => Promise<T>,
    options: RetryOptions
  ): Promise<T>;
  
  // 重试直到条件满足
  static async retryUntil(
    fn: () => Promise<boolean>,
    options: RetryUntilOptions
  ): Promise<boolean>;
  
  // 带指数退避的重试
  static async retryWithBackoff<T>(
    fn: () => Promise<T>,
    options: BackoffOptions
  ): Promise<T>;
}

interface RetryOptions {
  maxRetries: number;
  delay?: number;
  onRetry?: (attempt: number, error: Error) => void;
  shouldRetry?: (error: Error) => boolean;
}

interface RetryUntilOptions {
  maxRetries: number;
  delay?: number;
  timeout?: number;
  onRetry?: (attempt: number) => void;
}

interface BackoffOptions extends RetryOptions {
  initialDelay: number;
  maxDelay: number;
  backoffFactor: number;
}
```

**职责**:
- 提供灵活的重试策略
- 支持自定义重试条件
- 支持指数退避算法
- 记录重试日志

### 组件 6: ConfigManager (配置管理器)

**目的**: 管理测试配置，支持多环境

**接口**:
```typescript
class ConfigManager {
  private config: TestConfig;
  
  // 加载配置
  static load(env?: string): ConfigManager;
  
  // 获取配置
  get<T>(key: string, defaultValue?: T): T;
  
  // 获取浏览器配置
  getBrowserConfig(): BrowserConfig;
  
  // 获取环境配置
  getEnvConfig(env: string): EnvironmentConfig;
  
  // 获取测试数据
  getTestData(key: string): any;
}

interface TestConfig {
  environments: {
    [key: string]: EnvironmentConfig;
  };
  browser: BrowserConfig;
  retry: RetryConfig;
  video: VideoConfig;
  screenshot: ScreenshotConfig;
  timeout: TimeoutConfig;
  testData: {
    [key: string]: any;
  };
}

interface EnvironmentConfig {
  baseUrl: string;
  credentials: {
    username: string;
    password: string;
  };
}

interface BrowserConfig {
  headless: boolean;
  viewport: { width: number; height: number };
  args: string[];
  slowMo?: number;
}

interface VideoConfig {
  enabled: boolean;
  dir: string;
  size: { width: number; height: number };
}
```

**职责**:
- 加载和解析配置文件
- 支持多环境配置（test、staging、prod）
- 管理敏感信息（通过 .env）
- 提供类型安全的配置访问

### 组件 7: BrowserManager (浏览器管理器)

**目的**: 管理浏览器实例的创建和销毁

**接口**:
```typescript
class BrowserManager {
  private browser: Browser | null;
  private context: BrowserContext | null;
  private page: Page | null;
  private agent: PlaywrightAgent | null;
  
  // 初始化浏览器
  async initialize(config: BrowserConfig, videoConfig?: VideoConfig): Promise<void>;
  
  // 获取页面和 Agent
  getPage(): Page;
  getAgent(): PlaywrightAgent;
  getContext(): BrowserContext;
  
  // 创建新页面
  async newPage(): Promise<Page>;
  
  // 关闭浏览器
  async close(): Promise<void>;
  
  // 截图
  async screenshot(name: string): Promise<string>;
}
```

**职责**:
- 创建和配置浏览器实例
- 管理浏览器上下文
- 配置视频录制
- 管理页面生命周期

### 组件 8: Logger (日志记录器)

**目的**: 统一的日志记录

**接口**:
```typescript
class Logger {
  private context: string;
  
  constructor(context: string);
  
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, error?: Error): void;
  debug(message: string, ...args: any[]): void;
  step(stepNumber: number, description: string): void;
  success(message: string): void;
  
  // 创建子日志器
  child(context: string): Logger;
}
```

**职责**:
- 格式化日志输出
- 支持不同日志级别
- 支持上下文标记
- 输出到控制台和文件


## 数据模型

### Model 1: TestConfig

```typescript
interface TestConfig {
  // 环境配置
  environments: {
    test: EnvironmentConfig;
    staging: EnvironmentConfig;
    prod: EnvironmentConfig;
  };
  
  // 浏览器配置
  browser: BrowserConfig;
  
  // 重试配置
  retry: RetryConfig;
  
  // 视频录制配置
  video: VideoConfig;
  
  // 截图配置
  screenshot: ScreenshotConfig;
  
  // 超时配置
  timeout: TimeoutConfig;
  
  // 测试数据
  testData: Record<string, any>;
}
```

**验证规则**:
- environments 必须至少包含一个环境配置
- browser.viewport 宽度和高度必须大于 0
- retry.maxRetries 必须大于等于 1
- video.dir 必须是有效路径

### Model 2: EnvironmentConfig

```typescript
interface EnvironmentConfig {
  // 基础 URL
  baseUrl: string;
  
  // 登录凭证
  credentials: {
    username: string;
    password: string;
  };
  
  // API 端点（可选）
  apiEndpoint?: string;
  
  // 环境特定配置
  features?: {
    [key: string]: boolean;
  };
}
```

**验证规则**:
- baseUrl 必须是有效的 URL
- credentials.username 和 password 不能为空

### Model 3: UserUpdateData

```typescript
interface UserUpdateData {
  nickname?: string;
  email?: string;
  phone?: string;
  role?: string;
  status?: 'active' | 'inactive';
  [key: string]: any;
}
```

**验证规则**:
- 至少包含一个更新字段
- email 必须符合邮箱格式（如果提供）
- phone 必须符合手机号格式（如果提供）

### Model 4: TestResult

```typescript
interface TestResult {
  testName: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  startTime: Date;
  endTime: Date;
  error?: Error;
  screenshots: string[];
  videoPath?: string;
  steps: TestStep[];
}

interface TestStep {
  stepNumber: number;
  description: string;
  status: 'passed' | 'failed';
  duration: number;
  screenshot?: string;
  error?: string;
}
```

**验证规则**:
- testName 不能为空
- duration 必须大于等于 0
- endTime 必须晚于 startTime

## 关键函数的形式化规范

### 函数 1: login()

```typescript
async login(username: string, password: string, maxRetries: number = 3): Promise<boolean>
```

**前置条件**:
- `username` 是非空字符串
- `password` 是非空字符串
- `maxRetries` 是正整数，范围 [1, 10]
- 页面已导航到登录页面
- Playwright Agent 已初始化

**后置条件**:
- 返回 `true` 当且仅当登录成功
- 如果返回 `true`，则页面 URL 不包含 "login" 或页面包含菜单元素
- 如果返回 `false`，则已重试 `maxRetries` 次
- 登录后的弹窗已被关闭
- 不修改输入参数

**循环不变式**:
- 在验证码重试循环中：已尝试次数 ≤ maxRetries
- 每次迭代后，验证码图片已刷新（如果登录失败）

### 函数 2: searchUser()

```typescript
async searchUser(username: string): Promise<boolean>
```

**前置条件**:
- `username` 是非空字符串
- 页面已在用户管理页面
- 用户列表表格已加载完成

**后置条件**:
- 返回 `true` 当且仅当搜索成功且有结果
- 如果返回 `true`，则表格中至少有一行数据
- 搜索输入框的值为 `username`
- 不修改输入参数

**循环不变式**: N/A（无循环）

### 函数 3: smartClick()

```typescript
async smartClick(selectors: string[], fallbackAI?: string): Promise<boolean>
```

**前置条件**:
- `selectors` 是非空数组
- 每个选择器是有效的 CSS 选择器字符串
- 如果 `fallbackAI` 提供，则是非空字符串

**后置条件**:
- 返回 `true` 当且仅当成功点击了某个元素
- 如果返回 `true`，则至少一个选择器匹配到可见元素或 AI 操作成功
- 按照 `selectors` 数组顺序尝试
- 如果所有选择器失败且提供了 `fallbackAI`，则尝试 AI 操作
- 不修改输入参数

**循环不变式**:
- 在选择器遍历循环中：所有之前的选择器都未找到可见元素
- 循环索引 i 满足：0 ≤ i < selectors.length

### 函数 4: retry()

```typescript
static async retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T>
```

**前置条件**:
- `fn` 是有效的异步函数
- `options.maxRetries` 是正整数
- `options.delay` 是非负数（如果提供）
- `options.shouldRetry` 是有效的判断函数（如果提供）

**后置条件**:
- 返回 `fn()` 的成功结果，或抛出最后一次失败的错误
- 最多调用 `fn()` 共 `maxRetries + 1` 次（初始尝试 + 重试）
- 每次重试之间等待 `options.delay` 毫秒
- 如果 `options.onRetry` 提供，则每次重试时调用
- 如果 `options.shouldRetry` 返回 `false`，则立即停止重试

**循环不变式**:
- 在重试循环中：已尝试次数 ≤ maxRetries + 1
- 每次迭代前，上一次尝试失败
- 如果 shouldRetry 返回 false，则循环终止

## 算法伪代码

### 主要算法 1: 用户登录流程

```typescript
async function loginWorkflow(
  page: Page,
  agent: PlaywrightAgent,
  username: string,
  password: string,
  maxRetries: number
): Promise<boolean> {
  // 前置条件断言
  assert(username !== '' && password !== '');
  assert(maxRetries >= 1 && maxRetries <= 10);
  
  // 步骤 1: 导航到登录页面
  await page.goto(LOGIN_URL);
  
  // 步骤 2: 切换到密码登录
  await clickPasswordLoginTab(page);
  
  // 步骤 3: 填写用户名和密码
  await fillCredentials(page, username, password);
  
  // 步骤 4: 检查是否需要验证码
  const needsCaptcha = await hasCaptcha(page);
  
  if (!needsCaptcha) {
    // 无验证码，直接登录
    await submitLogin(page);
    const success = await isLoginSuccessful(page);
    
    if (success) {
      await handlePostLoginPopup(page);
      return true;
    }
  }
  
  // 步骤 5: 验证码识别和重试循环
  let attempt = 0;
  
  while (attempt < maxRetries) {
    // 循环不变式：attempt < maxRetries
    assert(attempt < maxRetries);
    
    attempt++;
    console.log(`登录尝试 ${attempt}/${maxRetries}`);
    
    try {
      // 5.1: AI 识别验证码
      const captchaCode = await agent.aiString(
        'What is the text/code shown in the captcha image?'
      );
      
      // 5.2: 填写验证码
      await fillCaptcha(page, captchaCode);
      
      // 5.3: 提交登录
      await submitLogin(page);
      await sleep(2000);
      
      // 5.4: 检查登录状态
      const success = await isLoginSuccessful(page);
      
      if (success) {
        await handlePostLoginPopup(page);
        assert(await isLoginSuccessful(page));
        return true;
      }
      
      // 5.5: 登录失败，刷新验证码
      if (attempt < maxRetries) {
        await refreshCaptcha(page);
        await sleep(800);
      }
      
    } catch (error) {
      console.error(`尝试 ${attempt} 失败:`, error);
      if (attempt >= maxRetries) {
        throw error;
      }
    }
  }
  
  // 后置条件：所有重试都失败
  assert(attempt === maxRetries);
  return false;
}
```

**前置条件**:
- page 和 agent 已初始化
- username 和 password 非空
- maxRetries ∈ [1, 10]

**后置条件**:
- 返回 true ⟹ 登录成功且弹窗已关闭
- 返回 false ⟹ 已重试 maxRetries 次且全部失败

**循环不变式**:
- attempt < maxRetries 在循环体开始时成立
- 每次迭代后，验证码已刷新（如果未成功）

### 主要算法 2: 智能元素点击

```typescript
async function smartClick(
  page: Page,
  agent: PlaywrightAgent,
  selectors: string[],
  fallbackAI?: string
): Promise<boolean> {
  // 前置条件断言
  assert(selectors.length > 0);
  assert(selectors.every(s => typeof s === 'string' && s.length > 0));
  
  // 步骤 1: 遍历选择器列表
  for (let i = 0; i < selectors.length; i++) {
    // 循环不变式：所有 j < i 的选择器都未找到可见元素
    const selector = selectors[i];
    
    try {
      // 1.1: 定位元素
      const element = page.locator(selector).first();
      
      // 1.2: 检查可见性
      const isVisible = await element.isVisible({ timeout: 2000 });
      
      if (isVisible) {
        // 1.3: 点击元素
        await element.click({ timeout: 2000 });
        console.log(`✓ 点击成功，选择器: ${selector}`);
        
        // 后置条件：成功点击
        return true;
      }
    } catch (error) {
      // 继续尝试下一个选择器
      continue;
    }
  }
  
  // 步骤 2: 所有选择器失败，尝试 AI 降级
  if (fallbackAI) {
    try {
      await agent.aiAct(fallbackAI);
      console.log(`✓ AI 操作成功: ${fallbackAI}`);
      return true;
    } catch (error) {
      console.error('AI 操作失败:', error);
      return false;
    }
  }
  
  // 后置条件：所有尝试都失败
  return false;
}
```

**前置条件**:
- selectors 是非空数组
- 所有选择器都是有效的 CSS 选择器字符串
- page 和 agent 已初始化

**后置条件**:
- 返回 true ⟹ 至少一个选择器成功或 AI 操作成功
- 返回 false ⟹ 所有选择器和 AI 操作都失败
- 选择器按顺序尝试

**循环不变式**:
- 对于所有 j < i，selectors[j] 未找到可见元素
- i ∈ [0, selectors.length]

### 主要算法 3: 重试机制

```typescript
async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  // 前置条件断言
  assert(typeof fn === 'function');
  assert(options.maxRetries >= 1);
  assert(!options.delay || options.delay >= 0);
  
  let lastError: Error;
  let attempt = 0;
  
  // 初始尝试 + 重试循环
  while (attempt <= options.maxRetries) {
    // 循环不变式：attempt ≤ maxRetries
    assert(attempt <= options.maxRetries);
    
    try {
      // 执行函数
      const result = await fn();
      
      // 成功，返回结果
      return result;
      
    } catch (error) {
      lastError = error as Error;
      attempt++;
      
      // 检查是否应该继续重试
      if (options.shouldRetry && !options.shouldRetry(lastError)) {
        console.log('shouldRetry 返回 false，停止重试');
        throw lastError;
      }
      
      // 检查是否还有重试机会
      if (attempt > options.maxRetries) {
        console.error(`重试 ${options.maxRetries} 次后仍然失败`);
        throw lastError;
      }
      
      // 调用重试回调
      if (options.onRetry) {
        options.onRetry(attempt, lastError);
      }
      
      // 等待后重试
      if (options.delay) {
        await sleep(options.delay);
      }
    }
  }
  
  // 后置条件：所有尝试都失败
  assert(attempt > options.maxRetries);
  throw lastError!;
}
```

**前置条件**:
- fn 是有效的异步函数
- options.maxRetries ≥ 1
- options.delay ≥ 0（如果提供）

**后置条件**:
- 返回值 ⟹ fn() 成功执行
- 抛出异常 ⟹ 已尝试 maxRetries + 1 次且全部失败
- 每次重试之间等待 delay 毫秒

**循环不变式**:
- attempt ≤ maxRetries 在循环开始时成立
- 每次迭代前，上一次尝试失败
- 如果 shouldRetry 返回 false，循环终止

## 示例用法

### 示例 1: 基本测试用例

```typescript
import { test, expect } from '@playwright/test';
import { BrowserManager } from './utils/BrowserManager';
import { ConfigManager } from './utils/ConfigManager';
import { LoginPage } from './pages/LoginPage';
import { UserManagementPage } from './pages/UserManagementPage';

test.describe('CMS 用户管理测试', () => {
  let browserManager: BrowserManager;
  let loginPage: LoginPage;
  let userManagementPage: UserManagementPage;
  let config: ConfigManager;
  
  test.beforeAll(async () => {
    // 加载配置
    config = ConfigManager.load('test');
    
    // 初始化浏览器
    browserManager = new BrowserManager();
    await browserManager.initialize(
      config.getBrowserConfig(),
      config.get('video')
    );
    
    // 初始化页面对象
    const page = browserManager.getPage();
    const agent = browserManager.getAgent();
    
    loginPage = new LoginPage(page, agent, config);
    userManagementPage = new UserManagementPage(page, agent, config);
  });
  
  test.afterAll(async () => {
    await browserManager.close();
  });
  
  test('修改用户昵称', async () => {
    // 步骤 1: 登录
    const envConfig = config.getEnvConfig('test');
    const loginSuccess = await loginPage.login(
      envConfig.credentials.username,
      envConfig.credentials.password
    );
    expect(loginSuccess).toBe(true);
    
    // 步骤 2: 导航到用户管理
    await userManagementPage.navigateToUserManagement();
    
    // 步骤 3: 搜索用户
    const username = '子游-自动化专属';
    const searchSuccess = await userManagementPage.searchUser(username);
    expect(searchSuccess).toBe(true);
    
    // 步骤 4: 修改昵称（追加时间戳）
    const updateSuccess = await userManagementPage.updateNicknameWithTimestamp(username);
    expect(updateSuccess).toBe(true);
  });
});
```

### 示例 2: 使用重试机制

```typescript
import { RetryHelper } from './utils/RetryHelper';
import { Logger } from './utils/Logger';

const logger = new Logger('TestCase');

// 带重试的操作
const result = await RetryHelper.retry(
  async () => {
    return await userManagementPage.searchUser('子游-自动化专属');
  },
  {
    maxRetries: 3,
    delay: 1000,
    onRetry: (attempt, error) => {
      logger.warn(`搜索失败，第 ${attempt} 次重试`, error);
    },
    shouldRetry: (error) => {
      // 只在网络错误时重试
      return error.message.includes('timeout') || 
             error.message.includes('network');
    }
  }
);
```

### 示例 3: 配置管理

```typescript
// config/test.config.ts
export const testConfig: TestConfig = {
  environments: {
    test: {
      baseUrl: 'https://cms-test.colff.team/',
      credentials: {
        username: process.env.TEST_USERNAME || '子游-所有角色',
        password: process.env.TEST_PASSWORD || '66666'
      }
    },
    staging: {
      baseUrl: 'https://cms-staging.ffff.team/',
      credentials: {
        username: process.env.STAGING_USERNAME || '',
        password: process.env.STAGING_PASSWORD || ''
      }
    }
  },
  browser: {
    headless: process.env.CI === 'true',
    viewport: { width: 1280, height: 768 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  },
  retry: {
    maxRetries: 3,
    delay: 1000
  },
  video: {
    enabled: true,
    dir: 'test-results/videos',
    size: { width: 1280, height: 768 }
  },
  screenshot: {
    enabled: true,
    dir: 'test-results/screenshots',
    onFailure: true
  },
  timeout: {
    default: 30000,
    navigation: 60000,
    action: 10000
  },
  testData: {
    searchUsername: '子游-自动化专属'
  }
};

// 使用配置
const config = ConfigManager.load('test');
const baseUrl = config.get('environments.test.baseUrl');
const maxRetries = config.get('retry.maxRetries', 3);
```

### 示例 4: Page Object 实现

```typescript
// pages/UserManagementPage.ts
export class UserManagementPage extends BasePage {
  async updateNicknameWithTimestamp(username: string): Promise<boolean> {
    const logger = new Logger('UserManagementPage');
    
    try {
      // 1. 点击编辑按钮
      logger.step(1, '点击编辑按钮');
      const editClicked = await this.smartClick(
        this.selectors.editButton,
        'click on the edit button in the first row'
      );
      
      if (!editClicked) {
        logger.error('未找到编辑按钮');
        return false;
      }
      
      // 2. 等待编辑弹窗
      logger.step(2, '等待编辑弹窗');
      await this.waitForSelector('.modal, .dialog, [role="dialog"]');
      await this.sleep(1000);
      
      // 3. 生成新昵称
      const now = new Date();
      const timeString = `${now.getHours()}点${now.getMinutes()}分`;
      const newNickname = `${username}${timeString}`;
      
      logger.info(`新昵称: ${newNickname}`);
      
      // 4. 填写昵称
      logger.step(3, '填写昵称');
      const fillSuccess = await this.smartFill(
        this.selectors.nicknameInput,
        newNickname,
        `fill the nickname field with "${newNickname}"`
      );
      
      if (!fillSuccess) {
        logger.error('未找到昵称输入框');
        return false;
      }
      
      // 5. 点击确定
      logger.step(4, '点击确定按钮');
      const confirmClicked = await this.smartClick(
        this.selectors.confirmButton,
        'click on the confirm button in the modal'
      );
      
      if (!confirmClicked) {
        logger.error('未找到确定按钮');
        return false;
      }
      
      await this.sleep(2000);
      logger.success('昵称修改成功');
      
      return true;
      
    } catch (error) {
      logger.error('修改昵称失败', error as Error);
      await this.screenshot('update-nickname-error');
      return false;
    }
  }
}
```


## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的形式化陈述。属性是人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性 1: 登录幂等性

*对于任意*有效的用户名和密码，多次调用 login() 应该产生相同的结果（假设账号状态未变化）

**验证需求: 需求 1.1**

### 属性 2: 验证码识别重试上限

*对于任意*登录尝试，如果验证码识别失败，系统应该最多重试 3 次，不超过此限制

**验证需求: 需求 1.3**

### 属性 3: 登录后弹窗自动关闭

*对于任意*成功的登录操作，如果出现弹窗，系统应该自动关闭弹窗并继续执行

**验证需求: 需求 1.4**

### 属性 4: 搜索结果一致性

*对于任意*用户名，在数据未变化的情况下，多次搜索应该返回相同的结果

**验证需求: 需求 2.2**

### 属性 5: 智能点击选择器顺序

*对于任意*选择器数组，smartClick 应该按照数组顺序依次尝试每个选择器，直到成功或全部失败

**验证需求: 需求 3.1**

### 属性 6: AI 降级策略

*对于任意*元素定位操作，如果所有预定义选择器都失败且提供了 AI 降级指令，系统应该尝试使用 AI 定位

**验证需求: 需求 3.2**

### 属性 7: 定位失败截图保存

*对于任意*失败的元素定位操作，系统应该截图保存当前页面状态并返回 false

**验证需求: 需求 3.5**

### 属性 8: 重试次数保证

*对于任意*操作和配置的 maxRetries，重试机制应该最多执行 maxRetries + 1 次（初始尝试 + 重试）

**验证需求: 需求 4.1, 4.2, 4.7**

### 属性 9: 重试延迟一致性

*对于任意*配置的重试延迟时间，每次重试之间的实际延迟应该接近配置值（允许合理误差）

**验证需求: 需求 4.3**

### 属性 10: 指数退避增长

*对于任意*使用指数退避策略的重试，每次重试的延迟应该按照退避因子指数增长，直到达到最大延迟

**验证需求: 需求 4.4**

### 属性 11: 重试回调调用

*对于任意*重试操作，如果提供了 onRetry 回调函数，系统应该在每次重试时调用该回调

**验证需求: 需求 4.5**

### 属性 12: 自定义重试条件

*对于任意*提供了 shouldRetry 函数的重试操作，如果该函数返回 false，系统应该立即停止重试

**验证需求: 需求 4.6**

### 属性 13: 弹窗检测和关闭

*对于任意*页面状态，如果存在模态弹窗、对话框或提示框，系统应该能够检测并尝试关闭

**验证需求: 需求 5.1, 5.2**

### 属性 14: 原生对话框处理

*对于任意*浏览器原生的 alert、confirm、prompt 对话框，系统应该能够正确处理

**验证需求: 需求 5.3, 5.4**

### 属性 15: 环境配置加载

*对于任意*环境参数（test、staging、prod），ConfigManager 应该加载对应的环境配置

**验证需求: 需求 6.2**

### 属性 16: 环境变量读取

*对于任意*在环境变量中定义的敏感信息，系统应该能够正确读取并使用

**验证需求: 需求 6.3**

### 属性 17: 配置默认值

*对于任意*未提供的配置项，系统应该使用预定义的默认值

**验证需求: 需求 6.5**

### 属性 18: 配置验证

*对于任意*无效的配置（如错误的 URL 格式、缺失的必填字段），系统应该在加载时检测并报错

**验证需求: 需求 6.6**

### 属性 19: 配置不可变性

*对于任意*环境，多次加载配置应该返回相同的配置值（配置应该是不可变的）

**验证需求: 需求 6.4**

### 属性 20: 视频录制文件创建

*对于任意*启用视频录制的测试，系统应该在测试执行时创建视频文件

**验证需求: 需求 7.2**

### 属性 21: 视频保存策略

*对于任意*配置的视频保存策略（总是保存、仅失败时保存），系统应该按照策略决定是否保留视频文件

**验证需求: 需求 7.3**

### 属性 22: 截图文件创建

*对于任意*测试失败或手动触发的截图操作，系统应该创建包含时间戳和测试名称的截图文件

**验证需求: 需求 7.5, 7.6**

### 属性 23: 日志格式完整性

*对于任意*日志记录，输出应该包含时间戳、日志级别和上下文信息

**验证需求: 需求 8.2**

### 属性 24: 日志脱敏

*对于任意*包含敏感信息（密码、token）的日志，系统应该自动脱敏这些信息

**验证需求: 需求 8.4, 14.2**

### 属性 25: 日志上下文隔离

*对于任意*两个不同的 Logger 实例，它们的日志上下文应该是独立的，互不影响

**验证需求: 需求 8.3**

### 属性 26: 测试报告生成

*对于任意*测试执行，系统应该自动生成包含测试名称、状态、执行时间的报告

**验证需求: 需求 10.1, 10.2**

### 属性 27: 失败报告详细信息

*对于任意*失败的测试，报告应该包含错误信息、堆栈跟踪、截图和视频链接

**验证需求: 需求 10.3, 10.4**

### 属性 28: CI 环境检测

*对于任意*设置了 CI 环境变量的运行环境，系统应该自动使用 CI 特定的配置（如 headless 模式）

**验证需求: 需求 11.1, 11.4**

### 属性 29: 测试退出码

*对于任意*测试执行，如果所有测试通过，退出码应该为 0；如果有测试失败，退出码应该为非 0

**验证需求: 需求 11.2**

### 属性 30: 并行执行

*对于任意*配置了并行执行的测试套件，多个测试应该能够同时运行而不互相干扰

**验证需求: 需求 11.3, 13.1**

### 属性 31: 错误信息完整性

*对于任意*发生的错误，系统应该捕获并记录详细的错误信息，包括错误类型、消息和堆栈跟踪

**验证需求: 需求 12.1**

### 属性 32: 网络超时重试

*对于任意*网络超时错误，系统应该根据配置决定是否重试操作

**验证需求: 需求 12.4**

### 属性 33: 配置错误阻止执行

*对于任意*缺失或格式错误的配置文件，系统应该阻止测试执行并提供明确的错误提示

**验证需求: 需求 12.5**

### 属性 34: 失败状态保存

*对于任意*失败的测试，系统应该保存失败时的页面状态（HTML、截图、视频）

**验证需求: 需求 12.6**

### 属性 35: 智能等待替代固定延迟

*对于任意*需要等待的操作，系统应该优先使用条件等待（waitForSelector）而非固定延迟（sleep）

**验证需求: 需求 13.2**

### 属性 36: 浏览器上下文复用

*对于任意*配置了上下文复用的测试套件，多个测试应该能够共享同一浏览器上下文

**验证需求: 需求 13.3**

### 属性 37: 配置缓存

*对于任意*环境配置，第一次加载后应该被缓存，后续加载应该直接使用缓存而不重新读取文件

**验证需求: 需求 13.4**

### 属性 38: 敏感信息不硬编码

*对于任意*敏感信息（用户名、密码、token），代码中不应该包含硬编码的值，应该从环境变量读取

**验证需求: 需求 14.1**

### 属性 39: 测试数据加载

*对于任意*在配置文件中定义的测试数据，系统应该能够正确加载并提供访问接口

**验证需求: 需求 16.1**

### 属性 40: 环境特定测试数据

*对于任意*环境，系统应该加载该环境特定的测试数据，不同环境的测试数据应该是独立的

**验证需求: 需求 16.3**

### 属性 41: 外部文件数据加载

*对于任意*外部数据文件（JSON、CSV），系统应该能够正确解析并加载数据

**验证需求: 需求 16.4**

### 属性 42: 测试数据验证

*对于任意*无效的测试数据，系统应该在测试开始前验证并报错，不应该开始执行测试

**验证需求: 需求 16.6**

### 属性 43: 多浏览器支持

*对于任意*支持的浏览器类型（Chromium、Firefox、WebKit），系统应该能够在该浏览器中运行测试

**验证需求: 需求 17.1, 17.3**

### 属性 44: 浏览器启动参数

*对于任意*配置的浏览器启动参数，系统应该在启动浏览器时应用这些参数

**验证需求: 需求 17.4**

### 属性 45: 视口大小配置

*对于任意*配置的视口大小，浏览器窗口应该使用该尺寸

**验证需求: 需求 17.5**

### 属性 46: 浏览器类型报告

*对于任意*在特定浏览器中运行的测试，报告应该明确标识浏览器类型

**验证需求: 需求 17.6**

### 属性 47: Debug 模式详细日志

*对于任意*在 debug 模式下运行的测试，系统应该输出详细的执行步骤日志

**验证需求: 需求 18.1**

### 属性 48: SlowMo 模式减速

*对于任意*配置了 slowMo 的测试，操作执行速度应该被减慢指定的毫秒数

**验证需求: 需求 18.2**

### 属性 49: 失败暂停

*对于任意*配置了失败暂停的测试，当测试失败时浏览器应该保持打开状态

**验证需求: 需求 18.3**

### 属性 50: 错误消息包含上下文

*对于任意*操作错误，错误消息应该包含操作的选择器和参数信息

**验证需求: 需求 18.6**

## 错误处理

### 错误场景 1: 验证码识别失败

**条件**: AI 无法正确识别验证码，或识别结果不正确

**响应**:
- 记录识别失败日志
- 刷新验证码图片
- 重试识别（最多 3 次）
- 如果所有重试都失败，返回登录失败

**恢复**:
- 用户可以手动介入
- 系统记录失败原因供后续分析
- 可选：发送通知给测试负责人

### 错误场景 2: 元素定位失败

**条件**: 所有选择器都无法找到目标元素

**响应**:
- 按顺序尝试所有预定义选择器
- 如果提供了 AI 降级指令，尝试 AI 操作
- 截图保存当前页面状态
- 记录详细错误日志（包括尝试的选择器）

**恢复**:
- 如果是临时性问题（如页面加载慢），重试可能成功
- 如果是页面结构变化，需要更新选择器配置
- 测试标记为失败，生成详细报告

### 错误场景 3: 网络超时

**条件**: 页面导航或 API 请求超时

**响应**:
- 捕获超时异常
- 记录超时时的 URL 和操作
- 根据配置决定是否重试
- 截图保存超时时的页面状态

**恢复**:
- 使用指数退避策略重试
- 如果多次重试失败，标记测试为失败
- 记录网络状况供后续分析

### 错误场景 4: 弹窗未关闭

**条件**: 登录后或操作后的弹窗无法关闭

**响应**:
- 尝试多种关闭策略（按钮、ESC 键、点击遮罩）
- 记录弹窗的 HTML 结构
- 如果无法关闭，继续执行后续操作
- 截图保存弹窗状态

**恢复**:
- 某些弹窗可能不影响后续操作
- 如果影响操作，测试会在后续步骤失败
- 更新弹窗关闭策略配置

### 错误场景 5: 配置文件缺失或格式错误

**条件**: 配置文件不存在或 JSON 格式错误

**响应**:
- 抛出明确的配置错误异常
- 提示缺失的配置项
- 提供配置文件示例
- 阻止测试执行

**恢复**:
- 用户需要修复配置文件
- 提供配置验证工具
- 文档中提供配置模板

### 错误场景 6: 浏览器崩溃

**条件**: Playwright 浏览器进程意外终止

**响应**:
- 捕获浏览器崩溃事件
- 保存崩溃日志和视频
- 记录崩溃时的测试状态
- 清理资源

**恢复**:
- 重新启动浏览器
- 从失败的测试用例重新开始
- 如果频繁崩溃，检查系统资源

## 测试策略

### 单元测试方法

**目标**: 测试各个工具类和辅助函数的正确性

**测试框架**: Jest 或 Vitest

**覆盖范围**:
- ConfigManager: 配置加载、解析、默认值
- RetryHelper: 重试逻辑、退避策略、错误处理
- PopupHandler: 弹窗检测、关闭策略
- Logger: 日志格式化、级别过滤
- 工具函数: sleep、时间格式化、字符串处理

**示例测试用例**:
```typescript
describe('RetryHelper', () => {
  test('应该在成功时立即返回', async () => {
    let callCount = 0;
    const fn = async () => {
      callCount++;
      return 'success';
    };
    
    const result = await RetryHelper.retry(fn, { maxRetries: 3 });
    
    expect(result).toBe('success');
    expect(callCount).toBe(1);
  });
  
  test('应该重试指定次数', async () => {
    let callCount = 0;
    const fn = async () => {
      callCount++;
      if (callCount < 3) {
        throw new Error('Failed');
      }
      return 'success';
    };
    
    const result = await RetryHelper.retry(fn, { maxRetries: 3, delay: 100 });
    
    expect(result).toBe('success');
    expect(callCount).toBe(3);
  });
  
  test('应该在达到最大重试次数后抛出错误', async () => {
    const fn = async () => {
      throw new Error('Always fails');
    };
    
    await expect(
      RetryHelper.retry(fn, { maxRetries: 2, delay: 100 })
    ).rejects.toThrow('Always fails');
  });
});
```

### 属性测试方法

**目标**: 验证系统的通用属性和不变式

**测试库**: fast-check (JavaScript/TypeScript 的属性测试库)

**测试属性**:
1. 登录幂等性：相同凭证多次登录结果一致
2. 搜索结果稳定性：相同查询返回相同结果
3. 重试次数保证：不超过最大重试次数
4. 配置不可变性：配置加载后不被修改
5. 选择器顺序性：按顺序尝试选择器

**示例属性测试**:
```typescript
import fc from 'fast-check';

describe('Property-Based Tests', () => {
  test('重试次数不应超过 maxRetries + 1', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10 }), // maxRetries
        async (maxRetries) => {
          let executionCount = 0;
          const fn = async () => {
            executionCount++;
            throw new Error('Always fails');
          };
          
          try {
            await RetryHelper.retry(fn, { maxRetries, delay: 0 });
          } catch (error) {
            // 预期会失败
          }
          
          return executionCount <= maxRetries + 1;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  test('配置值应该保持不变', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('test', 'staging', 'prod'),
        fc.string(),
        async (env, key) => {
          const config1 = ConfigManager.load(env);
          const value1 = config1.get(key);
          
          const config2 = ConfigManager.load(env);
          const value2 = config2.get(key);
          
          return value1 === value2;
        }
      ),
      { numRuns: 50 }
    );
  });
});
```

### 集成测试方法

**目标**: 测试完整的业务流程和页面对象交互

**测试框架**: Playwright Test

**测试场景**:
1. 完整登录流程（包括验证码）
2. 用户搜索和编辑流程
3. 多页面导航流程
4. 错误恢复流程
5. 并发测试执行

**示例集成测试**:
```typescript
import { test, expect } from '@playwright/test';

test.describe('用户管理集成测试', () => {
  test('完整的用户编辑流程', async ({ page }) => {
    const config = ConfigManager.load('test');
    const agent = new PlaywrightAgent(page);
    
    // 1. 登录
    const loginPage = new LoginPage(page, agent, config);
    const envConfig = config.getEnvConfig('test');
    
    await test.step('登录系统', async () => {
      const success = await loginPage.login(
        envConfig.credentials.username,
        envConfig.credentials.password
      );
      expect(success).toBe(true);
    });
    
    // 2. 导航到用户管理
    const userMgmtPage = new UserManagementPage(page, agent, config);
    
    await test.step('导航到用户管理', async () => {
      await userMgmtPage.navigateToUserManagement();
      await expect(page).toHaveURL(/user-management/);
    });
    
    // 3. 搜索用户
    const username = config.get('testData.searchUsername');
    
    await test.step('搜索用户', async () => {
      const success = await userMgmtPage.searchUser(username);
      expect(success).toBe(true);
    });
    
    // 4. 修改昵称
    await test.step('修改用户昵称', async () => {
      const success = await userMgmtPage.updateNicknameWithTimestamp(username);
      expect(success).toBe(true);
    });
  });
  
  test('错误处理：搜索不存在的用户', async ({ page }) => {
    const config = ConfigManager.load('test');
    const agent = new PlaywrightAgent(page);
    
    // 登录
    const loginPage = new LoginPage(page, agent, config);
    await loginPage.login(
      config.getEnvConfig('test').credentials.username,
      config.getEnvConfig('test').credentials.password
    );
    
    // 搜索不存在的用户
    const userMgmtPage = new UserManagementPage(page, agent, config);
    await userMgmtPage.navigateToUserManagement();
    
    const success = await userMgmtPage.searchUser('不存在的用户名_' + Date.now());
    expect(success).toBe(false);
  });
});
```

### 测试覆盖率目标

- 单元测试覆盖率：≥ 80%
- 集成测试覆盖率：核心业务流程 100%
- 属性测试：至少 5 个关键属性
- E2E 测试：主要用户场景 100%

## 性能考虑

### 1. 并行测试执行

**策略**: 使用 Playwright 的 worker 机制并行运行测试

**配置**:
```typescript
// playwright.config.ts
export default {
  workers: process.env.CI ? 2 : 4,
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
};
```

**优势**:
- 减少总测试时间
- 提高 CI/CD 效率
- 充分利用多核 CPU

### 2. 智能等待策略

**问题**: 固定的 sleep() 延迟浪费时间

**解决方案**:
- 优先使用 Playwright 的自动等待机制
- 使用 waitForSelector() 替代固定延迟
- 实现智能轮询等待

**示例**:
```typescript
// 不好的做法
await page.click('button');
await sleep(2000); // 固定等待

// 好的做法
await page.click('button');
await page.waitForSelector('.success-message', { timeout: 5000 });
```

### 3. 资源复用

**策略**: 在测试套件中复用浏览器上下文

**实现**:
```typescript
test.describe.configure({ mode: 'serial' });

let sharedContext: BrowserContext;

test.beforeAll(async ({ browser }) => {
  sharedContext = await browser.newContext();
});

test.afterAll(async () => {
  await sharedContext.close();
});
```

**优势**:
- 减少浏览器启动开销
- 保持登录状态
- 加快测试执行

### 4. 选择性视频录制

**策略**: 只在失败时录制视频

**配置**:
```typescript
export default {
  use: {
    video: process.env.CI ? 'retain-on-failure' : 'on',
  },
};
```

**优势**:
- 节省磁盘空间
- 减少 I/O 开销
- 保留关键调试信息

### 5. 缓存和预加载

**策略**: 缓存常用数据和配置

**实现**:
```typescript
class ConfigManager {
  private static cache: Map<string, TestConfig> = new Map();
  
  static load(env: string): ConfigManager {
    if (this.cache.has(env)) {
      return new ConfigManager(this.cache.get(env)!);
    }
    
    const config = this.loadFromFile(env);
    this.cache.set(env, config);
    return new ConfigManager(config);
  }
}
```

## 安全考虑

### 1. 凭证管理

**问题**: 避免在代码中硬编码敏感信息

**解决方案**:
- 使用环境变量存储凭证
- 使用 .env 文件（不提交到版本控制）
- 在 CI/CD 中使用密钥管理服务

**实现**:
```typescript
// .env.example
TEST_USERNAME=your_username
TEST_PASSWORD=your_password
STAGING_USERNAME=your_username
STAGING_PASSWORD=your_password

// 在代码中使用
import 'dotenv/config';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;
```

**.gitignore**:
```
.env
.env.local
.env.*.local
```

### 2. 测试数据隔离

**策略**: 使用专用的测试账号和测试数据

**实现**:
- 创建专门的测试用户（如：子游-自动化专属）
- 使用测试环境，不在生产环境运行测试
- 测试后清理创建的数据

### 3. 访问控制

**策略**: 限制测试账号的权限

**实现**:
- 测试账号只有必要的权限
- 不使用管理员账号进行常规测试
- 定期轮换测试账号密码

### 4. 日志脱敏

**策略**: 避免在日志中记录敏感信息

**实现**:
```typescript
class Logger {
  private sanitize(message: string): string {
    // 移除密码
    message = message.replace(/password[=:]\s*\S+/gi, 'password=***');
    // 移除 token
    message = message.replace(/token[=:]\s*\S+/gi, 'token=***');
    return message;
  }
  
  info(message: string, ...args: any[]): void {
    console.log(this.sanitize(message), ...args);
  }
}
```

### 5. 视频和截图安全

**策略**: 避免在视频/截图中泄露敏感信息

**实现**:
- 在输入密码前暂停录制（如果可能）
- 定期清理测试产物
- 不将包含敏感信息的视频/截图提交到版本控制

## 依赖项

### 核心依赖

```json
{
  "dependencies": {
    "@midscene/web": "^latest",
    "playwright": "^1.40.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "@playwright/test": "^1.40.0",
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "tsx": "^4.7.0",
    "vitest": "^1.0.0",
    "fast-check": "^3.15.0"
  }
}
```

### 可选依赖

```json
{
  "devDependencies": {
    "allure-playwright": "^2.10.0",
    "playwright-html-reporter": "^1.0.0",
    "eslint": "^8.55.0",
    "@typescript-eslint/parser": "^6.15.0",
    "@typescript-eslint/eslint-plugin": "^6.15.0",
    "prettier": "^3.1.0"
  }
}
```

### 依赖说明

- **@midscene/web**: AI 辅助的页面交互库
- **playwright**: 浏览器自动化框架
- **@playwright/test**: Playwright 测试运行器
- **dotenv**: 环境变量管理
- **typescript**: TypeScript 编译器
- **tsx**: TypeScript 执行器
- **vitest**: 单元测试框架
- **fast-check**: 属性测试库
- **allure-playwright**: Allure 报告集成（可选）
- **playwright-html-reporter**: HTML 报告生成（可选）

### 系统要求

- Node.js: ≥ 18.0.0
- npm: ≥ 9.0.0 或 pnpm ≥ 8.0.0
- 操作系统: Windows 10+, macOS 12+, Ubuntu 20.04+
- 内存: ≥ 4GB（推荐 8GB）
- 磁盘空间: ≥ 2GB（用于浏览器和测试产物）
