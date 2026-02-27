/**
 * RetryHelper - Provides flexible retry mechanisms
 */

export interface RetryOptions {
  maxRetries: number;
  delay?: number;
  onRetry?: (attempt: number, error: Error) => void;
  shouldRetry?: (error: Error) => boolean;
}

export interface RetryUntilOptions {
  maxRetries: number;
  delay?: number;
  timeout?: number;
  onRetry?: (attempt: number) => void;
}

export interface BackoffOptions extends RetryOptions {
  initialDelay: number;
  maxDelay: number;
  backoffFactor: number;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class RetryHelper {
  /**
   * Retry a function with specified options
   * @param fn Function to retry
   * @param options Retry options
   * @returns Result of successful function execution
   */
  static async retry<T>(
    fn: () => Promise<T>,
    options: RetryOptions
  ): Promise<T> {
    const { maxRetries, delay = 0, onRetry, shouldRetry } = options;
    
    let lastError: Error;
    let attempt = 0;
    
    while (attempt <= maxRetries) {
      try {
        const result = await fn();
        return result;
      } catch (error) {
        lastError = error as Error;
        attempt++;
        
        // Check if we should continue retrying
        if (shouldRetry && !shouldRetry(lastError)) {
          throw lastError;
        }
        
        // Check if we've exhausted retries
        if (attempt > maxRetries) {
          throw lastError;
        }
        
        // Call retry callback
        if (onRetry) {
          onRetry(attempt, lastError);
        }
        
        // Wait before retrying
        if (delay > 0) {
          await sleep(delay);
        }
      }
    }
    
    throw lastError!;
  }
  
  /**
   * Retry until condition is met
   * @param fn Function that returns boolean
   * @param options Retry options
   * @returns True if condition met, false if timeout/max retries
   */
  static async retryUntil(
    fn: () => Promise<boolean>,
    options: RetryUntilOptions
  ): Promise<boolean> {
    const { maxRetries, delay = 1000, timeout, onRetry } = options;
    
    const startTime = Date.now();
    let attempt = 0;
    
    while (attempt < maxRetries) {
      // Check timeout
      if (timeout && Date.now() - startTime > timeout) {
        return false;
      }
      
      try {
        const result = await fn();
        if (result) {
          return true;
        }
      } catch (error) {
        // Continue retrying even if function throws
      }
      
      attempt++;
      
      // Call retry callback
      if (onRetry) {
        onRetry(attempt);
      }
      
      // Wait before next attempt
      if (attempt < maxRetries) {
        await sleep(delay);
      }
    }
    
    return false;
  }
  
  /**
   * Retry with exponential backoff
   * @param fn Function to retry
   * @param options Backoff options
   * @returns Result of successful function execution
   */
  static async retryWithBackoff<T>(
    fn: () => Promise<T>,
    options: BackoffOptions
  ): Promise<T> {
    const { 
      maxRetries, 
      initialDelay, 
      maxDelay, 
      backoffFactor, 
      onRetry, 
      shouldRetry 
    } = options;
    
    let lastError: Error;
    let attempt = 0;
    let currentDelay = initialDelay;
    
    while (attempt <= maxRetries) {
      try {
        const result = await fn();
        return result;
      } catch (error) {
        lastError = error as Error;
        attempt++;
        
        // Check if we should continue retrying
        if (shouldRetry && !shouldRetry(lastError)) {
          throw lastError;
        }
        
        // Check if we've exhausted retries
        if (attempt > maxRetries) {
          throw lastError;
        }
        
        // Call retry callback
        if (onRetry) {
          onRetry(attempt, lastError);
        }
        
        // Wait with exponential backoff
        await sleep(currentDelay);
        
        // Calculate next delay
        currentDelay = Math.min(currentDelay * backoffFactor, maxDelay);
      }
    }
    
    throw lastError!;
  }
}
