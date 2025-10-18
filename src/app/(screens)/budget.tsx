import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  View,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Add, Edit2, Trash } from 'iconsax-react-native';
import AppBar from '@/components/common/AppBar';
import images from '@/constants/images';
import Donut from '@/components/charts/Donut';
import { ERouteTable } from '@/constants/route-table';
import DotDivider from '@/components/common/DotDivider';
import { ThreeDot } from '@/components/common/ThreeDot';
import Toast from '@/components/common/Toast';
import IcDonut from '@/components/icons/IcDonut';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import ConfirmModal from '@/components/common/ConfirmModal';
import { useBudgets } from '@/modules/auth/hooks/useBudgets';
import { useToast } from '@/components/ToastNotify/ToastContext';

const SectionCard: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
  isMenu?: boolean;
  onMenuPress?: () => void;
}> = ({ title, children, className, isMenu, onMenuPress }) => (
  <View className={`bg-white rounded-3xl pt-5 pb-4 mb-4 ${className ?? ''}`}>
    <View className='flex-row items-center justify-between pr-5'>
      <Text className='text-primary font-semibold mb-3 px-5'>{title}</Text>
      {isMenu ? (
        <TouchableOpacity onPress={onMenuPress}>
          <Text className='text-primary font-semibold'>
            <ThreeDot />
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
    <DotDivider className='pb-3' />
    {children}
  </View>
);

const NoData: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <View className='flex-1 items-center mt-20'>
    <Image
      source={images.corrupted}
      className='w-28 h-28 mb-4'
      resizeMode='contain'
    />
    <Text className='text-primary text-xl font-semibold mb-1'>
      Bạn chưa đặt ngân sách
    </Text>
    <Text className='text-secondary text-sm mb-10'>
      Đặt ngân sách để kiểm soát mức chi tiêu tối đa
    </Text>
    <TouchableOpacity onPress={onStart}>
      <View className='px-5 py-3 bg-[#0F9754] rounded-2xl'>
        <Text className='text-white text-base font-semibold'>Bắt đầu ngay</Text>
      </View>
    </TouchableOpacity>
  </View>
);

const BudgetScreen: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ success?: string }>();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showMonthlyMenu, setShowMonthlyMenu] = useState(false);
  const [showMonthlyMenuGlobal, setShowMonthlyMenuGlobal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [budgetToDeleteId, setBudgetToDeleteId] = useState<string | null>(null);

  // Initialize budget hooks
  const { getBudgetOverviewQuery, deleteBudgetMutation } = useBudgets();
  const { showToast } = useToast();

  const now = new Date();
  const headerTitle = useMemo(() => {
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    return `Tháng ${month}/${year}`;
  }, [now]);

  // Get budget overview data
  const { data: overviewData, isLoading, error } = getBudgetOverviewQuery;

  // Check if user has budgets (total budget or category budgets)
  const hasBudget = useMemo(() => {
    return (
      overviewData?.totalBudget?.hasOverallBudget ||
      (overviewData?.categoryBudgets &&
        Array.isArray(overviewData.categoryBudgets) &&
        overviewData.categoryBudgets.length > 0)
    );
  }, [overviewData]);

  // Get total budget data from API
  const budgetSummary = useMemo(() => {
    if (!overviewData?.totalBudget) {
      return { totalBudget: 0, totalSpent: 0, totalRemaining: 0 };
    }

    return {
      totalBudget: overviewData.totalBudget.amount || 0,
      totalSpent: overviewData.totalBudget.spent || 0,
      totalRemaining: overviewData.totalBudget.remaining || 0,
    };
  }, [overviewData]);

  // Transform budgets to UI format
  const budgetCategories = useMemo(() => {
    if (
      !overviewData?.categoryBudgets ||
      !Array.isArray(overviewData.categoryBudgets)
    )
      return [];

    return overviewData.categoryBudgets.map(
      (budget: {
        remaining: number;
        id: any;
        category: { name: any };
        spent: any;
        amount: any;
        isActive: any;
        daysRemaining: any;
        alertStatus: any;
      }) => {
        const remain = budget.remaining || 0;
        const under = remain >= 0;

        return {
          key: budget.id,
          name: budget?.category?.name || 'Không tên',
          spent: budget.spent || 0,
          limit: budget.amount || 0,
          color: under ? '#0F9754' : '#FFA903',
          Icon: IcDonut, // Default icon, can be enhanced later
          iconBg: '#FF980014',
          category: budget.category,
          isActive: budget.isActive,
          daysRemaining: budget.daysRemaining,
          alertStatus: budget.alertStatus,
        };
      }
    );
  }, [overviewData]);

  useEffect(() => {
    if (params.success === '1') {
      setShowSuccess(true);
      const t = setTimeout(() => setShowSuccess(false), 2500);
      return () => clearTimeout(t);
    }
  }, [params.success]);

  const goCreate = () => router.push(ERouteTable.BUDGET_CREATE);

  const goEditBudget = () => {
    setShowMonthlyMenu(false);
    router.push({
      pathname: ERouteTable.BUDGET_SETUP,
      params: { title: 'Chỉnh sửa ngân sách' },
    });
  };
  const confirmDeleteBudget = () => {
    setShowDeleteConfirm(false);

    // Only allow deleting category budgets, not total budget
    if (!budgetToDeleteId) {
      showToast('Không thể xóa ngân sách tổng', 'error');
      return;
    }

    deleteBudgetMutation.mutate(budgetToDeleteId, {
      onSuccess: () => {
        showToast('Đã xóa ngân sách thành công!', 'success');
        setBudgetToDeleteId(null); // Reset sau khi xóa thành công
      },
      onError: () => {
        showToast('Không thể xóa ngân sách. Vui lòng thử lại!', 'error');
        setBudgetToDeleteId(null); // Reset sau khi xóa thất bại
      },
    });
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar
          onBack={() => router.replace(ERouteTable.HOME)}
          title='Ngân sách'
          rightItem={
            <TouchableOpacity onPress={goCreate}>
              <View className='p-3 bg-transparent-grey rounded-full ml-3'>
                <Add size={24} color='#212B36' />
              </View>
            </TouchableOpacity>
          }
        />

        {isLoading ? (
          <View className='flex-1 justify-center items-center'>
            <ActivityIndicator size='large' color='#0F9754' />
            <Text className='text-secondary mt-2'>Đang tải dữ liệu...</Text>
          </View>
        ) : error ? (
          <View className='flex-1 justify-center items-center'>
            <Text className='text-red-500 text-center mb-4'>
              Có lỗi xảy ra khi tải dữ liệu
            </Text>
            <TouchableOpacity onPress={() => getBudgetOverviewQuery.refetch()}>
              <View className='px-4 py-2 bg-[#0F9754] rounded-lg'>
                <Text className='text-white'>Thử lại</Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : !hasBudget ? (
          <NoData onStart={goCreate} />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
            className='mt-8'
          >
            <Text className='text-center text-primary text-xl font-semibold mb-1'>
              {headerTitle}
            </Text>
            <Text className='text-center text-xs text-secondary mb-5'>
              Điều chỉnh ngân sách để chi tiêu hợp lý
            </Text>

            {/* Monthly budget card */}
            <SectionCard
              title='Ngân sách tháng'
              isMenu
              onMenuPress={() => setShowMonthlyMenuGlobal(true)}
            >
              <View className='flex-row items-center px-5'>
                <View className='items-center justify-center mr-8'>
                  <Donut
                    total={budgetSummary.totalBudget}
                    collected={budgetSummary.totalSpent}
                  />
                  <View
                    className='absolute items-center justify-center'
                    style={{ left: 0, right: 0 }}
                  >
                    <Text className='text-secondary text-xs'>Còn lại</Text>
                    <Text className='text-primary-main font-bold'>
                      {budgetSummary.totalRemaining.toLocaleString('vi-VN')}đ
                    </Text>
                  </View>
                </View>
                <View className='gap-3'>
                  <View className='flex-row items-center gap-2'>
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        backgroundColor: '#C3F9DE',
                        borderRadius: 6,
                      }}
                    />
                    <View>
                      <Text className='text-secondary text-xs'>Đã chi</Text>
                      <Text className='text-primary font-semibold'>
                        {budgetSummary.totalSpent.toLocaleString('vi-VN')}đ
                      </Text>
                    </View>
                  </View>
                  <View className='flex-row items-center gap-2'>
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        backgroundColor: '#FFA903',
                        borderRadius: 6,
                      }}
                    />
                    <View>
                      <Text className='text-secondary text-xs'>Ngân sách</Text>
                      <Text className='text-primary font-semibold'>
                        {budgetSummary.totalBudget.toLocaleString('vi-VN')}đ
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </SectionCard>

            {/* Living costs section */}
            <SectionCard title='Chi phí sinh hoạt'>
              {budgetCategories.length > 0 ? (
                budgetCategories.map((c: any, idx: number) => {
                  const remain = c.limit - c.spent;
                  const under = remain >= 0;
                  const barBg = under ? '#F0ECFF' : '#FFF0F7';
                  const barColor = under ? c.color : '#FFA903';
                  const remainingPct =
                    c.limit > 0
                      ? Math.max(0, Math.min((remain / c.limit) * 100, 100))
                      : 0;
                  return (
                    <View key={c.key}>
                      <View className='flex-row items-center justify-between'>
                        <View className='px-5 py-3'>
                          <View className='flex-row items-center mb-2'>
                            {/* left icon */}
                            <View
                              className='w-10 h-10 rounded-xl items-center justify-center mr-3'
                              style={{
                                backgroundColor: c.category?.color
                                  ? `${c.category.color}14`
                                  : c.iconBg,
                              }}
                            >
                              {c.category?.icon ? (
                                <Image
                                  source={{ uri: c.category.icon }}
                                  className='w-6 h-6'
                                  resizeMode='contain'
                                />
                              ) : (
                                c.Icon && <c.Icon />
                              )}
                            </View>
                            <Text className='text-primary font-semibold flex-1'>
                              {c.name}
                            </Text>
                          </View>
                          {under ? (
                            <Text className='text-secondary'>
                              Còn{' '}
                              <Text className='text-[#5070FF] font-medium'>
                                {remain.toLocaleString('vi-VN')}đ
                              </Text>
                              {c.daysRemaining && (
                                <Text className='text-secondary'>
                                  {' '}
                                  • {c.daysRemaining} ngày còn lại
                                </Text>
                              )}
                            </Text>
                          ) : (
                            <Text className='text-secondary'>
                              Đã vượt{' '}
                              <Text className='text-[#F44336] font-medium'>
                                {Math.abs(remain).toLocaleString('vi-VN')}đ
                              </Text>
                              {c.daysRemaining && (
                                <Text className='text-secondary'>
                                  {' '}
                                  • {c.daysRemaining} ngày còn lại
                                </Text>
                              )}
                            </Text>
                          )}
                          <Text className='text-secondary'>{`Chi ${c.spent.toLocaleString(
                            'vi-VN'
                          )}đ / ${c.limit.toLocaleString('vi-VN')}đ`}</Text>
                          {c.alertStatus?.shouldAlert && (
                            <Text className='text-[#F44336] text-xs font-medium mt-1'>
                              ⚠️ Cần chú ý
                            </Text>
                          )}
                        </View>
                        <View className='flex-row justify-start pr-5'>
                          {/* three dot */}
                          <TouchableOpacity
                            className='mr-3 pt-5'
                            onPress={() => {
                              setSelectedBudgetId(c.key);
                              setShowMonthlyMenu(true);
                            }}
                          >
                            <ThreeDot />
                          </TouchableOpacity>
                          {/* vertical progress only (remaining %) */}
                          <View className='items-end' style={{ width: 18 }}>
                            <View
                              className='w-[10px] h-20 rounded-full overflow-hidden'
                              style={{ backgroundColor: barBg }}
                            >
                              <View
                                style={{
                                  width: '100%',
                                  height: `${remainingPct}%`,
                                  backgroundColor: barColor,
                                  borderRadius: 6,
                                  position: 'absolute',
                                  bottom: 0,
                                }}
                              />
                            </View>
                          </View>
                        </View>
                      </View>
                      {idx < budgetCategories.length - 1 && (
                        <View className='h-[1px] bg-[#F0F0F0] mx-5' />
                      )}
                    </View>
                  );
                })
              ) : (
                <View className='px-5 py-8 items-center'>
                  <Text className='text-secondary text-center mb-4'>
                    Bạn chưa tạo ngân sách cho danh mục nào
                  </Text>
                  <TouchableOpacity onPress={goCreate}>
                    <View className='px-4 py-2 bg-[#0F9754] rounded-lg'>
                      <Text className='text-white'>Tạo ngân sách danh mục</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </SectionCard>
          </ScrollView>
        )}

        <Toast
          visible={showSuccess}
          type='success'
          message='Tạo hạn mức chi tiêu thành công!'
          onClose={() => setShowSuccess(false)}
        />

        {/* Budget actions bottom sheet */}
        <GlobalBottomSheet
          visible={showMonthlyMenu}
          onClose={() => {
            setShowMonthlyMenu(false);
            setSelectedBudgetId(null);
            // Không reset budgetToDeleteId ở đây vì có thể đang trong quá trình xóa
          }}
          snapPoints={[180]}
        >
          <View className='px-5 pb-4'>
            <Text className='text-center text-primary font-semibold mb-3'>
              Tùy chỉnh
            </Text>

            <DotDivider />
            <TouchableOpacity
              className='py-3 flex-row items-center gap-3'
              onPress={() => {
                setShowMonthlyMenu(false);
                if (selectedBudgetId) {
                  router.push({
                    pathname: ERouteTable.BUDGET_SETUP,
                    params: {
                      mode: 'edit',
                      id: selectedBudgetId,
                      title: 'Chỉnh sửa ngân sách',
                    },
                  });
                } else {
                  goEditBudget();
                }
              }}
              activeOpacity={0.8}
            >
              <Edit2 size={18} color='#212B36' variant='Bold' />
              <Text className='text-primary text-base'>
                {selectedBudgetId
                  ? 'Chỉnh sửa ngân sách này'
                  : 'Chỉnh sửa ngân sách'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='py-3 flex-row items-center gap-3'
              onPress={() => {
                setBudgetToDeleteId(selectedBudgetId);
                setShowMonthlyMenu(false);
                setShowDeleteConfirm(true);
              }}
              activeOpacity={0.8}
            >
              <Trash size={18} color='#212B36' variant='Bold' />
              <Text className='text-primary text-base'>Xóa ngân sách này</Text>
            </TouchableOpacity>
          </View>
        </GlobalBottomSheet>

        <GlobalBottomSheet
          visible={showMonthlyMenuGlobal}
          onClose={() => {
            setShowMonthlyMenuGlobal(false);
          }}
          snapPoints={[180]}
        >
          <View className='px-5 pb-4'>
            <Text className='text-center text-primary font-semibold mb-3'>
              Tùy chỉnh
            </Text>

            <DotDivider />
            <TouchableOpacity
              className='py-3 flex-row items-center gap-3'
              onPress={() => {
                setShowMonthlyMenuGlobal(false);
                router.push({
                  pathname: ERouteTable.BUDGET_SETUP,
                  params: {
                    mode: 'edit',
                    id: null,
                    title: 'Chỉnh sửa ngân sách tháng',
                  },
                });
              }}
              activeOpacity={0.8}
            >
              <Edit2 size={18} color='#212B36' variant='Bold' />
              <Text className='text-primary text-base'>
                {selectedBudgetId
                  ? 'Chỉnh sửa ngân sách này'
                  : 'Chỉnh sửa ngân sách'}
              </Text>
            </TouchableOpacity>
          </View>
        </GlobalBottomSheet>

        {/* Confirm delete */}
        <ConfirmModal
          visible={showDeleteConfirm}
          title='Xóa ngân sách?'
          message='Bạn có chắc chắn muốn xóa ngân sách này không?'
          cancelText='Hủy bỏ'
          confirmText='Xóa bỏ'
          onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={confirmDeleteBudget}
        />
      </SafeAreaView>
    </View>
  );
};

export default BudgetScreen;
