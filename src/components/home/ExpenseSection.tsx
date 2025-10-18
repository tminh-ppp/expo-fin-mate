import React, { useMemo, useState } from 'react';
import { Modal, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import MonthlyBarChart, { MonthlyBar } from './MonthlyBarChart';
import MonthPickerModal from './MonthPickerModal';
import IcSpending from '../icons/IcSpending';
import IcIncome from '../icons/IcIncome';
import {
  ArrowDown2,
  ArrowUp2,
  Eye,
  EyeSlash,
  MoneyRecive,
  MoneySend,
} from 'iconsax-react-native';
import { useAnalytics } from '@/modules/auth/hooks/useAnalytics';
import SegmentedControl from '@/components/common/SegmentedControl';
import CategoryList, {
  CategoryItem,
} from '@/components/analytics/CategoryList';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { formatCurrencyToVND } from '@/utils/utils';

type Props = {};

const formatMonthLabel = (monthLabel: string) => {
  if (!monthLabel || typeof monthLabel !== 'string') return 'Không xác định';

  // Format: "2025-01" -> "T1", "2025-02" -> "T2", etc.
  const monthMatch = monthLabel.match(/\d{4}-(\d{2})/);
  if (monthMatch) {
    const monthNum = parseInt(monthMatch[1]);
    if (monthNum >= 1 && monthNum <= 12) {
      if (monthNum === new Date().getMonth() + 1) {
        return 'Tháng này';
      } else {
        return `T${monthNum}`;
      }
    }
  }

  return monthLabel;
};

// Helper function để xử lý data BE và tạo ra 2 mảng expense và income riêng biệt
const processBEData = (rawData: any[]) => {
  if (!rawData || !Array.isArray(rawData))
    return { expenseData: [], incomeData: [] };

  // Tạo expense data - hiển thị đủ 12 tháng (bao gồm cả value = 0)
  const expenseData = rawData
    .filter((item: any) => item && typeof item === 'object')
    .map((item: any) => ({
      label: formatMonthLabel(item.label),
      value:
        typeof item.expense === 'number' && !isNaN(item.expense)
          ? item.expense
          : 0,
    }));

  // Tạo income data - hiển thị đủ 12 tháng (bao gồm cả value = 0)
  const incomeData = rawData
    .filter((item: any) => item && typeof item === 'object')
    .map((item: any) => ({
      label: formatMonthLabel(item.label),
      value:
        typeof item.income === 'number' && !isNaN(item.income)
          ? item.income
          : 0,
    }));

  return { expenseData, incomeData };
};

const ExpenseSection: React.FC<Props> = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(
    new Date().getMonth()
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [hideAmounts, setHideAmounts] = useState<boolean>(true);
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-12
  const [pickerVisible, setPickerVisible] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [expenseCatTab, setExpenseCatTab] = useState<'child' | 'parent'>(
    'child'
  );
  const router = useRouter();

  const { getMonthlyReportQuery, getDetailedReportQuery, getTrendChartQuery } =
    useAnalytics();

  const monthParam = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

  const { data: monthlyData } = getMonthlyReportQuery({
    month: monthParam,
  });

  const { data: detailedData } = getDetailedReportQuery({
    month: monthParam,
    transactionType: tab === 'expense' ? 'EXPENSE' : 'INCOME',
  });
  const { data: chartData2 } = getTrendChartQuery({
    month: monthParam,
    year: selectedYear,
    timeRange: 'MONTHLY',
    groupBy: 'WEEK',
  });

  // Expense categories - child and parent
  const expenseCategoriesChild: CategoryItem[] = useMemo(() => {
    if (!detailedData?.categoryBreakdown) return [];

    return detailedData.categoryBreakdown.map((category: any) => ({
      name: category.categoryName,
      amount: category.totalAmount,
      color: category.categoryColor + '14', // Add 14 for opacity
      image: category.categoryIcon, // Default icon, can be enhanced later
      transactions: [], // Empty for now, can be enhanced later
      categoryId: category.categoryId,
    }));
  }, [detailedData, monthParam, tab]);

  const expenseCategoriesParent: CategoryItem[] = useMemo(() => {
    if (!detailedData?.parentCategoryBreakdown) return [];

    return detailedData.parentCategoryBreakdown.map((category: any) => ({
      name: category.categoryName,
      amount: category.totalAmount,
      color: category.categoryColor + '14', // Add 14 for opacity
      image: category.categoryIcon, // Default icon, can be enhanced later
      transactions: [], // Empty for now, can be enhanced later
      categoryId: category.categoryId,
    }));
  }, [detailedData, monthParam, tab]);

  const expenseData: MonthlyBar[] = useMemo(() => {
    if (!chartData2?.data || !Array.isArray(chartData2.data)) {
      return [];
    }

    // Sử dụng helper function để xử lý data từ BE
    const { expenseData: beExpenseData } = processBEData(chartData2.data);
    return beExpenseData;
  }, [chartData2?.data]);

  const incomeData: MonthlyBar[] = useMemo(() => {
    if (!chartData2?.data || !Array.isArray(chartData2.data)) {
      return [];
    }

    // Sử dụng helper function để xử lý data từ BE
    const { incomeData: beIncomeData } = processBEData(chartData2.data);
    return beIncomeData;
  }, [chartData2?.data]);

  const chartData = tab === 'expense' ? expenseData : incomeData;

  // Reset activeIndex khi data thay đổi hoặc tab thay đổi
  React.useEffect(() => {
    if (
      activeIndex !== null &&
      (!chartData || activeIndex >= chartData.length)
    ) {
      setActiveIndex(null);
      setModalVisible(false);
    }
  }, [chartData, activeIndex]);

  const maskCurrency = (val: number): string => {
    const visible = hideAmounts
      ? ''.padEnd(3, '*')
      : val.toLocaleString('vi-VN');
    return `${visible}đ`;
  };

  const onBarPress = (index: number) => {
    // Kiểm tra index có hợp lệ không
    if (!chartData || index < 0 || index >= chartData.length) {
      return;
    }

    // First tap highlights and shows tooltip; second tap on same bar opens modal
    if (activeIndex === index) {
      setModalVisible(true);
    } else {
      setActiveIndex(index);
      setModalVisible(false);
    }
  };

  const handleCreateTransaction = () => {
    // TODO: Navigate to create transaction screen
    router.push(ERouteTable.ADD_EXPENSE);
  };

  console.log(monthlyData, '--monthlyData');

  return (
    <View className='p-4 mt-4'>
      {/* Header */}
      <View className='flex-row justify-between items-center mb-3'>
        <View className='flex-row items-center gap-2'>
          <Text className='text-primary text-2xl font-semibold ml-2'>
            Thu chi
          </Text>
          <TouchableOpacity
            onPress={() => setHideAmounts(s => !s)}
            className='w-7 h-7 rounded-full items-center justify-center'
          >
            {hideAmounts ? (
              <Eye size={16} color='#000' variant='Bold' />
            ) : (
              <EyeSlash size={16} color='#000' variant='Bold' />
            )}
          </TouchableOpacity>
        </View>
        <View className='bg-[#0F975414] flex-row rounded-full'>
          <TouchableOpacity
            onPress={() => setTab('expense')}
            className={`px-2 rounded-full py-0.5 ${tab === 'expense' ? 'bg-primary-main' : ''}`}
          >
            <Text
              className={`${tab === 'expense' ? 'text-white' : 'text-[#637381] font-semibold'}`}
            >
              Chi
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab('income')}
            className={`px-2 rounded-full py-0.5 ${tab !== 'expense' ? 'bg-primary-main' : ''}`}
          >
            <Text
              className={`${tab !== 'expense' ? 'text-white' : 'text-[#637381] font-semibold'}`}
            >
              Thu
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <View className='flex-row justify-between mt-4'>
        <View>
          <View className='flex-row gap-2 items-center'>
            {tab === 'expense' ? (
              <MoneySend size='26' color='#FFA903' variant='Bold' />
            ) : (
              <MoneyRecive size='26' color='#FFA903' variant='Bold' />
            )}
            <Text className='font-semibold'>
              {tab === 'expense' ? 'Chi tiêu' : 'Thu Nhập'}
            </Text>
          </View>
          {tab === 'expense' ? (
            <View className='flex-row gap-2 mt-4 items-center'>
              <Text className='font-bold text-2xl'>
                {formatCurrencyToVND(monthlyData?.totalExpense || 0)}đ
              </Text>
              <Text
                style={{
                  color:
                    monthlyData?.expenseChangePercent || 0 > 0
                      ? '#22C55E'
                      : '#E84343',
                }}
              >
                {monthlyData?.expenseChangePercent || 0 > 0 ? '↑' : '↓'}{' '}
                {monthlyData?.expenseChangePercent}%
              </Text>
            </View>
          ) : (
            <View className='flex-row gap-2 mt-4 items-center'>
              <Text className='font-bold text-2xl'>
                {formatCurrencyToVND(monthlyData?.totalIncome || 0)}đ
              </Text>
              <Text
                style={{
                  color:
                    monthlyData?.incomeChangePercent || 0 > 0
                      ? '#22C55E'
                      : '#E84343',
                }}
              >
                {monthlyData?.incomeChangePercent || 0 > 0 ? '↑' : '↓'}{' '}
                {monthlyData?.incomeChangePercent}%
              </Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          className='px-3 py-2 h-[30px] bg-[#919EAB14] rounded-full border border-[#ECECEC] flex-row items-center'
          onPress={() => setPickerVisible(true)}
        >
          <Text className='text-sm text-primary font-semibold'>
            {`${String(selectedMonth).padStart(2, '0')}/${selectedYear}`}{' '}
          </Text>
          <ArrowDown2 size={14} color='#000' variant='Outline' />
        </TouchableOpacity>
      </View>

      <View className='h-5' />
      {/* Chart */}
      <MonthlyBarChart
        data={chartData}
        activeIndex={activeIndex}
        onBarPress={onBarPress}
      />

      <View className='h-9' />

      {/* Footer link */}
      <View className='items-center mt-3'>
        <TouchableOpacity
          className='flex-row items-center gap-2'
          onPress={() => setShowDetail(!showDetail)}
        >
          <Text className='text-secondary-main text-[12px]'>Chi tiết</Text>
          {!showDetail ? (
            <ArrowDown2 size={14} color='#FFA903' variant='Outline' />
          ) : (
            <ArrowUp2 size={14} color='#FFA903' variant='Outline' />
          )}
        </TouchableOpacity>
      </View>
      {showDetail && (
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
            title={`Danh mục ${tab === 'expense' ? 'chi tiêu' : 'thu nhập'}`}
            data={
              expenseCatTab === 'child'
                ? expenseCategoriesChild
                : expenseCategoriesParent
            }
            onCreateTransaction={handleCreateTransaction}
            categoryType={tab}
          />
        </View>
      )}

      <View className='h-3' />
      {/* Modal appears only after a bar is active and pressed again */}
      <Modal
        visible={modalVisible}
        transparent
        animationType='fade'
        onRequestClose={() => setModalVisible(false)}
      >
        <View className='flex-1 bg-black/40 justify-end'>
          <View className='bg-white rounded-t-3xl p-5'>
            <Text className='text-center text-primary font-semibold mb-2'>
              Chi tiết tháng
            </Text>
            {activeIndex !== null && chartData && chartData[activeIndex] && (
              <Text className='text-center text-secondary'>
                {chartData[activeIndex].label} •{' '}
                {chartData[activeIndex].value.toLocaleString('vi-VN')}đ
              </Text>
            )}
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              className='mt-5 bg-primary-main rounded-2xl py-3 items-center'
            >
              <Text className='text-white font-semibold'>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Month picker */}
      <MonthPickerModal
        visible={pickerVisible}
        initialYear={selectedYear}
        initialMonth={selectedMonth}
        onClose={() => setPickerVisible(false)}
        onConfirm={(y, m) => {
          setSelectedYear(y);
          setSelectedMonth(m);
          setPickerVisible(false);
        }}
      />
    </View>
  );
};

export default ExpenseSection;

const styles = StyleSheet.create({
  cardActive: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    borderWidth: 1,
    borderColor: '#ECEAFB',
    backgroundColor: '#FFFFFF',
  },
  cardInactiveTint: {
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    // elevation: 1,
    borderWidth: 1,
    borderColor: '#F4F2FF',
    backgroundColor: 'transparent',
  },
});
