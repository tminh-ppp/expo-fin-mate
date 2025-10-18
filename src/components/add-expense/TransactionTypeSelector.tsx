import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  ArrowDown2,
  MoneySend,
  MoneyRecive,
  MoneyChange,
} from 'iconsax-react-native';

interface TransactionTypeSelectorProps {
  transactionType: 'expense' | 'income' | 'debt';
  typeOpen: boolean;
  onTypeChange: (type: 'expense' | 'income' | 'debt') => void;
  onTypeOpenChange: (open: boolean) => void;
}

const TransactionTypeSelector: React.FC<TransactionTypeSelectorProps> = ({
  transactionType,
  typeOpen,
  onTypeChange,
  onTypeOpenChange,
}) => {
  const typeColors: Record<string, string> = {
    expense: '#FFA903', // hồng
    income: '#0F9754', // tím
    debt: '#5070FF', // xanh
  };

  const typeOptions = [
    { key: 'expense', label: 'Chi tiêu', icon: MoneySend },
    { key: 'income', label: 'Thu nhập', icon: MoneyRecive },
    { key: 'debt', label: 'Vay nợ', icon: MoneyChange },
  ];

  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'expense':
        return {
          label: 'Chi tiêu',
          description: 'Giao dịch chi tiêu của bạn',
          icon: MoneySend,
        };
      case 'income':
        return {
          label: 'Thu nhập',
          description: 'Giao dịch thu của bạn',
          icon: MoneyRecive,
        };
      case 'debt':
        return {
          label: 'Vay nợ',
          description: 'Giao dịch vay nợ của bạn',
          icon: MoneyChange,
        };
      default:
        return {
          label: 'Chi tiêu',
          description: 'Giao dịch chi tiêu của bạn',
          icon: MoneySend,
        };
    }
  };

  const currentTypeInfo = getTypeInfo(transactionType);
  const IconComp = currentTypeInfo.icon;

  return (
    <View className='mb-3'>
      <TouchableOpacity
        activeOpacity={0.9}
        className='rounded-3xl p-4'
        onPress={() => onTypeOpenChange(!typeOpen)}
        style={{
          backgroundColor:
            transactionType === 'expense'
              ? '#FFE8F6'
              : transactionType === 'income'
                ? '#EEF2FF'
                : '#EAF2FF',
          borderWidth: 1,
          borderColor:
            transactionType === 'expense'
              ? '#F3E7FB'
              : transactionType === 'income'
                ? '#ECEAFB'
                : '#E6F2FF',
        }}
      >
        <View className='flex-row items-center gap-3'>
          <View className='rounded-2xl items-center justify-center bg-white p-3'>
            <IconComp
              color={typeColors[transactionType]}
              variant='Bold'
              size={24}
            />
          </View>
          <View className='flex-1 gap-1'>
            <Text
              className='text-primary text-sm font-semibold'
              style={{ color: typeColors[transactionType] }}
            >
              {currentTypeInfo.label}
            </Text>
            <Text className='text-primary text-xs'>
              {currentTypeInfo.description}
            </Text>
          </View>
          <ArrowDown2 size={16} color='#212B36' variant={'Outline'} />
        </View>
      </TouchableOpacity>

      {typeOpen && (
        <View
          className='mt-2 rounded-2xl overflow-hidden'
          style={{
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#E5E7EB',
          }}
        >
          {typeOptions.map(opt => {
            const selected = transactionType === opt.key;
            const IconComp = opt.icon;
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => {
                  onTypeChange(opt.key as any);
                  onTypeOpenChange(false);
                }}
                activeOpacity={0.8}
                className='px-4 py-3 rounded-2xl m-2'
                style={{
                  backgroundColor: selected ? '#F3F4F6' : '#FFFFFF',
                }}
              >
                <View className='flex-row items-center gap-2'>
                  <View className='w-7 h-7 rounded-full items-center justify-center'>
                    <IconComp color={'#212B36'} variant='Bold' size={20} />
                  </View>
                  <Text
                    className='text-sm font-medium'
                    style={{
                      color: '#212B36',
                    }}
                  >
                    {opt.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default TransactionTypeSelector;
