import React, { useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { images } from '@/constants';
import AppButton from '@/components/common/AppButton';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import { ocrApi, OCRRequest } from '@/services/api/orc-api';

const dataAIList = [
  {
    title: 'Sử dụng camera quét giao dịch',
    description: 'Quét hóa đơn, bảng lương,...',
  },
  {
    title: 'Kiểm tra giao dịch',
    description: 'Xem lại giao dịch được AI nhận diện',
  },
  {
    title: 'Xác nhận hoàn thành',
    description: 'Quản lý các giao dịch',
  },
];

interface ScanPlaceholderProps {
  // If provided, will be called with the OCR result
  onScan?: (ocrResult?: any) => void;
}

const ScanPlaceholder: React.FC<ScanPlaceholderProps> = ({ onScan }) => {
  const [pickerVisible, setPickerVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const { user } = useAuthStore();

  const openCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Quyền truy cập', 'Ứng dụng cần quyền truy cập Camera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled) {
      await processImage(result.assets[0]);
    }
    setPickerVisible(false);
  };

  const openLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Quyền truy cập', 'Ứng dụng cần quyền truy cập Ảnh.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled) {
      await processImage(result.assets[0]);
    }
    setPickerVisible(false);
  };

  const processImage = async (asset: ImagePicker.ImagePickerAsset) => {
    console.log(asset, '-----Content-Type: multipart/form-data\n');

    if (!user?.chatSessionId || !user?.chatUserId) {
      Alert.alert(
        'Lỗi',
        `Thiếu thông tin phiên chat hoặc người dùng.\nSessionId: ${user?.chatSessionId}\nUserId: ${user?.chatUserId}`
      );
      return;
    }

    setIsProcessing(true);
    setProcessingStep('Đang gửi ảnh...');

    try {
      const ocrRequest: OCRRequest = {
        session_id: user?.chatSessionId,
        user_id: user?.chatUserId,
        file: asset,
      };

      setProcessingStep('Đang xử lý ảnh...');
      setPickerVisible(false);
      const ocrResponse = await ocrApi.extractExpense(ocrRequest);

      if (!ocrResponse || typeof ocrResponse !== 'object') {
        Alert.alert('Lỗi', 'Phản hồi từ server không hợp lệ.');
        return;
      }

      onScan?.(ocrResponse);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể phân tích hóa đơn. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const handleScan = () => {
    setPickerVisible(true);
  };

  return (
    <View>
      <Modal
        visible={pickerVisible}
        transparent
        animationType='fade'
        onRequestClose={() => setPickerVisible(false)}
      >
        <View className='flex-1 bg-black/40 justify-end'>
          <View className='bg-white rounded-t-2xl px-6 pt-5 pb-6'>
            <Text className='text-center text-primary font-semibold mb-4'>
              Chọn nguồn ảnh
            </Text>
            <TouchableOpacity
              className='bg-[#1F2937] rounded-xl py-3 mb-3 items-center'
              onPress={openCamera}
            >
              <Text className='text-white'>Chụp ảnh</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='bg-[#8B6CF6] rounded-xl py-3 items-center'
              onPress={openLibrary}
            >
              <Text className='text-white'>Chọn từ thư viện</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='mt-4 items-center'
              onPress={() => setPickerVisible(false)}
            >
              <Text className='text-secondary'>Hủy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <View className='bg-white rounded-3xl px-6 pt-6 pb-4 mt-1'>
        <View className='items-center mb-8'>
          <Image source={images.scanReceipt} className='w-[120] h-[120]' />
        </View>
        <View className='items-center mb-6'>
          <Text className='text-primary font-semibold'>
            AI quét giao dịch của bạn
          </Text>
        </View>
        {dataAIList.map((t, i) => (
          <View
            key={t.title}
            className='bg-[#919EAB14] items-center rounded-2xl px-4 py-3 mb-3'
          >
            <View
              className='w-6 h-6 items-center justify-center mr-3 
                 rounded-full bg-[#0F9754]
                 border-[1px] border-white'
            >
              <Text className='text-white text-sm'>{i + 1}</Text>
            </View>

            <Text className='text-primary text-semibold flex-1 pt-1'>
              {t.title}
            </Text>
            <Text className='text-primary text-xs'>{t.description}</Text>
          </View>
        ))}
      </View>
      <AppButton
        title={isProcessing ? 'Đang xử lý...' : 'Quét ngay'}
        className='mt-6'
        onPress={handleScan}
        disabled={isProcessing}
      />
      {isProcessing && (
        <View className='mt-4 items-center'>
          <ActivityIndicator size='small' color='#8B6CF6' />
          <Text className='text-xs text-secondary mt-2'>
            {processingStep || 'Đang phân tích hóa đơn...'}
          </Text>
        </View>
      )}
    </View>
  );
};

export default ScanPlaceholder;
