import { Text, View } from 'react-native';
import React from 'react';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';

type Props = {};

const WelcomeUser = (props: Props) => {
  const { user } = useAuthStore();

  return (
    <View className='gap-1 my-6'>
      <Text className='text-4xl text-primary font-medium'>
        Xin chào {user?.fullName}!
      </Text>
      <Text className='text-sm text-secondary'>
        Cùng quản lý chi tiêu hiệu quả.
      </Text>
    </View>
  );
};

export default WelcomeUser;
