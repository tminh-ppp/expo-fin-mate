import React from 'react';
import { Text, TouchableOpacity, View, ViewStyle } from 'react-native';

export type SegmentItem<K extends string> = {
  key: K;
  label: string;
};

type Props<K extends string> = {
  items: Array<SegmentItem<K>>;
  value: K;
  onChange: (v: K) => void;
  containerStyle?: ViewStyle;
};

function SegmentedControl<K extends string>({
  items,
  value,
  onChange,
  containerStyle,
}: Props<K>) {
  return (
    <View
      className='bg-[#0F975414] rounded-2xl p-1 mb-2 mt-6 flex-row'
      style={containerStyle}
    >
      {items.map(it => {
        const active = it.key === value;
        return (
          <TouchableOpacity
            key={it.key}
            activeOpacity={0.9}
            onPress={() => onChange(it.key)}
            className='flex-1 items-center py-2 rounded-2xl'
            style={{ backgroundColor: active ? '#FFFFFF' : 'transparent' }}
          >
            <Text
              className={`${
                active
                  ? 'text-primary-main font-medium'
                  : 'text-secondary font-normal'
              } text-[14px]`}
            >
              {it.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default SegmentedControl;
