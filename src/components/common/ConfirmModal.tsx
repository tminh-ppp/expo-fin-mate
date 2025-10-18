import { CloseCircle } from 'iconsax-react-native';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import IcClose from '../icons/IcClose';

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
};

const ConfirmModal: React.FC<Props> = ({
  visible,
  title,
  message,
  confirmText = 'Xóa',
  cancelText = 'Quay lại',
  onConfirm,
  onCancel,
}) => {
  const hasCancel = typeof onCancel === 'function';
  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={hasCancel ? onCancel : onConfirm}
    >
      <View className='flex-1 bg-black/40 items-center justify-center px-8'>
        <View className='bg-white rounded-3xl w-full p-5'>
          {hasCancel ? (
            <TouchableOpacity
              onPress={onCancel}
              className='absolute right-3 top-3 p-1'
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <IcClose />
            </TouchableOpacity>
          ) : null}
          {/* Header with close icon */}
          <View className='my-3'>
            <Text className='text-center text-primary font-semibold text-lg'>
              {title}
            </Text>
          </View>
          {message ? (
            <Text className='text-center text-secondary text-sm mb-4 px-8'>
              {message}
            </Text>
          ) : null}

          {hasCancel ? (
            <View className='flex-row gap-5 mt-5'>
              <TouchableOpacity
                className='flex-1 bg-white border border-[#E5E7EB] rounded-2xl py-3.5 items-center'
                onPress={onCancel}
                activeOpacity={0.8}
              >
                <Text className='text-primary font-semibold text-base'>
                  {cancelText}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-1 bg-[#0F9754] rounded-2xl py-3.5 items-center'
                onPress={onConfirm}
                activeOpacity={0.8}
              >
                <Text className='text-white font-semibold text-base'>
                  {confirmText}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className='mt-5'>
              <TouchableOpacity
                className='w-full bg-[#0F9754] rounded-2xl py-3.5 items-center'
                onPress={onConfirm}
                activeOpacity={0.8}
              >
                <Text className='text-white font-semibold text-base'>
                  {confirmText}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmModal;
