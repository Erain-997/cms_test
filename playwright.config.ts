import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import { ReportManager } from './src/utils/ReportManager';

dotenv.config();

const isCI = process.env.CI === 'true';

// Initialize ReportManager ONCE for the entire test run
// Use environment variable if already set, otherwise create new report folder
if (!process.env.REPORT_FOLDER) {
  const reportManager = new ReportManager({
    baseDir: 'test-reports',
    timestampFormat: 'YYYY-MM-DD_HH-mm-ss',
    includeMetadata: true,
    cleanupOldReports: false,
    maxReportsToKeep: 10
  });
  
  const reportFolder = reportManager.initialize();
  process.env.REPORT_FOLDER = reportFolder;
  
  console.log(`[Config] Initialized report folder: ${reportFolder}`);
}

const reportFolder = process.env.REPORT_FOLDER!;

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  
  // Parallel execution
  fullyParallel: false,  // Disable parallel execution to ensure single report
  workers: 1,
  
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
    baseURL: process.env.TEST_BASE_URL || 'https://cms-test.colff.team/',
    
    // Browser options
    headless: process.env.HEADLESS === 'true' || isCI,
    viewport: { width: 1920, height: 1080 }, // 使用更大的视口
    
    // Screenshot on failure - save to dedicated screenshots folder
    screenshot: {
      mode: 'only-on-failure',
      fullPage: true
    },
    
    // Video recording - save to dedicated videos folder
    video: {
      mode: isCI ? 'retain-on-failure' : 'on',
      size: { width: 1920, height: 1080 } // 使用更大的视频尺寸
    },
    
    // Trace on failure - save to dedicated traces folder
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
  outputDir: `${reportFolder}/artifacts`,
  
  // Web server (if needed)
  // webServer: {
  //   command: 'npm run start',
  //   port: 3000,
  //   reuseExistingServer: !isCI
  // }
});
