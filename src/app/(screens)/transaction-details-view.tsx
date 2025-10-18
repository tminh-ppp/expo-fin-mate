import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import DotDivider from '@/components/common/DotDivider';
import IcCashOut from '@/components/icons/IcCashOut';
import { images } from '@/constants';
import { MoneyRecive, MoneySend } from 'iconsax-react-native';
import IcWallet2 from '@/components/icons/IcWallet2';
import { useTransactions } from '@/modules/auth/hooks/useTransactions';

const TransactionDetailsViewScreen = () => {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { transactionId } = params;

  const { getTransactionByIdQuery, deleteTransactionMutation } =
    useTransactions();
  const { data: transactionDetail, isLoading } = getTransactionByIdQuery(
    String(transactionId)
  );

  // Sử dụng data từ BE
  const parsedAmount = transactionDetail ? Number(transactionDetail.amount) : 0;
  const isNegative = transactionDetail?.type === 'EXPENSE';

  // Format date từ BE
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const time = date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const dateFormatted = date.toLocaleDateString('vi-VN');
    return `${time} ${dateFormatted}`;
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
      <ImageBackground source={images.bgMain} className='flex-1 px-5'>
        <SafeAreaView
          className='flex-1 mt-16'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <View className='flex-row items-center justify-between mt-1 px-4'>
            <Image
              source={images.logoBlack}
              style={{ width: 130, height: 28 }}
              resizeMode='contain'
            />
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text className='text-primary text-sm font-semibold'>Xong</Text>
            </TouchableOpacity>
          </View>
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Đang tải dữ liệu...</Text>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  if (!transactionDetail) {
    return (
      <ImageBackground source={images.bgMain} className='flex-1 px-5'>
        <SafeAreaView
          className='flex-1 mt-16'
          style={{ paddingTop: StatusBar.currentHeight }}
        >
          <View className='flex-row items-center justify-between mt-1 px-4'>
            <Image
              source={images.logoBlack}
              style={{ width: 130, height: 28 }}
              resizeMode='contain'
            />
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text className='text-primary text-sm font-semibold'>Xong</Text>
            </TouchableOpacity>
          </View>
          <View className='flex-1 items-center justify-center'>
            <Text className='text-secondary'>Không tìm thấy giao dịch</Text>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground source={images.bgMain} className='flex-1 px-5'>
      <SafeAreaView
        className='flex-1 mt-16'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        {/* Custom header with logo and Done button */}
        <View className='flex-row items-center justify-between mt-1 px-4'>
          <Image
            source={images.logoBlack}
            style={{ width: 130, height: 28 }}
            resizeMode='contain'
          />
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text className='text-primary text-sm font-semibold'>Xong</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          className='flex-1 pt-8'
          showsVerticalScrollIndicator={false}
        >
          <View className='bg-white rounded-[32] py-6 shadow-sm relative overflow-visible'>
            <View className='flex-row items-center justify-start pb-6'>
              {/* Sign bubble */}
              <View className='items-center justify-center pl-6 pr-2'>
                {isNegative ? (
                  <MoneySend size='40' color='#EC38BC' variant='Bold' />
                ) : (
                  <MoneyRecive size='40' color='#0F9754' variant='Bold' />
                )}
              </View>
              {/* Category label with icon */}
              <View className='flex-row items-center gap-2'>
                <View>
                  <Text
                    style={{ color: isNegative ? '#EC38BC' : '#0F9754' }}
                    className='text-xl font-semibold'
                  >
                    {transactionDetail.type === 'EXPENSE'
                      ? 'Chi tiêu'
                      : 'Thu nhập'}
                  </Text>
                  <Text className='text-xl font-bold text-primary'>
                    {(transactionDetail.type === 'INCOME' ? '+' : '-') +
                      parsedAmount.toLocaleString('vi-VN')}
                    đ
                  </Text>
                </View>
              </View>
            </View>
            <View
              style={{ height: 1, backgroundColor: '#ECEFF3', zIndex: 0 }}
            />
            <View className='mt-4'>
              <View className='flex-row items-center justify-between bg-white py-3 px-5'>
                <Text className='text-secondary text-sm'>Nguồn tiền</Text>
                <View className='flex-row items-center gap-2'>
                  {transactionDetail?.toWallet?.icon ||
                  transactionDetail?.fromWallet?.icon ? (
                    <Image
                      source={{
                        uri:
                          transactionDetail?.toWallet?.icon ||
                          transactionDetail?.fromWallet?.icon,
                      }}
                      className='w-4 h-4'
                      resizeMode='contain'
                    />
                  ) : (
                    <IcWallet2 />
                  )}
                  <Text className='text-primary text-sm font-semibold'>
                    {transactionDetail.toWallet?.name ||
                      transactionDetail?.fromWallet?.name ||
                      'Không xác định'}
                  </Text>
                </View>
              </View>
              {/* Middle divider with side notches */}
              <View
                style={{
                  position: 'absolute',
                  left: -8,
                  top: 45,
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: '#E7E3FF',
                  borderWidth: 1,
                  borderColor: '#ECEFF3',
                  zIndex: 2,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  right: -8,
                  top: 45,
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: '#E7E3FF',
                  borderWidth: 1,
                  borderColor: '#ECEFF3',
                  zIndex: 2,
                }}
              />

              <DotDivider className='' />
              <View className='flex-row items-center justify-between bg-white py-3 px-5'>
                <Text className='text-secondary text-sm'>Thời gian</Text>
                <Text className='text-primary text-sm font-semibold'>
                  {formatDate(transactionDetail.date)}
                </Text>
              </View>

              <View
                style={{
                  height: 1,
                  backgroundColor: '#ECEFF3',
                  zIndex: 0,
                  marginHorizontal: 20,
                }}
              />
              <View className='flex-row items-center justify-between bg-white py-3 px-5'>
                <Text className='text-secondary text-sm'>Danh mục</Text>
                <View className='flex-row items-center gap-2'>
                  {transactionDetail.category?.icon ? (
                    <Image
                      source={{
                        uri: `https://res.cloudinary.com/dpri5hjbx/image/upload/${transactionDetail.category.icon}`,
                      }}
                      className='w-4 h-4'
                      resizeMode='contain'
                    />
                  ) : (
                    <IcCashOut />
                  )}
                  <Text className='text-primary text-sm font-semibold'>
                    {transactionDetail.category?.name || 'Không xác định'}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  height: 1,
                  backgroundColor: '#ECEFF3',
                  zIndex: 0,
                  marginHorizontal: 20,
                }}
              />
              <View className='flex-row items-center justify-between bg-white py-3 px-5'>
                <Text className='text-secondary text-sm'>Mô tả</Text>
                <Text className='text-primary'>
                  {transactionDetail.description || '—'}
                </Text>
              </View>
            </View>
          </View>

          {/* <View className="h-20" /> */}
          <View className='flex-row items-center gap-3 mt-6'>
            <TouchableOpacity
              className='flex-1 py-3 rounded-xl bg-neutral border border-[#919EAB52] items-center'
              onPress={handleDeleteTransaction}
              disabled={deleteTransactionMutation.isPending}
            >
              <Text className='text-primary'>
                {deleteTransactionMutation.isPending ? 'Đang xóa...' : 'Xóa'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-1 py-3 rounded-xl bg-black items-center'
              onPress={() =>
                router.push({
                  pathname: '/(screens)/edit-transaction',
                  params: {
                    transactionId: transactionDetail.id,
                  },
                })
              }
            >
              <Text className='text-white'>Chỉnh sửa</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default TransactionDetailsViewScreen;
