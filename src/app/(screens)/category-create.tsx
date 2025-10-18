import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
} from 'react-native';
import AppBar from '@/components/common/AppBar';
import images from '@/constants/images';
import SegmentedControl from '@/components/common/SegmentedControl';
import { Edit2 } from 'iconsax-react-native';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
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

// Use shared segmented control
const Segmented: React.FC<{
  value: 'expense' | 'income';
  onChange: (v: 'expense' | 'income') => void;
}> = ({ value, onChange }) => (
  <SegmentedControl
    value={value}
    onChange={onChange as any}
    items={[
      { key: 'expense', label: 'Chi tiêu' },
      { key: 'income', label: 'Thu nhập' },
    ]}
  />
);

const GroupHeader: React.FC<{
  title: string;
  tintBg?: string;
  textColor?: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  imageKey?: string;
  iconUrl?: string;
}> = ({
  title,
  tintBg = '#F6F5FF',
  textColor = '#212B36',
  icon: Icon,
  imageKey,
  iconUrl,
}) => (
  <View
    className='flex-row gap-2 items-center rounded-2xl px-4 py-3 mb-3'
    style={{ backgroundColor: tintBg }}
  >
    {Icon ? (
      <Icon size={18} color={textColor} />
    ) : imageKey ? (
      <Image
        source={(images as any)[imageKey]}
        className='w-6 h-7'
        resizeMode='contain'
      />
    ) : iconUrl ? (
      <Image
        source={{ uri: iconUrl }}
        className='w-6 h-7'
        resizeMode='contain'
      />
    ) : null}
    <Text className='font-semibold text-sm' style={{ color: textColor }}>
      {title}
    </Text>
  </View>
);

const CategoryPill: React.FC<{
  label: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  imageKey?: string;
  iconUrl?: string;
  color?: string;
  onEditPress?: () => void;
  onLongPress?: () => void;
  showEditHint?: boolean;
}> = ({
  label,
  icon: Icon,
  imageKey,
  iconUrl,
  color = '#212B36',
  onEditPress,
  onLongPress,
  showEditHint,
}) => (
  <TouchableOpacity
    onLongPress={onLongPress}
    delayLongPress={300}
    activeOpacity={0.85}
    className='w-[22%] mb-4 items-center'
  >
    <View className='w-10 h-10 rounded-2xl items-center justify-center mb-2 relative'>
      {Icon ? (
        <Icon size={20} color={color} />
      ) : imageKey ? (
        <Image
          source={(images as any)[imageKey]}
          className='w-6 h-7'
          resizeMode='contain'
        />
      ) : iconUrl ? (
        <Image
          source={{ uri: iconUrl }}
          className='w-6 h-7'
          resizeMode='contain'
        />
      ) : null}
      {showEditHint && (
        <TouchableOpacity
          onPress={onEditPress}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className='absolute -right-1 -top-1 w-5 h-5 rounded-[5] items-center justify-center'
          style={{ backgroundColor: '#F6F5FF' }}
        >
          <Edit2 size={12} color='#212B36' />
        </TouchableOpacity>
      )}
    </View>
    <Text className='text-[11px] text-primary text-center' numberOfLines={2}>
      {label}
    </Text>
  </TouchableOpacity>
);

const CategoryCreateScreen: React.FC = () => {
  const router = useRouter();
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [hintKey, setHintKey] = useState<string | null>(null);

  // Use the BE API hook
  const { getCategoriesHierarchyQuery } = useCategory();
  const categoriesQuery = getCategoriesHierarchyQuery(
    tab.toUpperCase() as 'INCOME' | 'EXPENSE'
  );

  // Transform BE data to UI format
  const groups = useMemo(() => {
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

  // Loading state
  if (categoriesQuery.isLoading) {
    return (
      <View className='flex-1 bg-neutral justify-center items-center'>
        <ActivityIndicator size='large' color='#0F9754' />
        <Text className='mt-4 text-gray-600'>Đang tải danh mục...</Text>
      </View>
    );
  }

  // Error state
  if (categoriesQuery.isError) {
    return (
      <View className='flex-1 bg-neutral justify-center items-center px-5'>
        <Text className='text-red-500 text-center mb-4'>
          Có lỗi xảy ra khi tải danh mục
        </Text>
        <TouchableOpacity
          onPress={() => categoriesQuery.refetch()}
          className='bg-[#0F9754] px-6 py-3 rounded-2xl'
        >
          <Text className='text-white font-semibold'>Thử lại</Text>
        </TouchableOpacity>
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
          <AppBar title='Quản lý danh mục' />
        </View>
        <View className='px-5'>
          <Segmented value={tab} onChange={setTab} />
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          className='mt-4 px-5'
        >
          <View className='bg-white rounded-3xl p-5'>
            <View className='mt-4'>
              {groups.map((group: any) => (
                <View key={group.key} className='mb-4'>
                  <GroupHeader
                    title={group.title}
                    tintBg={group.tintBg}
                    textColor={group.textColor}
                    iconUrl={group.iconUrl}
                  />

                  <View className='flex-row flex-wrap justify-start'>
                    {/* Items of group */}
                    {group.items.map((item: any) => (
                      <CategoryPill
                        key={item.key}
                        label={item.label}
                        iconUrl={item.iconUrl}
                        color={item.color}
                        onEditPress={() => {
                          // Only navigate if edit hint is visible
                          if (hintKey === item.key) {
                            router.push({
                              pathname: ERouteTable.CATEGORY_FORM,
                              params: {
                                mode: 'edit',
                                type: tab,
                                id: item.key, // Add the category ID
                                parent: group.key,
                                name: item.label,
                                iconUrl: item.iconUrl,
                                color: item.color,
                              },
                            } as any);
                          }
                        }}
                        onLongPress={() => {
                          setHintKey(item.key);
                          // auto-hide after 2s
                          setTimeout(
                            () => setHintKey(k => (k === item.key ? null : k)),
                            2000
                          );
                        }}
                        showEditHint={hintKey === item.key}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        <View className='absolute left-5 right-5 bottom-6'>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() =>
              router.push({
                pathname: ERouteTable.CATEGORY_FORM,
                params: { mode: 'create', type: tab },
              } as any)
            }
          >
            <View className='py-4 rounded-2xl bg-[#0F9754]'>
              <Text className='text-white text-center font-semibold'>
                Tạo danh mục
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default CategoryCreateScreen;
