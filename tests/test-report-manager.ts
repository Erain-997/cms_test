/**
 * Simple test script for ReportManager
 * Run with: npx tsx tests/test-report-manager.ts
 */

import { ReportManager } from '../src/utils/ReportManager';
import * as fs from 'fs';
import * as path from 'path';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`✓ ${message}`);
}

async function runTests() {
  console.log('Testing ReportManager...\n');

  const testBaseDir = path.join('test-reports', 'test-temp');
  
  try {
    // Test 1: Initialize and create directories
    console.log('Test 1: Initialize and create directories');
    const reportManager = new ReportManager({
      baseDir: testBaseDir,
      timestampFormat: 'YYYY-MM-DD_HH-mm-ss',
      includeMetadata: false,
      cleanupOldReports: false,
      maxReportsToKeep: 10
    });

    const reportFolder = reportManager.initialize();
    assert(reportFolder.includes(testBaseDir), 'Report folder should contain base dir');
    assert(fs.existsSync(reportFolder), 'Report folder should exist');
    console.log(`  Report folder: ${reportFolder}\n`);

    // Test 2: Verify all subdirectories exist
    console.log('Test 2: Verify all subdirectories exist');
    const subdirectories = ['artifacts', 'videos', 'screenshots', 'traces', 'midscene-cache', 'logs', 'html-report'];
    for (const subdir of subdirectories) {
      const subdirPath = path.join(reportFolder, subdir);
      assert(fs.existsSync(subdirPath), `${subdir} directory should exist`);
    }
    console.log('');

    // Test 3: Test all path getter methods
    console.log('Test 3: Test all path getter methods');
    
    const reportFolderPath = reportManager.getReportFolder();
    assert(reportFolderPath === reportFolder, 'getReportFolder() should return correct path');
    
    const artifactsPath = reportManager.getArtifactsPath();
    assert(artifactsPath.includes('artifacts'), 'getArtifactsPath() should contain artifacts');
    assert(fs.existsSync(artifactsPath), 'artifacts path should exist');
    
    const videosPath = reportManager.getVideosPath();
    assert(videosPath.includes('videos'), 'getVideosPath() should contain videos');
    assert(fs.existsSync(videosPath), 'videos path should exist');
    
    const screenshotsPath = reportManager.getScreenshotsPath();
    assert(screenshotsPath.includes('screenshots'), 'getScreenshotsPath() should contain screenshots');
    assert(fs.existsSync(screenshotsPath), 'screenshots path should exist');
    
    const tracesPath = reportManager.getTracesPath();
    assert(tracesPath.includes('traces'), 'getTracesPath() should contain traces');
    assert(fs.existsSync(tracesPath), 'traces path should exist');
    
    const midsceneCachePath = reportManager.getMidsceneCachePath();
    assert(midsceneCachePath.includes('midscene-cache'), 'getMidsceneCachePath() should contain midscene-cache');
    assert(fs.existsSync(midsceneCachePath), 'midscene-cache path should exist');
    
    const logsPath = reportManager.getLogsPath();
    assert(logsPath.includes('logs'), 'getLogsPath() should contain logs');
    assert(fs.existsSync(logsPath), 'logs path should exist');
    
    const htmlReportPath = reportManager.getHtmlReportPath();
    assert(htmlReportPath.includes('html-report'), 'getHtmlReportPath() should contain html-report');
    assert(fs.existsSync(htmlReportPath), 'html-report path should exist');
    console.log('');

    // Test 4: Verify all paths are under the same report folder
    console.log('Test 4: Verify all paths are under the same report folder');
    const allPaths = [artifactsPath, videosPath, screenshotsPath, tracesPath, midsceneCachePath, logsPath, htmlReportPath];
    for (const p of allPaths) {
      assert(p.startsWith(reportFolder), `Path ${p} should start with report folder`);
    }
    console.log('');

    // Test 5: Test error handling for uninitialized manager
    console.log('Test 5: Test error handling for uninitialized manager');
    const uninitializedManager = new ReportManager({ baseDir: 'test-uninitialized' });
    
    try {
      uninitializedManager.getReportFolder();
      assert(false, 'Should throw error when not initialized');
    } catch (error) {
      assert(error instanceof Error && error.message.includes('not initialized'), 'Should throw not initialized error');
    }
    console.log('');

    // Test 6: Test default configuration
    console.log('Test 6: Test default configuration');
    const defaultManager = new ReportManager();
    const defaultReportFolder = defaultManager.initialize();
    assert(defaultReportFolder.includes('test-reports'), 'Default manager should use test-reports');
    console.log('');

    // Test 7: Test artifact statistics collection (empty directories)
    console.log('Test 7: Test artifact statistics collection (empty directories)');
    const stats = await reportManager.collectArtifactStats();
    assert(stats.videos === 0, 'Empty videos directory should have 0 count');
    assert(stats.screenshots === 0, 'Empty screenshots directory should have 0 count');
    assert(stats.traces === 0, 'Empty traces directory should have 0 count');
    assert(stats.logs === 0, 'Empty logs directory should have 0 count');
    console.log('');

    // Test 8: Test artifact statistics with actual files
    console.log('Test 8: Test artifact statistics with actual files');
    
    // Create test files
    fs.writeFileSync(path.join(videosPath, 'test1.webm'), 'test video 1');
    fs.writeFileSync(path.join(videosPath, 'test2.webm'), 'test video 2');
    fs.writeFileSync(path.join(screenshotsPath, 'screenshot1.png'), 'test screenshot 1');
    fs.writeFileSync(path.join(screenshotsPath, 'screenshot2.png'), 'test screenshot 2');
    fs.writeFileSync(path.join(screenshotsPath, 'screenshot3.png'), 'test screenshot 3');
    fs.writeFileSync(path.join(tracesPath, 'trace1.zip'), 'test trace 1');
    fs.writeFileSync(path.join(logsPath, 'test.log'), 'test log 1');
    fs.writeFileSync(path.join(logsPath, 'test2.log'), 'test log 2');
    
    // Create files with wrong extensions (should not be counted)
    fs.writeFileSync(path.join(videosPath, 'not-a-video.txt'), 'not a video');
    fs.writeFileSync(path.join(screenshotsPath, 'not-a-screenshot.jpg'), 'not a screenshot');
    
    const statsWithFiles = await reportManager.collectArtifactStats();
    assert(statsWithFiles.videos === 2, 'Should count 2 video files');
    assert(statsWithFiles.screenshots === 3, 'Should count 3 screenshot files');
    assert(statsWithFiles.traces === 1, 'Should count 1 trace file');
    assert(statsWithFiles.logs === 2, 'Should count 2 log files');
    console.log('');

    // Test 9: Test artifact statistics with non-existent directories
    console.log('Test 9: Test artifact statistics handles missing directories gracefully');
    const tempManager = new ReportManager({ baseDir: 'test-temp-stats' });
    tempManager.initialize();
    
    // Delete one of the directories
    const tempVideosPath = tempManager.getVideosPath();
    fs.rmSync(tempVideosPath, { recursive: true, force: true });
    
    const statsWithMissingDir = await tempManager.collectArtifactStats();
    assert(statsWithMissingDir.videos === 0, 'Missing directory should return 0 count');
    assert(statsWithMissingDir.screenshots === 0, 'Other directories should still work');
    console.log('');

    // Test 10: Test finalize method generates complete summary
    console.log('Test 10: Test finalize method generates complete summary');
    const summary = await reportManager.finalize();
    
    assert(summary.reportFolder === reportFolder, 'Summary should contain correct report folder');
    assert(summary.metadata !== null, 'Summary should contain metadata');
    assert(summary.metadata.timestamp !== undefined, 'Metadata should have timestamp');
    assert(summary.metadata.environment !== undefined, 'Metadata should have environment info');
    assert(summary.artifacts.videos === 2, 'Summary should have correct video count');
    assert(summary.artifacts.screenshots === 3, 'Summary should have correct screenshot count');
    assert(summary.artifacts.traces === 1, 'Summary should have correct trace count');
    assert(summary.artifacts.logs === 2, 'Summary should have correct log count');
    assert(summary.reports.htmlReport === false, 'HTML report should not exist yet');
    assert(summary.reports.jsonResults === false, 'JSON results should not exist yet');
    console.log('');

    // Test 11: Test finalize with HTML report and JSON results
    console.log('Test 11: Test finalize with HTML report and JSON results');
    
    // Create HTML report directory with a file
    const htmlReportDir = reportManager.getHtmlReportPath();
    fs.writeFileSync(path.join(htmlReportDir, 'index.html'), '<html>Test Report</html>');
    
    // Create JSON results file
    const resultsJsonPath = path.join(reportFolder, 'results.json');
    fs.writeFileSync(resultsJsonPath, JSON.stringify({ tests: [] }));
    
    const summaryWithReports = await reportManager.finalize();
    assert(summaryWithReports.reports.htmlReport === true, 'HTML report should exist');
    assert(summaryWithReports.reports.jsonResults === true, 'JSON results should exist');
    console.log('');

    // Test 12: Test formatSummary method
    console.log('Test 12: Test formatSummary method');
    const formattedSummary = reportManager.formatSummary(summaryWithReports);
    
    assert(typeof formattedSummary === 'string', 'formatSummary should return a string');
    assert(formattedSummary.includes('测试报告摘要'), 'Formatted summary should include title');
    assert(formattedSummary.includes(reportFolder), 'Formatted summary should include report folder path');
    assert(formattedSummary.includes('视频: 2 个'), 'Formatted summary should include video count');
    assert(formattedSummary.includes('截图: 3 个'), 'Formatted summary should include screenshot count');
    assert(formattedSummary.includes('Traces: 1 个'), 'Formatted summary should include trace count');
    assert(formattedSummary.includes('日志: 2 个'), 'Formatted summary should include log count');
    assert(formattedSummary.includes('HTML 报告: ✓ 已生成'), 'Formatted summary should show HTML report exists');
    assert(formattedSummary.includes('JSON 结果: ✓ 已生成'), 'Formatted summary should show JSON results exist');
    assert(formattedSummary.includes('Node.js:'), 'Formatted summary should include Node.js version');
    assert(formattedSummary.includes('操作系统:'), 'Formatted summary should include OS info');
    console.log('');

    // Test 13: Test formatSummary with test results
    console.log('Test 13: Test formatSummary with test results');
    const summaryWithTestResults = {
      ...summaryWithReports,
      metadata: {
        ...summaryWithReports.metadata,
        duration: 12345,
        testSummary: {
          total: 10,
          passed: 8,
          failed: 1,
          skipped: 1
        }
      }
    };
    
    const formattedWithResults = reportManager.formatSummary(summaryWithTestResults);
    assert(formattedWithResults.includes('测试结果:'), 'Should include test results section');
    assert(formattedWithResults.includes('总计: 10'), 'Should include total count');
    assert(formattedWithResults.includes('通过: 8'), 'Should include passed count');
    assert(formattedWithResults.includes('失败: 1'), 'Should include failed count');
    assert(formattedWithResults.includes('跳过: 1'), 'Should include skipped count');
    assert(formattedWithResults.includes('通过率: 80.0%'), 'Should include pass rate');
    assert(formattedWithResults.includes('测试持续时间: 12.35s'), 'Should include duration');
    console.log('');

    // Test 14: Test printSummary method (should not throw)
    console.log('Test 14: Test printSummary method');
    try {
      reportManager.printSummary(summaryWithReports);
      assert(true, 'printSummary should execute without errors');
    } catch (error) {
      assert(false, 'printSummary should not throw errors');
    }
    console.log('');

    // Test 15: Test collectTestResults with no results.json
    console.log('Test 15: Test collectTestResults with no results.json');
    
    // Delete the results.json file if it exists
    if (fs.existsSync(resultsJsonPath)) {
      fs.unlinkSync(resultsJsonPath);
    }
    
    const testResultsEmpty = await reportManager.collectTestResults();
    assert(testResultsEmpty === undefined, 'Should return undefined when results.json does not exist');
    console.log('');

    // Test 16: Test collectTestResults with valid results.json
    console.log('Test 16: Test collectTestResults with valid results.json');
    
    // Create a mock Playwright results.json file
    const mockResults = {
      suites: [
        {
          specs: [
            {
              tests: [
                {
                  results: [{ status: 'passed' }]
                },
                {
                  results: [{ status: 'passed' }]
                },
                {
                  results: [{ status: 'failed' }]
                }
              ]
            }
          ]
        },
        {
          suites: [
            {
              specs: [
                {
                  tests: [
                    {
                      results: [{ status: 'skipped' }]
                    },
                    {
                      results: [{ status: 'passed' }]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    };
    
    fs.writeFileSync(resultsJsonPath, JSON.stringify(mockResults, null, 2));
    
    const testResults = await reportManager.collectTestResults();
    assert(testResults !== undefined, 'Should return test results when results.json exists');
    assert(testResults!.total === 5, 'Should count total tests correctly');
    assert(testResults!.passed === 3, 'Should count passed tests correctly');
    assert(testResults!.failed === 1, 'Should count failed tests correctly');
    assert(testResults!.skipped === 1, 'Should count skipped tests correctly');
    console.log('');

    // Test 17: Test finalize includes test results from results.json
    console.log('Test 17: Test finalize includes test results from results.json');
    const summaryWithTestStats = await reportManager.finalize();
    
    assert(summaryWithTestStats.metadata.testSummary !== undefined, 'Summary should include test results');
    assert(summaryWithTestStats.metadata.testSummary!.total === 5, 'Summary should have correct total');
    assert(summaryWithTestStats.metadata.testSummary!.passed === 3, 'Summary should have correct passed count');
    assert(summaryWithTestStats.metadata.testSummary!.failed === 1, 'Summary should have correct failed count');
    assert(summaryWithTestStats.metadata.testSummary!.skipped === 1, 'Summary should have correct skipped count');
    console.log('');

    // Test 18: Test collectTestResults with invalid JSON
    console.log('Test 18: Test collectTestResults handles invalid JSON gracefully');
    fs.writeFileSync(resultsJsonPath, 'invalid json content');
    
    const testResultsInvalid = await reportManager.collectTestResults();
    assert(testResultsInvalid === undefined, 'Should return undefined for invalid JSON');
    console.log('');

    // Test 19: Test collectTestResults with empty suites
    console.log('Test 19: Test collectTestResults with empty suites');
    const emptyResults = { suites: [] };
    fs.writeFileSync(resultsJsonPath, JSON.stringify(emptyResults));
    
    const testResultsEmptySuites = await reportManager.collectTestResults();
    assert(testResultsEmptySuites !== undefined, 'Should return results for empty suites');
    assert(testResultsEmptySuites!.total === 0, 'Should have 0 total for empty suites');
    assert(testResultsEmptySuites!.passed === 0, 'Should have 0 passed for empty suites');
    assert(testResultsEmptySuites!.failed === 0, 'Should have 0 failed for empty suites');
    assert(testResultsEmptySuites!.skipped === 0, 'Should have 0 skipped for empty suites');
    console.log('');

    console.log('✅ All tests passed!');

  } finally {
    // Cleanup
    console.log('\nCleaning up test directories...');
    if (fs.existsSync(testBaseDir)) {
      fs.rmSync(testBaseDir, { recursive: true, force: true });
      console.log(`  Removed ${testBaseDir}`);
    }
    if (fs.existsSync('test-reports')) {
      fs.rmSync('test-reports', { recursive: true, force: true });
      console.log('  Removed test-reports');
    }
    if (fs.existsSync('test-uninitialized')) {
      fs.rmSync('test-uninitialized', { recursive: true, force: true });
      console.log('  Removed test-uninitialized');
    }
    if (fs.existsSync('test-temp-stats')) {
      fs.rmSync('test-temp-stats', { recursive: true, force: true });
      console.log('  Removed test-temp-stats');
    }
  }
}

runTests().catch(error => {
  console.error('\n❌ Test failed:', error.message);
  process.exit(1);
});
