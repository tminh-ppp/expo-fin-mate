import React from 'react';
import { View, ViewStyle } from 'react-native';

type Props = {
  count?: number;
  color?: string;
  height?: number;
  gap?: number;
  style?: ViewStyle;
  className?: string;
};

const DotDivider: React.FC<Props> = ({
  count = 50,
  color = '#ECEFF3',
  height = 1,
  gap = 2,
  style,
  className = '',
}) => {
  return (
    <View
      className={`flex-row justify-between my-2 ${className}`}
      style={style}
    >
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height,
            borderRadius: height / 2,
            backgroundColor: color,
            marginHorizontal: gap / 2,
          }}
        />
      ))}
    </View>
  );
};

export default DotDivider;
