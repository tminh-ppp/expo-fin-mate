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
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppBar from '@/components/common/AppBar';
import AppButton from '@/components/common/AppButton';
import AppInput from '@/components/form/AppInput';
import AmountInput from '@/components/form/AmountInput';
import {
  Category2,
  MoneyChange,
  MoneyRecive,
  MoneySend,
  Wallet3,
} from 'iconsax-react-native';
import CategoryPickerModal from '@/components/home/CategoryPickerModal';
import WalletPickerModal, {
  WalletItem,
} from '@/components/common/WalletPickerModal';
import CalendarPickerModal from '@/components/common/CalendarPickerModal';
import AppIconify, { AppIcons } from '@/components/common/AppIcontify';
import { useTransactions } from '@/modules/auth/hooks/useTransactions';

const EditTransactionScreen: React.FC = () => {
  const router = useRouter();
  const { transactionId } = useLocalSearchParams();

  // API hooks
  const {
    getTransactionByIdQuery,
    updateTransactionMutation,
    deleteTransactionMutation,
  } = useTransactions();

  // Fetch transaction data
  const { data: transactionDetail, isLoading } = getTransactionByIdQuery(
    String(transactionId)
  );

  const typeColors: Record<string, string> = {
    expense: '#EC38BC',
    income: '#0F9754',
    debt: '#5070FF',
  };

  // states
  const [transactionType, setTransactionType] = useState<
    'expense' | 'income' | 'debt'
  >('expense');
  const [money, setMoney] = useState<string>('');
  const [desc, setDesc] = useState<string>('');

  const [categoryModal, setCategoryModal] = useState(false);
  const [category, setCategory] = useState<{
    key: string;
    label: string;
    icon?: any;
    image?: React.ReactElement;
  } | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const [modalType, setModalType] = useState<'none' | 'calendar' | 'wallet'>(
    'none'
  );

  const [selectedWallet, setSelectedWallet] = useState<WalletItem>({
    key: 'cash',
    label: 'Chọn ví',
  });

  // Initialize form data from transaction
  useEffect(() => {
    if (transactionDetail) {
      // Set transaction type
      const type = transactionDetail.type === 'INCOME' ? 'income' : 'expense';
      setTransactionType(type);

      // Set amount
      const amount = Math.abs(Number(transactionDetail.amount));
      setMoney(amount ? amount.toString() : '');

      // Set description
      setDesc(transactionDetail.description || '');

      // Set date
      setSelectedDate(new Date(transactionDetail.date));

      // Set category
      if (transactionDetail.category) {
        setCategory({
          key: transactionDetail.category.id,
          label: transactionDetail.category.name,
          image: transactionDetail.category.icon ? (
            <Image
              source={{
                uri: `https://res.cloudinary.com/dpri5hjbx/image/upload/${transactionDetail.category.icon}`,
              }}
              style={{ width: 20, height: 20 }}
              resizeMode='contain'
            />
          ) : undefined,
        });
      }

      // Set wallet
      if (transactionDetail.toWallet) {
        setSelectedWallet({
          key: transactionDetail.toWallet.id,
          label: transactionDetail.toWallet.name,
          logo: transactionDetail.toWallet.icon,
        });
      }
    }
  }, [transactionDetail]);

  // Handle save transaction
  const handleSaveTransaction = async () => {
    if (!transactionDetail || !category) return;

    const amount = parseFloat(money);
    if (!amount) return;

    const updateData = {
      amount: transactionType === 'expense' ? -amount : amount,
      description: desc,
      date: selectedDate.toISOString(),
      categoryId: category.key,
      toWalletId: selectedWallet.key,
      type:
        transactionType === 'income'
          ? 'INCOME'
          : ('EXPENSE' as 'INCOME' | 'EXPENSE'),
    };

    try {
      await updateTransactionMutation.mutateAsync({
        id: transactionDetail.id,
        transactionData: updateData,
      });
      router.back();
    } catch (error) {
      console.error('Update transaction error:', error);
    }
  };

  // Handle delete transaction
  const handleDeleteTransaction = async () => {
    if (!transactionDetail) return;

    try {
      await deleteTransactionMutation.mutateAsync(transactionDetail.id);
      router.back();
    } catch (error) {
      console.error('Delete transaction error:', error);
    }
  };

  if (isLoading) {
    return (
      <View className='flex-1 px-5 bg-neutral'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar title='Chỉnh sửa giao dịch' />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Đang tải dữ liệu...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (!transactionDetail) {
    return (
      <View className='flex-1 px-5 bg-neutral'>
        <SafeAreaView
          className='flex-1'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <AppBar title='Chỉnh sửa giao dịch' />
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Không tìm thấy giao dịch</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Chỉnh sửa giao dịch' />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
        >
          {/* Form */}
          <View className='bg-white p-5 rounded-3xl mt-3 mb-4'>
            <AmountInput
              label='Số tiền'
              required
              placeholder='0đ'
              value={money}
              onChangeText={setMoney}
            />

            {/* Category */}
            <View className='mb-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Danh mục<Text className='text-red-500'>*</Text>
              </Text>
              <TouchableOpacity
                onPress={() => setCategoryModal(true)}
                className='flex-row items-center justify-between h-12 px-3 rounded-2xl bg-white border border-input-outline'
              >
                <View className='flex-row items-center gap-2'>
                  {category?.icon ? (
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
            </View>

            {/* Date */}
            <View className='mb-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Ngày giao dịch
              </Text>
              <TouchableOpacity
                onPress={() => setModalType('calendar')}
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

            {/* Wallet */}
            <View className='mb-4'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Nguồn tiền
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

            {/* Description */}
            <View className='mb-6'>
              <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
                Mô tả
              </Text>
              <TextInput
                placeholder='Nhập mô tả'
                placeholderTextColor='#919EAB'
                className='min-h-12 px-3 rounded-2xl bg-white border border-input-outline text-base'
                value={desc}
                onChangeText={setDesc}
              />
            </View>
          </View>

          <View className='gap-3'>
            <AppButton
              title={
                updateTransactionMutation.isPending
                  ? 'Đang lưu...'
                  : 'Lưu thay đổi'
              }
              onPress={handleSaveTransaction}
              disabled={updateTransactionMutation.isPending}
            />
            <TouchableOpacity
              onPress={handleDeleteTransaction}
              className='py-3 rounded-2xl bg-red-50 border border-red-200 items-center'
              disabled={deleteTransactionMutation.isPending}
            >
              <Text className='text-red-600 font-semibold'>
                {deleteTransactionMutation.isPending
                  ? 'Đang xóa...'
                  : 'Xóa giao dịch'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Modals */}
      <CategoryPickerModal
        visible={categoryModal}
        onClose={() => setCategoryModal(false)}
        onSelect={(key, label, icon, image) => {
          setCategory({ key, label, icon, image });
        }}
        type={transactionType}
      />
      <CalendarPickerModal
        visible={modalType === 'calendar'}
        onClose={() => setModalType('none')}
        onSelect={d => setSelectedDate(d)}
        initialDate={selectedDate}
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
    </View>
  );
};

export default EditTransactionScreen;
