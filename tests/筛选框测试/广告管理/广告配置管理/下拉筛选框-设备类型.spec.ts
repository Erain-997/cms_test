/**
 * 广告配置管理下拉框筛选功能测试 - 设备类型
 * 广告配置管理 Dropdown Filter Testing - 设备类型
 * 
 * 基于集中配置自动生成
 * Auto-generated from centralized configuration
 * 
 * 配置 ID: advertisement-config-device
 * 导航路径: 广告管理 > 广告配置管理
 * 
 * 运行命令：
 * npx playwright test <此文件路径>
 */

import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

// 从配置中获取测试配置
const config = getFilterTestConfig('advertisement-config-device');

// 创建测试套件
createFilterTestSuite(config);
