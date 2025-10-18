import React from 'react';
import { Text, TouchableOpacity, View, TextInput } from 'react-native';
import PersonPickerModal from '@/components/common/PersonPickerModal';

interface DebtFormFieldsProps {
  debtorName: string;
  loanType: 'give' | 'borrow' | 'collect' | 'repay';
  dueDate: Date | null;
  personModal: boolean;
  onDebtorNameChange: (name: string) => void;
  onDueDateChange: (date: Date) => void;
  onPersonModalChange: (visible: boolean) => void;
  onModalTypeChange: (type: 'none' | 'calendar' | 'wallet' | 'dueDate') => void;
}

const DebtFormFields: React.FC<DebtFormFieldsProps> = ({
  debtorName,
  loanType,
  dueDate,
  personModal,
  onDebtorNameChange,
  onDueDateChange,
  onPersonModalChange,
  onModalTypeChange,
}) => {
  return (
    <>
      <View className='mb-4'>
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          Người vay/Cho vay<Text className='text-red-500'>*</Text>
        </Text>
        <TouchableOpacity
          onPress={() => onPersonModalChange(true)}
          className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
          activeOpacity={0.9}
        >
          <Text className='text-primary'>
            {debtorName ? debtorName : 'Chọn người vay'}
          </Text>
          <Text className='text-secondary'>›</Text>
        </TouchableOpacity>
      </View>

      <View className='mb-4'>
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          Ngày đáo hạn
        </Text>
        <TouchableOpacity
          onPress={() => onModalTypeChange('dueDate')}
          className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
        >
          <Text className='text-primary'>
            {dueDate
              ? `${dueDate.getDate().toString().padStart(2, '0')}/${(
                  dueDate.getMonth() + 1
                )
                  .toString()
                  .padStart(2, '0')}/${dueDate.getFullYear()}`
              : 'Chọn ngày đáo hạn'}
          </Text>
          <Text className='text-secondary'>›</Text>
        </TouchableOpacity>
      </View>

      {/* Person Picker Modal */}
      <PersonPickerModal
        visible={personModal}
        onClose={() => onPersonModalChange(false)}
        onSelect={borrower => onDebtorNameChange(borrower.name)}
        title='Chọn người vay'
      />
    </>
  );
};

export default DebtFormFields;
