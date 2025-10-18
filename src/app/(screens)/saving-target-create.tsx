import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import DotDivider from '@/components/common/DotDivider';
import { ERouteTable } from '@/constants/route-table';
import CalendarPickerModal from '@/components/common/CalendarPickerModal';
import { useSavings } from '@/modules/auth/hooks/useSavings';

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

const SavingTargetCreate: React.FC = () => {
  const router = useRouter();
  const { createSavingsGoalMutation } = useSavings();

  const [amountRaw, setAmountRaw] = useState('');
  const [title, setTitle] = useState('');
  const reminderEnabled = true; // Always true by default
  const today = useMemo(() => new Date(), []);
  const [startDate, setStartDate] = useState<Date>(today);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [modal, setModal] = useState<'none' | 'start' | 'end' | 'wallet'>(
    'none'
  );

  const amount = amountRaw.replace(/\D/g, '');
  const fmtVND = (v: string) => {
    if (!v) return '0đ';
    const n = v.replace(/\D/g, '');
    return Number(n).toLocaleString('vi-VN') + 'đ';
  };

  const canSubmit =
    amount.length > 0 &&
    title.trim() !== '' &&
    !!startDate &&
    !!endDate &&
    !createSavingsGoalMutation.isPending;

  const onSubmit = async () => {
    if (!canSubmit) return;

    try {
      const targetAmount = parseInt(amount, 10);
      const deadline = endDate!.toISOString();

      await createSavingsGoalMutation.mutateAsync({
        name: title.trim(),
        targetAmount,
        deadline,
        reminderEnabled,
      });

      // Success - navigate back to savings target list
      router.replace(ERouteTable.SAVING_TARGET);
    } catch (error: any) {
      console.error('Create savings goal error:', error);
      Alert.alert(
        'Lỗi',
        error?.response?.data?.message ||
          'Có lỗi xảy ra khi tạo mục tiêu tiết kiệm',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Mục tiêu tiết kiệm' />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 }}
          className='mt-5'
        >
          <Box>
            <Text className='text-primary text-lg font-semibold mb-1 px-5'>
              Thiết lập mục tiêu
            </Text>
            <Text className='text-secondary text-xs mb-4 px-5'>
              Chúng tôi sẽ gửi thông báo khi bạn quên dành ra khoản tiền tiết
              kiệm
            </Text>
            <DotDivider className='mb-4' />

            <View className='px-5'>
              <FieldLabel label='Mục tiêu' required />
              <TextInput
                placeholder='0đ'
                keyboardType='number-pad'
                value={fmtVND(amountRaw)}
                onChangeText={t => setAmountRaw(t.replace(/\D/g, ''))}
                className='bg-white rounded-2xl px-4 py-3 mb-3 border border-input-outline'
              />

              <FieldLabel label='Tiêu đề' required />
              <TextInput
                placeholder='Nhập tiêu đề'
                value={title}
                onChangeText={setTitle}
                className='bg-white rounded-2xl px-4 py-3 mb-3 border border-input-outline'
              />

              <FieldLabel label='Ngày bắt đầu' required />
              <TouchableOpacity
                activeOpacity={0.8}
                className='rounded-2xl px-4 py-3 mb-3 bg-white border border-input-outline flex-row items-center justify-between'
                onPress={() => setModal('start')}
              >
                <Text className='text-primary'>
                  {`${startDate.getDate().toString().padStart(2, '0')}/${(
                    startDate.getMonth() + 1
                  )
                    .toString()
                    .padStart(2, '0')}/${startDate.getFullYear()}`}
                </Text>
                <Text className='text-secondary'>›</Text>
              </TouchableOpacity>

              <FieldLabel label='Ngày kết thúc' required />
              <TouchableOpacity
                activeOpacity={0.8}
                className='rounded-2xl px-4 py-3 mb-3 bg-white border border-input-outline flex-row items-center justify-between'
                onPress={() => setModal('end')}
              >
                <Text className='text-primary'>
                  {endDate
                    ? `${endDate.getDate().toString().padStart(2, '0')}/${(
                        endDate.getMonth() + 1
                      )
                        .toString()
                        .padStart(2, '0')}/${endDate.getFullYear()}`
                    : 'Chọn ngày kết thúc'}
                </Text>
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
                {createSavingsGoalMutation.isPending
                  ? 'Đang tạo...'
                  : 'Tạo mục tiêu'}
              </Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
      {/* Modals */}
      <CalendarPickerModal
        visible={modal === 'start'}
        onClose={() => setModal('none')}
        onSelect={date => setStartDate(date)}
        initialDate={startDate}
      />
      <CalendarPickerModal
        visible={modal === 'end'}
        onClose={() => setModal('none')}
        onSelect={date => setEndDate(date)}
        initialDate={endDate || new Date()}
      />
    </View>
  );
};

export default SavingTargetCreate;
