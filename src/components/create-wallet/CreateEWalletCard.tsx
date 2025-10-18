import { Image, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { ArrowRight2 } from 'iconsax-react-native';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { useWallets } from '@/modules/auth/hooks/useWallets';

type Props = {};

const CreateEWalletCard = (props: Props) => {
  const router = useRouter();
  const { banksQuery } = useWallets();

  const eWallets = banksQuery.data?.wallets || [];

  const _onCreateWalletForm = (wallet?: any) => {
    if (wallet) {
      console.log('Selected e-wallet:', wallet); // Debug log
      router.push({
        pathname: ERouteTable.CREATE_WALLET_FORM,
        params: {
          walletType: 'ONLINE_WALLET',
          walletData: JSON.stringify(wallet),
        },
      });
    } else {
      router.push(ERouteTable.CREATE_WALLET_FORM);
    }
  };

  return (
    <View className='bg-white rounded-[32px] gap-2'>
      <View className='p-5 border-b border-b-component-divider'>
        <Text className='text-lg font-semibold text-primary'>Ví điện tử</Text>
      </View>
      <View className='px-5 py-4 gap-4'>
        {eWallets.map(wallet => (
          <TouchableOpacity
            key={wallet.code}
            onPress={() => _onCreateWalletForm(wallet)}
          >
            <View className='bg-white rounded-[32px] p-5 flex-row items-center justify-between border-b border-component-divider'>
              <View className='flex-row items-center gap-3'>
                <Image
                  source={{ uri: wallet.logo }}
                  className='w-8 h-8 rounded-lg'
                  resizeMode='contain'
                />
                <Text className='text-base text-primary'>{wallet.name}</Text>
                {wallet.isPopular && (
                  <Text className='text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded'>
                    Phổ biến
                  </Text>
                )}
              </View>
              <View>
                <ArrowRight2 size={14} color='#919EAB' />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default CreateEWalletCard;
