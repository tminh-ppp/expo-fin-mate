import React, { useMemo } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Category2, Wallet3 } from 'iconsax-react-native';
import AppInput from '@/components/form/AppInput';
import AmountInput from '@/components/form/AmountInput';
import DebtFormFields from './DebtFormFields';
import { WalletItem } from '@/components/common/WalletPickerModal';
import AppIconify, { AppIcons } from '@/components/common/AppIcontify';

interface Category {
  key: string;
  label: string;
  icon?: any;
  image?: React.ReactElement;
  iconUrl?: string;
}

interface TransactionFormProps {
  transactionType: 'expense' | 'income' | 'debt';
  category: Category | null;
  quickCategories: Category[];
  selectedWallet: WalletItem;
  selectedDate: Date;
  debtorName: string;
  loanType: 'give' | 'borrow' | 'collect' | 'repay';
  dueDate: Date | null;
  personModal: boolean;
  amount: string;
  description: string;
  loanActionsData?: any;
  isLoadingLoanActions?: boolean;
  loanActionsError?: any;
  onAmountChange: (amount: string) => void;
  onDescriptionChange: (description: string) => void;
  onCategorySelect: (category: Category) => void;
  onCategoryModalOpen: () => void;
  onWalletModalOpen: () => void;
  onCalendarModalOpen: () => void;
  onDebtorNameChange: (name: string) => void;
  onLoanTypeChange: (type: 'give' | 'borrow' | 'collect' | 'repay') => void;
  onDueDateChange: (date: Date) => void;
  onPersonModalChange: (visible: boolean) => void;
  onModalTypeChange: (type: 'none' | 'calendar' | 'wallet' | 'dueDate') => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
  transactionType,
  category,
  quickCategories,
  selectedWallet,
  selectedDate,
  debtorName,
  loanType,
  dueDate,
  personModal,
  amount,
  description,
  loanActionsData,
  isLoadingLoanActions,
  loanActionsError,
  onAmountChange,
  onDescriptionChange,
  onCategorySelect,
  onCategoryModalOpen,
  onWalletModalOpen,
  onCalendarModalOpen,
  onDebtorNameChange,
  onLoanTypeChange,
  onDueDateChange,
  onPersonModalChange,
  onModalTypeChange,
}) => {
  const typeColors: Record<string, string> = {
    expense: '#EC38BC', // hồng
    income: '#0F9754', // tím
    debt: '#5070FF', // xanh
  };

  // Map API action to loan type
  const mapActionToLoanType = (
    action: string
  ): 'give' | 'borrow' | 'collect' | 'repay' => {
    switch (action) {
      case 'LEND':
        return 'give';
      case 'BORROW':
        return 'borrow';
      case 'COLLECT':
        return 'collect';
      case 'REPAY':
        return 'repay';
      default:
        return 'give';
    }
  };

  // Filter loan actions for debt transaction type
  const filteredLoanActions = useMemo(() => {
    if (!loanActionsData?.actions) return [];
    return loanActionsData.actions;
  }, [loanActionsData]);

  // Get current selected loan action
  const selectedLoanAction = useMemo(() => {
    return filteredLoanActions.find(
      (action: any) => mapActionToLoanType(action.action) === loanType
    );
  }, [filteredLoanActions, loanType]);

  return (
    <View className='bg-white p-5 rounded-3xl mt-3 mb-4'>
      {/* Debt-specific fields */}
      {transactionType === 'debt' && (
        <DebtFormFields
          debtorName={debtorName}
          loanType={loanType}
          dueDate={dueDate}
          personModal={personModal}
          onDebtorNameChange={onDebtorNameChange}
          onDueDateChange={onDueDateChange}
          onPersonModalChange={onPersonModalChange}
          onModalTypeChange={onModalTypeChange}
        />
      )}

      {/* Amount Input */}
      <AmountInput
        label='Số tiền'
        required
        placeholder='0đ'
        value={amount}
        onChangeText={onAmountChange}
      />

      {/* Category/Loan Actions Selection */}
      <View className='mb-4'>
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          Danh mục<Text className='text-red-500'>*</Text>
        </Text>

        {transactionType === 'debt' ? (
          // Loan Actions for debt transaction type
          <>
            {isLoadingLoanActions ? (
              <View className='flex-row items-center justify-center h-12 px-3 rounded-2xl bg-white border border-input-outline mb-2'>
                <ActivityIndicator size='small' color='#0F9754' />
                <Text className='text-secondary ml-2'>Đang tải...</Text>
              </View>
            ) : loanActionsError ? (
              <View className='flex-row items-center justify-center h-12 px-3 rounded-2xl bg-white border border-input-outline mb-2'>
                <Text className='text-red-500'>Lỗi tải dữ liệu</Text>
              </View>
            ) : selectedLoanAction ? (
              <TouchableOpacity
                disabled
                className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline mb-2'
              >
                <View className='flex-row items-center gap-2'>
                  <Image
                    source={{ uri: selectedLoanAction.icon }}
                    className='w-6 h-7'
                    resizeMode='contain'
                  />
                  <Text className='text-primary'>
                    {selectedLoanAction.name}
                  </Text>
                </View>
                <Text className='text-secondary'>›</Text>
              </TouchableOpacity>
            ) : null}

            {filteredLoanActions.length > 0 && (
              <View className='flex-row gap-2 mt-1 flex-wrap'>
                {filteredLoanActions
                  .filter(
                    (item: any) =>
                      item.action === 'LEND' || item.action === 'BORROW'
                  )
                  .map((action: any) => {
                    const actionLoanType = mapActionToLoanType(action.action);
                    const selected = actionLoanType === loanType;
                    return (
                      <TouchableOpacity
                        key={action.action}
                        onPress={() => onLoanTypeChange(actionLoanType)}
                        activeOpacity={0.85}
                        className='px-2 py-1 rounded-xl'
                        style={{
                          backgroundColor: selected ? '#FFFFFF' : '#F6F5FF',
                          borderWidth: selected ? 1 : 0,
                          borderColor: selected ? action.color : 'transparent',
                        }}
                      >
                        <View className='flex-row items-center gap-1'>
                          <View style={{ opacity: selected ? 1 : 0.7 }}>
                            <Image
                              source={{ uri: action.icon }}
                              className='w-6 h-7'
                              resizeMode='contain'
                            />
                          </View>
                          <Text
                            className='text-xs'
                            style={{
                              color: selected ? action.color : '#6B7280',
                            }}
                          >
                            {action.name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
              </View>
            )}
          </>
        ) : (
          // Regular categories for expense/income
          <>
            <TouchableOpacity
              onPress={onCategoryModalOpen}
              className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
            >
              <View className='flex-row items-center gap-2'>
                {category?.iconUrl ? (
                  <Image
                    source={{ uri: category.iconUrl }}
                    className='w-5 h-5'
                    resizeMode='contain'
                  />
                ) : category?.icon ? (
                  <category.icon
                    size={20}
                    color={typeColors[transactionType]}
                  />
                ) : category?.image ? (
                  category.image
                ) : (
                  <Category2
                    size={20}
                    color={typeColors[transactionType]}
                    variant='Bold'
                  />
                )}
                <Text className='text-primary'>
                  {category?.label ?? 'Chọn danh mục'}
                </Text>
              </View>
              <Text className='text-secondary'>›</Text>
            </TouchableOpacity>

            {/* Quick Categories */}
            <View className='flex-row gap-2 mt-2 flex-wrap'>
              {quickCategories.map(item => {
                const selected = category?.key === item.key;
                const Icon = item.icon;
                return (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => onCategorySelect(item)}
                    activeOpacity={0.8}
                    className='px-2 py-1 rounded-xl'
                    style={{
                      backgroundColor: selected ? '#FFFFFF' : '#F6F5FF',
                      borderWidth: selected ? 1 : 0,
                      borderColor: selected
                        ? typeColors[transactionType]
                        : 'transparent',
                    }}
                  >
                    <View className='flex-row items-center gap-1'>
                      {item.iconUrl ? (
                        <Image
                          source={{ uri: item.iconUrl }}
                          className='w-4 h-4'
                          resizeMode='contain'
                        />
                      ) : Icon ? (
                        <Icon
                          size={14}
                          color={
                            selected ? typeColors[transactionType] : '#6B7280'
                          }
                        />
                      ) : item.image ? (
                        item.image
                      ) : (
                        <Category2
                          size={14}
                          color={
                            selected ? typeColors[transactionType] : '#6B7280'
                          }
                        />
                      )}
                      <Text
                        className='text-xs'
                        style={{
                          color: selected
                            ? typeColors[transactionType]
                            : '#6B7280',
                        }}
                      >
                        {item.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </View>

      {/* Transaction Date */}
      <View className='mb-4'>
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          Ngày giao dịch
        </Text>
        <TouchableOpacity
          onPress={onCalendarModalOpen}
          className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
        >
          <Text className='text-primary'>
            {selectedDate
              ? `${selectedDate.getDate().toString().padStart(2, '0')}/${(
                  selectedDate.getMonth() + 1
                )
                  .toString()
                  .padStart(2, '0')}/${selectedDate.getFullYear()}`
              : 'Chọn ngày'}
          </Text>
          <Text className='text-secondary'>›</Text>
        </TouchableOpacity>
      </View>

      {/* Wallet Selection */}
      <View className='mb-4'>
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          Nguồn tiền <Text className='text-red-500'>*</Text>
        </Text>
        <TouchableOpacity
          onPress={onWalletModalOpen}
          className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
        >
          <View className='flex-row items-center gap-2'>
            {selectedWallet.icon ? (
              <selectedWallet.icon {...selectedWallet.iconProps} />
            ) : selectedWallet.logo ? (
              <Image
                source={
                  typeof selectedWallet.logo === 'string'
                    ? { uri: selectedWallet.logo }
                    : selectedWallet.logo
                }
                style={{ width: 20, height: 20, borderRadius: 4 }}
                resizeMode='contain'
              />
            ) : (
              <Wallet3 size={20} color='#7C3AED' variant='Bold' />
            )}
            <Text className='text-primary'>{selectedWallet.label}</Text>
          </View>
          <Text className='text-secondary'>›</Text>
        </TouchableOpacity>
      </View>

      {/* Description */}
      <View className='mb-6'>
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          Mô tả
        </Text>
        <TextInput
          placeholder='Nhập mô tả'
          placeholderTextColor='#919EAB'
          className='min-h-12 px-3 rounded-2xl bg-white border border-input-outline text-base'
          value={description}
          onChangeText={onDescriptionChange}
        />
      </View>
    </View>
  );
};

export default TransactionForm;
