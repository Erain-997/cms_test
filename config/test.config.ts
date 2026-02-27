import { TestConfig } from '../src/types/config.types';
import * as dotenv from 'dotenv';

dotenv.config();

export const testConfig: TestConfig = {
  environments: {
    test: {
      baseUrl: process.env.TEST_BASE_URL || 'https://cms-test.ffff.team/',
      credentials: {
        username: process.env.TEST_USERNAME || '子游-所有角色',
        password: process.env.TEST_PASSWORD || '66666'
      }
    }
  },
  browser: {
    headless: process.env.HEADLESS === 'true' || process.env.CI === 'true',
    viewport: {
      width: 1280,
      height: 768
    },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    slowMo: process.env.SLOW_MO ? parseInt(process.env.SLOW_MO, 10) : undefined
  },
  retry: {
    maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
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

export default testConfig;
