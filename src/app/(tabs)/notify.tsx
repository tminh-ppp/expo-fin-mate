import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import AppHeader from '@/components/common/AppHeader';
import clsx from 'clsx';
import TransactionCard from '@/components/common/TransactionCard';
import { useTransactions } from '@/modules/auth/hooks/useTransactions';
import { useUser } from '@/modules/auth/hooks/useUser';

const tabs = [
  { key: 'app', label: 'Ứng dụng' },
  { key: 'ledger', label: 'Sổ giao dịch' },
] as const;

type TabKey = (typeof tabs)[number]['key'];

const Noti = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('app');
  const { transactionsQuery } = useTransactions();
  const { notificationsQuery } = useUser();

  const renderTabs = () => (
    <View className='flex-row bg-[#0F975414] rounded-2xl p-1 mt-4'>
      {tabs.map(t => (
        <TouchableOpacity
          key={t.key}
          onPress={() => setActiveTab(t.key)}
          className='flex-1'
        >
          <View
            className={clsx(
              'h-9 items-center justify-center rounded-xl',
              activeTab === t.key ? 'bg-white' : 'bg-transparent'
            )}
          >
            <Text
              className={clsx(
                'text-sm font-medium',
                activeTab === t.key ? 'text-primary-main' : 'text-[#6B7280]'
              )}
            >
              {t.label}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const AppNotiList = () => {
    const { data, isLoading, error } = notificationsQuery();

    const grouped = useMemo(() => {
      const result: Record<string, any[]> = {};
      const items = data || []; // Remove .data wrapper

      items.forEach((n: any) => {
        const dateStr = new Date(n.createdAt || n.date).toLocaleDateString(
          'vi-VN',
          {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }
        );
        if (!result[dateStr]) result[dateStr] = [];
        result[dateStr].push(n);
      });

      // sort dates desc
      return Object.fromEntries(
        Object.entries(result).sort(
          ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
        )
      );
    }, [data]);

    if (isLoading) {
      return (
        <View className='mt-4 items-center justify-center'>
          <Text className='text-secondary'>Đang tải thông báo...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className='mt-4 items-center justify-center'>
          <Text className='text-red-500'>Không thể tải thông báo</Text>
        </View>
      );
    }

    const hasItems = data && data.length > 0; // Remove .data wrapper

    if (!hasItems) {
      return (
        <View className='mt-4 items-center justify-center'>
          <Text className='text-secondary'>Chưa có thông báo</Text>
        </View>
      );
    }

    return (
      <ScrollView
        className='mt-4 gap-3 mb-24'
        showsVerticalScrollIndicator={false}
      >
        {Object.entries(grouped).map(([date, items]) => (
          <View key={date}>
            <Text className='text-xs text-secondary'>{date}</Text>
            <View className='bg-white rounded-2xl p-4 gap-3 mt-1'>
              {items.map((n: any, idx: number) => (
                <View key={n.id || idx}>
                  <Text className='text-sm text-primary'>
                    <Text className='font-semibold'>
                      {n.title || 'Thông báo'}
                    </Text>
                    {n.message ? ' ' + n.message : ''}
                  </Text>
                  {idx !== (items as any[]).length - 1 && (
                    <View
                      style={{
                        height: 1,
                        backgroundColor: '#ECEFF3',
                        marginTop: 12,
                      }}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  const LedgerList = () => {
    const { data: transactionsData, isLoading, error } = transactionsQuery;

    console.log(transactionsData?.data);

    // Group transactions by date
    const groupedTransactions = useMemo(() => {
      if (!transactionsData?.data) return {};

      const grouped: Record<string, any[]> = {};

      transactionsData.data.forEach((transaction: any) => {
        const date = new Date(transaction.date).toLocaleDateString('vi-VN', {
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
      return Object.fromEntries(
        Object.entries(grouped).sort(
          ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
        )
      );
    }, [transactionsData]);

    if (isLoading) {
      return (
        <View className='mt-5 flex-1 items-center justify-center'>
          <Text className='text-secondary'>Đang tải...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className='mt-5 flex-1 items-center justify-center'>
          <Text className='text-red-500'>Có lỗi xảy ra khi tải dữ liệu</Text>
        </View>
      );
    }

    if (!transactionsData?.data || transactionsData.data.length === 0) {
      return (
        <View className='mt-5 flex-1 items-center justify-center'>
          <Text className='text-secondary'>Không có giao dịch nào</Text>
        </View>
      );
    }

    return (
      <ScrollView
        className='mt-5 gap-4 mb-24'
        showsVerticalScrollIndicator={false}
      >
        <Text className='text-lg font-semibold text-primary'>
          Danh sách giao dịch
        </Text>
        <View className='gap-3'>
          {Object.entries(groupedTransactions).map(([date, transactions]) => (
            <View key={date} className='gap-2'>
              <Text className='text-xs text-secondary'>{date}</Text>
              <View className='gap-2'>
                {transactions.map(transaction => {
                  const amount =
                    transaction.type === 'INCOME'
                      ? Math.abs(Number(transaction.amount))
                      : -Math.abs(Number(transaction.amount));

                  return (
                    <TransactionCard
                      key={transaction.id}
                      title={
                        transaction.description ||
                        transaction.category?.name ||
                        'Giao dịch'
                      }
                      icon={transaction.category.icon}
                      price={amount}
                      category={transaction.category}
                    />
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppHeader title='Thông báo' />
        {renderTabs()}
        {activeTab === 'app' ? <AppNotiList /> : <LedgerList />}
      </SafeAreaView>
    </View>
  );
};

export default Noti;
