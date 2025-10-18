import { Text, View, ActivityIndicator } from 'react-native';
import React, { useMemo } from 'react';
import TransactionCard from './TransactionCard';
import { useTransactions } from '@/modules/auth/hooks/useTransactions';
import NoData from './NoData';

type Props = {
  walletId?: string;
  limit?: number;
};

const ListTransaction: React.FC<Props> = ({ walletId, limit = 10 }) => {
  // Use transactions API with filters
  const { getTransactionsWithFiltersQuery } = useTransactions();

  const filters = useMemo(
    () => ({
      walletId,
      page: 1,
      limit,
    }),
    [walletId, limit]
  );

  const transactionsQuery = getTransactionsWithFiltersQuery(filters);

  // Handle different possible data structures from BE
  let transactions: any[] = [];
  if (transactionsQuery.data) {
    if (Array.isArray(transactionsQuery.data)) {
      transactions = transactionsQuery.data;
    } else if (
      transactionsQuery.data.data &&
      Array.isArray(transactionsQuery.data.data)
    ) {
      transactions = transactionsQuery.data.data;
    } else if (
      transactionsQuery.data.transactions &&
      Array.isArray(transactionsQuery.data.transactions)
    ) {
      transactions = transactionsQuery.data.transactions;
    }
  }

  // Debug: Log the data structure
  console.log('Transactions query data:', transactionsQuery.data);
  console.log('Transactions array:', transactions);
  console.log('Is array:', Array.isArray(transactions));

  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: any[] } = {};

    // Check if transactions is an array before using forEach
    if (!Array.isArray(transactions)) {
      return groups;
    }

    transactions.forEach((transaction: any) => {
      const date = new Date(transaction.date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(transaction);
    });

    return groups;
  }, [transactions]);

  // Loading state
  if (transactionsQuery.isLoading) {
    return (
      <View className='py-8'>
        <ActivityIndicator size='large' color='#0F9754' />
        <Text className='text-center text-gray-600 mt-2'>
          Đang tải giao dịch...
        </Text>
      </View>
    );
  }

  // Error state
  if (transactionsQuery.isError) {
    return (
      <View className='py-8'>
        <Text className='text-center text-red-500'>
          Có lỗi xảy ra khi tải giao dịch
        </Text>
      </View>
    );
  }

  // Empty state
  if (!transactions || transactions.length === 0) {
    return (
      <View className='py-8'>
        <NoData
          title='Không có giao dịch'
          description='Chưa có giao dịch nào trong ví này'
        />
      </View>
    );
  }

  return (
    <View>
      <Text className='text-lg font-semibold text-primary'>
        Giao dịch gần đây
      </Text>
      <View className='mt-4 gap-4'>
        {Object.entries(groupedTransactions).map(([date, dayTransactions]) => (
          <View key={date} className='gap-2'>
            <Text className='text-sm font-normal text-secondary'>{date}</Text>
            <View className='gap-1'>
              {dayTransactions.map((transaction: any) => (
                <TransactionCard
                  key={transaction.id}
                  title={transaction.description || transaction.category.name}
                  price={
                    transaction.type === 'INCOME'
                      ? transaction.amount
                      : -transaction.amount
                  }
                  icon={transaction.category?.icon}
                  iconColor={transaction.category?.color || '#0F9754'}
                  iconBgClassName='bg-gray-100'
                  category={transaction.category}
                />
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default ListTransaction;
