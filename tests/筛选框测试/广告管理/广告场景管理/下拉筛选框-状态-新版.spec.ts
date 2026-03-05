/**
 * 广告场景管理下拉框筛选功能测试 - 状态（基于配置）
 * Advertisement Scene Management Dropdown Filter Testing - Status (Config-based)
 * 
 * 使用集中配置的测试方式
 * 
 * 运行命令：
 * npx playwright test tests/筛选框测试/广告管理/广告场景管理/下拉筛选框-状态-新版.spec.ts
 */

import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

// 从配置中获取测试配置
const config = getFilterTestConfig('advertisement-scene-status');

// 创建测试套件
createFilterTestSuite(config);
