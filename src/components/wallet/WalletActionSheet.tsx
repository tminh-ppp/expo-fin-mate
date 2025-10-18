import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Edit2, Eye, Trash } from 'iconsax-react-native';
import AppSwitch from '@/components/common/AppSwitch';
import DotDivider from '@/components/common/DotDivider';

type Props = {
  visible: boolean;
  title?: string;
  onClose: () => void;
  showBalance?: boolean;
  onToggleShowBalance?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
};

const ActionRow: React.FC<{
  label: string;
  onPress?: () => void;
  children: React.ReactNode;
  destructive?: boolean;
  className?: string;
}> = ({ label, onPress, children, destructive = false, className = '' }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className={`flex-row items-center py-3 ${className}`}
    >
      <View className='mr-3'>{children}</View>
      <Text
        className={`text-sm ${destructive ? 'text-[#E84343]' : 'text-primary'}`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const WalletActionSheet: React.FC<Props> = ({
  visible,
  title,
  onClose,
  showBalance,
  onToggleShowBalance,
  onEdit,
  onDelete,
}) => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['38%'], []);

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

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
        {/* Header */}
        <View className='mb-3'>
          <Text className='text-primary font-semibold text-lg text-center'>
            {title || 'Thiết lập tài khoản'}
          </Text>
        </View>

        {/* Divider */}
        <DotDivider count={120} />

        {/* Show balance switch */}
        <View className='px-6'>
          <View className='flex-row items-center justify-between py-4'>
            <View className='flex-row items-center'>
              <View className='mr-3'>
                <Eye size={18} color='#212B36' variant='Bold' />
              </View>
              <Text className='text-sm text-primary'>
                Hiển thị số dư tài khoản
              </Text>
            </View>
            <AppSwitch
              value={!!showBalance}
              onValueChange={onToggleShowBalance}
              width={46}
              height={26}
              trackOnColor='#0F9754'
              trackOffColor='#DADBE7'
            />
          </View>
          <ActionRow label='Chỉnh sửa' onPress={onEdit} className='py-4'>
            <Edit2 size={18} color='#212B36' variant='Bold' />
          </ActionRow>
          <ActionRow label='Xóa tài khoản' onPress={onDelete} className='py-4'>
            <Trash size={18} color='#212B36' variant='Bold' />
          </ActionRow>
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

export default WalletActionSheet;
