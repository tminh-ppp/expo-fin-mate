import { ScrollView, StyleSheet, View } from 'react-native';
import React from 'react';
import WalletCard from './WalletCard';
import CreateCardButton from './CreateCardButton';
import { useWallets } from '@/modules/auth/hooks/useWallets';
import { images } from '@/constants';

type Props = {};

const ListWalletCard = (props: Props) => {
  const { walletsQuery } = useWallets();
  const wallets = walletsQuery.data || [];

  return (
    <View className=''>
      <ScrollView className='h-[60%] mb-4' showsVerticalScrollIndicator={false}>
        <View className='gap-2'>
          {wallets.map((wallet: any) => (
            <WalletCard
              id={wallet.id}
              key={wallet.id}
              name={wallet.name}
              balance={wallet.balance}
              logo={wallet.icon}
              isDisabled={!wallet.isActive}
            />
          ))}
        </View>
      </ScrollView>
      <CreateCardButton />
    </View>
  );
};

export default ListWalletCard;
