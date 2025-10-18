import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import DotDivider from '@/components/common/DotDivider';
import { ERouteTable } from '@/constants/route-table';
import CalendarPickerModal from '@/components/common/CalendarPickerModal';
import ConfirmModal from '@/components/common/ConfirmModal';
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

const SavingTargetEdit: React.FC = () => {
  const router = useRouter();
  const { updateSavingsGoalMutation, deleteSavingsGoalMutation } = useSavings();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    amount?: string;
    start?: string;
    end?: string;
    walletLabel?: string;
    walletKey?: string;
  }>();

  // Prefill from params or defaults
  const [amountRaw, setAmountRaw] = useState<string>(
    params.amount ? params.amount.replace(/\D/g, '') : '10000000'
  );
  const [title, setTitle] = useState<string>(
    params.name || 'Tiết kiệm du lịch'
  );
  const today = useMemo(() => new Date(), []);
  const parseDate = (s?: string) => {
    if (!s) return today;
    const [d, m, y] = s.split('/');
    const dd = parseInt(d || '1', 10);
    const mm = parseInt(m || '1', 10) - 1;
    const yy = parseInt(y || `${today.getFullYear()}`, 10);
    const dt = new Date(yy, mm, dd);
    return isNaN(dt.getTime()) ? today : dt;
  };
  const [startDate, setStartDate] = useState<Date>(parseDate(params.start));
  const [endDate, setEndDate] = useState<Date | null>(parseDate(params.end));
  const [modal, setModal] = useState<'none' | 'start' | 'end' | 'wallet'>(
    'none'
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
    !updateSavingsGoalMutation.isPending;

  const onSave = async () => {
    if (!canSubmit || !params.id) return;

    try {
      const targetAmount = parseInt(amount, 10);
      const deadline = endDate!.toISOString();

      await updateSavingsGoalMutation.mutateAsync({
        id: params.id,
        savingsGoalData: {
          name: title.trim(),
          targetAmount,
          deadline,
        },
      });

      // Success - navigate back to savings target list
      showToast('Cập nhật mục tiêu tiết kiệm thành công!', 'success');
      router.replace(ERouteTable.SAVING_TARGET);
    } catch (error: any) {
      console.error('Update savings goal error:', error);
      showToast(
        error?.response?.data?.message ||
          'Có lỗi xảy ra khi cập nhật mục tiêu tiết kiệm',
        'error'
      );
    }
  };

  const onDelete = async () => {
    if (!params.id) return;

    try {
      await deleteSavingsGoalMutation.mutateAsync(params.id);
      setShowDeleteConfirm(false);
      // Success - navigate back to savings target list
      showToast('Xóa mục tiêu tiết kiệm thành công!', 'success');
      router.replace(ERouteTable.SAVING_TARGET);
    } catch (error: any) {
      console.error('Delete savings goal error:', error);
      showToast(
        error?.response?.data?.message ||
          'Có lỗi xảy ra khi xóa mục tiêu tiết kiệm',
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
        <AppBar title='Chỉnh sửa mục tiêu tiết kiệm' />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 72 }}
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
                <Text className='text-primary'>{`${startDate
                  .getDate()
                  .toString()
                  .padStart(2, '0')}/${(startDate.getMonth() + 1)
                  .toString()
                  .padStart(2, '0')}/${startDate.getFullYear()}`}</Text>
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
        </ScrollView>
        <View className='flex-row gap-3 mb-10'>
          <TouchableOpacity
            className='flex-1'
            activeOpacity={0.9}
            onPress={() => setShowDeleteConfirm(true)}
            disabled={deleteSavingsGoalMutation.isPending}
          >
            <View className='rounded-2xl py-4 border border-[#0F97547A]'>
              <Text className='text-center text-base font-semibold text-[#0F9754]'>
                {deleteSavingsGoalMutation.isPending ? 'Đang xóa...' : 'Xóa bỏ'}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-1'
            disabled={!canSubmit}
            activeOpacity={0.9}
            onPress={onSave}
          >
            <View
              className='rounded-2xl py-4'
              style={{ backgroundColor: canSubmit ? '#0F9754' : '#C3F9DE' }}
            >
              <Text className='text-white text-center text-base font-semibold'>
                {updateSavingsGoalMutation.isPending
                  ? 'Đang lưu...'
                  : 'Lưu thay đổi'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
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
      <ConfirmModal
        visible={showDeleteConfirm}
        title='Xóa mục tiêu?'
        message='Bạn có chắc chắn muốn xóa mục tiêu này không?'
        cancelText='Hủy bỏ'
        confirmText='Xóa bỏ'
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={onDelete}
      />
    </View>
  );
};

export default SavingTargetEdit;
