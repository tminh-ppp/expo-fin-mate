import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  Image,
  TouchableOpacity,
  View,
} from 'react-native';
import { Add, MoneyAdd, Edit2, Trash, Calendar } from 'iconsax-react-native';
import { useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import DotDivider from '@/components/common/DotDivider';
import { ThreeDot } from '@/components/common/ThreeDot';
import SemiDonut from '@/components/charts/SemiDonut';
import images from '@/constants/images';
import { ERouteTable } from '@/constants/route-table';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import ConfirmModal from '@/components/common/ConfirmModal';
import { useSavings } from '@/modules/auth/hooks/useSavings';
import { formatCurrencyToVND } from '@/utils/utils';
import { useToast } from '@/components/ToastNotify/ToastContext';

const NoData: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <View className='flex-1 items-center mt-20'>
    <View
      className='w-24 h-24 rounded-full items-center justify-center mb-6'
      style={{ borderWidth: 4, borderColor: '#DADBE7' }}
    >
      <Image source={images.vector} className='w-24 h-24' />
    </View>
    <Text className='text-primary text-xl font-semibold mb-2'>
      Bạn chưa đặt mục tiêu tiết kiệm
    </Text>
    <Text className='text-secondary text-sm mb-10 px-10 text-center'>
      Đặt mục tiêu tiết kiệm để tăng cường khả năng quản lý tài chính
    </Text>
    <TouchableOpacity onPress={onStart} activeOpacity={0.9}>
      <View className='px-5 py-3 bg-[#0F9754] rounded-2xl'>
        <Text className='text-white text-base font-semibold'>Bắt đầu ngay</Text>
      </View>
    </TouchableOpacity>
  </View>
);

const TargetCard: React.FC<{
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  progressPercentage: number;
  remainingAmount: number;
  deadline: string;
  daysRemaining: number;
  description: string;
  isCompleted: boolean;
  reminderEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}> = ({
  id,
  name,
  targetAmount,
  currentAmount,
  progressPercentage,
  remainingAmount,
  deadline,
  daysRemaining,
  description,
  isCompleted,
  reminderEnabled,
  createdAt,
  updatedAt,
}) => {
  const router = useRouter();
  const { deleteSavingsGoalMutation } = useSavings();
  const { showToast } = useToast();
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Calculate weekly suggestion based on remaining amount and days
  const weeklySuggest = useMemo(() => {
    const weeksRemaining = Math.max(daysRemaining / 7, 1);
    return Math.ceil(remainingAmount / weeksRemaining);
  }, [remainingAmount, daysRemaining]);

  // Format dates
  const startDate = useMemo(() => {
    return new Date(createdAt).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }, [createdAt]);

  const endDate = useMemo(() => {
    return new Date(deadline).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }, [deadline]);

  const progress = progressPercentage / 100;
  const percentLabel = `${progressPercentage.toFixed(1)}%`;

  console.log(remainingAmount);

  return (
    <View className='bg-white rounded-3xl mb-4'>
      <View className='flex-row items-center justify-between mb-2 px-5 pt-5'>
        <View>
          <Text className='text-primary text-base font-semibold'>{name}</Text>
          <Text className='text-secondary text-xs'>
            {startDate} - {endDate}
          </Text>
        </View>
        <View className='flex-row items-center gap-6'>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: ERouteTable.SAVING_TARGET_ENTRY,
                params: {
                  id,
                  name,
                  targetWalletLabel: 'VP Bank',
                  targetWalletKey: 'vpbank',
                },
              })
            }
          >
            <MoneyAdd size='24' color='#637381' />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowMenu(true)}>
            <ThreeDot />
          </TouchableOpacity>
        </View>
      </View>
      <DotDivider className='mb-4' />

      <View className='items-center pt-2 px-5 h-[200]'>
        {/* Semi circle progress per design */}
        <View
          className='absolute items-center justify-center'
          style={{ left: 0, right: 0, top: 20 }}
        >
          <SemiDonut
            total={targetAmount}
            collected={currentAmount}
            size={500}
            stroke={55}
            trackColor='#C3F9DE'
            progressColor='#0F9754'
          />
        </View>
        <View
          className='absolute items-center justify-center'
          style={{ left: 0, right: 0, top: 120 }}
        >
          <Text className='text-primary text-2xl font-semibold'>
            {percentLabel}
          </Text>
          <Text className='text-secondary text-xs'>Hoàn thành</Text>
        </View>
      </View>

      <View className='flex-row items-start justify-between px-5 mb-4'>
        <View className='flex-row items-center gap-2'>
          <View
            style={{
              width: 16,
              height: 16,
              backgroundColor: '#0F9754',
              borderRadius: 5,
            }}
          />
          <View>
            <Text className='text-secondary text-xs'>Còn thiếu</Text>
            <Text className='text-primary text-sm font-medium'>
              {formatCurrencyToVND(remainingAmount)}
            </Text>
          </View>
        </View>
        <View className='flex-row items-center gap-2'>
          <View className='items-end'>
            <Text className='text-secondary text-xs'>Mục tiêu</Text>
            <Text className='text-primary text-sm font-medium'>
              {formatCurrencyToVND(targetAmount)}
            </Text>
          </View>
          <View
            style={{
              width: 16,
              height: 16,
              backgroundColor: '#C3F9DE',
              borderRadius: 5,
            }}
          />
        </View>
      </View>

      {/* Bottom banner flush to card edges with top border */}
      <View
        className='mt-4 mx-[4] mb-[4]'
        style={{
          marginHorizontal: -16,
          backgroundColor: '#FFEECC',
          paddingVertical: 8,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
        }}
      >
        {remainingAmount === 0 ? (
          <Text className='text-xs text-center'>
            Chúc mừng bạn đã tiết kiệm thành công
          </Text>
        ) : (
          <Text className='text-xs text-center'>
            Bạn cần tiết kiệm{' '}
            <Text className='text-[#FFA903] font-medium'>
              {formatCurrencyToVND(weeklySuggest)}
            </Text>{' '}
            mỗi tuần.
          </Text>
        )}
      </View>
      {/* Action menu bottom sheet */}
      <GlobalBottomSheet
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        snapPoints={[220]}
      >
        <View className='px-5 pb-4'>
          <Text className='text-center text-primary font-semibold mb-3'>
            Tùy chỉnh
          </Text>
          <DotDivider />
          <TouchableOpacity
            className='py-3 flex-row items-center gap-3'
            activeOpacity={0.8}
            onPress={() => {
              setShowMenu(false);
              router.push({
                pathname: ERouteTable.SAVING_TARGET_HISTORY,
                params: { id, name },
              });
            }}
          >
            <Calendar size={18} color='#212B36' variant='Bold' />
            <Text className='text-primary text-base'>Lịch sử</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='py-3 flex-row items-center gap-3'
            activeOpacity={0.8}
            onPress={() => {
              setShowMenu(false);
              router.push({
                pathname: ERouteTable.SAVING_TARGET_EDIT,
                params: {
                  id,
                  name,
                  amount: String(targetAmount),
                  start: startDate,
                  end: endDate,
                },
              });
            }}
          >
            <Edit2 size={18} color='#212B36' variant='Bold' />
            <Text className='text-primary text-base'>
              Chỉnh sửa mục tiêu tiết kiệm
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='py-3 flex-row items-center gap-3'
            activeOpacity={0.8}
            onPress={() => {
              setShowMenu(false);
              setShowDeleteConfirm(true);
            }}
          >
            <Trash size={18} color='#212B36' variant='Bold' />
            <Text className='text-primary text-base'>
              Xóa mục tiêu tiết kiệm
            </Text>
          </TouchableOpacity>
        </View>
      </GlobalBottomSheet>

      {/* Confirm delete */}
      <ConfirmModal
        visible={showDeleteConfirm}
        title='Xóa mục tiêu?'
        message='Bạn có chắc chắn muốn xóa mục tiêu này không?'
        cancelText='Hủy bỏ'
        confirmText='Xóa bỏ'
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={async () => {
          setShowDeleteConfirm(false);
          try {
            await deleteSavingsGoalMutation.mutateAsync(id);
            showToast('Xóa mục tiêu tiết kiệm thành công!', 'success');
          } catch (error: any) {
            console.error('Delete savings goal error:', error);
            showToast(
              error?.response?.data?.message ||
                'Có lỗi xảy ra khi xóa mục tiêu tiết kiệm',
              'error'
            );
          }
        }}
      />
    </View>
  );
};

const SavingTargetScreen: React.FC = () => {
  const router = useRouter();
  const { savingsGoalsQuery } = useSavings();
  const { data: savingsGoals, isLoading, error } = savingsGoalsQuery;

  const goCreate = () => {
    router.push(ERouteTable.SAVING_TARGET_CREATE);
  };

  // Show loading state
  if (isLoading) {
    return (
      <View className='flex-1 px-5 bg-neutral'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar
            title='Mục tiêu tiết kiệm'
            rightItem={
              <TouchableOpacity onPress={goCreate}>
                <View className='p-3 bg-transparent-grey rounded-full ml-3'>
                  <Add size={24} color='#212B36' />
                </View>
              </TouchableOpacity>
            }
          />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Đang tải...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // Show error state
  if (error) {
    return (
      <View className='flex-1 px-5 bg-neutral'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar
            title='Mục tiêu tiết kiệm'
            rightItem={
              <TouchableOpacity onPress={goCreate}>
                <View className='p-3 bg-transparent-grey rounded-full ml-3'>
                  <Add size={24} color='#212B36' />
                </View>
              </TouchableOpacity>
            }
          />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-red-500'>Có lỗi xảy ra khi tải dữ liệu</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const hasTargets = savingsGoals && savingsGoals.length > 0;

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar
          title='Mục tiêu tiết kiệm'
          rightItem={
            <TouchableOpacity onPress={goCreate}>
              <View className='p-3 bg-transparent-grey rounded-full ml-3'>
                <Add size={24} color='#212B36' />
              </View>
            </TouchableOpacity>
          }
        />

        {!hasTargets ? (
          <NoData onStart={goCreate} />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
            className='mt-5'
          >
            {savingsGoals.map((goal: any) => (
              <TargetCard key={goal.id} {...goal} />
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
};

export default SavingTargetScreen;
