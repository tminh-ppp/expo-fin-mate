import React, { useState } from 'react';
import {
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import GlobalBottomSheet from '@/components/common/GlobalBottomSheet';
import { Add, Edit2 } from 'iconsax-react-native';
import DotDivider from './DotDivider';
import { useBorrowers } from '@/modules/auth/hooks/useBorrowers';

export type PersonPickerModalProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (borrower: { id: string; name: string }) => void;
  title?: string;
  searchQuery?: string;
};

const PersonPickerModal: React.FC<PersonPickerModalProps> = ({
  visible,
  onClose,
  onSelect,
  title = 'Chọn người vay',
  searchQuery = '',
}) => {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [inputName, setInputName] = useState('');
  const [editingBorrower, setEditingBorrower] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Initialize borrowers hook
  const {
    borrowersQuery,
    getBorrowersWithFiltersQuery,
    createBorrowerMutation,
    updateBorrowerMutation,
  } = useBorrowers();

  // Get borrowers data based on search query
  const {
    data: borrowers,
    isLoading,
    error,
  } = searchQuery
    ? getBorrowersWithFiltersQuery({ search: searchQuery })
    : borrowersQuery;

  const openAddDialog = () => {
    setEditingBorrower(null);
    setInputName('');
    setDialogVisible(true);
  };

  const openEditDialog = (borrower: { id: string; name: string }) => {
    setEditingBorrower(borrower);
    setInputName(borrower.name);
    setDialogVisible(true);
  };

  const submitDialog = () => {
    const name = inputName.trim();
    if (!name) return;

    if (editingBorrower) {
      // Update existing borrower
      updateBorrowerMutation.mutate({
        id: editingBorrower.id,
        borrowerData: { name },
      });
    } else {
      // Create new borrower
      createBorrowerMutation.mutate({ name });
    }
    setDialogVisible(false);
  };

  return (
    <GlobalBottomSheet
      visible={visible}
      onClose={onClose}
      snapPoints={['70%']}
      scroll
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      androidAdjustResize
    >
      {/* Header */}
      <View className='px-6 mb-4 flex-row justify-between items-center'>
        <View className='gap-2'>
          <Text className='text-primary font-semibold text-base'>{title}</Text>
          <Text className='text-secondary text-xs'>
            Hoặc bạn có thể tạo mới
          </Text>
        </View>
        <TouchableOpacity
          onPress={openAddDialog}
          className='px-3 py-2 rounded-xl flex-row items-center border border-[#919EAB52]'
        >
          <Add size={20} color='#212B36' variant='Outline' />
          <Text className='ml-1 text-primary text-sm font-medium'>Tạo mới</Text>
        </TouchableOpacity>
      </View>
      <DotDivider />
      {/* List */}
      <View className='px-2'>
        {isLoading ? (
          <View className='flex-1 justify-center items-center py-20'>
            <ActivityIndicator size='large' color='#0F9754' />
            <Text className='text-secondary mt-2'>Đang tải dữ liệu...</Text>
          </View>
        ) : error ? (
          <View className='flex-1 justify-center items-center py-20'>
            <Text className='text-red-500 text-center mb-4'>
              Có lỗi xảy ra khi tải dữ liệu
            </Text>
          </View>
        ) : borrowers && borrowers.length > 0 ? (
          borrowers.map((borrower: { id: string; name: string }) => (
            <TouchableOpacity
              key={borrower.id}
              onPress={() => {
                onSelect(borrower);
                onClose();
              }}
              className='flex-row items-center justify-between px-6 py-3 border-b border-[#E5E7EB]'
              activeOpacity={0.8}
            >
              <Text className='text-primary'>{borrower.name}</Text>
              <TouchableOpacity
                onPress={() => openEditDialog(borrower)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Edit2 size={16} color='#919EAB' variant='Outline' />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        ) : (
          <View className='flex-1 justify-center items-center py-20'>
            <Text className='text-secondary text-center'>
              {searchQuery ? 'Không tìm thấy kết quả' : 'Chưa có người vay nào'}
            </Text>
          </View>
        )}
      </View>

      {/* Add/Edit person dialog */}
      <Modal
        transparent
        visible={dialogVisible}
        animationType='fade'
        onRequestClose={() => setDialogVisible(false)}
      >
        <View
          className='flex-1 items-center justify-center'
          style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}
        >
          <View className='w-[85%] bg-white rounded-3xl p-4'>
            <View className='flex-row justify-between items-center mb-3'>
              <Text className='text-base font-semibold text-primary'>
                {editingBorrower ? 'Sửa người vay' : 'Thêm người vay'}
              </Text>
              <TouchableOpacity onPress={() => setDialogVisible(false)}>
                <Text className='text-secondary text-lg'>✕</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder='Nhập tên người vay'
              placeholderTextColor='#919EAB'
              value={inputName}
              onChangeText={setInputName}
              className='min-h-12 px-3 rounded-2xl bg-white border border-input-outline text-base mb-4'
            />
            <View className='flex-row justify-between gap-2'>
              <TouchableOpacity
                onPress={() => setDialogVisible(false)}
                className='flex-1 py-3 rounded-2xl items-center'
                style={{ backgroundColor: '#F3F4F6' }}
              >
                <Text className='text-primary'>Hủy bỏ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={submitDialog}
                className='flex-1 py-3 rounded-2xl items-center'
                style={{ backgroundColor: '#0F9754' }}
              >
                <Text className='text-white'>Đồng ý</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </GlobalBottomSheet>
  );
};

export default PersonPickerModal;
