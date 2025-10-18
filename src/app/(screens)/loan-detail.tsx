import React, { useMemo } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  View,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import DotDivider from '@/components/common/DotDivider';
import AppButton from '@/components/common/AppButton';
import { images } from '@/constants';
import { useLoans } from '@/modules/auth/hooks/useLoans';

const SectionCard: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, children, className }) => (
  <View className={`bg-white rounded-3xl pt-5 pb-2 mb-4 ${className ?? ''}`}>
    <Text className='text-primary text-lg font-semibold mb-3 px-5'>
      {title}
    </Text>
    <DotDivider className='pb-2' />
    {children}
  </View>
);

const RowKV: React.FC<{
  label: string;
  value: string;
  emphasize?: boolean;
}> = ({ label, value, emphasize }) => (
  <View className='flex-row items-center justify-between px-5 py-3'>
    <Text className='text-secondary'>{label}</Text>
    <Text className={`text-primary ${emphasize ? 'font-semibold' : ''}`}>
      {value}
    </Text>
  </View>
);

const HistoryItem: React.FC<{
  type: 'give' | 'collect' | 'borrow' | 'repay';
  title: string;
  amount: number;
}> = ({ type, title, amount }) => {
  // Map type -> image, bg, amount color
  const map = {
    give: {
      img: images.iconChoVay,
      bg: 'bg-[#E9F9EF]',
      amountColorClass: 'text-[#EC38BC]',
    },
    collect: {
      img: images.iconThuNo,
      bg: 'bg-[#EEF2FF]',
      amountColorClass: 'text-[#0F9754]',
    },
    borrow: {
      img: images.iconDiVay,
      bg: 'bg-neutral',
      amountColorClass: 'text-[#5070FF]',
    },
    repay: {
      img: images.iconTraNo,
      bg: 'bg-[#FFE8F6]',
      amountColorClass: 'text-[#EC38BC]',
    },
  } as const;

  const conf = map[type];

  return (
    <View className='flex-row items-center justify-between px-2 py-2'>
      <View className='flex-row items-center gap-3'>
        <View
          className={`${conf.bg} w-8 h-8 rounded-xl items-center justify-center p-5`}
        >
          <Image source={conf.img} className='w-8 h-8' resizeMode='contain' />
        </View>
        <Text className='text-primary'>{title}</Text>
      </View>
      <View className={`px-2 py-1 rounded-xl`}>
        <Text className={`font-semibold ${conf.amountColorClass}`}>
          {amount.toLocaleString('vi-VN')}đ
        </Text>
      </View>
    </View>
  );
};

const LoanDetailScreen: React.FC = () => {
  const params = useLocalSearchParams<{
    name?: string;
    tab?: 'lend' | 'debt';
    id?: string;
  }>();
  const name = params.name ?? 'Không rõ';
  const tab = params.tab === 'debt' ? 'debt' : 'lend';
  const id = params.id;

  // Initialize loan hooks
  const { getBorrowerDetailQuery, getLenderDetailQuery } = useLoans();

  // Get data based on current tab
  const {
    data: borrowerData,
    isLoading: isLoadingBorrower,
    error: borrowerError,
  } = getBorrowerDetailQuery(id || '');
  const {
    data: lenderData,
    isLoading: isLoadingLender,
    error: lenderError,
  } = getLenderDetailQuery(id || '');

  // Get current data based on tab
  const currentData = tab === 'lend' ? borrowerData : lenderData;
  const isLoading = tab === 'lend' ? isLoadingBorrower : isLoadingLender;
  const error = tab === 'lend' ? borrowerError : lenderError;

  // Extract summary data
  const total =
    tab === 'lend'
      ? currentData?.totalLentAmount || 0
      : currentData?.totalBorrowedAmount || 0;
  const collected =
    tab === 'lend'
      ? currentData?.totalCollectedAmount || 0
      : currentData?.totalRepaidAmount || 0;
  const toCollect = currentData?.remainingDebt || 0;

  // Process history from loans data
  const history = useMemo(() => {
    if (!currentData?.loans) return [];

    const allHistoryItems: Array<{
      date: string;
      type: 'give' | 'collect' | 'borrow' | 'repay';
      title: string;
      amount: number;
    }> = [];

    currentData.loans.forEach((loan: any) => {
      if (loan.history) {
        loan.history.forEach((historyItem: any) => {
          const date = new Date(historyItem.date).toLocaleDateString('vi-VN');
          let type: 'give' | 'collect' | 'borrow' | 'repay';
          let title: string;

          if (tab === 'lend') {
            // For lender view
            if (historyItem.type === 'Cho vay') {
              type = 'give';
              title = 'Cho vay';
            } else if (historyItem.type === 'Thu nợ') {
              type = 'collect';
              title = 'Thu nợ';
            } else {
              return; // Skip other types
            }
          } else {
            // For borrower view
            if (historyItem.type === 'Đi vay') {
              type = 'borrow';
              title = 'Đi vay';
            } else if (historyItem.type === 'Trả nợ') {
              type = 'repay';
              title = 'Trả nợ';
            } else {
              return; // Skip other types
            }
          }

          allHistoryItems.push({
            date,
            type,
            title,
            amount: historyItem.amount,
          });
        });
      }
    });

    // Group by date
    const groupedHistory: { [key: string]: typeof allHistoryItems } = {};
    allHistoryItems.forEach(item => {
      if (!groupedHistory[item.date]) {
        groupedHistory[item.date] = [];
      }
      groupedHistory[item.date].push(item);
    });

    // Convert to array format and sort by date (newest first)
    return Object.entries(groupedHistory)
      .map(([date, items]) => ({ date, items }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [currentData, tab]);

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title={name} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 96 }}
          className='mt-8'
        >
          {isLoading ? (
            <View className='flex-1 justify-center items-center py-20'>
              <ActivityIndicator size='large' color='#0F9754' />
              <Text className='text-secondary mt-2'>Đang tải dữ liệu...</Text>
            </View>
          ) : error ? (
            <View className='flex-1 justify-center items-center py-20'>
              <Text className='text-red-500 text-center mb-4'>
                Có lỗi xảy ra khi tải dữ liệu
              </Text>
            </View>
          ) : (
            <>
              {/* Details */}
              <SectionCard title='Chi tiết'>
                <RowKV
                  label={tab === 'lend' ? 'Tổng cho vay' : 'Tổng đã vay'}
                  value={`${total.toLocaleString('vi-VN')}đ`}
                />
                <DotDivider className='mx-5' />
                <RowKV
                  label={tab === 'lend' ? 'Đã thu' : 'Đã trả'}
                  value={`${collected.toLocaleString('vi-VN')}đ`}
                />
                <DotDivider className='mx-5' />
                <RowKV
                  label={tab === 'lend' ? 'Cần thu' : 'Cần trả'}
                  value={`${toCollect.toLocaleString('vi-VN')}đ`}
                  emphasize
                />
              </SectionCard>

              {/* History */}
              <Text className='text-primary font-semibold my-2 px-1'>
                Lịch sử
              </Text>
              {history.length > 0 ? (
                history.map((g, gi) => (
                  <View key={g.date} className='mb-4'>
                    <Text className='text-secondary text-xs mb-2 px-1'>
                      {g.date}
                    </Text>
                    <View className=''>
                      {g.items.map((it, ii) => (
                        <View
                          key={`${g.date}-${ii}`}
                          className='bg-white rounded-2xl mb-2'
                        >
                          <HistoryItem
                            type={it.type}
                            title={it.title}
                            amount={it.amount}
                          />
                        </View>
                      ))}
                    </View>
                  </View>
                ))
              ) : (
                <View className='bg-white rounded-2xl p-4'>
                  <Text className='text-secondary text-center'>
                    Chưa có lịch sử giao dịch
                  </Text>
                </View>
              )}
            </>
          )}
        </ScrollView>

        {/* Bottom action */}
        {!isLoading && !error && (
          <View className='absolute left-5 right-5 bottom-6'>
            <AppButton
              title={tab === 'lend' ? 'Thu nợ' : 'Trả nợ'}
              onPress={() =>
                router.push({
                  pathname: '/loan-entry',
                  params: {
                    intent: tab === 'lend' ? 'collect' : 'repay',
                    name,
                    id,
                  },
                })
              }
            />
          </View>
        )}
      </SafeAreaView>
    </View>
  );
};

export default LoanDetailScreen;
