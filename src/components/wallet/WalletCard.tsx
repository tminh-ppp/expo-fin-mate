import { Image, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import BalanceMoney, { ESizeBalance } from '../common/BalanceMoney';
import { Setting2 } from 'iconsax-react-native';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import AppIconify, { AppIcons } from '../common/AppIcontify';
import WalletActionSheet from './WalletActionSheet';
import ConfirmModal from '@/components/common/ConfirmModal';
import { useWallets } from '@/modules/auth/hooks/useWallets';

type Props = {
  name?: string;
  logo?: string;
  balance: number;
  isDisabled?: boolean;
  id?: string;
};

const WalletCard = ({
  name = '',
  logo = '',
  balance,
  isDisabled = false,
  id,
}: Props) => {
  const router = useRouter();
  const { deleteWalletMutation } = useWallets();

  const _onWalletDetail = () => {
    router.push({
      pathname: ERouteTable.WALLET_DETAIL,
      params: { walletId: id },
    });
  };
  const isCashCard = !name || !logo;
  const [sheetVisible, setSheetVisible] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const openActions = () => setSheetVisible(true);
  const closeActions = () => setSheetVisible(false);

  const handleDeleteWallet = async () => {
    if (!id) {
      console.error('No wallet ID provided for deletion');
      return;
    }

    try {
      await deleteWalletMutation.mutateAsync(id);
      setConfirmVisible(false);
    } catch (error) {
      console.error('Delete wallet error:', error);
    }
  };

  return (
    <TouchableOpacity onPress={_onWalletDetail} disabled={isDisabled}>
      <View className='rounded-3xl bg-white p-5 gap-8'>
        <View className='flex-row gap-3 items-center'>
          {isCashCard ? (
            <>
              <AppIconify icon={AppIcons.wallet} size={28} color='#0F9754' />
              <Text className='text-lg font-semibold text-primary'>
                Ví tiền mặt
              </Text>
            </>
          ) : (
            <>
              <Image
                source={{ uri: logo }}
                className='w-8 h-8 rounded-lg bg-slate-200'
                resizeMode='contain'
              />
              <Text className='text-lg font-semibold text-primary'>{name}</Text>
            </>
          )}
        </View>
        <View className='flex-row items-center justify-between'>
          <BalanceMoney
            size={ESizeBalance.S}
            balance={balance}
            show={showBalance}
            onToggleShow={() => setShowBalance(s => !s)}
          />
          <TouchableOpacity
            onPress={openActions}
            accessibilityLabel='Wallet actions'
          >
            <Setting2 size={20} variant='Outline' color='#212B36' />
          </TouchableOpacity>
        </View>
      </View>

      <WalletActionSheet
        visible={sheetVisible}
        title={isCashCard ? 'Thiết lập tài khoản' : 'Thiết lập tài khoản'}
        onClose={closeActions}
        showBalance={showBalance}
        onToggleShowBalance={() => setShowBalance(s => !s)}
        onEdit={() => {
          closeActions();
          router.push({
            pathname: ERouteTable.EDIT_WALLET,
            params: { walletId: id },
          });
        }}
        onDelete={() => {
          closeActions();
          setConfirmVisible(true);
        }}
      />

      <ConfirmModal
        visible={confirmVisible}
        title='Xóa tài khoản?'
        message={'Bạn có chắc chắn muốn xóa tài khoản này không?'}
        cancelText='Quay lại'
        confirmText='Xóa'
        onCancel={() => setConfirmVisible(false)}
        onConfirm={handleDeleteWallet}
      />
    </TouchableOpacity>
  );
};

export default WalletCard;
