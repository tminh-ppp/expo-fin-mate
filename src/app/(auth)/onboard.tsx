import {
  Image,
  ImageBackground,
  SafeAreaView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import React from 'react';
import { images } from '@/constants';
import AppButton from '@/components/common/AppButton';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';

type Props = {};

const OnboardScreen = ({}: Props) => {
  const router = useRouter();

  const _onLoginScreen = () => {
    router.push(ERouteTable.SIGIN_IN);
  };
  return (
    <View className='flex-1'>
      <ImageBackground source={images.bgSplash} className='flex-1'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <View className='flex-1 px-8 items-center pb-8'>
            <View className='p-4'>
              <Image
                source={images.logoWhite}
                className='w-36 h-8'
                resizeMode='contain'
              />
            </View>
            <View className='w-full items-center mt-20 flex-1'>
              <Image
                source={images.bot}
                className='w-full h-[329px]'
                resizeMode='contain'
              />
            </View>
            <View className='justify-between'>
              <View>
                <Text className='text-4xl font-semibold text-primary text-center mt-8'>
                  Dễ dàng hơn để{'\n'}Chi tiêu & Tiết kiệm
                </Text>
                <Text className='text-base text-primary text-center mt-4'>
                  Quản lý và phát triển tài chính của bạn một cách an toàn bằng
                  ứng dụng ví trực quan của chúng tôi.
                </Text>
              </View>
              <View>
                <AppButton
                  title='Tiếp tục'
                  onPress={_onLoginScreen}
                  className='mt-8 mb-10 h-14 rounded-3xl'
                />
              </View>
            </View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
};

export default OnboardScreen;
