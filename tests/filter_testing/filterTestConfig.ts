/**
 * 筛选框测试集中配置
 * Filter Test Configuration
 * 
 * 集中管理所有筛选框测试的配置，包括：
 * 1. 页面配置（page）
 * 2. 字段名称（FIELD_NAME）
 * 3. 测试用例（testCases）
 * 
 * 使用方式：
 * 1. 在此文件中添加新的测试配置
 * 2. 在测试文件中导入并使用配置
 * 3. npx ts-node tests/filter_testing/generateTestFile.ts advertisement-config-device
 */

// ============================================
// 类型定义
// ============================================

/**
 * 测试用例类型
 */
export interface TestCase {
  value: string;
  expectData?: boolean | null;
  description?: string;
}

/**
 * 页面类型
 */
export type PageType = 'contentGroup' | 'advertisement' | 'adConfig';

/**
 * 页面类型到类名的映射
 */
export const PAGE_TYPE_TO_CLASS_NAME: Record<PageType, string> = {
  'contentGroup': 'ContentGroupPage',
  'advertisement': 'AdvertisementPage',
  'adConfig': 'AdvertisementConfigPage'
};

/**
 * 页面类型到 fixture 名称的映射
 */
export const PAGE_TYPE_TO_FIXTURE_NAME: Record<PageType, string> = {
  'contentGroup': 'contentGroupPage',
  'advertisement': 'advertisementPage',
  'adConfig': 'advertisementConfigPage'
};

/**
 * 筛选框类型
 */
export type FilterType = 'dropdown' | 'input';

/**
 * 筛选框测试配置
 */
export interface FilterTestConfig {
  // 页面信息
  pageType: PageType;
  pageName: string;
  navigationPath: string;
  
  // 导航配置（用于自动导航）
  navigation: {
    firstLevelMenu: string;   // 第一层级菜单，例如："广告管理"、"内容管理"
    secondLevelMenu: string;  // 第二层级菜单，例如："广告场景管理"、"内容分组管理"
  };
  
  // 筛选框信息
  filterType: FilterType;
  fieldName: string;
  fieldLabel: string;
  
  // 测试用例
  testCases: TestCase[];
  
  // 性能测试配置（可选）
  performanceTest?: {
    enabled: boolean;
    maxDuration: number; // 毫秒
    testValue?: string; // 如果不指定，使用 testCases[0].value
  };
}

// ============================================
// 测试配置定义
// ============================================

/**
 * 所有筛选框测试配置
 * 
 * 配置 ID 命名规范：{模块}-{页面}-{字段}
 * 例如：advertisement-scene-status
 */
export const FILTER_TEST_CONFIGS: Record<string, FilterTestConfig> = {
  
  // ==========================================
  // 广告管理 - 广告场景管理
  // ==========================================
  
  /**
   * 广告场景管理 - 状态下拉框
   */
  'advertisement-scene-status': {
    pageType: 'advertisement',
    pageName: '广告场景管理',
    navigationPath: '广告管理 > 广告场景管理',
    
    navigation: {
      firstLevelMenu: '广告管理',
      secondLevelMenu: '广告场景管理'
    },
    
    filterType: 'dropdown',
    fieldName: '请选择状态',
    fieldLabel: '状态',
    
    testCases: [
      { value: '启用', expectData: true, description: '预期有数据' },
      { value: '禁用', expectData: true, description: '预期有数据' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 6000
    }
  },
    /**
   * 广告配置管理 - 状态下拉框
   */
  'advertisement-config-status': {
    pageType: 'adConfig',
    pageName: '广告配置管理',
    navigationPath: '广告管理 > 广告配置管理',
    
    navigation: {
      firstLevelMenu: '广告管理',
      secondLevelMenu: '广告配置管理'
    },
    
    filterType: 'dropdown',
    fieldName: '请选择状态',
    fieldLabel: '状态',
    
    testCases: [
      { value: '启用', expectData: true, description: '预期有数据' },
      { value: '禁用', expectData: true, description: '预期有数据' },
      { value: '预备', expectData: true, description: '预期有数据' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 6000
    }
  },
      /**
   * 广告配置管理 - 状态下拉框
   */
  'advertisement-config-device': {
    pageType: 'adConfig',
    pageName: '广告配置管理',
    navigationPath: '广告管理 > 广告配置管理',
    
    navigation: {
      firstLevelMenu: '广告管理',
      secondLevelMenu: '广告配置管理'
    },
    
    filterType: 'dropdown',
    fieldName: '请选择设备类型',
    fieldLabel: '设备类型',
    
    testCases: [
      { value: 'iOS', expectData: true, description: '预期有数据' },
      { value: 'Android', expectData: true, description: '预期有数据' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 6000
    }
  },
  
  /**
   * 广告场景管理 - 广告格式下拉框
   */
  'advertisement-scene-format': {
    pageType: 'advertisement',
    pageName: '广告场景管理',
    navigationPath: '广告管理 > 广告场景管理',
    
    navigation: {
      firstLevelMenu: '广告管理',
      secondLevelMenu: '广告场景管理'
    },
    
    filterType: 'dropdown',
    fieldName: '请选择广告格式',
    fieldLabel: '广告格式',
    
    testCases: [
      { value: 'NATIVE', expectData: true, description: '预期有数据' },
      { value: 'REWARD', expectData: true, description: '预期有数据' },
      { value: 'INTERSTITIAL', expectData: false, description: '预期无数据' },
      { value: 'AppOpen', expectData: false, description: '预期无数据' },
      { value: 'Banner', expectData: false, description: '预期无数据' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 6000
    }
  },
  
  /**
   * 广告场景管理 - 场景代码输入框
   */
  'advertisement-scene-code': {
    pageType: 'advertisement',
    pageName: '广告场景管理',
    navigationPath: '广告管理 > 广告场景管理',
    
    navigation: {
      firstLevelMenu: '广告管理',
      secondLevelMenu: '广告场景管理'
    },
    
    filterType: 'input',
    fieldName: '请输入场景代码',
    fieldLabel: '场景代码',
    
    testCases: [
      { value: 'ziyou', expectData: true, description: '预期有数据' },
      { value: 'popup', expectData: false, description: '预期无数据' },
      { value: 'test', expectData: false, description: '预期无数据' },
      { value: 'notexist', expectData: false, description: '预期无数据' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 5000
    }
  },
  
  /**
   * 广告场景管理 - 场景名称输入框
   */
  'advertisement-scene-name': {
    pageType: 'advertisement',
    pageName: '广告场景管理',
    navigationPath: '广告管理 > 广告场景管理',
    
    navigation: {
      firstLevelMenu: '广告管理',
      secondLevelMenu: '广告场景管理'
    },
    
    filterType: 'input',
    fieldName: '请输入场景名称',
    fieldLabel: '场景名称',
    
    testCases: [
      { value: '奖励', expectData: true, description: '预期有数据' },
      { value: 'popup', expectData: false, description: '预期无数据' },
      { value: 'test', expectData: false, description: '预期无数据' },
      { value: 'notexist', expectData: false, description: '预期无数据' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 5000
    }
  },
  
  // ==========================================
  // 内容管理 - 内容分组管理
  // ==========================================
  
  /**
   * 内容分组管理 - 内容团队下拉框
   */
  'content-group-team': {
    pageType: 'contentGroup',
    pageName: '内容分组管理',
    navigationPath: '内容管理 > 内容分组管理',
    
    navigation: {
      firstLevelMenu: '内容管理',
      secondLevelMenu: '内容分组管理'
    },
    
    filterType: 'dropdown',
    fieldName: '内容团队',
    fieldLabel: '内容团队',
    
    testCases: [
      { value: '华东', expectData: true, description: '' },
      { value: '子游团队', expectData: true, description: '' },
      { value: 'ff', expectData: true, description: '' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 5000
    }
  },
  
  /**
   * 内容分组管理 - 用户别名输入框
   */
  'content-group-user-alias': {
    pageType: 'contentGroup',
    pageName: '内容分组管理',
    navigationPath: '内容管理 > 内容分组管理',
    
    navigation: {
      firstLevelMenu: '内容管理',
      secondLevelMenu: '内容分组管理'
    },
    
    filterType: 'input',
    fieldName: '用户别名',
    fieldLabel: '用户别名',
    
    testCases: [
      { value: '张三', expectData: true, description: '常见用户别名' },
      { value: '李四', expectData: true, description: '常见用户别名' },
      { value: '不存在的用户', expectData: false, description: '不存在的用户' }
    ],
    
    performanceTest: {
      enabled: true,
      maxDuration: 5000
    }
  }
  
  // ==========================================
  // 添加更多配置...
  // ==========================================
  
};

/**
 * 根据配置 ID 获取测试配置
 */
export function getFilterTestConfig(configId: string): FilterTestConfig {
  const config = FILTER_TEST_CONFIGS[configId];
  if (!config) {
    throw new Error(`找不到配置 ID: ${configId}。请检查 filterTestConfig.ts 中的配置。`);
  }
  return config;
}

/**
 * 获取所有配置 ID
 */
export function getAllConfigIds(): string[] {
  return Object.keys(FILTER_TEST_CONFIGS);
}

/**
 * 根据页面类型获取所有配置
 */
export function getConfigsByPageType(pageType: PageType): FilterTestConfig[] {
  return Object.values(FILTER_TEST_CONFIGS).filter(
    config => config.pageType === pageType
  );
}

/**
 * 根据筛选框类型获取所有配置
 */
export function getConfigsByFilterType(filterType: FilterType): FilterTestConfig[] {
  return Object.values(FILTER_TEST_CONFIGS).filter(
    config => config.filterType === filterType
  );
}
