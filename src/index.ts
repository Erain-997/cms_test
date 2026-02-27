/**
 * CMS Automation Framework
 * Main entry point for exporting framework components
 */

// Page Objects
export { BasePage } from './pages/BasePage';
export { LoginPage } from './pages/LoginPage';
export { UserManagementPage } from './pages/UserManagementPage';

// Utils
export { BrowserManager } from './utils/BrowserManager';
export { ConfigManager } from './config/ConfigManager';
export { Logger } from './utils/Logger';
export { RetryHelper } from './utils/RetryHelper';
export { PopupHandler } from './utils/PopupHandler';

// Types
export * from './types/config.types';
