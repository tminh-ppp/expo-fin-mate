import React, { useMemo, useState, useEffect } from 'react';
import {
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import SegmentedControl from '@/components/common/SegmentedControl';
import AppInput from '@/components/form/AppInput';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import { ERouteTable } from '@/constants/route-table';
import images from '@/constants/images';
import { ArrowRight2, Edit2 } from 'iconsax-react-native';
import DotDivider from '@/components/common/DotDivider';
import { useCategory } from '@/modules/auth/hooks/useCategory';

// Types for BE data structure
interface CategoryChild {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  type: 'INCOME' | 'EXPENSE';
  isDefault: boolean;
  isActive: boolean;
  parentId: string;
  userId: string | null;
  _count: {
    transactions: number;
  };
}

interface CategoryGroup {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  type: 'INCOME' | 'EXPENSE';
  isDefault: boolean;
  isActive: boolean;
  parentId: string | null;
  userId: string | null;
  children: CategoryChild[];
  _count: {
    transactions: number;
  };
}

const RowButton: React.FC<{
  label: string;
  placeholder?: string;
  value?: string;
  onPress?: () => void;
  required?: boolean;
  leftIcon?: React.ReactNode;
  leftTintBg?: string;
  leftTextColor?: string;
}> = ({
  label,
  placeholder,
  value,
  onPress,
  required,
  leftIcon,
  leftTintBg,
  leftTextColor,
}) => (
  <View>
    {label && (
      <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
        {label} {required && <Text className='text-red-500'>*</Text>}
      </Text>
    )}
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <View className='flex-row items-center justify-between bg-white rounded-2xl px-4 py-4 mb-3 border border-input-outline'>
        {value ? (
          <View className='flex-row items-center gap-3 flex-1'>
            <View
              className='w-7 h-7 rounded-lg items-center justify-center'
              style={{ backgroundColor: leftTintBg || '#F6F5FF' }}
            >
              {leftIcon}
            </View>
            <Text
              className='text-base'
              style={{ color: leftTextColor || '#212B36' }}
              numberOfLines={1}
            >
              {value}
            </Text>
          </View>
        ) : (
          <Text className='text-primary text-base flex-1'>{placeholder}</Text>
        )}
        <ArrowRight2
          size={18}
          color='#919EAB'
          style={{ transform: [{ rotate: '90deg' }] }}
        />
      </View>
    </TouchableOpacity>
  </View>
);

const CategoryFormScreen: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    mode?: 'create' | 'edit';
    type?: 'expense' | 'income';
    parent?: string;
    name?: string;
    iconUrl?: string;
    color?: string;
    id?: string;
  }>();

  const mode = (params.mode as 'create' | 'edit') || 'create';
  const [type, setType] = useState<'expense' | 'income'>(
    (params.type as 'expense' | 'income') || 'expense'
  );
  const [name, setName] = useState<string>(params.name || '');
  const [parentVisible, setParentVisible] = useState(false);
  const [iconVisible, setIconVisible] = useState(false);
  const [parent, setParent] = useState<string | undefined>(params.parent);
  const [selectedIcon, setSelectedIcon] = useState<string>(
    params.iconUrl || ''
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    params.color || '#0F9754'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Debug: Log params to check if ID is received correctly
  console.log('CategoryForm params:', params);
  console.log('Mode:', mode, 'ID:', params.id);

  // Use the BE API hook
  const {
    getCategoriesHierarchyQuery,
    createCategoryMutation,
    updateCategoryMutation,
    deleteCategoryMutation,
    getAvailableIconsQuery,
  } = useCategory();

  const categoriesQuery = getCategoriesHierarchyQuery(
    type.toUpperCase() as 'INCOME' | 'EXPENSE'
  );

  // Transform BE data to UI format for parent selection
  const parentGroups = useMemo(() => {
    if (!categoriesQuery.data) return [];

    return categoriesQuery.data.map((group: CategoryGroup) => ({
      key: group.id,
      title: group.name,
      tintBg: `${group.color}14`,
      textColor: group.color,
      iconUrl: group.icon,
      color: group.color,
    }));
  }, [categoriesQuery.data]);

  // Available icons from BE
  const availableIcons = useMemo(() => {
    if (!getAvailableIconsQuery.data?.icons) return [];
    return getAvailableIconsQuery.data.icons;
  }, [getAvailableIconsQuery.data]);

  // Predefined colors for category
  const predefinedColors = [
    '#0F9754',
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA726',
    '#66BB6A',
    '#AB47BC',
    '#78909C',
    '#FF9800',
    '#F44336',
  ];

  const onSave = async () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên danh mục');
      return;
    }

    if (!parent) {
      Alert.alert('Lỗi', 'Vui lòng chọn danh mục cha');
      return;
    }

    if (!selectedIcon) {
      Alert.alert('Lỗi', 'Vui lòng chọn biểu tượng');
      return;
    }

    setIsSubmitting(true);

    try {
      const categoryData = {
        name: name.trim(),
        description: '',
        icon: selectedIcon,
        color: selectedColor,
        type: type.toUpperCase() as 'INCOME' | 'EXPENSE',
        parentId: parent,
        isActive: true,
      };

      if (mode === 'create') {
        await createCategoryMutation.mutateAsync(categoryData);
        Alert.alert('Thành công', 'Tạo danh mục thành công', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        // For edit mode, we need the category ID
        const categoryId = params.id as string;
        if (!categoryId) {
          Alert.alert('Lỗi', 'Không tìm thấy ID danh mục');
          return;
        }

        console.log(categoryData, 'Updating category ID:');

        await updateCategoryMutation.mutateAsync({
          id: categoryId,
          categoryData,
        });
        Alert.alert('Thành công', 'Cập nhật danh mục thành công', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDelete = async () => {
    Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa danh mục này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            const categoryId = params.id as string;
            if (!categoryId) {
              Alert.alert('Lỗi', 'Không tìm thấy ID danh mục');
              return;
            }

            await deleteCategoryMutation.mutateAsync(categoryId);
            Alert.alert('Thành công', 'Xóa danh mục thành công', [
              { text: 'OK', onPress: () => router.back() },
            ]);
          } catch (error: any) {
            Alert.alert('Lỗi', error?.message || 'Có lỗi xảy ra khi xóa');
          }
        },
      },
    ]);
  };

  // Loading state
  if (categoriesQuery.isLoading || getAvailableIconsQuery.isLoading) {
    return (
      <View className='flex-1 bg-neutral justify-center items-center'>
        <ActivityIndicator size='large' color='#0F9754' />
        <Text className='mt-4 text-gray-600'>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View className='flex-1 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <View className='px-5'>
          <AppBar title={mode === 'create' ? 'Tạo danh mục' : 'Chỉnh sửa'} />
        </View>

        <View className='px-5 mt-3'>
          <SegmentedControl
            value={type}
            onChange={v => setType(v as 'expense' | 'income')}
            items={[
              { key: 'expense', label: 'Chi tiêu' },
              { key: 'income', label: 'Thu nhập' },
            ]}
          />
        </View>

        <ScrollView
          className='mt-4 px-5'
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <View className='bg-white rounded-3xl p-5'>
            <View className='items-center mb-5'>
              <View className='relative'>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => setIconVisible(true)}
                >
                  <View
                    className='w-24 h-24 rounded-full items-center justify-center'
                    style={{ backgroundColor: `${selectedColor}14` }}
                  >
                    {selectedIcon ? (
                      <Image
                        source={{ uri: selectedIcon }}
                        className='w-10 h-10'
                        resizeMode='contain'
                      />
                    ) : (
                      <Text className='text-gray-400 text-xs text-center'>
                        Chọn icon
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setIconVisible(true)}
                  activeOpacity={0.8}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  className='absolute right-1 bottom-1 w-6 h-6 rounded-full items-center justify-center bg-white'
                >
                  <Edit2 size={16} color='#212B36' />
                </TouchableOpacity>
              </View>
            </View>

            <AppInput
              label='Tên danh mục'
              required
              placeholder='Nhập tên danh mục'
              value={name}
              onChangeText={setName}
            />

            <RowButton
              label='Thuộc danh mục'
              required
              placeholder='Chọn danh mục cha'
              value={parentGroups.find((g: any) => g.key === parent)?.title}
              onPress={() => setParentVisible(true)}
              leftTintBg={
                parentGroups.find((g: any) => g.key === parent)?.tintBg
              }
              leftTextColor={
                parentGroups.find((g: any) => g.key === parent)?.textColor
              }
              leftIcon={(() => {
                const g = parentGroups.find((x: any) => x.key === parent);
                if (!g?.iconUrl) return null;
                return (
                  <Image
                    source={{ uri: g.iconUrl }}
                    className='w-4 h-4'
                    resizeMode='contain'
                  />
                );
              })()}
            />

            {mode === 'edit' && (
              <TouchableOpacity
                onPress={onDelete}
                activeOpacity={0.9}
                className='mt-2'
              >
                <View className='py-4 rounded-2xl bg-[#FFE9EE]'>
                  <Text
                    className='text-center font-semibold'
                    style={{ color: '#FF5A76' }}
                  >
                    Xóa bỏ
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        <View className='absolute left-5 right-5 bottom-6'>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onSave}
            disabled={isSubmitting}
          >
            <View className='py-4 rounded-2xl bg-[#0F9754]'>
              {isSubmitting ? (
                <ActivityIndicator size='small' color='white' />
              ) : (
                <Text className='text-white text-center font-semibold'>
                  {mode === 'create' ? 'Xác nhận' : 'Lưu thay đổi'}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Parent Directory Sheet */}
      <GlobalBottomSheet
        visible={parentVisible}
        onClose={() => setParentVisible(false)}
        snapPoints={['50%']}
      >
        <View className='pt-3 pb-6'>
          <Text className='text-center text-xl font-semibold mb-4'>
            Chọn danh mục cha
          </Text>
          <DotDivider className='mb-8' />
          {parentGroups.map((g: any) => (
            <TouchableOpacity
              key={g.key}
              activeOpacity={0.9}
              onPress={() => {
                setParent(g.key);
                setParentVisible(false);
              }}
              className='px-5'
            >
              <View className='flex-row items-center justify-between px-4 py-4 mb-3 rounded-2xl bg-white border border-input-outline'>
                <View className='flex-row items-center gap-3'>
                  <View
                    className='w-7 h-7 rounded-lg items-center justify-center'
                    style={{ backgroundColor: g.tintBg || '#F6F5FF' }}
                  >
                    {g.iconUrl ? (
                      <Image
                        source={{ uri: g.iconUrl }}
                        className='w-4 h-4'
                        resizeMode='contain'
                      />
                    ) : null}
                  </View>
                  <Text
                    className='text-base'
                    style={{ color: g.textColor || '#212B36' }}
                  >
                    {g.title}
                  </Text>
                </View>
                <View
                  className='w-5 h-5 rounded-full items-center justify-center'
                  style={{
                    borderWidth: 1.5,
                    borderColor: parent === g.key ? '#6F43FF' : '#E6E8F0',
                  }}
                >
                  {parent === g.key && (
                    <View
                      className='w-2.5 h-2.5 rounded-full'
                      style={{ backgroundColor: '#6F43FF' }}
                    />
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </GlobalBottomSheet>

      {/* Icon Picker Sheet */}
      <GlobalBottomSheet
        visible={iconVisible}
        onClose={() => setIconVisible(false)}
        snapPoints={[520]}
      >
        <View className='px-5 pt-3 pb-6'>
          <Text className='text-center text-base font-semibold mb-4'>
            Chọn biểu tượng
          </Text>
          <ScrollView showsHorizontalScrollIndicator={false}>
            <View className='flex-row flex-wrap justify-between py-4'>
              {availableIcons.map((icon: any) => (
                <TouchableOpacity
                  key={icon.name}
                  className='w-[22%] mb-4 items-center'
                  activeOpacity={0.85}
                  onPress={() => {
                    setSelectedIcon(icon.url);
                    setSelectedColor(
                      predefinedColors[
                        Math.floor(Math.random() * predefinedColors.length)
                      ]
                    );
                    setIconVisible(false);
                  }}
                >
                  <View className='w-10 h-10 rounded-2xl items-center justify-center'>
                    <Image
                      source={{ uri: icon.url }}
                      className='w-6 h-7'
                      resizeMode='contain'
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </GlobalBottomSheet>
    </View>
  );
};

export default CategoryFormScreen;
