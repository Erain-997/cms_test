import { TestConfig } from '../src/types/config.types';
import * as dotenv from 'dotenv';

dotenv.config();

export const stagingConfig: TestConfig = {
  environments: {
    staging: {
      baseUrl: process.env.STAGING_BASE_URL || 'https://cms-staging.ffff.team/',
      credentials: {
        username: process.env.STAGING_USERNAME || '',
        password: process.env.STAGING_PASSWORD || ''
      }
    }
  },
  browser: {
    headless: process.env.HEADLESS === 'true' || process.env.CI === 'true',
    viewport: {
      width: 1920,
      height: 1080
    },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  },
  retry: {
    maxRetries: 3,
    delay: 1000,
    backoffFactor: 2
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

export default stagingConfig;
