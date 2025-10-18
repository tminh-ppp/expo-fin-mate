import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StatusBar, Text, View } from 'react-native';
import SegmentedControl from '@/components/common/SegmentedControl';
import AnalyticsChartCard, {
  Period,
} from '@/components/analytics/AnalyticsChartCard';
import MonthlyBarChart, {
  MonthlyBar,
} from '@/components/charts/MonthlyBarChart';
import DifferenceBarChart, {
  DifferenceBar,
} from '@/components/charts/DifferenceBarChart';
import CategoryList, {
  CategoryItem,
} from '@/components/analytics/CategoryList';
import AppBar from '@/components/common/AppBar';
import { ERouteTable } from '@/constants/route-table';
import { useRouter } from 'expo-router';
import { useAnalytics } from '@/modules/auth/hooks/useAnalytics';
import { formatCurrencyToVND } from '@/utils/utils';

const tabs: Array<{ key: 'income' | 'expense' | 'diff'; label: string }> = [
  { key: 'income', label: 'Thu nhập' },
  { key: 'expense', label: 'Chi tiêu' },
  { key: 'diff', label: 'Chênh lệch' },
];

export default function AnalyticsScreen() {
  const [active, setActive] = useState<'income' | 'expense' | 'diff'>(
    'expense'
  );
  const [period, setPeriod] = useState<Period>('month');
  const [activeIndex, setActiveIndex] = useState<number | null>(5);

  // Separate category tab states for each main tab
  const [expenseCatTab, setExpenseCatTab] = useState<'child' | 'parent'>(
    'child'
  );
  const [incomeCatTab, setIncomeCatTab] = useState<'child' | 'parent'>('child');
  const router = useRouter();

  // API calls
  const { getComparisonQuery, getTrendChartQuery, getDetailedReportQuery } =
    useAnalytics();

  // Comparison API call based on period
  const comparisonParams = useMemo(() => {
    if (period === 'year') {
      return { year: new Date().getFullYear() };
    }
    return {}; // No params for month
  }, [period]);

  const { data: comparisonData, isLoading: isComparisonLoading } =
    getComparisonQuery(comparisonParams);

  // Expense chart API call
  const expenseChartParams = useMemo(
    () => ({
      timeRange: period === 'year' ? 'YEARLY' : 'MONTHLY',
      groupBy: period === 'year' ? 'YEARLY' : 'MONTH',
      transactionType: 'EXPENSE' as const,
    }),
    [period]
  );

  const { data: expenseChartData, isLoading: isExpenseChartLoading } =
    getTrendChartQuery(expenseChartParams);

  // Income chart API call
  const incomeChartParams = useMemo(
    () => ({
      timeRange: period === 'year' ? 'YEARLY' : 'MONTHLY',
      groupBy: period === 'year' ? 'YEARLY' : 'MONTH',
      transactionType: 'INCOME' as const,
    }),
    [period]
  );

  const { data: incomeChartData, isLoading: isIncomeChartLoading } =
    getTrendChartQuery(incomeChartParams);

  // Detailed report for categories
  const detailedReportParams = useMemo(
    () => ({
      timeRange: period === 'year' ? 'YEARLY' : 'MONTHLY',
      groupBy: 'CATEGORY',
      transactionType:
        active === 'expense'
          ? 'EXPENSE'
          : active === 'income'
            ? 'INCOME'
            : 'INCOME',
    }),
    [period, active]
  );

  const { data: detailedReportData, isLoading: isDetailedReportLoading } =
    getDetailedReportQuery(detailedReportParams);

  const expenseData: MonthlyBar[] = useMemo(() => {
    if (!expenseChartData?.data || !Array.isArray(expenseChartData.data)) {
      return [];
    }

    return expenseChartData.data.map((item: any) => ({
      label: item.label,
      value: item.expense || 0,
    }));
  }, [expenseChartData?.data]);

  const incomeData: MonthlyBar[] = useMemo(() => {
    if (!incomeChartData?.data || !Array.isArray(incomeChartData.data)) {
      return [];
    }

    return incomeChartData.data.map((item: any) => ({
      label: item.label,
      value: item.income || 0,
    }));
  }, [incomeChartData?.data]);

  const diffData: DifferenceBar[] = useMemo(() => {
    if (!comparisonData?.chartData) {
      return [];
    }

    return comparisonData.chartData.map(item => ({
      label: item.label,
      income: item.totalIncome,
      expense: item.totalExpense,
    }));
  }, [comparisonData?.chartData]);

  console.log(comparisonData);

  // Expense categories - child and parent
  const expenseCategoriesChild: CategoryItem[] = useMemo(() => {
    if (!detailedReportData?.categoryBreakdown) {
      return [];
    }

    return detailedReportData.categoryBreakdown
      .filter((category: any) => category.totalAmount > 0)
      .map((category: any) => ({
        categoryId: category.categoryId,
        name: category.categoryName,
        amount: category.totalAmount,
        color: category.categoryColor + '14',
        image: category.categoryIcon,
        transactions: [],
      }));
  }, [detailedReportData?.categoryBreakdown]);

  const expenseCategoriesParent: CategoryItem[] = useMemo(() => {
    if (!detailedReportData?.parentCategoryBreakdown) return [];

    return detailedReportData.parentCategoryBreakdown
      .filter((category: any) => category.totalAmount > 0)
      .map((category: any) => ({
        categoryId: category.categoryId,
        name: category.categoryName,
        amount: category.totalAmount,
        color: category.categoryColor + '14',
        image: category.categoryIcon,
        transactions: [],
      }));
  }, [detailedReportData?.parentCategoryBreakdown]);

  // Income categories - child and parent
  const incomeCategoriesChild: CategoryItem[] = useMemo(() => {
    if (!detailedReportData?.categoryBreakdown) {
      return [];
    }

    return detailedReportData.categoryBreakdown
      .filter((category: any) => category.totalAmount > 0)
      .map((category: any) => ({
        categoryId: category.categoryId,
        name: category.categoryName,
        amount: category.totalAmount,
        color: category.categoryColor + '14',
        image: category.categoryIcon,
        transactions: [],
      }));
  }, [detailedReportData?.categoryBreakdown]);

  const incomeCategoriesParent: CategoryItem[] = useMemo(() => {
    if (!detailedReportData?.parentCategoryBreakdown) return [];

    return detailedReportData.parentCategoryBreakdown
      .filter((category: any) => category.totalAmount > 0)
      .map((category: any) => ({
        categoryId: category.categoryId,
        name: category.categoryName,
        amount: category.totalAmount,
        color: category.categoryColor + '14',
        image: category.categoryIcon,
        transactions: [],
      }));
  }, [detailedReportData?.parentCategoryBreakdown]);

  const onBarPress = (index: number) => setActiveIndex(index);

  const handleCreateTransaction = () => {
    router.push(ERouteTable.ADD_EXPENSE);
  };

  const renderExpenseChart = () => {
    const totalValue =
      expenseData.length > 0
        ? expenseData[expenseData.length - 1]?.value.toLocaleString('vi-VN') +
          'đ'
        : '0đ';

    const yMax =
      expenseData.length > 0
        ? Math.max(...expenseData.map(d => d.value), 1)
        : 16_000_000;
    const yStep = Math.ceil(yMax / 4 / 1_000_000) * 1_000_000 || 4_000_000;

    return (
      <AnalyticsChartCard
        title={period === 'year' ? 'Tổng chi năm này' : 'Tổng chi tháng này'}
        totalLabel=''
        totalValue={totalValue}
        changeText={`${formatCurrencyToVND(expenseChartData?.periodComparisons?.previousData?.balance || 0)}đ So với cùng kỳ tuần trước`}
        changeTint='down'
        headerTint='expense'
        period={period}
        onChangePeriod={setPeriod}
        footer={
          <View>
            <SegmentedControl
              items={[
                { key: 'child', label: 'Danh mục con' },
                { key: 'parent', label: 'Danh mục cha' },
              ]}
              value={expenseCatTab}
              onChange={v => setExpenseCatTab(v)}
            />
            <CategoryList
              title='Danh mục chi'
              data={
                expenseCatTab === 'child'
                  ? expenseCategoriesChild
                  : expenseCategoriesParent
              }
              onCreateTransaction={handleCreateTransaction}
              categoryType={active}
            />
          </View>
        }
      >
        {isExpenseChartLoading ? (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Đang tải dữ liệu...</Text>
          </View>
        ) : expenseData.length > 0 ? (
          <MonthlyBarChart
            data={expenseData}
            activeIndex={activeIndex}
            onBarPress={onBarPress}
            yMax={yMax}
            yStep={yStep}
          />
        ) : (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Không có dữ liệu để hiển thị</Text>
          </View>
        )}
      </AnalyticsChartCard>
    );
  };

  const renderIncomeChart = () => {
    const totalValue =
      incomeData.length > 0
        ? incomeData[incomeData.length - 1]?.value.toLocaleString('vi-VN') + 'đ'
        : '0đ';

    const yMax =
      incomeData.length > 0
        ? Math.max(...incomeData.map(d => d.value), 1)
        : 32_000_000;
    const yStep = Math.ceil(yMax / 4 / 1_000_000) * 1_000_000 || 8_000_000;

    return (
      <AnalyticsChartCard
        title={period === 'year' ? 'Tổng thu năm này' : 'Tổng thu tháng này'}
        totalLabel=''
        totalValue={totalValue}
        changeText={`${formatCurrencyToVND(incomeChartData?.periodComparisons?.previousData?.balance || 0)} So với cùng kỳ tháng trước`}
        changeTint='up'
        headerTint='income'
        period={period}
        onChangePeriod={setPeriod}
        footer={
          <View>
            <SegmentedControl
              items={[
                { key: 'child', label: 'Danh mục con' },
                { key: 'parent', label: 'Danh mục cha' },
              ]}
              value={incomeCatTab}
              onChange={v => setIncomeCatTab(v)}
            />
            <CategoryList
              title='Danh mục thu'
              data={
                incomeCatTab === 'child'
                  ? incomeCategoriesChild
                  : incomeCategoriesParent
              }
              onCreateTransaction={handleCreateTransaction}
              categoryType={active}
            />
          </View>
        }
      >
        {isIncomeChartLoading ? (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Đang tải dữ liệu...</Text>
          </View>
        ) : incomeData.length > 0 ? (
          <MonthlyBarChart
            data={incomeData}
            activeIndex={activeIndex}
            onBarPress={onBarPress}
            yMax={yMax}
            yStep={yStep}
          />
        ) : (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Không có dữ liệu để hiển thị</Text>
          </View>
        )}
      </AnalyticsChartCard>
    );
  };

  const renderDiffSummary = () => {
    if (!comparisonData) {
      return (
        <View className='items-center justify-center py-10'>
          <Text className='text-secondary'>Không có dữ liệu để hiển thị</Text>
        </View>
      );
    }

    const currentPeriodData = comparisonData.chartData.find(
      item => item.label === comparisonData.currentPeriod
    );
    const previousPeriodData = comparisonData.chartData.find(
      item => item.label === comparisonData.previousPeriod
    );

    const currentDifference = currentPeriodData?.difference || 0;
    const previousDifference = previousPeriodData?.difference || 0;

    return (
      <View>
        {/* Current Period */}
        <View className='flex-row items-center justify-between pb-3'>
          <View
            className='px-3 py-3 rounded-xl'
            style={{ backgroundColor: '#F1F0FA' }}
          >
            <Text className='text-primary text-[12px] font-semibold'>
              {comparisonData.currentPeriod}
            </Text>
          </View>
          <View className='flex-1 px-3'>
            <Text className='text-secondary text-[12px]'>
              Thu: {currentPeriodData?.totalIncome.toLocaleString('vi-VN')}đ
            </Text>
            <Text className='text-secondary text-[12px]'>
              Chi: {currentPeriodData?.totalExpense.toLocaleString('vi-VN')}đ
            </Text>
          </View>
          <Text
            className='text-[12px] font-semibold'
            style={{ color: currentDifference >= 0 ? '#22C55E' : '#E84343' }}
          >
            Còn lại {currentDifference.toLocaleString('vi-VN')}đ
          </Text>
        </View>
        <View className='h-[1px] bg-[#F1F0FA]' />
        {/* Previous Period */}
        <View className='flex-row items-center justify-between pt-3'>
          <View
            className='px-3 py-3 rounded-xl'
            style={{ backgroundColor: '#F1F0FA' }}
          >
            <Text className='text-primary text-[12px] font-semibold'>
              {comparisonData.previousPeriod}
            </Text>
          </View>
          <View className='flex-1 px-3'>
            <Text className='text-secondary text-[12px]'>
              Thu: {previousPeriodData?.totalIncome.toLocaleString('vi-VN')}đ
            </Text>
            <Text className='text-secondary text-[12px]'>
              Chi: {previousPeriodData?.totalExpense.toLocaleString('vi-VN')}đ
            </Text>
          </View>
          <Text
            className='text-[12px] font-semibold'
            style={{ color: previousDifference >= 0 ? '#22C55E' : '#E84343' }}
          >
            Còn lại {previousDifference.toLocaleString('vi-VN')}đ
          </Text>
        </View>
      </View>
    );
  };

  const renderDiffChart = () => {
    const totalValue = comparisonData?.summary
      ? `${comparisonData.summary.currentIncome.toLocaleString('vi-VN')}đ`
      : '40.000.000đ';

    const changeText = comparisonData?.summary
      ? `${Math.abs(comparisonData.summary.incomeChange).toLocaleString('vi-VN')}đ so với ${comparisonData.previousPeriod}`
      : '60.000.000đ so với cùng kỳ năm trước';

    const changeTint = comparisonData?.summary?.incomeChangePercent
      ? comparisonData.summary.incomeChangePercent >= 0
        ? 'up'
        : 'down'
      : 'up';

    const yMax =
      diffData.length > 0
        ? Math.max(...diffData.map(d => Math.max(d.income, d.expense)), 1)
        : 200_000_000;
    const yStep = Math.ceil(yMax / 4 / 1_000_000) * 1_000_000 || 50_000_000;

    return (
      <AnalyticsChartCard
        title={
          period === 'year'
            ? 'Tổng chênh lệch năm này'
            : 'Tổng chênh lệch tháng này'
        }
        totalLabel=''
        totalValue={totalValue}
        changeText={changeText}
        changeTint={changeTint}
        headerTint='diff'
        period={period}
        onChangePeriod={setPeriod}
        footer={<View className='mt-10'>{renderDiffSummary()}</View>}
      >
        {isComparisonLoading ? (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Đang tải dữ liệu...</Text>
          </View>
        ) : diffData.length > 0 ? (
          <DifferenceBarChart
            data={diffData}
            activeIndex={activeIndex}
            onBarPress={onBarPress}
            yMax={yMax}
            yStep={yStep}
          />
        ) : (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Không có dữ liệu để hiển thị</Text>
          </View>
        )}
      </AnalyticsChartCard>
    );
  };

  const renderChartSection = () => {
    switch (active) {
      case 'expense':
        return renderExpenseChart();
      case 'income':
        return renderIncomeChart();
      case 'diff':
        return renderDiffChart();
      default:
        return renderExpenseChart();
    }
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Biến động thu chi' />
        <SegmentedControl
          items={tabs}
          value={active}
          onChange={v => setActive(v)}
        />
        <ScrollView
          className='flex-1'
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Top tabs */}

          {renderChartSection()}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
