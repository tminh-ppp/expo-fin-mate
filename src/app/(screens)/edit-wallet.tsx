import React, { useMemo, useState, useEffect } from 'react';
import {
  ImageBackground,
  SafeAreaView,
  StatusBar,
  Text,
  View,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { images } from '@/constants';
import AppBar from '@/components/common/AppBar';
import AppInput from '@/components/form/AppInput';
import AppSwitch from '@/components/common/AppSwitch';
import AppButton from '@/components/common/AppButton';
import { useLocalSearchParams, useRouter } from 'expo-router';
import DotDivider from '@/components/common/DotDivider';
import WalletPickerModal, {
  WalletItem,
} from '@/components/common/WalletPickerModal';
import AppIconify, { AppIcons } from '@/components/common/AppIcontify';
import { useWallets } from '@/modules/auth/hooks/useWallets';
import AmountInput from '@/components/form/AmountInput';

const EditWalletScreen: React.FC = () => {
  const router = useRouter();
  const { walletId } = useLocalSearchParams<{ walletId: string }>();
  const { getWalletByIdQuery, updateWalletMutation } = useWallets();

  const [initialBalance, setInitialBalance] = useState('0');
  const [isCash, setIsCash] = useState(true);
  const [description, setDescription] = useState('');
  const [walletPickerVisible, setWalletPickerVisible] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletItem>({
    key: 'cash',
    label: 'Chọn ví',
  });

  const { title } = useLocalSearchParams<{ title?: string | string[] }>();
  const resolvedTitle = useMemo(() => {
    if (Array.isArray(title)) return title[0] ?? 'Chỉnh sửa tài khoản';
    return title ?? 'Chỉnh sửa tài khoản';
  }, [title]);

  // Get wallet data if walletId is provided
  const walletQuery = getWalletByIdQuery(walletId || '');
  const wallet = walletQuery.data as any;

  // Load wallet data when available
  useEffect(() => {
    if (wallet) {
      setInitialBalance(wallet.balance?.toString() || '0');
      setDescription(wallet.description || '');

      // Set wallet type based on data
      if (wallet.type === 'BANK') {
        setSelectedWallet({
          key: `bank_${wallet.bankName || wallet.code}`,
          label: wallet.bankName || wallet.name,
          logo: wallet.bankName
            ? `https://api.vietqr.io/img/${wallet.bankName}.png`
            : undefined,
          type: 'BANK',
          code: wallet.bankName,
          color: wallet.color,
        } as any);
        setIsCash(false);
      } else if (wallet.type === 'ONLINE_WALLET') {
        setSelectedWallet({
          key: `ewallet_${wallet.code || 'default'}`,
          label: wallet.name,
          logo: wallet.logo,
          type: 'ONLINE_WALLET',
          code: wallet.code,
          color: wallet.color,
        } as any);
        setIsCash(false);
      } else {
        setSelectedWallet({
          key: 'cash',
          label: 'Ví tiền mặt',
          icon: AppIconify,
          iconProps: { icon: AppIcons.wallet, size: 20, color: '#7C3AED' },
          type: 'CASH',
        } as any);
        setIsCash(true);
      }
    }
  }, [wallet]);

  const handleUpdateWallet = async () => {
    if (!walletId) {
      Alert.alert('Lỗi', 'Không tìm thấy thông tin ví');
      return;
    }

    if (!initialBalance.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập số dư ban đầu');
      return;
    }

    const updateData: any = {
      balance: parseFloat(initialBalance.replace(/,/g, '')),
      description: description.trim(),
    };

    // Update wallet type if changed
    if (selectedWallet.type && selectedWallet.type !== wallet?.type) {
      updateData.type = selectedWallet.type;

      if (selectedWallet.type === 'BANK') {
        updateData.bankName = selectedWallet.code;
        updateData.name = selectedWallet.label;
        updateData.color = selectedWallet.color;
      } else if (selectedWallet.type === 'ONLINE_WALLET') {
        updateData.name = selectedWallet.label;
        updateData.color = selectedWallet.color;
      } else if (selectedWallet.type === 'CASH') {
        updateData.name = 'Ví tiền mặt';
        updateData.bankName = undefined;
      }
    }

    try {
      await updateWalletMutation.mutateAsync({
        id: walletId,
        walletData: updateData,
      });
      router.back();
    } catch (error) {
      console.error('Update wallet error:', error);
    }
  };

  const handleWalletSelect = (wallet: WalletItem) => {
    setSelectedWallet(wallet);
    setIsCash(wallet.type === 'CASH');
  };

  return (
    <ImageBackground source={images.bgMain} className='flex-1 px-5'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title={resolvedTitle} />

        <View className='mt-4 gap-5'>
          <View className='rounded-[32px] bg-white'>
            <View className='p-5'>
              <Text className='text-lg font-semibold text-primary'>
                Thông tin tài khoản
              </Text>
            </View>
            <DotDivider />

            <View className='py-3 px-5'>
              <AmountInput
                label='Số dư ban đầu'
                required
                keyboardType='numeric'
                value={initialBalance}
                onChangeText={setInitialBalance}
                placeholder='0đ'
              />

              <View className='mb-4'>
                <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                  Loại tài khoản
                </Text>
                <TouchableOpacity
                  onPress={() => setWalletPickerVisible(true)}
                  activeOpacity={0.8}
                  className='flex-row items-center justify-between h-12 px-3 rounded-2xl border border-input-outline bg-white'
                >
                  <View className='flex-row items-center gap-2'>
                    {selectedWallet?.icon ? (
                      <selectedWallet.icon
                        {...(selectedWallet as any).iconProps}
                      />
                    ) : (selectedWallet as any)?.logo ? (
                      <Image
                        source={
                          typeof (selectedWallet as any).logo === 'string'
                            ? { uri: (selectedWallet as any).logo }
                            : ((selectedWallet as any).logo as any)
                        }
                        style={{ width: 20, height: 20, borderRadius: 4 }}
                        resizeMode='contain'
                      />
                    ) : (
                      <View
                        className='w-8 h-8 rounded-full items-center justify-center'
                        style={{ backgroundColor: '#EFEAFF' }}
                      />
                    )}
                    <Text className='text-base text-primary'>
                      {selectedWallet?.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              <AppInput
                label='Mô tả'
                value={description}
                onChangeText={setDescription}
                placeholder='Nhập mô tả'
              />
            </View>
          </View>

          <AppButton
            title='Lưu thay đổi'
            className='bg-[#0F9754] h-[48]'
            onPress={handleUpdateWallet}
          />
        </View>
      </SafeAreaView>
      <WalletPickerModal
        visible={walletPickerVisible}
        onClose={() => setWalletPickerVisible(false)}
        selectedKey={selectedWallet.key}
        onSelect={handleWalletSelect}
      />
    </ImageBackground>
  );
};

export default EditWalletScreen;
