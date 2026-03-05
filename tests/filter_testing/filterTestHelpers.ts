import { expect } from '@playwright/test';
import type { ContentGroupPage } from '../../src/pages/ContentGroupPage';
import type { AdvertisementPage } from '../../src/pages/AdvertisementPage';

/**
 * 筛选测试辅助函数
 * Filter Test Helper Functions
 * 
 * 提供可复用的测试函数，用于执行各种筛选测试场景
 */

// 定义通用的页面类型，支持多个页面
export type FilterPageType = ContentGroupPage | AdvertisementPage;

// 定义测试用例类型
export interface TestCase {
  value: string;
  expectData?: boolean | null;
  description?: string;
}

// 定义边界值测试用例类型
export interface BoundaryTestCase {
  name: string;
  value: string;
  expectedValue?: string;
}

/**
 * 执行基本的筛选测试
 * @param page - 页面对象（ContentGroupPage 或 AdvertisementPage）
 * @param fieldName - 筛选字段名称
 * @param testCases - 测试用例数组
 */
export async function runBasicFilterTest(
  page: FilterPageType,
  fieldName: string,
  testCases: TestCase[]
) {
  for (const testCase of testCases) {
    const { value, expectData, description } = testCase;
    console.log(`\n测试值: "${value}"${description ? ` - ${description}` : ''}`);
    
    const result = await page.searchAndVerify(fieldName, value, expectData ?? null);
    
    expect(result.searchSuccess, `搜索按钮点击应该成功 (值: "${value}")`).toBe(true);
    expect(result.actualFilterValue, `筛选项的值应该保持为 "${value}"`).toBe(value);
    
    if (expectData === true) {
      expect(result.resultCount, `搜索 "${value}" 应该返回数据`).toBeGreaterThan(0);
      console.log(`✓ 返回 ${result.resultCount} 条记录（符合预期）`);
    } else if (expectData === false) {
      expect(result.resultCount, `搜索 "${value}" 应该返回0条记录`).toBe(0);
      console.log(`✓ 返回 0 条记录（符合预期）`);
    }
    
    await page.clickReset();
    await page.waitForResultsUpdate();
  }
}

/**
 * 执行特殊字符测试
 * @param page - 页面对象
 * @param fieldName - 筛选字段名称
 * @param testCases - 特殊字符测试用例数组
 */
export async function runSpecialCharTest(
  page: FilterPageType,
  fieldName: string,
  testCases: TestCase[]
) {
  for (const testCase of testCases) {
    const { value, expectData, description } = testCase;
    console.log(`\n测试特殊字符: "${value}"${description ? ` - ${description}` : ''}`);
    
    try {
      const result = await page.searchAndVerify(fieldName, value, expectData ?? null);
      expect(result.searchSuccess, `特殊字符 "${value}" 应该能正常搜索`).toBe(true);
      
      if (expectData === true) {
        expect(result.resultCount, `特殊字符 "${value}" 应该返回数据`).toBeGreaterThan(0);
        console.log(`✓ 特殊字符处理成功，返回 ${result.resultCount} 条记录`);
      } else if (expectData === false) {
        expect(result.resultCount, `特殊字符 "${value}" 应该返回0条记录`).toBe(0);
        console.log(`✓ 特殊字符处理成功，返回 0 条记录`);
      } else {
        console.log(`✓ 特殊字符处理成功`);
      }
      
      await page.clickReset();
      await page.waitForResultsUpdate();
    } catch (error) {
      throw new Error(`系统未能一致地处理特殊字符: ${value}`);
    }
  }
}

/**
 * 执行边界值测试
 * @param page - 页面对象
 * @param fieldName - 筛选字段名称
 * @param testCases - 边界值测试用例数组
 */
export async function runBoundaryTest(
  page: FilterPageType,
  fieldName: string,
  testCases: BoundaryTestCase[]
) {
  for (const testCase of testCases) {
    const { name, value, expectedValue } = testCase;
    console.log(`\n测试边界值：${name}`);
    
    if (name === '空值') {
      await page.fillFilter(fieldName, '测试');
    }
    
    const result = await page.searchAndVerify(fieldName, value, null);
    
    if (expectedValue !== undefined) {
      expect(result.actualFilterValue, `${name}应该${expectedValue ? '被接受' : '清空筛选项'}`).toBe(expectedValue);
    } else {
      expect(result.searchSuccess, `${name}应该能搜索`).toBe(true);
    }
    
    console.log(`✓ ${name}测试通过`);
    
    await page.clickReset();
    await page.waitForResultsUpdate();
  }
}

/**
 * 执行搜索结果验证测试
 * @param page - 页面对象
 * @param fieldName - 筛选字段名称
 * @param testCases - 测试用例数组
 */
export async function runSearchValidationTest(
  page: FilterPageType,
  fieldName: string,
  testCases: TestCase[]
) {
  for (const testCase of testCases) {
    const { value, expectData } = testCase;
    console.log(`\n测试搜索功能: "${value}"`);
    
    const result = await page.searchAndVerify(fieldName, value, expectData ?? null);
    
    expect(result.searchSuccess, `搜索 "${value}" 应该成功`).toBe(true);
    expect(result.actualFilterValue, `筛选项的值应该保持为 "${value}"`).toBe(value);
    
    if (result.resultCount > 0) {
      const isValid = await page.validateResults(fieldName, value);
      expect(isValid, `所有结果都应该包含 "${value}"`).toBe(true);
      console.log(`✓ 筛选 "${value}" 返回 ${result.resultCount} 条记录，所有记录都符合条件`);
    } else {
      console.log(`⚠ 筛选 "${value}" 返回0条记录（可能测试数据不存在）`);
    }
    
    await page.clickReset();
    await page.waitForResultsUpdate();
  }
}

/**
 * 执行性能测试
 * @param page - 页面对象
 * @param fieldName - 筛选字段名称
 * @param testValue - 测试值
 * @param maxDuration - 最大允许时间（毫秒），默认3000ms
 */
export async function runPerformanceTest(
  page: FilterPageType,
  fieldName: string,
  testValue: string,
  maxDuration: number = 3000
) {
  console.log('\n测试搜索性能');
  
  const startTime = Date.now();
  const result = await page.searchAndVerify(fieldName, testValue, null);
  const duration = Date.now() - startTime;
  
  expect(result.searchSuccess, '搜索应该成功').toBe(true);
  expect(duration, `搜索应该在${maxDuration}ms内完成，实际用时 ${duration}ms`).toBeLessThan(maxDuration);
  
  console.log(`✓ 搜索完成时间: ${duration}ms (< ${maxDuration}ms)`);
  
  await page.clickReset();
}

/**
 * 执行空结果测试
 * @param page - 页面对象
 * @param fieldName - 筛选字段名称
 */
export async function runEmptyResultTest(
  page: FilterPageType,
  fieldName: string
) {
  const nonExistentValue = `不存在的值_${Date.now()}`;
  console.log(`\n测试空结果: "${nonExistentValue}"`);
  
  const result = await page.searchAndVerify(fieldName, nonExistentValue, false);
  
  expect(result.searchSuccess, '搜索应该成功').toBe(true);
  expect(result.actualFilterValue, `筛选项的值应该保持为 "${nonExistentValue}"`).toBe(nonExistentValue);
  expect(result.resultCount, '不存在的筛选条件应该返回0条记录').toBe(0);
  
  console.log('✓ 不存在的筛选条件返回0条记录');
  
  await page.clickReset();
}

/**
 * 执行下拉框筛选测试
 * @param page - 页面对象
 * @param fieldName - 筛选字段名称（下拉框的 label 或 placeholder）
 * @param testCases - 下拉框测试用例数组
 */
export async function runDropdownFilterTest(
  page: FilterPageType,
  fieldName: string,
  testCases: TestCase[]
) {
  for (const testCase of testCases) {
    const { value, expectData, description } = testCase;
    console.log(`\n测试下拉选项: "${value}"${description ? ` - ${description}` : ''}`);
    
    // 选择下拉框选项
    const selectSuccess = await page.selectDropdown(fieldName, value);
    expect(selectSuccess, `选择下拉框选项 "${value}" 应该成功`).toBe(true);
    
    // 点击搜索
    const searchSuccess = await page.clickSearch();
    expect(searchSuccess, `搜索按钮点击应该成功`).toBe(true);
    
    // 等待结果更新
    await page.waitForResultsUpdate();
    
    // 验证结果
    const resultCount = await page.getResultCount();
    
    if (expectData === true) {
      expect(resultCount, `选择 "${value}" 应该返回数据`).toBeGreaterThan(0);
      console.log(`✓ 返回 ${resultCount} 条记录（符合预期）`);
    } else if (expectData === false) {
      expect(resultCount, `选择 "${value}" 应该返回0条记录`).toBe(0);
      console.log(`✓ 返回 0 条记录（符合预期）`);
    } else {
      console.log(`✓ 返回 ${resultCount} 条记录`);
    }
    
    // 重置
    await page.clickReset();
    await page.waitForResultsUpdate();
  }
}
