import { Text, View } from 'react-native';
import React from 'react';
import BalanceMoney from '../common/BalanceMoney';
import { useWallets } from '@/modules/auth/hooks/useWallets';

type Props = {};

const CurrentBalance = (props: Props) => {
  const { totalBalanceQuery } = useWallets();
  const totalBalance = totalBalanceQuery.data?.totalBalance || 0;

  return (
    <View className='items-center gap-2 mt-8 mb-10'>
      <View className='flex-row items-center gap-1'>
        <Text className='text-sm text-primary'>Tổng tài sản</Text>
        <Text className='text-sm font-semibold text-success-main'>+26,8%</Text>
      </View>
      <BalanceMoney balance={totalBalance} />
    </View>
  );
};

export default CurrentBalance;
