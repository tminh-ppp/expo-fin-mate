import React, { useState, useEffect } from 'react';
import { TextInput, TextInputProps, View, Text } from 'react-native';
import { formatCurrencyToVND } from '@/utils/utils';

type AmountInputProps = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  label?: string;
  error?: string;
  required?: boolean;
  value: string;
  onChangeText: (value: string) => void;
};

const AmountInput: React.FC<AmountInputProps> = ({
  label,
  error,
  required,
  value,
  onChangeText,
  ...rest
}) => {
  const [displayValue, setDisplayValue] = useState('');

  // Convert formatted display value to raw numeric value
  const parseAmount = (formattedValue: string): string => {
    // Remove all non-numeric characters except decimal point
    const numericValue = formattedValue.replace(/[^\d]/g, '');
    return numericValue;
  };

  // Convert raw numeric value to formatted display value
  const formatAmount = (rawValue: string): string => {
    if (!rawValue || rawValue === '0') return '';

    const numericValue = parseInt(rawValue, 10);
    if (isNaN(numericValue)) return '';

    return formatCurrencyToVND(numericValue);
  };

  // Update display value when prop value changes
  useEffect(() => {
    if (value !== parseAmount(displayValue)) {
      setDisplayValue(formatAmount(value));
    }
  }, [value]);

  const handleTextChange = (text: string) => {
    // Parse the input to get raw numeric value
    const rawValue = parseAmount(text);

    // Update display value
    setDisplayValue(formatAmount(rawValue));

    // Call parent's onChangeText with raw numeric value
    onChangeText(rawValue);
  };

  const handleFocus = () => {
    // When focused, show raw numeric value for easier editing
    if (value && value !== '0') {
      setDisplayValue(value);
    } else {
      setDisplayValue('');
    }
  };

  const handleBlur = () => {
    // When blurred, format the value for display
    setDisplayValue(formatAmount(value));
  };

  return (
    <View className='mb-4'>
      {label && (
        <Text className='text-sm font-normal text-primary ml-3 mb-1.5'>
          {label} {required && <Text className='text-red-500'>*</Text>}
        </Text>
      )}

      <TextInput
        className={`
          h-12 px-3 rounded-2xl text-base
          bg-white dark:bg-zinc-800
          border ${error ? 'border-red-500' : 'border-input-outline'}
          text-zinc-900 dark:text-white
        `}
        style={{ lineHeight: 17 }}
        placeholderTextColor='#919EAB'
        value={displayValue}
        onChangeText={handleTextChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        keyboardType='numeric'
        {...rest}
      />

      {error && <Text className='text-red-500 text-xs'>{error}</Text>}
    </View>
  );
};

export default AmountInput;
