import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import AppIconify, { AppIcons } from '@/components/common/AppIcontify';
import DotDivider from '../common/DotDivider';

type UtilityItem = {
  key: string;
  label: string;
  icon: keyof typeof AppIcons;
  iconColor: string;
  iconBgClassName: string;
  onPress?: () => void;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  items?: UtilityItem[];
};

const defaultItems: UtilityItem[] = [
  {
    key: 'transactions',
    label: 'Giao dịch',
    icon: 'billList',
    iconColor: '#0F9754',
    iconBgClassName: 'bg-[#EFEAFF]',
  },
  {
    key: 'fluctuations',
    label: 'Biến động',
    icon: 'roundGraph',
    iconColor: '#21C45D',
    iconBgClassName: 'bg-[#E9F9EF]',
  },
  {
    key: 'budget',
    label: 'Ngân sách',
    icon: 'banknote',
    iconColor: '#5070FF',
    iconBgClassName: 'bg-[#EEF2FF]',
  },
  {
    key: 'saving',
    label: 'Tiết kiệm',
    icon: 'wadMoney',
    iconColor: '#FF9800',
    iconBgClassName: 'bg-[#FFF5E6]',
  },
  {
    key: 'category',
    label: 'Danh mục',
    icon: 'book',
    iconColor: '#00B5E2',
    iconBgClassName: 'bg-[#E6F9FF]',
  },
  {
    key: 'debt',
    label: 'Vay nợ',
    icon: 'archiveDown',
    iconColor: '#FF5A76',
    iconBgClassName: 'bg-[#FFE9EE]',
  },
];

const UtilitiesActionSheet: React.FC<Props> = ({
  visible,
  onClose,
  items = defaultItems,
}) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['42%'], []);

  useEffect(() => {
    if (visible) sheetRef.current?.present();
    else sheetRef.current?.dismiss();
  }, [visible]);

  const handleItemPress = (item: UtilityItem) => {
    item.onPress?.();
    onClose();
  };

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      onDismiss={onClose}
      backdropComponent={props => (
        <BottomSheetBackdrop
          {...props}
          pressBehavior='close'
          appearsOnIndex={0}
          disappearsOnIndex={-1}
        />
      )}
      handleIndicatorStyle={{ backgroundColor: '#DADBE7' }}
      backgroundStyle={{ backgroundColor: '#FFFFFF', borderRadius: 24 }}
      enablePanDownToClose
      android_keyboardInputMode={Platform.select({
        android: 'adjustResize',
        default: undefined,
      })}
    >
      <BottomSheetScrollView
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
      >
        {/* Title */}
        <Text className='text-primary font-semibold text-base text-center'>
          Tiện ích nâng cao
        </Text>
        <DotDivider className='py-4' />
        {/* Grid 3x2 */}
        <View className='mt-4 px-6 pb-20'>
          <View className='flex-row justify-between mb-5'>
            {items.slice(0, 3).map(item => (
              <TouchableOpacity
                key={item.key}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.8}
              >
                <View className='items-center w-24'>
                  <View
                    className={`${item.iconBgClassName} w-12 h-12 rounded-full items-center justify-center mb-2`}
                  >
                    <AppIconify
                      icon={AppIcons[item.icon]}
                      size={24}
                      color={item.iconColor}
                    />
                  </View>
                  <Text
                    className='text-xs text-primary text-center'
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
          <View className='flex-row justify-between'>
            {items.slice(3, 6).map(item => (
              <TouchableOpacity
                key={item.key}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.8}
              >
                <View className='items-center w-24'>
                  <View
                    className={`${item.iconBgClassName} w-12 h-12 rounded-full items-center justify-center mb-2`}
                  >
                    <AppIconify
                      icon={AppIcons[item.icon]}
                      size={24}
                      color={item.iconColor}
                    />
                  </View>
                  <Text
                    className='text-xs text-primary text-center'
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

export default UtilitiesActionSheet;
