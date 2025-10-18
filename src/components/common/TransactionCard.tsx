import { Text, View, Image } from 'react-native';
import React from 'react';
import { formatCurrencyToVND } from '../../utils/utils';
import clsx from 'clsx';
import AppIconify, { AppIconName, AppIcons } from './AppIcontify';

type Props = {
  title?: string;
  price?: number;
  icon?: AppIconName;
  iconColor?: string;
  iconBgClassName?: string;
  iconUrl?: string;
  category?: {
    name: string;
    icon: string;
    color: string;
  };
};

const TransactionCard = ({
  title = 'Chi tiêu mua sắm',
  price = -30000,
  icon = AppIcons.cart,
  iconColor = '#00CEE6',
  iconBgClassName = 'bg-transparent-error',
  iconUrl,
  category,
}: Props) => {
  const isPositive = price > 0;

  // Use category data if available
  const displayTitle = title;
  const displayIconColor = category?.color || iconColor;
  const displayIconUrl = category?.icon || iconUrl;

  return (
    <View className='flex-row items-center justify-between gap-2 p-2 bg-white rounded-2xl'>
      <View className='flex-row items-center gap-3'>
        <View className={`${iconBgClassName} p-1.5 rounded-xl`}>
          {displayIconUrl ? (
            <Image
              source={{ uri: displayIconUrl }}
              className='w-6 h-6'
              resizeMode='contain'
            />
          ) : (
            <AppIconify icon={icon} size={24} color={displayIconColor} />
          )}
        </View>
        <View className='w-[70%]'>
          <Text className='text-base text-primary' numberOfLines={1}>
            {displayTitle}
          </Text>
        </View>
      </View>
      <Text
        className={clsx(
          'text-base font-semibold',
          isPositive ? 'text-primary-main' : 'text-secondary-main'
        )}
      >
        {isPositive ? '+' : ''} {formatCurrencyToVND(price)}
      </Text>
    </View>
  );
};

export default TransactionCard;
