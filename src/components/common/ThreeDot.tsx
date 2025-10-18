import Svg, { Circle } from 'react-native-svg';

export const ThreeDot = () => (
  <Svg width={20} height={8} viewBox='0 0 24 8' fill='none'>
    <Circle
      cx='4'
      cy='4'
      r={2}
      stroke='#637381'
      strokeWidth={1.5}
      fill='white'
    />
    <Circle
      cx='12'
      cy='4'
      r={2}
      stroke='#637381'
      strokeWidth={1.5}
      fill='white'
    />
    <Circle
      cx='20'
      cy='4'
      r={2}
      stroke='#637381'
      strokeWidth={1.5}
      fill='white'
    />
  </Svg>
);
