export class Routes {
  static wallets = {
    create: '/wallets',
    getAll: '/wallets',
    getById: (id: string) => `/wallets/${id}`,
    update: (id: string) => `/wallets/${id}`,
    delete: (id: string) => `/wallets/${id}`,
    getTotalBalance: '/wallets/total-balance',
    getByType: '/wallets/by-type',
  };

  static banks = {
    getAll: '/banks',
  };

  static categories = {
    create: '/categories',
    getAll: '/categories',
    getById: (id: string) => `/categories/${id}`,
    update: (id: string) => `/categories/${id}`,
    delete: (id: string) => `/categories/${id}`,
    getHierarchy: '/categories/hierarchy',
    getAvailableIcons: '/categories/icons/available',
  };

  static transactions = {
    create: '/transactions',
    getAll: '/transactions',
    getById: (id: string) => `/transactions/${id}`,
    update: (id: string) => `/transactions/${id}`,
    delete: (id: string) => `/transactions/${id}`,
    getStatistics: '/transactions/statistics',
  };

  static budgets = {
    create: '/budgets',
    getAll: '/budgets',
    getById: (id: string) => `/budgets/${id}`,
    update: (id: string) => `/budgets/${id}`,
    updateAll: '/budgets/total/update',
    delete: (id: string) => `/budgets/${id}`,
    getCurrentMonth: '/budgets/current-month',
    getOverview: '/budgets/overview',
    getAlerts: '/budgets/alerts',
    createRecurring: '/budgets/recurring/create',
  };

  static loans = {
    create: '/loans',
    getDetail: (id: string) => `/loans/${id}/detail`,
    getBorrowersSummary: '/loans/borrowers/summary',
    getBorrowerDetail: (id: string) => `/loans/borrowers/${id}/detail`,
    getLendersSummary: '/loans/lenders/summary',
    getLenderDetail: (id: string) => `/loans/lenders/${id}/detail`,
    getActions: '/loans/actions',
  };

  static borrowers = {
    create: '/borrowers',
    getAll: '/borrowers',
    getById: (id: string) => `/borrowers/${id}`,
    update: (id: string) => `/borrowers/${id}`,
  };

  static savingsGoals = {
    create: '/savings-goals',
    getAll: '/savings-goals',
    getById: (id: string) => `/savings-goals/${id}`,
    update: (id: string) => `/savings-goals/${id}`,
    delete: (id: string) => `/savings-goals/${id}`,
    getActive: '/savings-goals/active',
    getCompleted: '/savings-goals/completed',
    getStats: '/savings-goals/stats',
    addAmount: (id: string) => `/savings-goals/${id}/add-amount`,
    getHistoryStats: '/savings-goals/history/stats',
  };

  static users = {
    getMe: '/users/me',
    update: '/users',
  };

  static notifications = {
    getAll: '/notifications',
  };

  static analytics = {
    getDashboard: '/analytics/dashboard',
    getMonthlyReport: '/analytics/monthly-report',
    getTrendChart: '/analytics/trend-chart',
    getDetailedReport: '/analytics/detailed-report',
    getComparison: '/analytics/comparison',
    getCategoryDetail: '/analytics/category-detail',
  };
}
