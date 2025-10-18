import { ArrowUp } from 'iconsax-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export type Period = 'month' | 'year';

type Props = {
  title: string;
  totalLabel?: string;
  totalValue?: string;
  subText?: string;
  totalValueColor?: string;
  changeText?: string;
  changeTint?: 'up' | 'down' | 'neutral';
  period: Period;
  onChangePeriod: (p: Period) => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  // Controls header tint background: expense (red), income (green), diff (neutral)
  headerTint?: 'expense' | 'income' | 'diff';
  // If provided, override header background color
  headerBgColor?: string;
  // Optional: restrict which period tabs to show (defaults to all)
  periods?: Period[];
  // Layout of the period selector, default vertical for existing screens
  periodLayout?: 'vertical' | 'horizontal';
};

const PERIOD_LABEL: Record<Period, string> = {
  month: 'Tháng',
  year: 'Năm',
};

const AnalyticsChartCard: React.FC<Props> = ({
  title,
  totalLabel,
  totalValue,
  subText,
  totalValueColor,
  changeText,
  changeTint = 'neutral',
  period,
  onChangePeriod,
  children,
  footer,
  headerTint = 'diff',
  headerBgColor,
  periods,
  periodLayout = 'vertical',
}) => {
  const tintBg = headerBgColor
    ? headerBgColor
    : headerTint === 'income'
      ? '#0F975414'
      : headerTint === 'expense'
        ? '#FFA90314'
        : '#FF980014';
  return (
    <View className='mt-4 rounded-[28] bg-white p-3'>
      {/* Header */}
      <View className='rounded-[24] p-5' style={{ backgroundColor: tintBg }}>
        <View className='flex-row items-start justify-between'>
          <View className='flex-1 pr-3'>
            <Text className='text-secondary text-sx font-semibold'>
              {title}
            </Text>
            {subText ? (
              <Text className='text-secondary text-[12px] mt-1'>{subText}</Text>
            ) : null}
            {totalValue ? (
              <Text
                className='text-2xl font-semibold mt-1'
                style={{ color: totalValueColor || '#212B36' }}
              >
                {totalValue}
              </Text>
            ) : null}
            {!!changeText && (
              <View
                className='mt-2 px-2 py-1 gap-2 rounded-xl flex-row items-center'
                style={{
                  backgroundColor:
                    changeTint === 'up'
                      ? '#E7F6EC'
                      : changeTint === 'down'
                        ? '#FFE4E4'
                        : '#F1F0FA',
                }}
              >
                <ArrowUp
                  size='10'
                  color={
                    changeTint === 'up'
                      ? '#22C55E'
                      : changeTint === 'down'
                        ? '#E84343'
                        : '#637381'
                  }
                />
                <Text
                  className='text-[12px]'
                  style={{
                    color:
                      changeTint === 'up'
                        ? '#22C55E'
                        : changeTint === 'down'
                          ? '#E84343'
                          : '#637381',
                  }}
                >
                  {changeText}
                </Text>
              </View>
            )}
          </View>
          {/* Period selector */}
          {periodLayout === 'horizontal' ? (
            <View className='flex-row items-center gap-2'>
              {(periods && periods.length > 0
                ? periods
                : (Object.keys(PERIOD_LABEL) as Period[])
              ).map(key => {
                const active = key === period;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => onChangePeriod(key)}
                    activeOpacity={0.9}
                    className='px-3 py-1 rounded-xl'
                    style={{ backgroundColor: active ? '#111827' : '#E5E7EB' }}
                  >
                    <Text
                      className={`text-[12px] font-medium ${
                        active ? 'text-white' : 'text-primary'
                      }`}
                    >
                      {PERIOD_LABEL[key].toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View className='items-end justify-center'>
              <View className='rounded-2xl p-1'>
                {(periods && periods.length > 0
                  ? periods
                  : (Object.keys(PERIOD_LABEL) as Period[])
                ).map(key => {
                  const active = key === period;
                  return (
                    <TouchableOpacity
                      key={key}
                      onPress={() => onChangePeriod(key)}
                      activeOpacity={0.9}
                      className='px-3 py-1 rounded-xl items-center'
                      style={{
                        backgroundColor: active ? '#111827' : 'transparent',
                      }}
                    >
                      <Text
                        className={`text-[12px] font-medium ${
                          active ? 'text-white' : 'text-secondary'
                        }`}
                      >
                        {PERIOD_LABEL[key].toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </View>

      <View className='h-3' />
      {/* Chart content */}
      {children}
      {footer ? (
        <>
          <View className='h-3' />
          {footer}
        </>
      ) : null}
    </View>
  );
};

export default AnalyticsChartCard;
