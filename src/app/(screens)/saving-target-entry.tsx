import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import DotDivider from '@/components/common/DotDivider';
import WalletPickerModal, {
  WalletItem,
} from '@/components/common/WalletPickerModal';
import { useSavings } from '@/modules/auth/hooks/useSavings';
import { useToast } from '@/components/ToastNotify/ToastContext';

const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({
  label,
  required,
}) => (
  <Text className='text-primary text-xs mb-1'>
    {label}
    {required ? <Text className='text-[#FF4D4F]'>*</Text> : null}
  </Text>
);

const Box: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View className='bg-white rounded-3xl py-5 mb-4'>{children}</View>
);

const SavingTargetEntry: React.FC = () => {
  const router = useRouter();
  const { addAmountToSavingsGoalMutation } = useSavings();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    targetWalletLabel?: string;
    targetWalletKey?: string;
  }>();

  const [amountRaw, setAmountRaw] = useState('');
  const [sourceWallet, setSourceWallet] = useState<WalletItem | null>(null);
  const [modal, setModal] = useState<'none' | 'source'>('none');

  const amount = amountRaw.replace(/\D/g, '');
  const fmtVND = (v: string) => {
    if (!v) return '0đ';
    const n = v.replace(/\D/g, '');
    return Number(n).toLocaleString('vi-VN') + 'đ';
  };

  const canSubmit =
    amount.length > 0 &&
    !!sourceWallet &&
    !addAmountToSavingsGoalMutation.isPending;

  const onSubmit = async () => {
    if (!canSubmit || !params.id || !sourceWallet) return;

    try {
      const targetAmount = parseInt(amount, 10);

      await addAmountToSavingsGoalMutation.mutateAsync({
        id: params.id,
        addAmountData: {
          amount: targetAmount,
          walletId: sourceWallet.key,
        },
      });

      // Success - navigate back
      showToast('Thêm tiền tiết kiệm thành công!', 'success');
      router.back();
    } catch (error: any) {
      console.error('Add amount to savings goal error:', error);
      showToast(
        error?.response?.data?.message ||
          'Có lỗi xảy ra khi thêm tiền tiết kiệm',
        'error'
      );
    }
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Thêm tiền tiết kiệm' />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 }}
          className='mt-5'
        >
          <Box>
            <Text className='text-primary text-lg font-semibold mb-1 px-5'>
              {params.name || 'Mục tiêu'}
            </Text>
            <Text className='text-secondary text-xs mb-4 px-5'>
              Nhập số tiền và nguồn tiền để thêm
            </Text>
            <DotDivider className='mb-4' />

            <View className='px-5'>
              <FieldLabel label='Số tiền' required />
              <TextInput
                placeholder='0đ'
                keyboardType='number-pad'
                value={fmtVND(amountRaw)}
                onChangeText={t => setAmountRaw(t.replace(/\D/g, ''))}
                className='bg-white rounded-2xl px-4 py-3 mb-3 border border-input-outline'
              />

              <FieldLabel label='Ví nguồn' required />
              <TouchableOpacity
                activeOpacity={0.8}
                className='rounded-2xl px-4 py-3 mb-3 bg-white border border-input-outline flex-row items-center justify-between'
                onPress={() => setModal('source')}
              >
                <View className='flex-row items-center gap-2'>
                  {sourceWallet?.icon ? (
                    <sourceWallet.icon {...sourceWallet.iconProps} />
                  ) : sourceWallet?.logo ? (
                    typeof sourceWallet.logo === 'string' ? (
                      <Image
                        source={{ uri: sourceWallet.logo }}
                        style={{ width: 20, height: 20, borderRadius: 4 }}
                        resizeMode='contain'
                      />
                    ) : (
                      <Image
                        source={sourceWallet.logo as any}
                        style={{ width: 20, height: 20, borderRadius: 4 }}
                        resizeMode='contain'
                      />
                    )
                  ) : null}
                  <Text className='text-primary'>
                    {sourceWallet?.label || 'Chọn ví nguồn'}
                  </Text>
                </View>
                <Text className='text-secondary'>›</Text>
              </TouchableOpacity>
            </View>
          </Box>

          <TouchableOpacity
            disabled={!canSubmit}
            activeOpacity={0.9}
            onPress={onSubmit}
          >
            <View
              className='rounded-2xl py-4'
              style={{ backgroundColor: canSubmit ? '#0F9754' : '#C3F9DE' }}
            >
              <Text className='text-white text-center font-semibold'>
                {addAmountToSavingsGoalMutation.isPending
                  ? 'Đang thêm...'
                  : 'Thêm tiền tiết kiệm'}
              </Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      <WalletPickerModal
        visible={modal === 'source'}
        onClose={() => setModal('none')}
        selectedKey={sourceWallet?.key}
        onSelect={w => setSourceWallet(w)}
      />
    </View>
  );
};

export default SavingTargetEntry;
