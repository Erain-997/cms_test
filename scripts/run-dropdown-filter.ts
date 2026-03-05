#!/usr/bin/env ts-node

/**
 * 运行下拉框筛选测试脚本
 * Run Dropdown Filter Test Script
 * 
 * 用法:
 * npm run test:dropdown-filter
 * 或
 * ts-node scripts/run-dropdown-filter.ts
 */

import { execSync } from 'child_process';
import * as path from 'path';

const projectRoot = path.resolve(__dirname, '..');

console.log('='.repeat(60));
console.log('开始执行下拉框筛选测试');
console.log('Starting Dropdown Filter Tests');
console.log('='.repeat(60));
console.log('');

try {
  // 运行下拉框筛选测试
  execSync(
    'npx playwright test tests/content-group-dropdown-filter.spec.ts --reporter=html',
    {
      cwd: projectRoot,
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'test'
      }
    }
  );
  
  console.log('');
  console.log('='.repeat(60));
  console.log('✓ 下拉框筛选测试执行完成');
  console.log('✓ Dropdown Filter Tests Completed');
  console.log('='.repeat(60));
  console.log('');
  console.log('查看测试报告: npx playwright show-report');
  console.log('View test report: npx playwright show-report');
  
} catch (error) {
  console.error('');
  console.error('='.repeat(60));
  console.error('✗ 下拉框筛选测试执行失败');
  console.error('✗ Dropdown Filter Tests Failed');
  console.error('='.repeat(60));
  console.error('');
  
  if (error instanceof Error) {
    console.error('错误信息:', error.message);
  }
  
  process.exit(1);
}
