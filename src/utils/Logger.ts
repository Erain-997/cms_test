/**
 * Logger - Unified logging system with context and sanitization
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export class Logger {
  private context: string;
  private static logLevel: LogLevel = 'info';
  
  constructor(context: string) {
    this.context = context;
  }
  
  /**
   * Set global log level
   */
  static setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }
  
  /**
   * Log debug message
   */
  debug(message: string, ...args: any[]): void {
    if (this.shouldLog('debug')) {
      this.log('debug', message, ...args);
    }
  }
  
  /**
   * Log info message
   */
  info(message: string, ...args: any[]): void {
    if (this.shouldLog('info')) {
      this.log('info', message, ...args);
    }
  }
  
  /**
   * Log warning message
   */
  warn(message: string, ...args: any[]): void {
    if (this.shouldLog('warn')) {
      this.log('warn', message, ...args);
    }
  }
  
  /**
   * Log error message
   */
  error(message: string, error?: Error): void {
    if (this.shouldLog('error')) {
      if (error) {
        this.log('error', message, error.message, error.stack);
      } else {
        this.log('error', message);
      }
    }
  }
  
  /**
   * Log test step
   */
  step(stepNumber: number, description: string): void {
    this.info(`步骤 ${stepNumber}: ${description}`);
  }
  
  /**
   * Log success message
   */
  success(message: string): void {
    this.log('info', `✅ ${message}`);
  }
  
  /**
   * Create child logger with extended context
   */
  child(context: string): Logger {
    return new Logger(`${this.context}.${context}`);
  }
  
  /**
   * Internal log method
   */
  private log(level: LogLevel, message: string, ...args: any[]): void {
    const timestamp = new Date().toISOString();
    const levelStr = level.toUpperCase().padEnd(5);
    const contextStr = `[${this.context}]`;
    
    // Sanitize message and args
    const sanitizedMessage = this.sanitize(message);
    const sanitizedArgs = args.map(arg => 
      typeof arg === 'string' ? this.sanitize(arg) : arg
    );
    
    // Format log message
    const logMessage = `${timestamp} ${levelStr} ${contextStr} ${sanitizedMessage}`;
    
    // Output to console with color
    const color = this.getColor(level);
    console.log(color, logMessage, ...sanitizedArgs, '\x1b[0m');
  }
  
  /**
   * Sanitize sensitive information from log messages
   */
  private sanitize(message: string): string {
    let sanitized = message;
    
    // Remove passwords
    sanitized = sanitized.replace(/password[=:]\s*\S+/gi, 'password=***');
    sanitized = sanitized.replace(/pwd[=:]\s*\S+/gi, 'pwd=***');
    
    // Remove tokens
    sanitized = sanitized.replace(/token[=:]\s*\S+/gi, 'token=***');
    sanitized = sanitized.replace(/bearer\s+\S+/gi, 'bearer ***');
    
    // Remove API keys
    sanitized = sanitized.replace(/api[_-]?key[=:]\s*\S+/gi, 'api_key=***');
    
    // Remove authorization headers
    sanitized = sanitized.replace(/authorization[=:]\s*\S+/gi, 'authorization=***');
    
    return sanitized;
  }
  
  /**
   * Check if message should be logged based on log level
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(Logger.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= currentLevelIndex;
  }
  
  /**
   * Get ANSI color code for log level
   */
  private getColor(level: LogLevel): string {
    const colors = {
      debug: '\x1b[36m',  // Cyan
      info: '\x1b[37m',   // White
      warn: '\x1b[33m',   // Yellow
      error: '\x1b[31m'   // Red
    };
    return colors[level];
  }
}
