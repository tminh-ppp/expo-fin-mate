import { Text, View } from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import AppInput from '../form/AppInput';
import AppIconify, { AppIcons } from '../common/AppIcontify';
import AppButton from '../common/AppButton';
import { useWallets } from '@/modules/auth/hooks/useWallets';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import { useToast } from '@/components/ToastNotify/ToastContext';
import AmountInput from '@/components/form/AmountInput';

type Props = {};

const CreateForm = ({}: Props) => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    walletType?: string;
    walletData?: string;
  }>();
  const { createWalletMutation } = useWallets();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    balance: '',
    description: '',
  });

  const [selectedWallet, setSelectedWallet] = useState<any>(null);
  const [walletType, setWalletType] = useState<
    'BANK' | 'ONLINE_WALLET' | 'CASH'
  >('CASH');

  // Parse wallet data once when component mounts or params change
  const walletData = useCallback(() => {
    if (params.walletType && params.walletData) {
      try {
        return JSON.parse(params.walletData);
      } catch (error) {
        console.error('Error parsing wallet data:', error);
        return null;
      }
    }
    return null;
  }, [params.walletType, params.walletData]);

  useEffect(() => {
    const parsedData = walletData();
    console.log('Parsed wallet data:', parsedData); // Debug log
    console.log('Wallet type:', params.walletType); // Debug log
    if (parsedData && params.walletType) {
      setSelectedWallet(parsedData);
      setWalletType(params.walletType as 'BANK' | 'ONLINE_WALLET' | 'CASH');
    }
  }, [walletData, params.walletType]);

  const getWalletName = () => {
    if (walletType === 'BANK' && selectedWallet) {
      return selectedWallet.name || 'Ngân hàng';
    } else if (walletType === 'ONLINE_WALLET' && selectedWallet) {
      return selectedWallet.name || 'Ví điện tử';
    } else {
      return 'Ví tiền mặt';
    }
  };

  const handleSubmit = async () => {
    if (!formData.balance.trim()) {
      showToast('Vui lòng nhập số dư ban đầu', 'error');
      return;
    }

    const walletName = getWalletName();

    const walletData = {
      name: walletName,
      type: walletType,
      balance: parseFloat(formData.balance.replace(/,/g, '')),
      description: formData.description.trim(),
      icon: selectedWallet?.logo,
      color: selectedWallet?.color || '#0F9754',
      bankName: walletType === 'BANK' ? selectedWallet?.code : undefined,
      accountNumber: '',
      isActive: true,
    };

    console.log('Creating wallet with data:', walletData); // Debug log

    try {
      await createWalletMutation.mutateAsync(walletData);
      showToast('Đã tạo tài khoản thành công', 'success');
      router.push(ERouteTable.WALLET);
    } catch (error) {
      console.error('Create wallet error:', error);
      showToast('Có lỗi xảy ra khi tạo tài khoản', 'error');
    }
  };

  const getWalletIcon = () => {
    if (walletType === 'BANK' && selectedWallet) {
      return (
        <AppIconify
          icon={AppIcons.wallet}
          size={24}
          color={selectedWallet.color}
        />
      );
    } else if (walletType === 'ONLINE_WALLET' && selectedWallet) {
      return (
        <AppIconify
          icon={AppIcons.wallet}
          size={24}
          color={selectedWallet.color}
        />
      );
    } else {
      return <AppIconify icon={AppIcons.wallet} size={24} color='#0F9754' />;
    }
  };

  return (
    <View className='rounded-[32px] bg-white py-4'>
      <View className='p-5 border-b border-b-component-divider'>
        <Text className='text-lg font-semibold text-primary'>
          Thông tin tài khoản
        </Text>
      </View>
      <View className='py-3 px-5 gap-4'>
        <AmountInput
          placeholder='0đ'
          label='Số dư ban đầu'
          required
          value={formData.balance}
          onChangeText={value =>
            setFormData(prev => ({ ...prev, balance: value }))
          }
        />
        <View className='mb-4'>
          <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
            Loại tài khoản
          </Text>

          <View
            className={`
          h-12 px-3 rounded-2xl text-base
          bg-white border border-input-outline
          text-zinc-900 dark:text-white flex-row items-center gap-2
        `}
          >
            {getWalletIcon()}
            <Text className='text-base text-primary'>{getWalletName()}</Text>
          </View>
        </View>
        <AppInput
          label='Mô tả'
          value={formData.description}
          onChangeText={value =>
            setFormData(prev => ({ ...prev, description: value }))
          }
        />
        <AppButton title='Thêm tài khoản' onPress={handleSubmit} />
      </View>
    </View>
  );
};

export default CreateForm;
