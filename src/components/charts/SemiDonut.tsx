import React from 'react';
import {
  Svg,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
  Rect,
  G,
  Circle,
  Mask,
} from 'react-native-svg';

export type SemiDonutProps = {
  size?: number;
  stroke?: number;
  total: number;
  value?: number;
  collected?: number;
  trackColor?: string;
  progressColor?: string;
  progressStartColor?: string;
  showKnob?: boolean;
  knobScale?: number; // multiply by stroke to get radius
  knobColor?: string;
};

const SemiDonut: React.FC<SemiDonutProps> = ({
  size = 208,
  stroke = 18,
  total,
  value,
  collected,
  trackColor = '#E9EEFF',
  progressColor = '#0F9754',
  progressStartColor = '#5F8BFF',
}) => {
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const v =
    typeof value === 'number'
      ? value
      : typeof collected === 'number'
        ? collected
        : 0;
  const pct = total > 0 ? Math.min(Math.max(v / total, 0), 1) : 0;
  const c = 2 * Math.PI * r;
  const half = c / 2;
  const progressLen = half * pct;

  // end knob position (for visual finesse)
  const angle = Math.PI * (1 - pct); // pi -> 0
  const knobX = cx + r * Math.cos(angle);
  const knobY = cy + r * Math.sin(angle);

  const clipH = size / 2 + stroke / 2 + 2; // a bit extra to avoid clipping caps

  return (
    <Svg width={size} height={clipH} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id='sd_grad' x1='0' y1='0' x2='1' y2='0'>
          <Stop offset='0%' stopColor={progressColor} />
          <Stop offset='100%' stopColor={progressStartColor} />
        </LinearGradient>
        <ClipPath id='half'>
          <Rect x='0' y='0' width={size} height={clipH} />
        </ClipPath>
      </Defs>
      <G rotation={-180} origin={`${cx}, ${cy}`}>
        {/* Track */}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={trackColor}
          strokeWidth={stroke}
          fill='none'
          strokeDasharray={`${half}, ${half}`}
          strokeLinecap='round'
        />

        {/* Progress */}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke='url(#sd_grad)'
          strokeWidth={stroke}
          fill='none'
          strokeDasharray={`${progressLen}, ${c}`}
          strokeLinecap='round'
        />
      </G>
    </Svg>
  );
};

export default SemiDonut;
