import React, { useMemo, useState, useEffect } from 'react';
import {
  SafeAreaView,
  StatusBar,
  Text,
  View,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import { ERouteTable } from '@/constants/route-table';
import images from '@/constants/images';
import DotDivider from '@/components/common/DotDivider';
import { useBudgets } from '@/modules/auth/hooks/useBudgets';
import { useCategory } from '@/modules/auth/hooks/useCategory';
import { useToast } from '@/components/ToastNotify/ToastContext';
import AmountInput from '@/components/form/AmountInput';

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View className='bg-white rounded-3xl mt-5 py-5 mb-3'>
    <View className='px-5'>
      <Text className='text-primary font-semibold text-lg'>{title}</Text>
      <Text className='text-secondary mb-2 text-xs'>
        Chúng tôi sẽ gửi thông báo khi bạn đạt giới hạn chi tiêu
      </Text>
    </View>
    <DotDivider className='pb-2' />
    {children}
  </View>
);

const BudgetSetupScreen: React.FC = () => {
  const params = useLocalSearchParams<{
    categories?: string;
    mode?: 'create' | 'edit';
    id?: string;
    title?: string;
    isTotalBudget?: string;
  }>();

  const [limit, setLimit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize hooks
  const {
    createBudgetMutation,
    updateBudgetMutation,
    getBudgetByIdQuery,
    updateBudgetMutationBlobal,
  } = useBudgets();
  const { getCategoriesHierarchyQuery } = useCategory();
  const { showToast } = useToast();

  // Get selected categories
  const selectedCategories = useMemo(() => {
    if (!params.categories) return [];
    try {
      return JSON.parse(params.categories) as string[];
    } catch {
      return [];
    }
  }, [params.categories]);

  // Get categories data for display
  const { data: categoriesData } = getCategoriesHierarchyQuery('EXPENSE');

  // Get budget data if in edit mode
  const { data: budgetData, isLoading: isLoadingBudget } = getBudgetByIdQuery(
    params.id || ''
  );

  // Load budget data in edit mode
  useEffect(() => {
    if (params.mode === 'edit' && budgetData) {
      setLimit(budgetData.amount?.toString() || '');
    }
  }, [params.mode, budgetData]);

  // Get category names for display
  const categoryNames = useMemo(() => {
    if (!categoriesData || !Array.isArray(categoriesData)) return [];

    const allCategories: any[] = [];
    categoriesData.forEach((group: any) => {
      if (group.children) {
        allCategories.push(...group.children);
      }
    });

    return selectedCategories.map(categoryId => {
      const category = allCategories.find(cat => cat.id === categoryId);
      return category?.name || 'Không tên';
    });
  }, [categoriesData, selectedCategories]);

  const handleSubmit = () => {
    if (!limit) {
      showToast('Vui lòng nhập số tiền ngân sách', 'error');
      return;
    }

    // Check if this is creating a total budget
    const isCreatingTotalBudget =
      !selectedCategories.length || params.isTotalBudget === 'true';

    if (!isCreatingTotalBudget && selectedCategories.length > 1) {
      showToast('Chỉ có thể chọn một danh mục cho ngân sách', 'error');
      return;
    }

    const amount = parseFloat(limit);
    if (isNaN(amount) || amount <= 0) {
      showToast('Vui lòng nhập số tiền hợp lệ', 'error');
      return;
    }

    setIsSubmitting(true);

    if (params.mode === 'edit' && params.id) {
      // Update existing budget
      updateBudgetMutation.mutate(
        {
          id: params.id,
          budgetData: {
            amount,
            categoryId: selectedCategories[0], // Single category ID
          },
        },
        {
          onSuccess: () => {
            showToast('Cập nhật ngân sách thành công!', 'success');
            router.replace({
              pathname: ERouteTable.BUDGET,
              params: { success: '1' },
            });
          },
          onError: error => {
            showToast(
              'Không thể cập nhật ngân sách. Vui lòng thử lại!',
              'error'
            );
          },
          onSettled: () => {
            setIsSubmitting(false);
          },
        }
      );
    } else if (params.mode === 'edit' && !params.id) {
      updateBudgetMutationBlobal.mutate(
        {
          budgetData: {
            amount,
          },
        },
        {
          onSuccess: () => {
            showToast('Cập nhật ngân sách thành công!', 'success');
            router.replace({
              pathname: ERouteTable.BUDGET,
              params: { success: '1' },
            });
          },
          onError: error => {
            showToast(
              'Không thể cập nhật ngân sách. Vui lòng thử lại!',
              'error'
            );
          },
          onSettled: () => {
            setIsSubmitting(false);
          },
        }
      );
    } else {
      createBudgetMutation.mutate(
        {
          amount,
          ...(isCreatingTotalBudget
            ? {}
            : { categoryId: selectedCategories[0] }), // Only send categoryId if not creating total budget
        },
        {
          onSuccess: () => {
            const message = isCreatingTotalBudget
              ? 'Tạo ngân sách tổng thành công!'
              : 'Tạo ngân sách thành công!';
            showToast(message, 'success');
            router.replace(ERouteTable.BUDGET);
          },
          onError: error => {
            showToast('Không thể tạo ngân sách. Vui lòng thử lại!', 'error');
          },
          onSettled: () => {
            setIsSubmitting(false);
          },
        }
      );
    }
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar
          title={
            params.title ||
            (params.mode === 'edit'
              ? 'Chỉnh sửa ngân sách'
              : params.isTotalBudget === 'true'
                ? 'Tạo ngân sách tổng'
                : 'Tạo ngân sách')
          }
          onBack={() => router.back()}
        />

        {isLoadingBudget ? (
          <View className='flex-1 justify-center items-center'>
            <ActivityIndicator size='large' color='#0F9754' />
            <Text className='text-secondary mt-2'>Đang tải dữ liệu...</Text>
          </View>
        ) : (
          <>
            {/* Selected Categories Display */}
            {selectedCategories.length > 0 && (
              <Card title='Danh mục đã chọn'>
                <View className='px-5'>
                  {categoryNames.map((name, index) => (
                    <View
                      key={index}
                      className='flex-row items-center gap-2 py-2'
                    >
                      <View className='w-2 h-2 rounded-full bg-[#0F9754]' />
                      <Text className='text-primary'>{name}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            )}

            <Card title='Thiết lập hạn mức'>
              <View>
                <View className='flex-row items-center gap-2 px-5'>
                  <View
                    className='w-14 h-14 rounded-xl items-center justify-center'
                    style={{ backgroundColor: '#F6F5FF' }}
                  >
                    <Image
                      source={images.iconTraNo}
                      className='w-8 h-8'
                      resizeMode='contain'
                    />
                  </View>
                  <Text className='text-secondary mb-2'>
                    {params.mode === 'edit'
                      ? 'Cập nhật hạn mức'
                      : 'Tổng chi tiêu trong tháng'}
                  </Text>
                </View>
                <View className='px-5 pt-4 pb-1'>
                  <Text className='text-secondary mb-2 text-sm'>
                    Chi tiêu tối đa<Text className='text-[#F44336]'>*</Text>
                  </Text>

                  <AmountInput
                    label=''
                    placeholder='0đ'
                    value={limit}
                    onChangeText={setLimit}
                  />
                </View>
              </View>
            </Card>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={!limit || isSubmitting}
              activeOpacity={0.8}
            >
              <View
                className={`py-4 mt-3 rounded-2xl ${limit && !isSubmitting ? 'bg-[#0F9754]' : 'bg-[#C3F9DE]'}`}
              >
                {isSubmitting ? (
                  <View className='flex-row items-center justify-center'>
                    <ActivityIndicator size='small' color='white' />
                    <Text className='text-white text-center font-semibold ml-2'>
                      {params.mode === 'edit'
                        ? 'Đang cập nhật...'
                        : 'Đang tạo...'}
                    </Text>
                  </View>
                ) : (
                  <Text className='text-white text-center font-semibold'>
                    {params.mode === 'edit'
                      ? 'Cập nhật ngân sách'
                      : 'Tạo ngân sách'}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </>
        )}
      </SafeAreaView>
    </View>
  );
};

export default BudgetSetupScreen;
