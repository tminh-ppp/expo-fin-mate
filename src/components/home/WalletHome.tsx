import { View, Text, ImageBackground, TouchableOpacity } from 'react-native';
import React from 'react';
import { images } from '@/constants';
import { Add, Eye } from 'iconsax-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import BalanceMoney from '@/components/common/BalanceMoney';
import { useWallets } from '@/modules/auth/hooks/useWallets';

const WalletHome = () => {
  const router = useRouter();
  const { totalBalanceQuery, walletsQuery } = useWallets();

  const _onCreateWallet = () => {
    router.push(ERouteTable.WALLET);
  };

  // Get data from queries
  const totalBalance = totalBalanceQuery.data?.totalBalance || 0;
  const wallets = walletsQuery.data || [];
  const walletCount = wallets.length;

  return (
    <ImageBackground
      source={images.bgWallet}
      className='h-full max-h-[210px] px-10 mt-6 relative'
      resizeMode='contain'
    >
      <View className=''>
        <View className=''>
          <Text className='rounded-lg px-1 py-1.5 mt-8 font-semibold text-white text-sm'>
            {walletCount} Tài khoản
          </Text>
          <View className='gap-1 justify-end mt-10'>
            <View className='flex-row items-center gap-1'>
              <Text className='text-sm text-white'>Tổng tài sản</Text>
            </View>
            <BalanceMoney balance={totalBalance} isWhite />
          </View>
        </View>
      </View>
      <TouchableOpacity
        className='absolute right-0 p-2 bg-primary-main flex-row items-center justify-center rounded-full gap-2'
        onPress={_onCreateWallet}
      >
        <View className='bg-[#FFA903] h-[28px] w-[28px] items-center justify-center rounded-full'>
          <Add size={20} color='black' />
        </View>
        <Text className='text-white'>Tài khoản</Text>
      </TouchableOpacity>
    </ImageBackground>
  );
};

export default WalletHome;
