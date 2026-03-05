#!/usr/bin/env ts-node
/**
 * 测试文件生成器
 * Test File Generator
 * 
 * 根据配置 ID 快速生成测试文件
 * 
 * 使用方式：
 * npx ts-node tests/filter_testing/generateTestFile.ts <configId> [outputPath]
 * 
 * 示例：
 * npx ts-node tests/filter_testing/generateTestFile.ts advertisement-scene-status
 */

import * as fs from 'fs';
import * as path from 'path';
import { getFilterTestConfig, getAllConfigIds, PAGE_TYPE_TO_CLASS_NAME, PAGE_TYPE_TO_FIXTURE_NAME } from './filterTestConfig';
import { generatePageClass, updateFixtures } from './generatePageClass';

/**
 * 生成测试文件内容
 */
function generateTestFileContent(configId: string): string {
  const config = getFilterTestConfig(configId);
  
  return `/**
 * ${config.pageName}${config.filterType === 'dropdown' ? '下拉框' : '输入框'}筛选功能测试 - ${config.fieldLabel}
 * ${config.pageName} ${config.filterType === 'dropdown' ? 'Dropdown' : 'Input'} Filter Testing - ${config.fieldLabel}
 * 
 * 基于集中配置自动生成
 * Auto-generated from centralized configuration
 * 
 * 配置 ID: ${configId}
 * 导航路径: ${config.navigationPath}
 * 
 * 运行命令：
 * npx playwright test <此文件路径>
 */

import { getFilterTestConfig } from '../../../filter_testing/filterTestConfig';
import { createFilterTestSuite } from '../../../filter_testing/filterTestRunner';

// 从配置中获取测试配置
const config = getFilterTestConfig('${configId}');

// 创建测试套件
createFilterTestSuite(config);
`;
}

/**
 * 生成文件路径
 */
function generateFilePath(configId: string): string {
  const config = getFilterTestConfig(configId);
  
  // 解析导航路径
  const pathParts = config.navigationPath.split(' > ');
  const moduleName = pathParts[0]; // 例如：广告管理
  const pageName = pathParts[1];   // 例如：广告场景管理
  
  // 生成文件名
  const filterTypePrefix = config.filterType === 'dropdown' ? '下拉筛选框' : '筛选框';
  const fileName = `${filterTypePrefix}-${config.fieldLabel}.spec.ts`;
  
  // 生成完整路径
  return path.join(
    'tests',
    '筛选框测试',
    moduleName,
    pageName,
    fileName
  );
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);
  
  // 如果没有参数，显示帮助信息
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log(`
测试文件生成器
=============

使用方式：
  npx ts-node tests/filter_testing/generateTestFile.ts <configId> [outputPath]

参数：
  configId    - 配置 ID（必填）
  outputPath  - 输出路径（可选，默认自动生成）

示例：
  # 使用默认路径
  npx ts-node tests/filter_testing/generateTestFile.ts advertisement-scene-status
  
  # 指定输出路径
  npx ts-node tests/filter_testing/generateTestFile.ts advertisement-scene-status tests/my-test.spec.ts

可用的配置 ID：
${getAllConfigIds().map(id => `  - ${id}`).join('\n')}
    `);
    return;
  }
  
  const configId = args[0];
  const outputPath = args[1] || generateFilePath(configId);
  
  try {
    // 验证配置是否存在
    const config = getFilterTestConfig(configId);
    
    // 检查并生成 Page 类（如果需要）
    const className = PAGE_TYPE_TO_CLASS_NAME[config.pageType];
    const fixtureName = PAGE_TYPE_TO_FIXTURE_NAME[config.pageType];
    
    if (!className || !fixtureName) {
      throw new Error(`不支持的 pageType: ${config.pageType}`);
    }
    
    console.log(`\n📦 检查 Page 类: ${className}`);
    
    // 生成 Page 类
    const pageResult = generatePageClass(
      config.pageType,
      className,
      config.pageName,
      config.navigation.firstLevelMenu,
      config.navigation.secondLevelMenu
    );
    
    if (!pageResult.success) {
      throw new Error(`Page 类生成失败: ${pageResult.error}`);
    }
    
    // 更新 fixtures
    const fixturesResult = updateFixtures(config.pageType, className, fixtureName);
    
    if (!fixturesResult.success) {
      throw new Error(`Fixtures 更新失败: ${fixturesResult.error}`);
    }
    
    console.log(`\n📝 生成测试文件`);
    
    // 生成测试文件内容
    const content = generateTestFileContent(configId);
    
    // 确保目录存在
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // 写入文件
    fs.writeFileSync(outputPath, content, 'utf-8');
    
    console.log(`✅ 测试文件生成成功！`);
    console.log(`📄 文件路径: ${outputPath}`);
    console.log(`📋 配置信息:`);
    console.log(`   - 页面: ${config.pageName}`);
    console.log(`   - 字段: ${config.fieldLabel}`);
    console.log(`   - 类型: ${config.filterType === 'dropdown' ? '下拉框' : '输入框'}`);
    console.log(`   - 测试用例数: ${config.testCases.length}`);
    console.log(`\n运行测试:`);
    console.log(`   npx playwright test ${outputPath}`);
    
  } catch (error) {
    console.error(`❌ 生成失败: ${error instanceof Error ? error.message : String(error)}`);
    console.log(`\n可用的配置 ID:`);
    getAllConfigIds().forEach(id => console.log(`  - ${id}`));
    process.exit(1);
  }
}

// 运行主函数
main();
