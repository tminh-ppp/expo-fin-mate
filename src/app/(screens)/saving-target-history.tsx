import React, { useMemo } from 'react';
import { SafeAreaView, ScrollView, StatusBar, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import DotDivider from '@/components/common/DotDivider';
import { useSavings } from '@/modules/auth/hooks/useSavings';
import { formatCurrencyToVND } from '@/utils/utils';

const Section: React.FC<{ date: string; children: React.ReactNode }> = ({
  date,
  children,
}) => (
  <View className='mb-6'>
    <Text className='text-secondary text-xs mb-2 px-5'>{date}</Text>
    <View className='gap-3 px-5'>{children}</View>
  </View>
);

const HistoryItem: React.FC<{
  title: string;
  source: string;
  amount: number;
  note?: string;
}> = ({ title, source, amount, note }) => (
  <View className='rounded-2xl bg-white px-4 py-3 flex-row items-center justify-between'>
    <View className='flex-1'>
      <Text className='text-primary font-medium mb-0.5'>{title}</Text>
      <Text className='text-secondary text-xs'>
        Ví nguồn: <Text className='text-[#5070FF]'>{source}</Text>
      </Text>
      {note && (
        <Text className='text-secondary text-xs mt-1'>Ghi chú: {note}</Text>
      )}
    </View>
    <Text className='text-primary font-semibold'>
      {formatCurrencyToVND(amount)}
    </Text>
  </View>
);

const SavingTargetHistory: React.FC = () => {
  const params = useLocalSearchParams<{ id?: string; name?: string }>();
  const { getSavingsGoalHistoryStatsQuery } = useSavings();

  const {
    data: historyData,
    isLoading,
    error,
  } = getSavingsGoalHistoryStatsQuery({
    savingsGoalId: params.id,
  });

  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    if (!historyData?.transactions) return [];

    const grouped: Record<string, any[]> = {};

    historyData.transactions.forEach((transaction: any) => {
      const date = new Date(transaction.createdAt).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(transaction);
    });

    // Sort dates in descending order (newest first)
    return Object.entries(grouped)
      .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
      .map(([date, transactions]) => ({
        date,
        items: transactions,
      }));
  }, [historyData]);

  if (isLoading) {
    return (
      <View className='flex-1 px-5 bg-neutral'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar title='Lịch sử tiết kiệm' />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Đang tải...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (error) {
    return (
      <View className='flex-1 px-5 bg-neutral'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar title='Lịch sử tiết kiệm' />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-red-500'>Có lỗi xảy ra khi tải dữ liệu</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const hasTransactions =
    historyData?.transactions && historyData.transactions.length > 0;

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Lịch sử tiết kiệm' />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 }}
          className='mt-5'
        >
          <View className='bg-white rounded-3xl pt-5 pb-4 mb-4'>
            <Text className='text-primary text-lg font-semibold mb-3 px-5'>
              Lịch sử tiết kiệm {params.name ? `- ${params.name}` : ''}
            </Text>
            <DotDivider className='pb-3' />

            {!hasTransactions ? (
              <View className='px-5 py-8 items-center'>
                <Text className='text-secondary'>
                  Chưa có lịch sử giao dịch
                </Text>
              </View>
            ) : (
              groupedTransactions.map((group, idx) => (
                <Section key={group.date} date={group.date}>
                  {group.items.map((transaction: any) => (
                    <HistoryItem
                      key={transaction.id}
                      title='Thêm tiền tiết kiệm'
                      source={transaction.wallet?.name || 'Không xác định'}
                      amount={transaction.amount}
                    />
                  ))}
                  {idx < groupedTransactions.length - 1 ? (
                    <View className='h-[1px] bg-[#F0F0F0] mx-5 mt-4' />
                  ) : null}
                </Section>
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default SavingTargetHistory;
