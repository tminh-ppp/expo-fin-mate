import { ImageBackground, SafeAreaView, StatusBar, View } from 'react-native';
import React from 'react';
import { images } from '@/constants';
import AppBar from '@/components/common/AppBar';
import WalletCard from '@/components/wallet/WalletCard';
import ListTransaction from '@/components/common/ListTransaction';
import { useLocalSearchParams } from 'expo-router';
import { useWallets } from '@/modules/auth/hooks/useWallets';

const WalletDetailScreen = () => {
  const { walletId } = useLocalSearchParams<{ walletId: string }>();
  const { getWalletByIdQuery } = useWallets();
  const walletQuery = getWalletByIdQuery(walletId || '');

  const wallet = walletQuery.data as any;
  const name = wallet?.bankName || wallet?.name || '';
  const balance = wallet?.balance || 0;
  const logo =
    wallet?.icon ||
    'https://static.vecteezy.com/system/resources/thumbnails/013/948/616/small/bank-icon-logo-design-vector.jpg';

  return (
    <ImageBackground source={images.bgMain} className='flex-1 px-5'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Thông tin tài khoản' />
        <View className='my-4 gap-5'>
          <WalletCard
            name={name}
            logo={logo}
            balance={balance}
            isDisabled={true}
          />
          <ListTransaction walletId={walletId} />
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default WalletDetailScreen;
