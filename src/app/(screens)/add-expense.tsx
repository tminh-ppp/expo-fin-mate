import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  View,
  Alert,
  ActivityIndicator,
  Text,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppButton from '@/components/common/AppButton';
import AppBar from '@/components/common/AppBar';
import WalletPickerModal, {
  WalletItem,
} from '@/components/common/WalletPickerModal';
import CalendarPickerModal from '@/components/common/CalendarPickerModal';
import ConfirmModal from '@/components/common/ConfirmModal';
import PersonPickerModal from '@/components/common/PersonPickerModal';
import AppIconify, { AppIcons } from '@/components/common/AppIcontify';

import {
  TopSwitch,
  ScanPlaceholder,
  TransactionTypeSelector,
  TransactionForm,
} from '@/components/add-expense';

// Import hooks
import { useTransactions } from '@/modules/auth/hooks/useTransactions';
import { useCategory } from '@/modules/auth/hooks/useCategory';
import { useWallets } from '@/modules/auth/hooks/useWallets';
import { useLoans } from '@/modules/auth/hooks/useLoans';
import { useToast } from '@/components/ToastNotify/ToastContext';
import CategoryPickerModal from '@/components/home/CategoryPickerModal';

const AddExpenseScreen: React.FC = () => {
  const [mode, setMode] = useState<'manual' | 'scan'>('manual');
  const [transactionType, setTransactionType] = useState<
    'expense' | 'income' | 'debt'
  >('expense');
  const [typeOpen, setTypeOpen] = useState<boolean>(false);

  // Scan result states
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanSuccess, setScanSuccess] = useState<boolean>(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [category, setCategory] = useState<{
    key: string;
    label: string;
    icon?: any;
    image?: React.ReactElement;
  } | null>(null);
  const [quickCategories, setQuickCategories] = useState<
    Array<{
      key: string;
      label: string;
      icon?: any;
      image?: React.ReactElement;
    }>
  >([]);
  const [selectedWallet, setSelectedWallet] = useState<WalletItem>({
    key: '',
    label: 'Chọn ví',
  });
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [modalType, setModalType] = useState<
    'none' | 'calendar' | 'wallet' | 'dueDate'
  >('none');

  // Form data states
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Debt-specific states
  const [debtorName, setDebtorName] = useState<string>('');
  const [borrowerId, setBorrowerId] = useState<string>('');
  const [lenderName, setLenderName] = useState<string>('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [personModal, setPersonModal] = useState(false);
  const [loanType, setLoanType] = useState<
    'give' | 'borrow' | 'collect' | 'repay'
  >('give');

  // Prefill from route params (e.g., from Loan Detail -> Thu nợ)
  const params = useLocalSearchParams<{ type?: string; debtorName?: string }>();
  useEffect(() => {
    if (params?.type === 'debt') {
      setTransactionType('debt');
      setMode('manual');
    }
    if (params?.debtorName) {
      setDebtorName(String(params.debtorName));
    }
  }, [params?.type, params?.debtorName]);

  useEffect(() => {
    setCategory(null);
    setQuickCategories([]);
    setDebtorName('');
    setBorrowerId('');
    setLenderName('');
    setDueDate(null);
    setLoanType('give');
  }, [transactionType]);

  const [scanFailVisible, setScanFailVisible] = useState(false);
  const [cancelAddVisible, setCancelAddVisible] = useState(false);

  // API hooks
  const { createTransactionMutation } = useTransactions();
  const { createLoanMutation, getLoanActionsQuery } = useLoans();
  const { getCategoriesHierarchyQuery } = useCategory();
  const { walletsQuery } = useWallets();
  const { showToast } = useToast();

  // Get categories and wallets data - Always call hooks, but conditionally use the data
  const expenseCategoriesQuery = getCategoriesHierarchyQuery('EXPENSE');
  const incomeCategoriesQuery = getCategoriesHierarchyQuery('INCOME');
  const loanActionsQuery = getLoanActionsQuery;

  // Use appropriate query based on transaction type
  const categoriesQuery =
    transactionType === 'debt'
      ? { isLoading: false, data: null, error: null }
      : transactionType === 'expense'
        ? expenseCategoriesQuery
        : incomeCategoriesQuery;

  // Handle form submission
  const handleSubmit = async () => {
    // Validate amount first
    if (!amount.trim()) {
      showToast('Vui lòng nhập số tiền', 'error');
      return;
    }

    // Validate amount is a valid number
    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue < 1) {
      showToast('Số tiền phải lớn hơn 0', 'error');
      return;
    }

    if (!selectedWallet.key) {
      showToast('Vui lòng chọn ví', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      if (transactionType === 'debt') {
        // Handle loan transaction
        await handleLoanSubmit(amountValue);
      } else {
        // Handle regular transaction
        await handleRegularTransactionSubmit(amountValue);
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      showToast('Có lỗi xảy ra khi tạo giao dịch', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle regular transaction submission
  const handleRegularTransactionSubmit = async (amountValue: number) => {
    if (!category) {
      showToast('Vui lòng chọn danh mục', 'error');
      return;
    }

    if (selectedWallet.key === '') {
      showToast('Vui lòng chọn danh mục', 'error');
      return;
    }

    const transactionData = {
      amount: amountValue,
      description: description.trim() || '',
      type: transactionType.toUpperCase() as 'INCOME' | 'EXPENSE',
      date: selectedDate.toISOString(),
      categoryId: category.key,
      fromWalletId: selectedWallet.key,
    };

    const transactionInComeData = {
      amount: amountValue,
      description: description.trim() || '',
      type: transactionType.toUpperCase() as 'INCOME' | 'EXPENSE',
      date: selectedDate.toISOString(),
      categoryId: category.key,
      toWalletId: selectedWallet.key,
    };

    await createTransactionMutation.mutateAsync(
      transactionType.toUpperCase() === 'INCOME'
        ? transactionInComeData
        : transactionData
    );

    showToast(
      transactionType === 'expense'
        ? 'Đã ghi chép chi tiêu thành công!'
        : 'Đã ghi chép thu nhập thành công!',
      'success'
    );

    // Reset form and navigate back
    resetForm();
    router.back();
  };

  // Handle loan transaction submission
  const handleLoanSubmit = async (amountValue: number) => {
    // Validate loan-specific fields based on loan type
    if (loanType === 'give') {
      if (!borrowerId) {
        showToast('Vui lòng chọn người vay', 'error');
        return;
      }
    } else if (loanType === 'borrow') {
      if (!debtorName.trim()) {
        showToast('Vui lòng chọn người cho vay', 'error');
        return;
      }
    }

    // Map loan type to API action
    const mapLoanTypeToAction = (type: string): string => {
      switch (type) {
        case 'give':
          return 'LEND';
        case 'borrow':
          return 'BORROW';
        case 'collect':
          return 'COLLECT';
        case 'repay':
          return 'REPAY';
        default:
          return 'LEND';
      }
    };

    // Build loan data
    const loanData: any = {
      actionType: mapLoanTypeToAction(loanType),
      amount: amountValue,
      walletId: selectedWallet.key,
      transactionDate: selectedDate.toISOString(),
      dueDate: dueDate ? dueDate.toISOString() : undefined,
      description: description.trim() || undefined,
    };

    // Add action-specific fields based on loan type
    if (loanType === 'give') {
      loanData.borrowerId = borrowerId;
    } else if (loanType === 'borrow') {
      loanData.lenderName = debtorName;
    }

    await createLoanMutation.mutateAsync(loanData);

    showToast('Đã tạo giao dịch vay nợ thành công', 'success');

    // Reset form and navigate back
    resetForm();
    router.back();
  };

  // Handle scan result
  const handleScanResult = (result: any) => {
    if (result && result.status === 'completed' && result.result) {
      setScanResult(result);
      setScanSuccess(true);
      setMode('manual'); // Switch to manual mode to show form

      // Auto-fill data from scan result
      if (result.result.amount && result.result.amount.value) {
        setAmount(result.result.amount.value.toString());
      }

      if (result.result.transaction_date) {
        setSelectedDate(new Date(result.result.transaction_date));
      } else {
        setSelectedDate(new Date()); // Default to today
      }

      // Show success message
      showToast(
        'Quét hóa đơn thành công! Thông tin đã được tự động điền.',
        'success'
      );
    } else {
      // Handle scan failure
      showToast('Không thể phân tích hóa đơn. Vui lòng thử lại.', 'error');
    }
  };

  // Reset form function
  const resetForm = () => {
    setAmount('');
    setDescription('');
    setCategory(null);
    setQuickCategories([]);
    setDebtorName('');
    setBorrowerId('');
    setLenderName('');
    setDueDate(null);
    setLoanType('give');
    setScanResult(null);
    setScanSuccess(false);
  };

  // Loading state - Only check categories for expense/income, not for debt
  const shouldShowLoading =
    walletsQuery.isLoading ||
    (transactionType !== 'debt' && categoriesQuery.isLoading);

  if (shouldShowLoading) {
    return (
      <View className='flex-1 bg-neutral justify-center items-center'>
        <ActivityIndicator size='large' color='#0F9754' />
        <Text className='mt-4 text-gray-600'>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Ghi chép giao dịch' />
        {/* Switch Manual / Scan */}
        <TopSwitch
          active={scanSuccess ? 'manual' : mode}
          onChange={newMode => {
            if (scanSuccess && newMode === 'scan') {
              // Reset scan success and allow going back to scan
              setScanSuccess(false);
              setScanResult(null);
              resetForm();
            }
            setMode(newMode);
          }}
        />

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          {mode === 'scan' && <ScanPlaceholder onScan={handleScanResult} />}
          {mode === 'scan' && <View className='h-4' />}
          {mode === 'manual' && (
            <>
              {/* Transaction type selector */}
              <TransactionTypeSelector
                transactionType={transactionType}
                typeOpen={typeOpen}
                onTypeChange={setTransactionType}
                onTypeOpenChange={setTypeOpen}
              />

              {/* Transaction form */}
              <TransactionForm
                transactionType={transactionType}
                category={category}
                quickCategories={quickCategories}
                selectedWallet={selectedWallet}
                selectedDate={selectedDate}
                debtorName={debtorName}
                loanType={loanType}
                dueDate={dueDate}
                personModal={personModal}
                amount={amount}
                description={description}
                loanActionsData={loanActionsQuery.data}
                isLoadingLoanActions={loanActionsQuery.isLoading}
                loanActionsError={loanActionsQuery.error}
                onAmountChange={setAmount}
                onDescriptionChange={setDescription}
                onCategorySelect={category => setCategory(category)}
                onCategoryModalOpen={() => setCategoryModal(true)}
                onWalletModalOpen={() => setModalType('wallet')}
                onCalendarModalOpen={() => setModalType('calendar')}
                onDebtorNameChange={setDebtorName}
                onLoanTypeChange={setLoanType}
                onDueDateChange={setDueDate}
                onPersonModalChange={setPersonModal}
                onModalTypeChange={setModalType}
              />

              <AppButton
                title={
                  isSubmitting
                    ? 'Đang xử lý...'
                    : transactionType === 'expense'
                      ? 'Thêm giao dịch chi'
                      : transactionType === 'income'
                        ? 'Thêm giao dịch thu'
                        : 'Thêm giao dịch vay nợ'
                }
                onPress={handleSubmit}
                disabled={isSubmitting}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
      <CategoryPickerModal
        visible={categoryModal}
        onClose={() => setCategoryModal(false)}
        onSelect={(key: any, label: any, icon: any, image: any) => {
          setCategory({ key, label, icon, image });
          setQuickCategories(prev => {
            if (prev.some(c => c.key === key)) return prev;
            return [...prev, { key, label, icon, image }];
          });
        }}
        type={transactionType}
      />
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

      {/* Person Picker Modal */}
      <PersonPickerModal
        visible={personModal}
        onClose={() => setPersonModal(false)}
        onSelect={borrower => {
          setDebtorName(borrower.name);
          setBorrowerId(borrower.id);
        }}
        title='Chọn người vay'
      />

      {/* Common Confirm Modals - ready to use */}
      {/* Scan failed modal (Transaction/Scan) */}
      <ConfirmModal
        visible={scanFailVisible}
        title='Không thành công!'
        message='Đã có lỗi trong quá trình xử lý, bạn vui lòng thử lại nhé.'
        cancelText='Hủy'
        confirmText='Quét lại'
        onCancel={() => setScanFailVisible(false)}
        onConfirm={() => {
          setScanFailVisible(false);
        }}
      />

      {/* Cancel add transaction (AlertDialog/CancelAddTransaction) */}
      <ConfirmModal
        visible={cancelAddVisible}
        title='Hủy ghi chép?'
        message='Bạn có chắc chắn muốn hủy bỏ ghi chép không?'
        cancelText='Hủy bỏ'
        confirmText='Tiếp tục'
        onCancel={() => setCancelAddVisible(false)}
        onConfirm={() => {
          setCancelAddVisible(false);
        }}
      />
    </View>
  );
};

export default AddExpenseScreen;
