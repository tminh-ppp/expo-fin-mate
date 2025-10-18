import React, { useEffect } from 'react';
import { Text, TouchableOpacity, View, ViewStyle } from 'react-native';

export type ToastType = 'success' | 'error' | 'warning';

export type ToastProps = {
  visible: boolean;
  type?: ToastType;
  message: string;
  onClose?: () => void;
  autoHideMs?: number;
  style?: ViewStyle;
};

const typeStyles: Record<
  ToastType,
  { bg: string; fg: string; badgeBg: string; badgeFg: string; icon: string }
> = {
  success: {
    bg: '#FFFFFF',
    fg: '#212B36',
    badgeBg: '#E9F9EF',
    badgeFg: '#21C45D',
    icon: '✓',
  },
  error: {
    bg: '#FFFFFF',
    fg: '#212B36',
    badgeBg: '#FDECEC',
    badgeFg: '#F44336',
    icon: '!',
  },
  warning: {
    bg: '#FFFFFF',
    fg: '#212B36',
    badgeBg: '#FFF6E5',
    badgeFg: '#FF9800',
    icon: '!',
  },
};

const Toast: React.FC<ToastProps> = ({
  visible,
  type = 'success',
  message,
  onClose,
  autoHideMs = 2500,
  style,
}) => {
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => onClose?.(), autoHideMs);
    return () => clearTimeout(t);
  }, [visible, autoHideMs, onClose]);

  if (!visible) return null;

  const t = typeStyles[type];

  return (
    <View
      className='absolute left-5 right-5 bottom-6 rounded-2xl px-4 py-3 flex-row items-center justify-between shadow'
      style={[{ backgroundColor: t.bg }, style]}
    >
      <View className='flex-row items-center gap-2'>
        <View
          className='w-6 h-6 rounded-full items-center justify-center'
          style={{ backgroundColor: t.badgeBg }}
        >
          <Text style={{ color: t.badgeFg, fontWeight: '700' }}>{t.icon}</Text>
        </View>
        <Text className='text-primary font-medium' style={{ color: t.fg }}>
          {message}
        </Text>
      </View>
      {onClose ? (
        <TouchableOpacity onPress={onClose}>
          <Text className='text-secondary'>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default Toast;
