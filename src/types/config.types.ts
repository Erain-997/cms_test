/**
 * Configuration type definitions for the CMS automation framework
 */

export interface EnvironmentConfig {
  baseUrl: string;
  credentials: {
    username: string;
    password: string;
  };
  apiEndpoint?: string;
  features?: {
    [key: string]: boolean;
  };
}

export interface BrowserConfig {
  headless: boolean;
  viewport: {
    width: number;
    height: number;
  };
  args: string[];
  slowMo?: number;
}

export interface RetryConfig {
  maxRetries: number;
  delay: number;
  backoffFactor?: number;
}

export interface VideoConfig {
  enabled: boolean;
  dir: string;
  size: {
    width: number;
    height: number;
  };
}

export interface ScreenshotConfig {
  enabled: boolean;
  dir: string;
  onFailure: boolean;
}

export interface TimeoutConfig {
  default: number;
  navigation: number;
  action: number;
}

export interface TestConfig {
  environments: {
    [key: string]: EnvironmentConfig;
  };
  browser: BrowserConfig;
  retry: RetryConfig;
  video: VideoConfig;
  screenshot: ScreenshotConfig;
  timeout: TimeoutConfig;
  testData: Record<string, any>;
}

/**
 * Validation rules for configuration
 */
export class ConfigValidator {
  static validateEnvironmentConfig(config: EnvironmentConfig): void {
    if (!config.baseUrl) {
      throw new Error('baseUrl is required in environment config');
    }
    
    if (!this.isValidUrl(config.baseUrl)) {
      throw new Error(`Invalid baseUrl: ${config.baseUrl}`);
    }
    
    if (!config.credentials.username || !config.credentials.password) {
      throw new Error('username and password are required in credentials');
    }
  }
  
  static validateBrowserConfig(config: BrowserConfig): void {
    if (config.viewport.width <= 0 || config.viewport.height <= 0) {
      throw new Error('viewport width and height must be greater than 0');
    }
  }
  
  static validateRetryConfig(config: RetryConfig): void {
    if (config.maxRetries < 1) {
      throw new Error('maxRetries must be at least 1');
    }
    
    if (config.delay < 0) {
      throw new Error('delay must be non-negative');
    }
  }
  
  static validateTestConfig(config: TestConfig): void {
    if (!config.environments || Object.keys(config.environments).length === 0) {
      throw new Error('At least one environment configuration is required');
    }
    
    // Validate each environment
    for (const [env, envConfig] of Object.entries(config.environments)) {
      try {
        this.validateEnvironmentConfig(envConfig);
      } catch (error) {
        throw new Error(`Invalid configuration for environment '${env}': ${(error as Error).message}`);
      }
    }
    
    this.validateBrowserConfig(config.browser);
    this.validateRetryConfig(config.retry);
  }
  
  private static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}
