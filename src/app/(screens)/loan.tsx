import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import AppBar from '@/components/common/AppBar';
import SegmentedControl from '@/components/common/SegmentedControl';
import { Svg, Circle, G } from 'react-native-svg';
import { ArrowRight2 } from 'iconsax-react-native';
import { useRouter } from 'expo-router';
import { ERouteTable } from '@/constants/route-table';
import DotDivider from '@/components/common/DotDivider';
import { useLoans } from '@/modules/auth/hooks/useLoans';

const Donut: React.FC<{ total: number; collected: number }> = ({
  total,
  collected,
}) => {
  const size = 120;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const collectedPct = Math.min(Math.max(collected / total, 0), 1);
  const collectedLen = c * collectedPct;

  return (
    <Svg width={size} height={size}>
      <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke='#EDEBFF'
          strokeWidth={stroke}
          fill='none'
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke='#5B6BFE'
          strokeWidth={stroke}
          fill='none'
          strokeDasharray={`${collectedLen}, ${c - collectedLen}`}
          strokeLinecap='round'
        />
      </G>
    </Svg>
  );
};

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View className='bg-white rounded-3xl py-5 mb-4'>
    <Text className='text-primary font-semibold mb-3 px-5'>{title}</Text>
    <DotDivider className='pb-2' />
    {children}
  </View>
);

const Row: React.FC<{ name: string; amount: number; onPress?: () => void }> = ({
  name,
  amount,
  onPress,
}) => (
  <TouchableOpacity
    activeOpacity={0.85}
    className='flex-row items-center justify-between py-1'
    onPress={onPress}
  >
    <Text className='text-primary'>{name}</Text>
    <View className='flex-row items-center gap-2'>
      <Text className='text-primary font-semibold'>
        {amount.toLocaleString('vi-VN')}đ
      </Text>
      <ArrowRight2 size='14' color='#919EAB' />
    </View>
  </TouchableOpacity>
);

const LoanScreen: React.FC = () => {
  const [tab, setTab] = useState<'lend' | 'debt'>('lend');
  const router = useRouter();

  // Initialize loan hooks
  const { getBorrowersSummaryQuery, getLendersSummaryQuery } = useLoans();

  // Get data based on current tab
  const {
    data: borrowersData,
    isLoading: isLoadingBorrowers,
    error: borrowersError,
  } = getBorrowersSummaryQuery;
  const {
    data: lendersData,
    isLoading: isLoadingLenders,
    error: lendersError,
  } = getLendersSummaryQuery;

  // Get current data based on tab
  const currentData = tab === 'lend' ? borrowersData : lendersData;
  const isLoading = tab === 'lend' ? isLoadingBorrowers : isLoadingLenders;
  const error = tab === 'lend' ? borrowersError : lendersError;

  // Extract summary data
  const summary = currentData?.summary;
  const totalLend =
    tab === 'lend'
      ? summary?.totalLentAmount || 0
      : summary?.totalBorrowedAmount || 0;
  const collected =
    tab === 'lend'
      ? summary?.totalCollectedAmount || 0
      : summary?.totalRepaidAmount || 0;
  const toCollect = summary?.totalRemainingDebt || 0;

  // Extract active items data
  const items = useMemo(() => {
    if (tab === 'lend') {
      return currentData?.activeBorrowers || [];
    } else {
      return currentData?.activeLenders || [];
    }
  }, [currentData, tab]);

  // Extract completed items data
  const finishedItems = useMemo(() => {
    if (tab === 'lend') {
      return currentData?.completedBorrowers || [];
    } else {
      return currentData?.completedLenders || [];
    }
  }, [currentData, tab]);

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppBar title='Theo dõi vay nợ' />
        <View className='bg-neutral rounded-[24px] p-2 my-4'>
          <SegmentedControl
            items={[
              { key: 'lend', label: 'Cho vay' },
              { key: 'debt', label: 'Còn nợ' },
            ]}
            value={tab}
            onChange={v => setTab(v as 'lend' | 'debt')}
          />
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 }}
        >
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
          ) : (
            <>
              {/* Stats */}
              <SectionCard title='Thống kê'>
                <View className='flex-row items-center px-5'>
                  <View className='items-center justify-center mr-8'>
                    <Donut total={totalLend} collected={collected} />
                    <View
                      className='absolute items-center justify-center'
                      style={{ left: 0, right: 0 }}
                    >
                      <Text className='text-secondary text-xs'>
                        {tab === 'lend' ? 'Cần thu' : 'Cần trả'}
                      </Text>
                      <Text className='font-bold text-[#F44336]'>
                        {toCollect.toLocaleString('vi-VN')}đ
                      </Text>
                    </View>
                  </View>
                  <View className='gap-3'>
                    <View className='flex-row items-center gap-2'>
                      <View
                        style={{
                          width: 16,
                          height: 16,
                          backgroundColor: '#E4EBFF',
                          borderRadius: 6,
                        }}
                      />
                      <View>
                        <Text className='text-secondary text-xs'>
                          {tab === 'lend' ? 'Tổng cho vay' : 'Tổng đã vay'}
                        </Text>
                        <Text className='text-primary font-semibold'>
                          {totalLend.toLocaleString('vi-VN')}đ
                        </Text>
                      </View>
                    </View>
                    <View className='flex-row items-center gap-2'>
                      <View
                        style={{
                          width: 16,
                          height: 16,
                          backgroundColor: '#5070FF',
                          borderRadius: 6,
                        }}
                      />
                      <View>
                        <Text className='text-secondary text-xs'>
                          {tab === 'lend' ? 'Đã thu' : 'Đã trả'}
                        </Text>
                        <Text className='text-primary font-semibold'>
                          {collected.toLocaleString('vi-VN')}đ
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </SectionCard>

              <SectionCard
                title={
                  tab === 'lend' ? 'Các khoản cho vay' : 'Các khoản còn nợ'
                }
              >
                {items.map((i: any, index: number) => (
                  <View className='px-5' key={i.id}>
                    <Row
                      name={i.name}
                      amount={
                        tab === 'lend'
                          ? i.totalLentAmount
                          : i.totalBorrowedAmount
                      }
                      onPress={() =>
                        router.push({
                          pathname: ERouteTable.LOAN_DETAIL,
                          params: { name: i.name, tab, id: i.id },
                        })
                      }
                    />
                    {index < items.length - 1 && <DotDivider />}
                  </View>
                ))}
              </SectionCard>

              <SectionCard title='Đã hoàn thành'>
                {finishedItems.map((i: any, index: number) => (
                  <View className='px-5' key={i.id}>
                    <Row
                      name={i.name}
                      amount={
                        tab === 'lend'
                          ? i.totalCollectedAmount
                          : i.totalRepaidAmount
                      }
                      onPress={() =>
                        router.push({
                          pathname: ERouteTable.LOAN_DETAIL,
                          params: { name: i.name, tab, id: i.id },
                        })
                      }
                    />
                    {index < finishedItems.length - 1 && <DotDivider />}
                  </View>
                ))}
              </SectionCard>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default LoanScreen;
