import React, { useMemo } from 'react';
import { Text, TouchableOpacity, View, Image } from 'react-native';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import DotDivider from '../common/DotDivider';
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

type CategoryItem = {
  key: string;
  label: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  image?: React.ReactElement;
  iconUrl?: string;
  color?: string;
};

type CategoryGroupUI = {
  key: string;
  title: string;
  tintBg?: string;
  textColor?: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  image?: React.ReactElement;
  iconUrl?: string;
  items: CategoryItem[];
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (
    key: string,
    label: string,
    icon?: any,
    image?: React.ReactElement
  ) => void;
  type: 'expense' | 'income' | 'debt';
};

const CategoryPickerModal: React.FC<Props> = ({
  visible,
  onClose,
  onSelect,
  type,
}) => {
  // Use the BE API hook
  const { getCategoriesHierarchyQuery } = useCategory();
  const categoriesQuery = getCategoriesHierarchyQuery(
    type.toUpperCase() as 'INCOME' | 'EXPENSE'
  );

  // Transform BE data to UI format
  const groups = useMemo<CategoryGroupUI[]>(() => {
    if (!categoriesQuery.data) return [];

    return categoriesQuery.data.map((group: CategoryGroup) => ({
      key: group.id,
      title: group.name,
      tintBg: `${group.color}14`, // Add 14 for 8% opacity
      textColor: group.color,
      iconUrl: group.icon,
      items: group.children.map((child: CategoryChild) => ({
        key: child.id,
        label: child.name,
        iconUrl: child.icon,
        color: child.color,
      })),
    }));
  }, [categoriesQuery.data]);

  const handleSelect = (item: CategoryItem) => {
    onSelect(item.key, item.label, item.icon, item.image);
    onClose();
  };

  return (
    <GlobalBottomSheet
      visible={visible}
      onClose={onClose}
      snapPoints={['80%']}
      androidAdjustResize
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}
    >
      <View>
        <Text className='text-center text-base font-semibold text-primary mb-4'>
          Chọn danh mục
        </Text>
        <DotDivider />

        <View className='px-4'>
          {groups.map(group => (
            <View key={group.key} className='mb-6'>
              {/* Group Header */}
              <View
                className='flex-row gap-2 items-center rounded-2xl px-4 py-3 mb-3'
                style={{ backgroundColor: group.tintBg || '#F6F5FF' }}
              >
                {group.iconUrl ? (
                  <Image
                    source={{ uri: group.iconUrl }}
                    className='w-6 h-7'
                    resizeMode='contain'
                  />
                ) : group.icon ? (
                  <group.icon size={18} color={group.textColor || '#212B36'} />
                ) : group.image ? (
                  group.image
                ) : null}
                <Text
                  className='font-semibold text-sm'
                  style={{ color: group.textColor || '#212B36' }}
                >
                  {group.title}
                </Text>
              </View>

              {/* Category Items */}
              <View className='flex-row flex-wrap justify-start'>
                {group.items.map(item => (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => handleSelect(item)}
                    activeOpacity={0.85}
                    className='w-[22%] mb-4 items-center'
                  >
                    <View className='w-10 h-10 rounded-2xl items-center justify-center mb-2'>
                      {item.iconUrl ? (
                        <Image
                          source={{ uri: item.iconUrl }}
                          className='w-6 h-7'
                          resizeMode='contain'
                        />
                      ) : item.icon ? (
                        <item.icon size={20} color={item.color || '#212B36'} />
                      ) : item.image ? (
                        item.image
                      ) : null}
                    </View>
                    <Text
                      className='text-[11px] text-primary text-center'
                      numberOfLines={2}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
    </GlobalBottomSheet>
  );
};

export default CategoryPickerModal;
