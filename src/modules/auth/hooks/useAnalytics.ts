import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import API_CLIENT from '@/services/api-client';
import { Routes } from '@/services/api/routes/routes';

// Types for analytics data
interface MonthlyReport {
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  incomeChangePercent: number;
  expenseChangePercent: number;
  balanceChangePercent: number;
}

interface TrendChartData {
  date: string;
  income: number;
  expense: number;
  balance: number;
}

interface TrendChartDataResponsive {
  data: TrendChartData[];
  periodComparisons: {
    previousData: {
      balance: number;
    };
  };
}

interface DetailedReportData {
  period: {
    startDate: string;
    endDate: string;
  };
  summary: {
    totalIncome: number;
    totalExpense: number;
    balance: number;
    transactionCount: number;
  };
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    totalAmount: number;
    transactionCount: number;
    percentage: number;
  }>;

  parentCategoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    totalAmount: number;
    transactionCount: number;
    percentage: number;
  }>;

  walletBreakdown: Array<{
    walletId: string;
    walletName: string;
    walletType: string;
    totalIncome: number;
    totalExpense: number;
    currentBalance: number;
  }>;
  topExpenseCategories: Array<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    totalAmount: number;
    transactionCount: number;
    percentage: number;
  }>;
  topIncomeCategories: Array<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    totalAmount: number;
    transactionCount: number;
    percentage: number;
  }>;
}

interface ComparisonData {
  type: 'yearly' | 'monthly';
  summary: {
    currentIncome: number;
    currentExpense: number;
    incomeChange: number;
    expenseChange: number;
    incomeChangePercent: number;
    expenseChangePercent: number;
  };
  chartData: Array<{
    label: string;
    totalIncome: number;
    totalExpense: number;
    difference: number;
    changePercent: number;
  }>;
  currentPeriod: string;
  previousPeriod: string;
}

// Types for comparison parameters
interface ComparisonParams {
  month?: string; // Format: "YYYY-MM"
  year?: number;
  walletId?: string;
  categoryId?: string;
  transactionType?: 'INCOME' | 'EXPENSE';
  timeRange?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  groupBy?: 'DAY' | 'WEEK' | 'MONTH' | 'CATEGORY' | 'WALLET';
}

interface DashboardData {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
  topCategories: Array<{
    id: string;
    name: string;
    amount: number;
    percentage: number;
  }>;
  recentTransactions: Array<{
    id: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
  }>;
}

// Types for category detail data
interface CategoryDetailData {
  category: {
    id: string;
    name: string;
    icon: string;
    color: string;
    parentName: string;
  };
  period: {
    month: string;
    startDate: string;
    endDate: string;
  };
  summary: {
    totalAmount: number;
    transactionCount: number;
    averageAmount: number;
    percentageOfTotal: number;
  };
  chartData: Array<{
    label: string;
    amount: number;
    count: number;
  }>;
  recentTransactions: any[];
  allTransactions: {
    id: string;
    amount: number;
    categoryColor: string;
    categoryIcon: string;
    categoryName: string;
    date: string; // ISO date string
    description: string;
    type: 'INCOME' | 'EXPENSE';
    walletName: string;
  }[];
}

// Types for analytics parameters
interface AnalyticsParams {
  month?: string; // Format: "YYYY-MM"
  year?: number;
  walletId?: string;
  categoryId?: string;
  timeRange?: string;
  groupBy?: string;
  transactionType?: 'INCOME' | 'EXPENSE';
}

// Types for detailed report parameters (new format)
interface DetailedReportParams {
  month?: string; // Format: "YYYY-MM"
  year?: number;
  walletId?: string;
  categoryId?: string;
  timeRange?: string;
  groupBy?: string;
  transactionType?: string;
}

interface MonthlyReportParams {
  month: string; // Format: "YYYY-MM"
}

interface CategoryDetailParams {
  categoryId: string;
  transactionType?: string;
}

export function useAnalytics() {
  const { token } = useAuthStore();

  // ✅ Query to get monthly report
  const getMonthlyReportQuery = (params: MonthlyReportParams) =>
    useQuery({
      queryKey: ['analytics', 'monthly-report', params.month],
      queryFn: async (): Promise<MonthlyReport> => {
        const response = await API_CLIENT.get(
          Routes.analytics.getMonthlyReport,
          {
            params: { month: params.month },
          }
        );
        return response.data;
      },
      enabled: !!token && !!params.month,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get trend chart data
  const getTrendChartQuery = (params: AnalyticsParams) =>
    useQuery({
      queryKey: ['analytics', 'trend-chart', params],
      queryFn: async (): Promise<TrendChartDataResponsive> => {
        const response = await API_CLIENT.get(Routes.analytics.getTrendChart, {
          params: {
            month: params.month,
            year: params.year,
            walletId: params.walletId,
            categoryId: params.categoryId,
            timeRange: params.timeRange,
            transactionType: params.transactionType,
            groupBy: params.groupBy,
          },
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get detailed report
  const getDetailedReportQuery = (params: DetailedReportParams) =>
    useQuery({
      queryKey: ['analytics', 'detailed-report', params],
      queryFn: async (): Promise<DetailedReportData> => {
        const response = await API_CLIENT.get(
          Routes.analytics.getDetailedReport,
          {
            params: {
              month: params.month,
              year: params.year,
              walletId: params.walletId,
              categoryId: params.categoryId,
              timeRange: params.timeRange,
              groupBy: params.groupBy,
              transactionType: params.transactionType,
            },
          }
        );
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get comparison data
  const getComparisonQuery = (params: ComparisonParams) =>
    useQuery({
      queryKey: ['analytics', 'comparison', params],
      queryFn: async (): Promise<ComparisonData> => {
        const response = await API_CLIENT.get(Routes.analytics.getComparison, {
          params: {
            month: params.month,
            year: params.year,
            walletId: params.walletId,
            categoryId: params.categoryId,
            transactionType: params.transactionType,
            timeRange: params.timeRange,
            groupBy: params.groupBy,
          },
        });
        return response.data;
      },
      enabled: !!token,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  // ✅ Query to get dashboard data
  const getDashboardQuery = useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: async (): Promise<DashboardData> => {
      const response = await API_CLIENT.get(Routes.analytics.getDashboard);
      return response.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // ✅ Query to get category detail data
  const getCategoryDetailQuery = (params: CategoryDetailParams) =>
    useQuery({
      queryKey: ['analytics', 'category-detail', params.categoryId],
      queryFn: async (): Promise<CategoryDetailData> => {
        const response = await API_CLIENT.get(
          Routes.analytics.getCategoryDetail,
          {
            params: {
              categoryId: params.categoryId,
              transactionType: params.transactionType,
            },
          }
        );
        return response.data;
      },
      enabled: !!token && !!params.categoryId && !!params.transactionType,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });

  return {
    // Queries
    getMonthlyReportQuery,
    getTrendChartQuery,
    getDetailedReportQuery,
    getComparisonQuery,
    getDashboardQuery,
    getCategoryDetailQuery,
  };
}
