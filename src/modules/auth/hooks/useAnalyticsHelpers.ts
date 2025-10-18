// Helper functions cho Analytics

/**
 * Format date thành ISO string cho API
 */
export const formatDateForAPI = (date: Date): string => {
  return date.toISOString();
};

/**
 * Format date thành "YYYY-MM" cho monthly report
 */
export const formatMonthForAPI = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Tạo date range cho tháng hiện tại
 */
export const getCurrentMonthRange = () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );

  return {
    startDate: formatDateForAPI(startOfMonth),
    endDate: formatDateForAPI(endOfMonth),
  };
};

/**
 * Tạo date range cho tháng trước
 */
export const getPreviousMonthRange = () => {
  const now = new Date();
  const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfPrevMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    0,
    23,
    59,
    59,
    999
  );

  return {
    startDate: formatDateForAPI(startOfPrevMonth),
    endDate: formatDateForAPI(endOfPrevMonth),
  };
};

/**
 * Tạo date range cho tuần hiện tại
 */
export const getCurrentWeekRange = () => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay()); // Chủ nhật
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6); // Thứ 7
  endOfWeek.setHours(23, 59, 59, 999);

  return {
    startDate: formatDateForAPI(startOfWeek),
    endDate: formatDateForAPI(endOfWeek),
  };
};

/**
 * Tạo date range cho năm hiện tại
 */
export const getCurrentYearRange = () => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

  return {
    startDate: formatDateForAPI(startOfYear),
    endDate: formatDateForAPI(endOfYear),
  };
};

/**
 * Format số tiền thành VND
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format phần trăm
 */
export const formatPercentage = (value: number): string => {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
};

/**
 * Tính phần trăm thay đổi
 */
export const calculatePercentageChange = (
  current: number,
  previous: number
): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

/**
 * Lấy màu cho phần trăm thay đổi
 */
export const getChangeColor = (change: number): string => {
  if (change > 0) return '#10B981'; // Green
  if (change < 0) return '#EF4444'; // Red
  return '#6B7280'; // Gray
};

/**
 * Lấy icon cho phần trăm thay đổi
 */
export const getChangeIcon = (change: number): 'up' | 'down' | 'neutral' => {
  if (change > 0) return 'up';
  if (change < 0) return 'down';
  return 'neutral';
};

/**
 * Tạo default params cho analytics
 */
export const createDefaultAnalyticsParams = (
  timeRange: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' = 'MONTHLY'
) => {
  let dateRange;

  switch (timeRange) {
    case 'DAILY':
      dateRange = getCurrentWeekRange();
      break;
    case 'WEEKLY':
      dateRange = getCurrentMonthRange();
      break;
    case 'MONTHLY':
      dateRange = getCurrentMonthRange();
      break;
    case 'QUARTERLY':
      dateRange = getCurrentYearRange();
      break;
    case 'YEARLY':
      dateRange = getCurrentYearRange();
      break;
    default:
      dateRange = getCurrentMonthRange();
  }

  const groupBy: 'DAY' | 'WEEK' | 'MONTH' | 'CATEGORY' | 'WALLET' =
    timeRange === 'DAILY' ? 'DAY' : 'MONTH';

  return {
    ...dateRange,
    timeRange,
    groupBy,
  };
};
