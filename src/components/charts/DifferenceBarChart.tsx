import React, { useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export type DifferenceBar = {
  label: string;
  income: number;
  expense: number;
};

type Props = {
  data: DifferenceBar[];
  activeIndex: number | null;
  onBarPress: (index: number) => void;
  yMax?: number;
  yMin?: number;
  yStep?: number;
};

const CHART_HEIGHT = 180;
const LEFT_AXIS_WIDTH = 32;
const X_LABEL_HEIGHT = 18;
const BAR_GAP = 5;

function formatMillions(n: number): string {
  return String(Math.round(n / 1_000_000));
}

const DifferenceBarChart: React.FC<Props> = ({
  data,
  activeIndex,
  onBarPress,
  yMax,
  yMin,
  yStep,
}) => {
  const { maxValue } = useMemo(() => {
    const incomeValues = data.map(d => d.income);
    const expenseValues = data.map(d => d.expense);
    return {
      maxValue: Math.max(...incomeValues, ...expenseValues),
    };
  }, [data]);

  const { chartMax, chartMin, step } = useMemo(() => {
    const max = yMax || maxValue;
    const min = yMin || -max;
    const stepSize = yStep || max / 2;
    return { chartMax: max, chartMin: min, step: stepSize };
  }, [maxValue, yMax, yMin, yStep]);

  const ticks = useMemo(() => {
    return [-chartMax, -chartMax / 2, 0, chartMax / 2, chartMax];
  }, [chartMax]);

  return (
    <View className='w-full'>
      <View className='mb-5'>
        <Text className='text-[10px] text-secondary'>Triệu</Text>
      </View>

      <View className='relative w-full' style={{ height: CHART_HEIGHT }}>
        {/* Grid lines */}
        {ticks.map((t, i) => {
          const plotHeight = CHART_HEIGHT - X_LABEL_HEIGHT;
          const zeroPosition = plotHeight / 2;
          const top = zeroPosition - (t / chartMax) * (plotHeight / 2);
          return (
            <View
              key={`grid-${i}`}
              style={{
                position: 'absolute',
                left: LEFT_AXIS_WIDTH,
                right: 0,
                top,
              }}
            >
              <View
                className={`w-full ${t === 0 ? 'bg-[#637381]' : 'bg-[#EFEFF5]'}`}
                style={{ height: t === 0 ? 1 : 1 }}
              />
            </View>
          );
        })}

        {/* Y-axis labels */}
        {ticks.map((t, i) => {
          const plotHeight = CHART_HEIGHT - X_LABEL_HEIGHT;
          const zeroPosition = plotHeight / 2;
          const top = zeroPosition - (t / chartMax) * (plotHeight / 2) - 7;
          return (
            <Text
              key={`ylabel-${i}`}
              className='text-[10px] text-secondary absolute left-0'
              style={{ top }}
            >
              {formatMillions(t)}
            </Text>
          );
        })}

        {/* Bars */}
        <BarsAndLabels
          data={data}
          activeIndex={activeIndex}
          onBarPress={onBarPress}
          chartMax={chartMax}
          chartMin={chartMin}
        />
      </View>
    </View>
  );
};

export default DifferenceBarChart;

const BarsAndLabels: React.FC<{
  data: DifferenceBar[];
  activeIndex: number | null;
  onBarPress: (index: number) => void;
  chartMax: number;
  chartMin: number;
}> = ({ data, activeIndex, onBarPress, chartMax }) => {
  const [plotWidth, setPlotWidth] = useState<number>(0);

  const { barWidth, containerHeight } = useMemo(() => {
    const width = Math.max(0, plotWidth);
    const n = data.length;
    const totalGaps = BAR_GAP * Math.max(0, n - 1);
    const computedBarWidth = n > 0 ? (width - totalGaps) / n : 0;
    const height = CHART_HEIGHT - X_LABEL_HEIGHT;
    return { barWidth: Math.max(2, computedBarWidth), containerHeight: height };
  }, [plotWidth, data.length]);

  return (
    <>
      <View
        className='absolute right-0'
        style={{ left: LEFT_AXIS_WIDTH, bottom: X_LABEL_HEIGHT, top: 0 }}
        onLayout={e => setPlotWidth(e.nativeEvent.layout.width)}
      >
        <View
          className='flex-row items-center'
          style={{ height: containerHeight }}
        >
          {data.map((item, index) => {
            const incomeHeight = Math.max(
              6,
              (item.income / chartMax) * (containerHeight / 2)
            );
            const expenseHeight = Math.max(
              6,
              (item.expense / chartMax) * (containerHeight / 2)
            );
            const isActive = index === activeIndex;

            return (
              <View
                key={item.label}
                className='items-center'
                style={{
                  width: barWidth,
                  marginRight: index < data.length - 1 ? BAR_GAP : 0,
                  height: containerHeight,
                }}
              >
                {/* Top half for income */}
                <View
                  className='justify-end items-center'
                  style={{ height: containerHeight / 2 }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onBarPress(index)}
                    className={`${isActive ? 'bg-[#0F9754]' : 'bg-[#C3F9DE]'} rounded-2xl`}
                    style={{ height: incomeHeight, width: barWidth }}
                  />
                </View>

                {/* Bottom half for expense */}
                <View
                  className='justify-start items-center'
                  style={{ height: containerHeight / 2 }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onBarPress(index)}
                    className={`${isActive ? 'bg-[#FF9500]' : 'bg-[#FFD4A3]'} rounded-2xl`}
                    style={{ height: expenseHeight, width: barWidth }}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Tooltip */}
      {activeIndex !== null &&
        activeIndex >= 0 &&
        activeIndex < data.length &&
        (() => {
          const item = data[activeIndex];
          const tooltipWidth = 120;
          const plotLeft = LEFT_AXIS_WIDTH;
          const plotRight = LEFT_AXIS_WIDTH + Math.max(0, plotWidth);
          const barLeft = LEFT_AXIS_WIDTH + activeIndex * (barWidth + BAR_GAP);
          const barRight = barLeft + barWidth;

          let x = barRight + 6;
          if (x + tooltipWidth > plotRight) {
            x = barLeft - 6 - tooltipWidth;
          }
          x = Math.max(plotLeft, Math.min(x, plotRight - tooltipWidth));

          const y = containerHeight / 2 - 12;

          return (
            <View
              pointerEvents='none'
              style={{ position: 'absolute', left: x, top: y }}
            >
              <View
                className='bg-black/80 px-2 py-1 rounded-xl'
                style={{ width: tooltipWidth }}
              >
                <Text numberOfLines={2} className='text-white text-[10px]'>
                  Thu: {item.income.toLocaleString('vi-VN')}đ{'\n'}
                  Chi: {item.expense.toLocaleString('vi-VN')}đ
                </Text>
              </View>
            </View>
          );
        })()}

      {/* X labels */}
      <View
        className='absolute right-0 flex-row'
        style={{ left: LEFT_AXIS_WIDTH, bottom: -15 }}
      >
        {data.map((item, index) => (
          <View
            key={`xlabel-${item.label}`}
            className='items-center'
            style={{
              width: barWidth,
              marginRight: index < data.length - 1 ? BAR_GAP : 0,
            }}
          >
            <Text className='text-[10px] text-secondary'>{item.label}</Text>
          </View>
        ))}
      </View>
    </>
  );
};
