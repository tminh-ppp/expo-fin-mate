import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AnalyticsChartCard, {
  Period,
} from '@/components/analytics/AnalyticsChartCard';
import MonthlyBarChart, {
  MonthlyBar,
} from '@/components/charts/MonthlyBarChart';
import AppBar from '@/components/common/AppBar';
import { Calendar } from 'iconsax-react-native';
import { useAnalytics } from '@/modules/auth/hooks/useAnalytics';
// DotDivider is available for reuse in other screens where needed

type Transaction = {
  id: string;
  amount: number;
  categoryColor: string;
  categoryIcon: string;
  categoryName: string;
  date: string; // ISO date string
  description: string;
  type: 'INCOME' | 'EXPENSE';
  walletName: string;
};

type ChartPeriod = 'week' | 'month';

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const time = date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateFormatted = date.toLocaleDateString('vi-VN');
  return `${time} ${dateFormatted}`;
};

const TransactionDetailsScreen = () => {
  const params = useLocalSearchParams();
  const { categoryId, categoryType } = params;

  const { getCategoryDetailQuery } = useAnalytics();

  const detailedReportParams = useMemo(
    () => ({
      categoryId: String(categoryId),
      transactionType: categoryType === 'income' ? 'INCOME' : 'EXPENSE',
    }),
    [categoryId, categoryType]
  );

  console.log('detailedReportParams', detailedReportParams);

  const {
    data: categoryDetail,
    isLoading,
    refetch,
  } = getCategoryDetailQuery(detailedReportParams);

  useEffect(() => {
    if (categoryId && categoryType) {
      refetch();
    }
  }, [categoryType, categoryId]);

  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('month');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Sử dụng data từ BE
  const detailedData: Transaction[] = useMemo(() => {
    return categoryDetail?.allTransactions || [];
  }, [categoryDetail?.allTransactions, categoryId, categoryType]);

  const groupedByDate = useMemo(() => {
    const map: Record<string, Transaction[]> = {};
    detailedData.forEach(t => {
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    });
    // sort dates desc (newest first)
    const orderedKeys = Object.keys(map).sort((a, b) => {
      const [da, ma, ya] = a.split('/').map(Number);
      const [db, mb, yb] = b.split('/').map(Number);
      return (
        new Date(yb, mb - 1, db).getTime() - new Date(ya, ma - 1, da).getTime()
      );
    });
    return { map, orderedKeys };
  }, [detailedData]);

  const renderChart = () => {
    // Sử dụng data từ BE
    const totalAmount = categoryDetail?.summary?.totalAmount || 0;

    // Sử dụng chartData từ BE
    const chartData = categoryDetail?.chartData || [];
    const monthData: MonthlyBar[] = chartData.map(item => ({
      label: item.label,
      value: item.amount,
    }));

    // Week data từ BE (nếu có) hoặc empty
    const weekData: MonthlyBar[] = [];

    const data = chartPeriod === 'month' ? monthData : weekData;
    const yMax = data.length > 0 ? Math.max(...data.map(d => d.value), 1) : 1;
    const step = Math.ceil(yMax / 4 / 1_000_000) * 1_000_000 || 1_000_000;

    return (
      <AnalyticsChartCard
        title={categoryDetail?.category?.name || 'Chi tiết'}
        totalLabel=''
        subText='Trung bình 5 tháng gần nhất'
        totalValue={totalAmount.toLocaleString('vi-VN') + 'đ'}
        totalValueColor='#EC38BC'
        periodLayout='horizontal'
        headerTint='expense'
        period={chartPeriod as Period}
        onChangePeriod={p => setChartPeriod(p as ChartPeriod)}
        periods={['month']}
      >
        {data.length > 0 ? (
          <MonthlyBarChart
            data={data}
            activeIndex={activeIndex}
            onBarPress={i => setActiveIndex(i)}
            yMax={yMax}
            yStep={step}
            containerStyles={{ paddingBottom: 20, paddingTop: 20 }}
          />
        ) : (
          <View className='h-[200px] items-center justify-center'>
            <Text className='text-secondary'>Không có dữ liệu để hiển thị</Text>
          </View>
        )}
      </AnalyticsChartCard>
    );
  };

  const renderTransactionItem = (transaction: Transaction) => (
    <TouchableOpacity
      key={transaction.id}
      className='flex-row items-center justify-between py-3 px-3 bg-white rounded-xl'
      activeOpacity={0.8}
      onPress={() =>
        router.push({
          pathname: '/(screens)/transaction-details-view',
          params: {
            transactionId: transaction.id,
          },
        })
      }
    >
      <View className='flex-row items-center gap-3'>
        <View
          className='w-10 h-10 rounded-xl items-center justify-center'
          style={{
            backgroundColor: transaction?.categoryColor || '#6B7280',
          }}
        >
          {transaction.categoryIcon && (
            <Image
              source={{ uri: transaction.categoryIcon }}
              className='w-6 h-6'
              resizeMode='contain'
            />
          )}
        </View>
        <View className='w-[70%]'>
          <Text className='text-primary font-medium' numberOfLines={1}>
            {transaction?.description || transaction.categoryName}
          </Text>
        </View>
      </View>
      <Text
        className='font-semibold'
        style={{ color: transaction.amount < 0 ? '#22C55E' : '#EC38BC' }}
      >
        {categoryType === 'income' ? '+' : '-'}
        {transaction.amount.toLocaleString('vi-VN')}đ
      </Text>
    </TouchableOpacity>
  );

  const renderTransactionsList = () => {
    if (detailedData.length === 0) {
      return (
        <View className='items-center justify-center py-20'>
          <Text className='text-secondary'>Không có giao dịch nào</Text>
        </View>
      );
    }

    const firstKey = groupedByDate.orderedKeys[0];
    let monthLabel = 'tháng này';
    if (firstKey) {
      const [d, m, y] = firstKey.split('/');
      if (m && y) monthLabel = `tháng ${m}/${y}`;
    }
    return (
      <View>
        <View className='flex-row items-center mb-3 mt-4'>
          <View
            className='mr-2 p-1 rounded-full'
            style={{ backgroundColor: '#F1F0FA' }}
          >
            <Calendar size={14} color='#6B7280' />
          </View>
          <Text className='text-primary font-semibold'>
            Giao dịch {monthLabel}
          </Text>
        </View>
        {groupedByDate.orderedKeys.map(dateKey => (
          <View key={dateKey} className='mb-5'>
            <Text className='text-secondary text-xs mb-3'>
              {formatDate(dateKey)}
            </Text>
            <View className='gap-3'>
              {groupedByDate.map[dateKey].map(t => (
                <View key={t.id} className='rounded-2xl overflow-hidden'>
                  {renderTransactionItem(t)}
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar
          title={categoryDetail?.category?.name || 'Chi tiết giao dịch'}
        />

        <ScrollView
          className='flex-1 pt-4'
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View className='flex-1 items-center justify-center py-20'>
              <Text className='text-secondary'>Đang tải dữ liệu...</Text>
            </View>
          ) : (
            <>
              {renderChart()}
              <View className='h-3' />
              {renderTransactionsList()}
            </>
          )}

          <View className='h-20' />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default TransactionDetailsScreen;
