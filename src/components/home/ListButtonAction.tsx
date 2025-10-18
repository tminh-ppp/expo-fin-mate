import { Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import {
  Category2,
  Chart2,
  Coin1,
  MoneyTick,
  ReceiptEdit,
} from 'iconsax-react-native';
import { ERouteTable } from '@/constants/route-table';
import { useRouter } from 'expo-router';
import UtilitiesActionSheet from './UtilitiesActionSheet';

type ButtonActionProps = {
  icon: React.ReactNode;
  label: string;
  bgColor: string;
  route: any;
};

const ButtonAction = ({ icon, label, bgColor, route }: ButtonActionProps) => {
  const router = useRouter();
  const _onNavigate = () => {
    router.push(route);
  };
  return (
    <TouchableOpacity onPress={_onNavigate}>
      <View className='items-center justify-center'>
        <View
          className={clsx(
            'p-3 rounded-full items-center justify-center mb-3',
            bgColor
          )}
        >
          {icon}
        </View>
        <Text
          className='text-xs font-medium text-primary text-center'
          ellipsizeMode='tail'
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

type Props = {};

const ListButtonAction = (props: Props) => {
  const [showUtilities, setShowUtilities] = useState(false);
  const router = useRouter();

  const utilityItems = useMemo(
    () => [
      {
        key: 'transactions',
        label: 'Giao dịch',
        icon: 'billList' as const,
        iconColor: '#0F9754',
        iconBgClassName: 'bg-[#0F975414]',
        onPress: () => router.push(ERouteTable.ADD_EXPENSE),
      },
      {
        key: 'fluctuations',
        label: 'Biến động',
        icon: 'roundGraph' as const,
        iconColor: '#21C45D',
        iconBgClassName: 'bg-white',
        onPress: () => router.push(ERouteTable.ANALYTICS),
      },
      {
        key: 'budget',
        label: 'Ngân sách',
        icon: 'banknote' as const,
        iconColor: '#5070FF',
        iconBgClassName: 'bg-[#5070FF14]',
        onPress: () => router.push(ERouteTable.BUDGET),
      },
      {
        key: 'saving',
        label: 'Tiết kiệm',
        icon: 'wadMoney' as const,
        iconColor: '#FF9800',
        iconBgClassName: 'bg-[#FFF5E6]',
        onPress: () => router.push(ERouteTable.SAVING_TARGET),
      },
      {
        key: 'category',
        label: 'Danh mục',
        icon: 'book' as const,
        iconColor: '#00B5E2',
        iconBgClassName: 'bg-[#E6F9FF]',
        onPress: () => router.push(ERouteTable.CATEGORY_CREATE),
      },
      {
        key: 'debt',
        label: 'Vay nợ',
        icon: 'archiveDown' as const,
        iconColor: '#FF5A76',
        iconBgClassName: 'bg-[#FFE9EE]',
        onPress: () => router.push(ERouteTable.LOAN),
      },
    ],
    [router]
  );
  return (
    <View className='flex-row justify-between gap-4 my-5 px-3'>
      <ButtonAction
        route={ERouteTable.ADD_EXPENSE}
        label='Giao dịch'
        icon={<ReceiptEdit size={24} color='#FFA903' variant='Bold' />}
        bgColor='bg-white'
      />
      <ButtonAction
        route={ERouteTable.ANALYTICS}
        label='Biến động'
        icon={<Chart2 size={24} color='#21C45D' variant='Bold' />}
        bgColor='bg-white'
      />
      <ButtonAction
        route={ERouteTable.BUDGET}
        label='Ngân sách'
        icon={<Coin1 size={24} color='#5070FF' variant='Bold' />}
        bgColor='bg-white'
      />
      <ButtonAction
        route={ERouteTable.SAVING_TARGET}
        label='Tiết kiệm'
        icon={<MoneyTick size={24} color='#FF9800' variant='Bold' />}
        bgColor='bg-white'
      />
      <TouchableOpacity onPress={() => setShowUtilities(true)}>
        <View className='items-center justify-center'>
          <View
            className={clsx(
              'p-3 rounded-full items-center justify-center mb-3',
              'bg-white'
            )}
          >
            <Category2 size={24} color='#0F9754' variant='Bold' />
          </View>
          <Text
            className='text-xs font-medium text-primary text-center'
            numberOfLines={1}
          >
            Tiện ích
          </Text>
        </View>
      </TouchableOpacity>
      <UtilitiesActionSheet
        visible={showUtilities}
        onClose={() => setShowUtilities(false)}
        items={utilityItems as any}
      />
    </View>
  );
};

export default ListButtonAction;
