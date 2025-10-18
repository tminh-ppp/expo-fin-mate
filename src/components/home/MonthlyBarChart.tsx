import React, { useMemo, useState } from 'react';
import { Text, TouchableOpacity, View, ViewStyle } from 'react-native';

export type MonthlyBar = {
  label: string;
  value: number;
};

type Props = {
  data: MonthlyBar[];
  activeIndex: number | null;
  onBarPress: (index: number) => void;
  yMax?: number;
  yStep?: number;
  containerStyles?: ViewStyle;
};

const CHART_HEIGHT = 180;
const LEFT_AXIS_WIDTH = 32;
const X_LABEL_HEIGHT = 18;
const BAR_GAP = 5;

function getNiceMax(value: number): number {
  // Determine appropriate step size based on value magnitude
  let step: number;

  if (value < 100_000) {
    // For values < 100k, use 10k steps
    step = 10_000;
  } else if (value < 500_000) {
    // For values < 500k, use 50k steps
    step = 50_000;
  } else if (value < 1_000_000) {
    // For values < 1M, use 100k steps
    step = 100_000;
  } else if (value < 5_000_000) {
    // For values < 5M, use 500k steps
    step = 500_000;
  } else if (value < 10_000_000) {
    // For values < 10M, use 1M steps
    step = 1_000_000;
  } else if (value < 50_000_000) {
    // For values < 50M, use 5M steps
    step = 5_000_000;
  } else {
    // For larger values, use 10M steps
    step = 10_000_000;
  }

  // Calculate nice max with 4-5 ticks
  const niceMax = Math.ceil(value / step) * step;
  return Math.max(step * 4, niceMax);
}

function formatMillions(n: number): string {
  if (n >= 1_000_000) {
    return String(Math.round(n / 1_000_000));
  } else if (n >= 1_000) {
    return String(Math.round(n / 1_000)) + 'k';
  } else {
    return String(Math.round(n));
  }
}

const MonthlyBarChart: React.FC<Props> = ({
  data,
  activeIndex,
  onBarPress,
  yMax,
  yStep,
  containerStyles,
}) => {
  const maxValue = useMemo(
    () => Math.max(1, ...data.map(d => d.value)),
    [data]
  );
  const niceMax = useMemo(
    () => (yMax ? yMax : getNiceMax(maxValue)),
    [maxValue, yMax]
  );
  const ticks = useMemo(() => {
    const step = yStep ? yStep : niceMax / 4;
    return [0, step, step * 2, step * 3, step * 4];
  }, [niceMax, yStep]);

  const unitLabel = useMemo(() => {
    if (niceMax >= 1_000_000) {
      return 'Triệu';
    } else if (niceMax >= 1_000) {
      return 'Nghìn';
    } else {
      return 'VNĐ';
    }
  }, [niceMax]);

  return (
    <View className='w-full' style={containerStyles}>
      <View className='mb-5'>
        <Text className='text-[10px] text-secondary'>{unitLabel}</Text>
      </View>

      <View className='relative w-full' style={{ height: CHART_HEIGHT }}>
        {ticks.map((t, i) => {
          const plotHeight = CHART_HEIGHT - X_LABEL_HEIGHT;
          const top = plotHeight - (t / niceMax) * plotHeight;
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
                className={`w-full ${i === 0 ? 'bg-[#637381]' : 'bg-[#EFEFF5]'}`}
                style={{ height: i === 0 ? 1 : 1 }}
              />
            </View>
          );
        })}

        {ticks.map((t, i) => {
          const plotHeight = CHART_HEIGHT - X_LABEL_HEIGHT;
          const top = plotHeight - (t / niceMax) * plotHeight - 7;
          return (
            <Text
              key={`ylabel-${i}`}
              className='text-[10px] text-secondary absolute left-2'
              style={{ top }}
            >
              {formatMillions(t)}
            </Text>
          );
        })}

        {/* Plot/bars area */}
        <BarsAndLabels
          data={data}
          activeIndex={activeIndex}
          onBarPress={onBarPress}
          niceMax={niceMax}
        />
      </View>
    </View>
  );
};

export default MonthlyBarChart;

// Internal sub-component to keep main render tidy
const BarsAndLabels: React.FC<{
  data: MonthlyBar[];
  activeIndex: number | null;
  onBarPress: (index: number) => void;
  niceMax: number;
}> = ({ data, activeIndex, onBarPress, niceMax }) => {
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
          className='flex-row items-end'
          style={{ height: containerHeight }}
        >
          {data.map((item, index) => {
            const height = Math.max(
              6,
              (item.value / niceMax) * (containerHeight - 8)
            );
            const isActive = index === activeIndex;
            return (
              <View
                key={item.label}
                className='items-center'
                style={{
                  width: barWidth,
                  marginRight: index < data.length - 1 ? BAR_GAP : 0,
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => onBarPress(index)}
                  className={`${isActive ? 'bg-[#0F9754]' : 'bg-[#FFA903]'} rounded-2xl`}
                  style={{ height, width: barWidth }}
                />
              </View>
            );
          })}
        </View>
      </View>

      {/* Side tooltip for the active bar */}
      {activeIndex !== null &&
        activeIndex >= 0 &&
        activeIndex < data.length &&
        (() => {
          const item = data[activeIndex];
          const height = Math.max(
            6,
            (item.value / niceMax) * (containerHeight - 8)
          );
          const tooltipWidth = 90;
          const plotLeft = LEFT_AXIS_WIDTH;
          const plotRight = LEFT_AXIS_WIDTH + Math.max(0, plotWidth);
          const barLeft = LEFT_AXIS_WIDTH + activeIndex * (barWidth + BAR_GAP);
          const barRight = barLeft + barWidth;
          // Prefer right side; if not enough room, flip to left
          let x = barRight + 6;
          if (x + tooltipWidth > plotRight) {
            x = barLeft - 6 - tooltipWidth;
          }
          // Clamp within plot horizontally
          x = Math.max(plotLeft, Math.min(x, plotRight - tooltipWidth));
          const y = CHART_HEIGHT - X_LABEL_HEIGHT - height + height / 2 - 12; // center vertically
          return (
            <View
              pointerEvents='none'
              style={{ position: 'absolute', left: x, top: y }}
            >
              <View
                className='bg-black/80 px-2 py-1 rounded-xl'
                style={{ width: tooltipWidth }}
              >
                <Text numberOfLines={1} className='text-white text-[10px]'>
                  {item.value.toLocaleString('vi-VN')}đ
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
