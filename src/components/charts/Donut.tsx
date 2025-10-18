import React from 'react';
import { Svg, Circle, G } from 'react-native-svg';

export type DonutProps = {
  size?: number;
  stroke?: number;
  total: number;
  value?: number;
  collected?: number;
  trackColor?: string;
  progressColor?: string;
};

const Donut: React.FC<DonutProps> = ({
  size = 130,
  stroke = 16,
  total,
  value,
  collected,
  trackColor = '#C3F9DE',
  progressColor = '#FFA903',
}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v =
    typeof value === 'number'
      ? value
      : typeof collected === 'number'
        ? collected
        : 0;
  const pct = total > 0 ? Math.min(Math.max(v / total, 0), 1) : 0;
  const len = c * pct;

  return (
    <Svg width={size} height={size}>
      <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor}
          strokeWidth={stroke}
          fill='none'
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={progressColor}
          strokeWidth={stroke}
          fill='none'
          strokeDasharray={`${len}, ${c - len}`}
          strokeLinecap='round'
        />
      </G>
    </Svg>
  );
};

export default Donut;
