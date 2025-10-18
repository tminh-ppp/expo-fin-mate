import React from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  ImageSourcePropType,
} from 'react-native';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import AppIconify, { AppIcons } from './AppIcontify';
import DotDivider from './DotDivider';
import { useWallets } from '@/modules/auth/hooks/useWallets';

export type WalletItem = {
  key: string;
  label: string;
  icon?: React.ComponentType<any>;
  iconProps?: any;
  // Accept either a remote url (string) or a local require() number
  logo?: string | ImageSourcePropType;
  type?: 'BANK' | 'ONLINE_WALLET' | 'CASH';
  code?: string;
  color?: string;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (wallet: WalletItem) => void;
  wallets?: WalletItem[];
  selectedKey?: string;
};

const WalletPickerModal: React.FC<Props> = ({
  visible,
  onClose,
  onSelect,
  wallets,
  selectedKey,
}) => {
  const { walletsQuery } = useWallets();
  const userWallets = walletsQuery.data || [];

  // Create wallet items from user's wallets API data
  const apiWallets: WalletItem[] = userWallets.map((wallet: any) => ({
    key: wallet.id,
    label: wallet.name,
    logo: wallet.icon,
    type: wallet.type,
    color: wallet.color,
  }));

  const data = wallets || apiWallets;

  return (
    <GlobalBottomSheet
      visible={visible}
      onClose={onClose}
      snapPoints={['60%']}
      androidAdjustResize
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}
    >
      <View>
        <Text className='text-center text-base font-semibold text-primary mb-4'>
          Chọn nguồn tiền
        </Text>
        <DotDivider />

        {/* All Wallets Section */}
        <View className='px-4'>
          <View className='flex-row flex-wrap justify-start'>
            {data.map(item => {
              const active = selectedKey === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}
                  activeOpacity={0.8}
                  className='w-[20%] items-center mb-4'
                  style={{ marginRight: 18 }}
                >
                  <View
                    className='w-20 h-20 rounded-2xl items-center justify-center mb-1.5'
                    style={{
                      backgroundColor: active ? '#EEF2FF' : 'transparent',
                    }}
                  >
                    {item.logo ? (
                      <Image
                        source={{ uri: item.logo as string }}
                        className='w-10 h-10 rounded-lg'
                        resizeMode='contain'
                      />
                    ) : item.icon ? (
                      <item.icon {...item.iconProps} />
                    ) : (
                      <AppIconify
                        icon={AppIcons.wallet}
                        size={32}
                        color='#0F9754'
                      />
                    )}
                  </View>
                  <Text
                    className='text-xs text-primary text-center mt-1'
                    numberOfLines={2}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </GlobalBottomSheet>
  );
};

export default WalletPickerModal;
