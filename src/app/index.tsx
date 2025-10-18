import { Image, ImageBackground, Text, View } from 'react-native';
import { useEffect } from 'react';
import { router } from 'expo-router';
import { images } from '@/constants';
import { ERouteTable } from '@/constants/route-table';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';

export default function Root() {
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isAuthenticated) {
        router.replace(ERouteTable.ONBOARD);
      } else {
        router.replace(ERouteTable.HOME);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  return (
    <View className='flex-1'>
      <ImageBackground source={images.bgSplash} className='flex-1'>
        {/* Logo */}
        <View className='justify-center items-center flex-1'>
          <Image
            source={images.logoApp2}
            className='w-40 h-40'
            resizeMode='contain'
          />
        </View>
        {/* Slogan */}
        <View className='absolute bottom-10 w-full items-center px-6'>
          <Text className='text-center text-sm text-primary font-medium'>
            FinMate
          </Text>
        </View>
      </ImageBackground>
    </View>
  );
}
