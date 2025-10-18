import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import images from '@/constants/images';

type Props = {
  title?: string;
  description?: string;
  actionText?: string;
  onActionPress?: () => void;
};

const NoData: React.FC<Props> = ({
  title = 'Không có dữ liệu',
  description = 'Bạn chưa có giao dịch nào.',
  actionText = 'Tạo giao dịch',
  onActionPress,
}) => (
  <View className='items-center justify-center py-12'>
    <Image source={images.noData} className='w-20 h-20 mb-4' />

    <Text className='text-primary font-semibold text-base mb-2'>{title}</Text>
    <Text className='text-secondary text-sm text-center mb-6'>
      {description}
    </Text>

    {onActionPress && (
      <TouchableOpacity
        onPress={onActionPress}
        className='px-6 py-3 border border-primary-main rounded-2xl'
      >
        <Text className='text-primary-main font-semibold'>{actionText}</Text>
      </TouchableOpacity>
    )}
  </View>
);

export default NoData;
