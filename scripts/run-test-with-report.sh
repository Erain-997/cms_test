#!/bin/bash

# 清除之前的环境变量
unset REPORT_FOLDER

# 运行测试
echo "Running tests with unified report..."
npx playwright test "$@"

# 显示报告位置
if [ -n "$REPORT_FOLDER" ]; then
  echo ""
  echo "=========================================="
  echo "Report generated at: $REPORT_FOLDER"
  echo "HTML Report: $REPORT_FOLDER/html-report/index.html"
  echo "=========================================="
fi
