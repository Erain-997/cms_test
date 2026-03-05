import { TestConfig, BrowserConfig, EnvironmentConfig, ConfigValidator } from '../types/config.types';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Configuration Manager
 * Manages test configuration with multi-environment support and caching
 */
export class ConfigManager {
  private static cache: Map<string, TestConfig> = new Map();
  private config: TestConfig;
  
  private constructor(config: TestConfig) {
    this.config = config;
  }
  
  /**
   * Load configuration for specified environment
   * @param env Environment name (test, staging, prod)
   * @returns ConfigManager instance
   */
  static load(env: string = 'test'): ConfigManager {
    // Check cache first
    if (this.cache.has(env)) {
      return new ConfigManager(this.cache.get(env)!);
    }
    
    // Load configuration
    const config = this.loadConfig(env);
    
    // Validate configuration
    ConfigValidator.validateTestConfig(config);
    
    // Cache configuration
    this.cache.set(env, config);
    
    return new ConfigManager(config);
  }
  
  /**
   * Get configuration value by key path
   * @param key Key path (e.g., 'browser.headless', 'retry.maxRetries')
   * @param defaultValue Default value if key not found
   * @returns Configuration value
   */
  get<T>(key: string, defaultValue?: T): T {
    const keys = key.split('.');
    let value: any = this.config;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return defaultValue as T;
      }
    }
    
    return value as T;
  }
  
  /**
   * Get browser configuration
   */
  getBrowserConfig(): BrowserConfig {
    return this.config.browser;
  }
  
  /**
   * Get environment configuration
   * @param env Environment name
   */
  getEnvConfig(env: string): EnvironmentConfig {
    if (!this.config.environments[env]) {
      throw new Error(`Environment '${env}' not found in configuration`);
    }
    return this.config.environments[env];
  }
  
  /**
   * Get test data by key
   * @param key Test data key
   */
  getTestData(key: string): any {
    return this.config.testData[key];
  }
  
  /**
   * Load configuration from file or environment
   */
  private static loadConfig(env: string): TestConfig {
    // Try to load from config file
    try {
      const configModule = require(`../../config/${env}.config`);
      return configModule.default || configModule;
    } catch (error) {
      // If config file not found, use default configuration
      console.warn(`Config file for '${env}' not found, using default configuration`);
      return this.getDefaultConfig(env);
    }
  }
  
  /**
   * Get default configuration
   */
  private static getDefaultConfig(env: string): TestConfig {
    const isCI = process.env.CI === 'true';
    
    return {
      environments: {
        [env]: {
          baseUrl: process.env[`${env.toUpperCase()}_BASE_URL`] || process.env.TEST_BASE_URL || 'https://cms-test.colff.team/',
          credentials: {
            username: process.env[`${env.toUpperCase()}_USERNAME`] || process.env.TEST_USERNAME || '子游-所有角色',
            password: process.env[`${env.toUpperCase()}_PASSWORD`] || process.env.TEST_PASSWORD || '66666'
          }
        }
      },
      browser: {
        headless: process.env.HEADLESS === 'true' || isCI,
        viewport: {
          width: 1280,
          height: 768
        },
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      },
      retry: {
        maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
        delay: 1000
      },
      video: {
        enabled: process.env.VIDEO_ENABLED !== 'false',
        dir: 'test-results/videos',
        size: {
          width: 1280,
          height: 768
        }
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
        searchUsername: process.env.SEARCH_USERNAME || '子游-自动化专属'
      }
    };
  }
  
  /**
   * Clear configuration cache
   */
  static clearCache(): void {
    this.cache.clear();
  }
  
  /**
   * Generate dynamic test data
   */
  static generateTimestamp(format: 'unix' | 'iso' | 'readable' = 'iso'): string {
    const now = new Date();
    
    switch (format) {
      case 'unix':
        return now.getTime().toString();
      case 'iso':
        return now.toISOString();
      case 'readable':
        return now.toLocaleString('zh-CN', { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        });
      default:
        return now.toISOString();
    }
  }
  
  /**
   * Generate random string
   * @param length String length
   * @param charset Character set (alphanumeric, alpha, numeric, hex)
   */
  static generateRandomString(length: number = 8, charset: 'alphanumeric' | 'alpha' | 'numeric' | 'hex' = 'alphanumeric'): string {
    const charsets = {
      alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
      alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      numeric: '0123456789',
      hex: '0123456789ABCDEF'
    };
    
    const chars = charsets[charset];
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
  }
  
  /**
   * Generate unique test identifier
   * @param prefix Prefix for the identifier
   */
  static generateTestId(prefix: string = 'TEST'): string {
    const timestamp = Date.now().toString(36);
    const random = this.generateRandomString(4, 'alphanumeric').toUpperCase();
    return `${prefix}_${timestamp}_${random}`;
  }
}
