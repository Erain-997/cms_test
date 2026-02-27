import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import { ReportManager } from './src/utils/ReportManager';

dotenv.config();

const isCI = process.env.CI === 'true';

// Initialize ReportManager
const reportManager = new ReportManager({
  baseDir: 'test-reports',
  timestampFormat: 'YYYY-MM-DD_HH-mm-ss',
  includeMetadata: true,
  cleanupOldReports: false,
  maxReportsToKeep: 10
});

// Initialize report structure (or use environment variable override)
const reportFolder = process.env.REPORT_FOLDER || reportManager.initialize();

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  
  // Parallel execution
  fullyParallel: true,
  workers: isCI ? 2 : 4,
  
  // Retry strategy
  retries: isCI ? 2 : 0,
  
  // Timeout configuration
  timeout: 60000,
  expect: {
    timeout: 10000
  },
  
  // Reporter configuration - all outputs go to the same report folder
  reporter: [
    ['html', { outputFolder: `${reportFolder}/html-report`, open: 'never' }],
    ['json', { outputFile: `${reportFolder}/results.json` }],
    ['list']
  ],
  
  // Global setup and teardown
  use: {
    // Base URL
    baseURL: process.env.TEST_BASE_URL || 'https://cms-test.ffff.team/',
    
    // Browser options
    headless: process.env.HEADLESS === 'true' || isCI,
    viewport: { width: 1280, height: 768 },
    
    // Screenshot on failure - save to dedicated screenshots folder
    // Note: Actual path configuration happens in BrowserManager (task 2.2)
    screenshot: {
      mode: 'only-on-failure',
      fullPage: true
    },
    
    // Video recording - save to dedicated videos folder
    // Note: Actual path configuration happens in BrowserManager (task 2.2)
    video: {
      mode: isCI ? 'retain-on-failure' : 'on',
      size: { width: 1280, height: 768 }
    },
    
    // Trace on failure - save to dedicated traces folder
    // Note: Traces are saved to outputDir by Playwright
    trace: {
      mode: 'retain-on-failure',
      screenshots: true,
      snapshots: true,
      sources: true
    },
    
    // Action timeout
    actionTimeout: 10000,
    
    // Navigation timeout
    navigationTimeout: 60000
  },
  
  // Projects for different browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    
    // Uncomment to test on Firefox
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] }
    // },
    
    // Uncomment to test on WebKit
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] }
    // }
  ],
  
  // Output folder - all test artifacts go here
  outputDir: reportManager.getArtifactsPath(),
  
  // Web server (if needed)
  // webServer: {
  //   command: 'npm run start',
  //   port: 3000,
  //   reuseExistingServer: !isCI
  // }
});
