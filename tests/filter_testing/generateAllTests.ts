#!/usr/bin/env ts-node
/**
 * 批量测试文件生成器
 * Batch Test File Generator
 * 
 * 根据所有配置批量生成测试文件
 * 
 * 使用方式：
 * npx ts-node tests/filter_testing/generateAllTests.ts [--force]
 * 
 * 参数：
 * --force  强制覆盖已存在的文件
 */

import * as fs from 'fs';
import * as path from 'path';
import { getAllConfigIds, getFilterTestConfig } from './filterTestConfig';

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
  const fileName = `${filterTypePrefix}-${config.fieldLabel}-配置版.spec.ts`;
  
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
  const force = args.includes('--force');
  
  console.log('🚀 批量生成测试文件\n');
  
  const configIds = getAllConfigIds();
  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;
  
  const results: Array<{ configId: string; status: 'success' | 'skip' | 'error'; path?: string; error?: string }> = [];
  
  for (const configId of configIds) {
    try {
      const config = getFilterTestConfig(configId);
      const outputPath = generateFilePath(configId);
      
      // 检查文件是否已存在
      if (fs.existsSync(outputPath) && !force) {
        console.log(`⏭️  跳过 ${configId} (文件已存在)`);
        skipCount++;
        results.push({ configId, status: 'skip', path: outputPath });
        continue;
      }
      
      // 生成测试文件内容
      const content = generateTestFileContent(configId);
      
      // 确保目录存在
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      // 写入文件
      fs.writeFileSync(outputPath, content, 'utf-8');
      
      console.log(`✅ 生成 ${configId}`);
      console.log(`   📄 ${outputPath}`);
      successCount++;
      results.push({ configId, status: 'success', path: outputPath });
      
    } catch (error) {
      console.error(`❌ 失败 ${configId}: ${error instanceof Error ? error.message : String(error)}`);
      errorCount++;
      results.push({ 
        configId, 
        status: 'error', 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  }
  
  // 打印汇总
  console.log('\n' + '='.repeat(60));
  console.log('📊 生成汇总');
  console.log('='.repeat(60));
  console.log(`✅ 成功: ${successCount}`);
  console.log(`⏭️  跳过: ${skipCount}`);
  console.log(`❌ 失败: ${errorCount}`);
  console.log(`📝 总计: ${configIds.length}`);
  
  // 打印详细结果
  if (successCount > 0) {
    console.log('\n✅ 成功生成的文件:');
    results
      .filter(r => r.status === 'success')
      .forEach(r => console.log(`   - ${r.path}`));
  }
  
  if (skipCount > 0) {
    console.log('\n⏭️  跳过的文件 (使用 --force 强制覆盖):');
    results
      .filter(r => r.status === 'skip')
      .forEach(r => console.log(`   - ${r.path}`));
  }
  
  if (errorCount > 0) {
    console.log('\n❌ 失败的配置:');
    results
      .filter(r => r.status === 'error')
      .forEach(r => console.log(`   - ${r.configId}: ${r.error}`));
  }
  
  console.log('\n💡 提示:');
  console.log('   - 运行所有测试: npx playwright test tests/筛选框测试/');
  console.log('   - 强制覆盖: npx ts-node tests/filter_testing/generateAllTests.ts --force');
}

// 运行主函数
main();
