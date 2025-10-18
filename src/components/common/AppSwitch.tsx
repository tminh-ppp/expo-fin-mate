import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

type Props = {
  value: boolean;
  onValueChange?: (next: boolean) => void;
  width?: number;
  height?: number;
  trackOnColor?: string;
  trackOffColor?: string;
  thumbColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const AppSwitch: React.FC<Props> = ({
  value,
  onValueChange,
  width = 44,
  height = 26,
  trackOnColor = '#0F9754',
  trackOffColor = '#DADBE7',
  thumbColor = '#FFFFFF',
  disabled = false,
  style,
}) => {
  const radius = useMemo(() => Math.round(height / 2), [height]);
  const padding = 2;
  const knobSize = height - padding * 2;
  const travel = width - knobSize - padding * 2;

  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 160,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [value, anim]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travel],
  });
  const backgroundColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [trackOffColor, trackOnColor],
  });

  return (
    <Pressable
      accessibilityRole='switch'
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange && onValueChange(!value)}
      style={({ pressed }) => [
        {
          opacity: disabled ? 0.6 : pressed ? 0.9 : 1,
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          width,
          height,
          borderRadius: radius,
          backgroundColor: backgroundColor as any,
          padding: padding,
        }}
      >
        <Animated.View
          style={{
            width: knobSize,
            height: knobSize,
            borderRadius: knobSize / 2,
            backgroundColor: thumbColor,
            transform: [{ translateX }],
            shadowColor: '#000',
            shadowOpacity: 0.12,
            shadowRadius: 2,
            shadowOffset: { width: 0, height: 1 },
            elevation: 1,
          }}
        />
      </Animated.View>
    </Pressable>
  );
};

export default AppSwitch;
