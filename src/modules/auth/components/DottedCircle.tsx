import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

type DottedCircleProps = {
  size?: number;
  strokeColor?: string;
  strokeWidth?: number;
  dotSpacing?: number;
  children?: React.ReactNode;
};

const DottedCircle = ({
  size = 100,
  strokeColor = '#919EAB',
  strokeWidth = 2,
  dotSpacing = 4,
  children,
}: DottedCircleProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <View
      style={{
        width: size,
        height: size,
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill='none'
          strokeDasharray={[1, dotSpacing]}
        />
      </Svg>
      <View style={{ position: 'absolute' }}>{children}</View>
    </View>
  );
};

export default DottedCircle;
