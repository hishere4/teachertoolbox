export const translations = {
  'zh-HK': {
    // Navigation
    home: '首頁',
    tools: '工具',
    favorites: '收藏',
    requests: '需求',
    notifications: '通知',
    dashboard: '儀表板',
    login: '登入',
    signup: '註冊',
    logout: '登出',
    
    // Home
    heroTitle: '教師工具市集',
    heroSubtitle: '匯集優質教育工具，助力教學創新',
    browseTools: '瀏覽工具',
    becomeDeveloper: '成為開發者',
    
    // Tools
    toolDetails: '詳情',
    launchTool: '啟動工具',
    externalLink: '外部連結',
    category: '分類',
    subjects: '適用學科',
    gradeLevels: '適用年級',
    developer: '開發者',
    views: '瀏覽',
    
    // Developer
    submitTool: '上架工具',
    myTools: '我的工具',
    pending: '待審核',
    approved: '已批准',
    rejected: '已拒絕',
    
    // Requests
    submitRequest: '提交需求',
    vote: '投票',
    votes: '票',
    
    // Common
    loading: '載入中...',
    error: '錯誤',
    success: '成功',
    cancel: '取消',
    submit: '提交',
    save: '保存',
    delete: '刪除',
    edit: '編輯',
    close: '關閉',
    back: '返回',
    search: '搜尋',
    filter: '篩選',
    sort: '排序',
  },
  'zh-CN': {
    // Navigation
    home: '首页',
    tools: '工具',
    favorites: '收藏',
    requests: '需求',
    notifications: '通知',
    dashboard: '仪表板',
    login: '登录',
    signup: '注册',
    logout: '退出',
    
    // Home
    heroTitle: '教师工具市集',
    heroSubtitle: '汇集优质教育工具，助力教学创新',
    browseTools: '浏览工具',
    becomeDeveloper: '成为开发者',
    
    // Tools
    toolDetails: '详情',
    launchTool: '启动工具',
    externalLink: '外部链接',
    category: '分类',
    subjects: '适用学科',
    gradeLevels: '适用年级',
    developer: '开发者',
    views: '浏览',
    
    // Developer
    submitTool: '上架工具',
    myTools: '我的工具',
    pending: '待审核',
    approved: '已批准',
    rejected: '已拒绝',
    
    // Requests
    submitRequest: '提交需求',
    vote: '投票',
    votes: '票',
    
    // Common
    loading: '加载中...',
    error: '错误',
    success: '成功',
    cancel: '取消',
    submit: '提交',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    close: '关闭',
    back: '返回',
    search: '搜索',
    filter: '筛选',
    sort: '排序',
  },
  'en': {
    // Navigation
    home: 'Home',
    tools: 'Tools',
    favorites: 'Favorites',
    requests: 'Requests',
    notifications: 'Notifications',
    dashboard: 'Dashboard',
    login: 'Login',
    signup: 'Sign Up',
    logout: 'Logout',
    
    // Home
    heroTitle: 'Teacher Toolbox',
    heroSubtitle: 'Discover quality educational tools for innovative teaching',
    browseTools: 'Browse Tools',
    becomeDeveloper: 'Become a Developer',
    
    // Tools
    toolDetails: 'Details',
    launchTool: 'Launch Tool',
    externalLink: 'External Link',
    category: 'Category',
    subjects: 'Subjects',
    gradeLevels: 'Grade Levels',
    developer: 'Developer',
    views: 'Views',
    
    // Developer
    submitTool: 'Submit Tool',
    myTools: 'My Tools',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    
    // Requests
    submitRequest: 'Submit Request',
    vote: 'Vote',
    votes: 'votes',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    submit: 'Submit',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    back: 'Back',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
  },
};

export type Language = 'zh-HK' | 'zh-CN' | 'en';

export function getTranslation(lang: Language, key: keyof typeof translations['zh-HK']) {
  return translations[lang][key] || translations['zh-HK'][key] || key;
}
