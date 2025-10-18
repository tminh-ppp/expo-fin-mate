import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import AppButton from '@/components/common/AppButton';
import AppInput from '@/components/form/AppInput';
import AmountInput from '@/components/form/AmountInput';
import WalletPickerModal, {
  WalletItem,
} from '@/components/common/WalletPickerModal';
import CalendarPickerModal from '@/components/common/CalendarPickerModal';
import PersonPickerModal from '@/components/common/PersonPickerModal';
import { Wallet3 } from 'iconsax-react-native';
import { useLoans } from '@/modules/auth/hooks/useLoans';
import { useToast } from '@/components/ToastNotify/ToastContext';

// Map API action to loan type
const mapActionToLoanType = (action: string): LoanEntryIntent => {
  switch (action) {
    case 'COLLECT':
      return 'collect';
    case 'REPAY':
      return 'repay';
    default:
      return 'collect';
  }
};

// Map loan type to API action
const mapLoanTypeToAction = (loanType: LoanEntryIntent): string => {
  switch (loanType) {
    case 'collect':
      return 'COLLECT';
    case 'repay':
      return 'REPAY';
    default:
      return 'COLLECT';
  }
};

export type LoanEntryIntent = 'collect' | 'repay';

const LoanEntryScreen: React.FC = () => {
  const params = useLocalSearchParams<{
    intent?: LoanEntryIntent;
    name?: string;
    id?: string;
    tab?: 'lend' | 'debt';
  }>();

  // Initialize hooks
  const { getLoanActionsQuery, createLoanMutation } = useLoans();
  const { showToast } = useToast();
  const {
    data: loanActionsData,
    isLoading: isLoadingActions,
    error: actionsError,
  } = getLoanActionsQuery;

  // Base states
  const [personName, setPersonName] = useState('');
  const [borrowerId, setBorrowerId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [loanType, setLoanType] = useState<LoanEntryIntent>('collect');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [note, setNote] = useState('');

  // Modals
  const [modalType, setModalType] = useState<
    'none' | 'calendar' | 'dueDate' | 'wallet'
  >('none');
  const [personModal, setPersonModal] = useState(false);

  // Wallet
  const [selectedWallet, setSelectedWallet] = useState<WalletItem>({
    key: 'cash',
    label: 'Chọn ví',
  });

  // Prefill from params
  useEffect(() => {
    if (params?.name) setPersonName(String(params.name));
    if (
      params?.intent &&
      ['collect', 'repay'].includes(String(params.intent))
    ) {
      setLoanType(params.intent as LoanEntryIntent);
    }
  }, [params?.name, params?.intent]);

  // Filter actions based on context (from loan detail or new loan)
  const filteredActions = useMemo(() => {
    if (!loanActionsData?.actions) return [];

    // Only show COLLECT and REPAY actionsif
    if (params.intent === 'collect') {
      return loanActionsData.actions.filter(
        (action: any) => action.action === 'COLLECT'
      );
    } else {
      return loanActionsData.actions.filter(
        (action: any) => action.action === 'REPAY'
      );
    }
  }, [loanActionsData]);

  // Get current selected action from filtered data
  const selectedAction = useMemo(() => {
    return filteredActions.find(
      (action: any) => mapActionToLoanType(action.action) === loanType
    );
  }, [filteredActions, loanType]);

  const title = useMemo(() => {
    switch (loanType) {
      case 'collect':
        return 'Thu nợ';
      case 'repay':
        return 'Trả nợ';
      default:
        return 'Thu nợ';
    }
  }, [loanType]);

  // Handle form submission
  const handleSubmit = async () => {
    // Validate amount first
    if (!amount.trim()) {
      showToast('Vui lòng nhập số tiền', 'error');
      return;
    }
    if (!dueDate) {
      showToast('Vui lòng chọn ngày thu nợ/trả nợ', 'error');
      return;
    }

    if (selectedWallet.label === 'Chọn ví') {
      showToast('Vui lòng chọn nguồn tiền', 'error');
      return;
    }

    // Validate amount is a valid number
    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue < 1) {
      showToast('Số tiền phải lớn hơn 0', 'error');
      return;
    }

    // Validate action-specific fields
    if (loanType === 'collect') {
      // COLLECT: existingLoanId is required
      if (!params.id) {
        showToast('Vui lòng chọn khoản vay để thu nợ', 'error');
        return;
      }
    } else if (loanType === 'repay') {
      // REPAY: existingLoanId is required
      if (!params.id) {
        showToast('Vui lòng chọn khoản vay để trả nợ', 'error');
        return;
      }
    }

    try {
      // Base loan data
      const loanData: any = {
        actionType: mapLoanTypeToAction(loanType),
        amount: amountValue,
        walletId: selectedWallet.key,
        transactionDate: selectedDate.toISOString(),
        dueDate: dueDate ? dueDate.toISOString() : '',
        description: note.trim() || '',
      };

      // Add fields based on action type according to API schema
      if (loanType === 'collect') {
        // COLLECT: existingLoanId is required
        if (params.id) {
          // If coming from loan detail, use the loan ID
          loanData.existingLoanId = params.id;
        } else {
          showToast('Vui lòng chọn khoản vay để thu nợ', 'error');
          return;
        }
      } else if (loanType === 'repay') {
        // REPAY: existingLoanId is required
        if (params.id) {
          // If coming from loan detail, use the loan ID
          loanData.existingLoanId = params.id;
        } else {
          showToast('Vui lòng chọn khoản vay để trả nợ', 'error');
          return;
        }
      }

      console.log('Submit loan data:', {
        loanType,
        actionType: mapLoanTypeToAction(loanType),
        borrowerId,
        personName,
        params,
        loanData,
      });

      console.log(loanData);

      await createLoanMutation.mutateAsync(loanData);

      // Show success message and navigate back
      showToast('Đã tạo giao dịch vay nợ thành công', 'success');
      router.back();
    } catch (error: any) {
      console.error('Create loan error:', error);
      showToast('Có lỗi xảy ra khi tạo giao dịch', 'error');
    }
  };

  const formattedDate = (d: Date) =>
    `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}/${d.getFullYear()}`;

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title={title} />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
          className='mt-4'
        >
          {/* Form container */}
          <View className='bg-white p-5 rounded-3xl mt-3 mb-4'>
            {/* Person - Show for both COLLECT and REPAY */}
            <View className='mb-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                {loanType === 'collect' ? 'Người vay' : 'Người cho vay'}
                <Text className='text-red-500'>*</Text>
              </Text>
              <TouchableOpacity
                disabled
                onPress={() => setPersonModal(true)}
                className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
                activeOpacity={0.9}
              >
                <Text className='text-primary'>
                  {personName ||
                    (loanType === 'collect'
                      ? 'Chọn người vay'
                      : 'Chọn người cho vay')}
                </Text>
                <Text className='text-secondary'>›</Text>
              </TouchableOpacity>
            </View>

            {/* Amount */}
            <AmountInput
              label='Số tiền'
              required
              placeholder='0đ'
              value={amount}
              onChangeText={setAmount}
            />

            {/* Category chips */}
            <View className='mt-2'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Danh mục<Text className='text-red-500'>*</Text>
              </Text>

              {isLoadingActions ? (
                <View className='flex-row items-center justify-center h-12 px-3 rounded-2xl bg-white border border-input-outline mb-2'>
                  <ActivityIndicator size='small' color='#0F9754' />
                  <Text className='text-secondary ml-2'>Đang tải...</Text>
                </View>
              ) : actionsError ? (
                <View className='flex-row items-center justify-center h-12 px-3 rounded-2xl bg-white border border-input-outline mb-2'>
                  <Text className='text-red-500'>Lỗi tải dữ liệu</Text>
                </View>
              ) : selectedAction ? (
                <TouchableOpacity
                  disabled
                  className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline mb-2'
                >
                  <View className='flex-row items-center gap-2'>
                    <Image
                      source={{ uri: selectedAction.icon }}
                      className='w-6 h-7'
                      resizeMode='contain'
                    />
                    <Text className='text-primary'>{selectedAction.name}</Text>
                  </View>
                  <Text className='text-secondary'>›</Text>
                </TouchableOpacity>
              ) : null}

              {filteredActions.length > 0 && (
                <View className='flex-row gap-2 mt-1 flex-wrap'>
                  {filteredActions.map((action: any) => {
                    const actionLoanType = mapActionToLoanType(action.action);
                    const selected = actionLoanType === loanType;
                    return (
                      <TouchableOpacity
                        key={action.action}
                        onPress={() => setLoanType(actionLoanType)}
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
            </View>

            {/* Dates */}
            <View className='mt-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Ngày giao dịch<Text className='text-red-500'>*</Text>
              </Text>
              <TouchableOpacity
                onPress={() => setModalType('calendar')}
                className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
              >
                <Text className='text-primary'>
                  {formattedDate(selectedDate)}
                </Text>
                <Text className='text-secondary'>›</Text>
              </TouchableOpacity>
            </View>

            <View className='mt-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Ngày thu nợ<Text className='text-red-500'>*</Text>
              </Text>
              <TouchableOpacity
                onPress={() => setModalType('dueDate')}
                className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
              >
                <Text className='text-primary'>
                  {dueDate ? formattedDate(dueDate) : 'Chọn ngày'}
                </Text>
                <Text className='text-secondary'>›</Text>
              </TouchableOpacity>
            </View>

            {/* Wallet */}
            <View className='mt-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Nguồn tiền<Text className='text-red-500'>*</Text>
              </Text>
              <TouchableOpacity
                onPress={() => setModalType('wallet')}
                className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
              >
                <View className='flex-row items-center gap-2'>
                  {selectedWallet.icon ? (
                    <selectedWallet.icon {...selectedWallet.iconProps} />
                  ) : selectedWallet.logo ? (
                    <Image
                      source={
                        typeof (selectedWallet as any).logo === 'string'
                          ? { uri: (selectedWallet as any).logo }
                          : ((selectedWallet as any).logo as any)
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

            {/* Note */}
            <View className='mt-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Mô tả
              </Text>
              <TextInput
                placeholder='Nhập mô tả'
                placeholderTextColor='#919EAB'
                className='min-h-12 px-3 rounded-2xl bg-white border border-input-outline text-base'
                value={note}
                onChangeText={setNote}
              />
            </View>
          </View>

          {/* Footer actions */}
          <View className='flex-row items-center gap-3'>
            <AppButton
              title='Xóa bỏ'
              className='flex-1 bg-[#F3F4F6] border border-[#0F97547A]'
              textStyle='text-primary'
              onPress={() => router.back()}
            />
            <AppButton
              title={
                createLoanMutation.isPending ? 'Đang xử lý...' : 'Lưu thay đổi'
              }
              className='flex-1'
              onPress={handleSubmit}
              disabled={createLoanMutation.isPending}
            />
          </View>
        </ScrollView>

        {/* Modals */}
        <CalendarPickerModal
          visible={modalType === 'calendar'}
          onClose={() => setModalType('none')}
          onSelect={date => setSelectedDate(date)}
          initialDate={selectedDate}
        />
        <CalendarPickerModal
          visible={modalType === 'dueDate'}
          onClose={() => setModalType('none')}
          onSelect={date => setDueDate(date)}
          initialDate={dueDate || new Date()}
        />
        <WalletPickerModal
          visible={modalType === 'wallet'}
          onClose={() => setModalType('none')}
          selectedKey={selectedWallet.key}
          onSelect={wallet =>
            setSelectedWallet({
              ...wallet,
              iconProps: wallet.iconProps
                ? { ...wallet.iconProps, size: 20, color: '#7C3AED' }
                : undefined,
            })
          }
        />
        <PersonPickerModal
          visible={personModal}
          onClose={() => setPersonModal(false)}
          onSelect={borrower => {
            setPersonName(borrower.name);
            setBorrowerId(borrower.id);
          }}
          title='Chọn người'
        />
      </SafeAreaView>
    </View>
  );
};

export default LoanEntryScreen;
