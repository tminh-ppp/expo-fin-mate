import React from 'react';
import { FlatList, Text, View, Image, TouchableOpacity } from 'react-native';
import { ArrowRight2 } from 'iconsax-react-native';
import { router } from 'expo-router';
import NoData from '@/components/common/NoData';
import DotDivider from '../common/DotDivider';

type Transaction = {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
};

export type CategoryItem = {
  name: string;
  amount: number;
  color?: string;
  icon?: any;
  image?: string;
  transactions?: Transaction[];
  iconKey?: string;
  categoryId: string;
};

type Props = {
  data: CategoryItem[];
  title?: string;
  onCreateTransaction?: () => void;
  categoryType?: 'income' | 'expense' | 'diff';
};

const CategoryList: React.FC<Props> = ({
  data,
  title,
  onCreateTransaction,
  categoryType,
}) => {
  if (!data || data.length === 0) {
    return (
      <View className='mt-4 rounded-[24px] bg-white p-4'>
        {title && (
          <Text className='text-primary font-semibold mb-3'>{title}</Text>
        )}
        <NoData
          title='Không có dữ liệu'
          description='Bạn chưa có giao dịch nào.'
          actionText='Tạo giao dịch'
          onActionPress={onCreateTransaction}
        />
      </View>
    );
  }

  return (
    <View className='mt-4 rounded-[24px] bg-white p-4'>
      {title && (
        <Text className='text-primary font-semibold mb-3'>{title}</Text>
      )}
      <FlatList
        data={data}
        keyExtractor={item => item.name}
        scrollEnabled={false}
        ItemSeparatorComponent={() => <DotDivider className='my-0' />}
        renderItem={({ item }) => (
          <TouchableOpacity
            className='flex-row items-center justify-between py-3'
            onPress={() => {
              router.push({
                pathname: '/(screens)/transaction-details',
                params: {
                  categoryId: item.categoryId,
                  categoryType: categoryType,
                },
              });
            }}
          >
            <View className='flex-row items-center gap-3'>
              <View
                className='w-10 h-10 rounded-xl items-center justify-center'
                style={{ backgroundColor: item.color || '#6B7280' }}
              >
                {item.image && (
                  <Image
                    source={{ uri: item.image }}
                    className='w-7 h-7'
                    resizeMode='contain'
                  />
                )}
              </View>
              <Text className='text-primary'>{item.name}</Text>
            </View>
            <View className='flex-row items-center gap-2'>
              <Text className='text-primary font-semibold'>
                {item.amount.toLocaleString('vi-VN')}đ
              </Text>
              <ArrowRight2 size={16} color='#9CA3AF' variant='Outline' />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default CategoryList;
