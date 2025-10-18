import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  View,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import images from '@/constants/images';
import { ERouteTable } from '@/constants/route-table';
import { useCategory } from '@/modules/auth/hooks/useCategory';
import { useBudgets } from '@/modules/auth/hooks/useBudgets';
import DotDivider from '@/components/common/DotDivider';

type CategoryItem = {
  key: string;
  label: string;
  bgColor?: string;
  iconUrl?: string;
  color?: string;
};

type CategoryGroupUI = {
  key: string;
  title: string;
  tintBg?: string;
  textColor?: string;
  bgIcon?: string;
  bgColor?: string;
  iconUrl?: string;
  color?: string;
  items: CategoryItem[];
};

// Reusable double-ring radio to match design
const Radio: React.FC<{
  checked?: boolean;
  size?: number;
  color?: string;
  offColor?: string;
}> = ({
  checked = false,
  size = 20,
  color = '#0F9754',
  offColor = '#D0D5DD',
}) => {
  const outer = size - 4;
  const inner = Math.max(size - 12, 0);
  const dot = Math.max(size - 12, 0);
  return (
    <View
      style={{ width: outer, height: outer }}
      className='items-center justify-center'
    >
      <View
        style={{
          width: outer,
          height: outer,
          borderRadius: outer / 2,
          borderWidth: 2,
          borderColor: checked ? color : offColor,
          backgroundColor: 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked && inner > 0 && (
          <View
            style={{
              width: inner,
              height: inner,
              borderRadius: inner / 2,
              backgroundColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {dot > 0 && (
              <View
                style={{
                  width: dot,
                  height: dot,
                  borderRadius: dot / 2,
                  backgroundColor: color,
                }}
              />
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const GroupHeader: React.FC<{
  title: string;
  tintBg?: string;
  bgIcon?: string;
  textColor?: string;
  iconUrl?: string;
  color?: string;
}> = ({
  title,
  tintBg = '#F6F5FF',
  bgIcon = '#F6F5FF',
  textColor = '#212B36',
  iconUrl,
  color,
}) => (
  <View className='px-5 py-2'>
    <View
      className='flex-row gap-2 items-center rounded-2xl p-2'
      style={{ backgroundColor: tintBg }}
    >
      <View
        className='w-10 h-10 rounded-xl items-center justify-center'
        style={{ backgroundColor: bgIcon }}
      >
        {iconUrl ? (
          <Image
            source={{ uri: iconUrl }}
            className='w-6 h-6'
            resizeMode='contain'
          />
        ) : (
          <View
            className='w-6 h-6 rounded-full'
            style={{ backgroundColor: color || '#0F9754' }}
          />
        )}
      </View>

      <Text
        className='font-semibold text-sm text-primary'
        style={{ color: textColor }}
      >
        {title}
      </Text>
    </View>
  </View>
);

const CategoryRow: React.FC<{
  bgColor?: string;
  label: string;
  selected: boolean;
  onToggle: () => void;
  iconUrl?: string;
  color?: string;
}> = ({ bgColor = '#0F975414', label, selected, onToggle, iconUrl, color }) => (
  <TouchableOpacity onPress={onToggle} activeOpacity={0.8} className='px-2'>
    <View className='flex-row items-center justify-between px-5 py-3 bg-white'>
      <View className='flex-row items-center gap-3'>
        <View
          className='w-10 h-10 rounded-xl items-center justify-center'
          style={{ backgroundColor: bgColor }}
        >
          {iconUrl ? (
            <Image
              source={{ uri: iconUrl }}
              className='w-6 h-6'
              resizeMode='contain'
            />
          ) : (
            <View
              className='w-6 h-6 rounded-full'
              style={{ backgroundColor: color || '#0F9754' }}
            />
          )}
        </View>
        <Text className='text-primary text-base'>{label}</Text>
      </View>
      <Radio checked={selected} size={20} color='#0F9754' offColor='#D0D5DD' />
    </View>
  </TouchableOpacity>
);

const BudgetCreateScreen: React.FC = () => {
  const router = useRouter();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  // Initialize hooks
  const { getCategoriesHierarchyQuery } = useCategory();
  const { getBudgetOverviewQuery } = useBudgets();

  // Get expense categories for budget creation
  const {
    data: categoriesData,
    isLoading: isLoadingCategories,
    error: categoriesError,
  } = getCategoriesHierarchyQuery('EXPENSE');

  // Get budget overview to check if total budget exists
  const {
    data: overviewData,
    isLoading: isLoadingOverview,
    error: overviewError,
  } = getBudgetOverviewQuery;

  // Transform backend data to UI format
  const groups = useMemo<CategoryGroupUI[]>(() => {
    if (!categoriesData || !Array.isArray(categoriesData)) return [];

    return categoriesData.map((group: any) => ({
      key: group.id,
      title: group.name,
      tintBg: `${group.color}14`,
      bgIcon: `${group.color}14`,
      textColor: group.color,
      iconUrl: group.icon,
      color: group.color,
      items: (group.children || []).map((child: any) => ({
        key: child.id,
        label: child.name,
        bgColor: `${child.color}14`,
        iconUrl: child.icon,
        color: child.color,
      })),
    }));
  }, [categoriesData]);

  const selectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  // Check if total budget exists
  const hasTotalBudget = overviewData?.totalBudget?.hasOverallBudget;

  // If creating total budget, can proceed without selecting category
  const canNext = hasTotalBudget ? !!selectedCategoryId : true;

  const goNext = async () => {
    if (!hasTotalBudget) {
      // Need to create total budget first - redirect to setup without category
      router.push({
        pathname: ERouteTable.BUDGET_SETUP,
        params: {
          categories: JSON.stringify([]), // Empty array for total budget
          isTotalBudget: 'true',
        },
      });
    } else {
      // Total budget exists, proceed with category selection
      if (!selectedCategoryId) {
        Alert.alert('Lỗi', 'Vui lòng chọn một danh mục');
        return;
      }
      router.push({
        pathname: ERouteTable.BUDGET_SETUP,
        params: { categories: JSON.stringify([selectedCategoryId]) },
      });
    }
  };

  return (
    <View className='flex-1 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <View className='px-5'>
          <AppBar title='Tạo ngân sách' />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          className='mt-4 px-5'
        >
          <View className='bg-white rounded-3xl py-5'>
            <View className='px-5'>
              <Text className='text-primary font-semibold text-lg mb-1'>
                {hasTotalBudget
                  ? 'Chọn danh mục chi tiêu'
                  : 'Tạo ngân sách tổng'}
              </Text>
              <Text className='text-secondary text-xs mb-2'>
                {hasTotalBudget
                  ? 'Chúng tôi sẽ gửi thông báo khi bạn đạt giới hạn chi tiêu'
                  : 'Tạo ngân sách tổng để quản lý chi tiêu tổng thể'}
              </Text>
            </View>
            <DotDivider />
            {/* Top summary pill */}
            <View
              className='flex-row items-center justify-between rounded-2xl px-2 py-2 my-3 mx-5'
              style={{ backgroundColor: '#919EAB14' }}
            >
              <View className='flex-row items-center gap-2'>
                <View
                  className='w-10 h-10 rounded-xl items-center justify-center'
                  style={{ backgroundColor: '#0F975414' }}
                >
                  <Image
                    source={images.iconTraNo}
                    className='w-6 h-6'
                    resizeMode='contain'
                  />
                </View>
                <Text className='text-primary text-sm font-semibold'>
                  Tổng chi tiêu trong tháng
                </Text>
              </View>
              <Radio checked color='#0F9754' offColor='#D0D5DD' />
            </View>

            {/* Groups - Only show when creating category budget */}
            {hasTotalBudget && (
              <View className=''>
                {isLoadingCategories || isLoadingOverview ? (
                  <View className='py-8 items-center'>
                    <ActivityIndicator size='large' color='#0F9754' />
                    <Text className='text-secondary mt-2'>
                      Đang tải dữ liệu...
                    </Text>
                  </View>
                ) : categoriesError || overviewError ? (
                  <View className='py-8 items-center'>
                    <Text className='text-red-500 text-center mb-4'>
                      Có lỗi xảy ra khi tải dữ liệu
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        getCategoriesHierarchyQuery('EXPENSE').refetch();
                        getBudgetOverviewQuery.refetch();
                      }}
                    >
                      <View className='px-4 py-2 bg-[#0F9754] rounded-lg'>
                        <Text className='text-white'>Thử lại</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : groups.length === 0 ? (
                  <View className='py-8 items-center'>
                    <Text className='text-secondary text-center'>
                      Không có danh mục nào
                    </Text>
                  </View>
                ) : (
                  groups.map(g => (
                    <View key={g.key}>
                      <GroupHeader
                        title={g.title}
                        tintBg={g.tintBg}
                        textColor={g.textColor}
                        bgIcon={g.bgIcon}
                        iconUrl={g.iconUrl}
                        color={g.color}
                      />
                      {g.items.map(it => (
                        <CategoryRow
                          key={it.key}
                          bgColor={it.bgColor}
                          label={it.label}
                          iconUrl={it.iconUrl}
                          color={it.color}
                          selected={selectedCategoryId === it.key}
                          onToggle={() => selectCategory(it.key)}
                        />
                      ))}
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        </ScrollView>

        <View className='absolute left-5 right-5 bottom-6'>
          <TouchableOpacity
            disabled={!canNext}
            onPress={goNext}
            activeOpacity={0.9}
          >
            <View
              className={`py-4 rounded-2xl ${canNext ? 'bg-[#0F9754]' : 'bg-[#C3F9DE]'}`}
            >
              <Text className='text-white text-center font-semibold'>
                {hasTotalBudget ? 'Tiếp theo' : 'Tạo ngân sách tổng'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default BudgetCreateScreen;
